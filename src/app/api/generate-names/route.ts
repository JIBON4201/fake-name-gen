import { NextResponse } from "next/server";
import { GENDERS, MAX_QUANTITY, MIN_QUANTITY, SUPPORTED_COUNTRIES, type Gender, type SupportedCountry } from "@/lib/countries";
import { rateLimiter } from "@/lib/rate-limit";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL;

const MAX_REQUEST_SIZE = 100 * 1024;
const REQUEST_TIMEOUT_MS = 30000;

const GENERATION_ERROR = {
  message: "Unable to generate names right now. Please try again later.",
  status: 502,
} as const;

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim() || "unknown";
  }
  return "unknown";
}

function buildSystemPrompt(): string {
  return `You are a name generation assistant that produces realistic human names.

Rules:
- Generate only human first names and last names (for example: "James Anderson").
- Follow the naming conventions of the specified country.
- Follow the specified gender: "any", "male", or "female".
- Generate exactly the requested number of names.
- Produce realistic and diverse combinations; avoid duplicates.
- Return names only. Never generate emails, usernames, addresses, phone numbers, dates of birth, or other personal details.
- Output valid JSON only, exactly matching this schema: { "names": ["First Last", "Second Last", ...] }
- Do not include markdown formatting, code blocks, or any text outside the JSON object.`;
}

function buildUserPrompt(gender: string, country: string, quantity: number): string {
  const genderPhrase =
    gender === "any" ? "any gender" : gender === "male" ? "male" : "female";
  return `Generate ${quantity} ${genderPhrase} first and last names from ${country}.

Return JSON: { "names": ["Name One", "Name Two", ...] }`;
}

function cleanNames(rawNames: unknown[], quantity: number): string[] {
  const raw = rawNames
    .filter((n): n is string => typeof n === "string")
    .map((n) => n.trim())
    .filter((n) => n.length > 0);

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const name of raw) {
    if (!seen.has(name)) {
      seen.add(name);
      unique.push(name);
    }
  }

  return unique.slice(0, quantity);
}

async function callOpenRouter(gender: string, country: string, quantity: number): Promise<string[]> {
  if (!OPENROUTER_API_KEY) {
    throw new Error("service_unavailable");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: [
          { role: "system", content: buildSystemPrompt() },
          { role: "user", content: buildUserPrompt(gender, country, quantity) },
        ],
        temperature: 0.7,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error(`OpenRouter API error: status ${response.status}`);
      throw new Error("upstream_error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (typeof content !== "string" || content.trim().length === 0) {
      throw new Error("upstream_error");
    }

    let parsed: { names?: unknown };
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new Error("upstream_error");
    }

    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.names)) {
      throw new Error("upstream_error");
    }

    return cleanNames(parsed.names, quantity);
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.error("OpenRouter request timed out");
      throw new Error("timeout");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  const ip = clientIp(request);
  if (!rateLimiter.check(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 },
    );
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_REQUEST_SIZE) {
    return NextResponse.json({ error: "Request too large." }, { status: 413 });
  }

  let body: { gender?: unknown; country?: unknown; quantity?: unknown };
  try {
    body = (await request.json()) as { gender?: unknown; country?: unknown; quantity?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const gender =
    typeof body.gender === "string" ? body.gender : undefined;
  const country =
    typeof body.country === "string" ? body.country : undefined;
  const quantity =
    typeof body.quantity === "number" && Number.isFinite(body.quantity)
      ? body.quantity
      : undefined;

  if (!gender || !GENDERS.includes(gender as Gender)) {
    return NextResponse.json(
      { error: "Gender must be any, male, or female." },
      { status: 400 },
    );
  }

  if (!country || !SUPPORTED_COUNTRIES.includes(country as SupportedCountry)) {
    return NextResponse.json({ error: "Invalid country." }, { status: 400 });
  }

  if (
    quantity === undefined ||
    !Number.isInteger(quantity) ||
    quantity < MIN_QUANTITY ||
    quantity > MAX_QUANTITY
  ) {
    return NextResponse.json(
      { error: "Quantity must be an integer between 1 and 50." },
      { status: 400 },
    );
  }

  try {
    const names = await callOpenRouter(gender, country, quantity);

    if (names.length === 0) {
      return NextResponse.json(
        { error: GENERATION_ERROR.message },
        { status: GENERATION_ERROR.status },
      );
    }

    return NextResponse.json({ names });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "service_unavailable") {
        return NextResponse.json(
          { error: "Service temporarily unavailable. Please try again later." },
          { status: 503 },
        );
      }
      if (error.message === "timeout") {
        return NextResponse.json(
          { error: "Request timed out. Please try again later." },
          { status: 504 },
        );
      }
    }

    console.error("Name generation failed", error);
    return NextResponse.json(
      { error: GENERATION_ERROR.message },
      { status: GENERATION_ERROR.status },
    );
  }
}
