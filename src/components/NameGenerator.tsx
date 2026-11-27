"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { SUPPORTED_COUNTRIES } from "@/lib/countries";

const GENDERS = [
  { value: "any" as const, label: "Any" },
  { value: "male" as const, label: "Male" },
  { value: "female" as const, label: "Female" },
] as const;

export function NameGenerator() {
  const [gender, setGender] = useState<"any" | "male" | "female">("any");
  const [country, setCountry] = useState("United States");
  const [quantity, setQuantity] = useState("10");
  const [loading, setLoading] = useState(false);
  const [names, setNames] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<Set<number>>(new Set());
  const [countryOpen, setCountryOpen] = useState(false);
  const [countryFilter, setCountryFilter] = useState("");

  const countryRef = useRef<HTMLDivElement>(null);
  const quantityRef = useRef<HTMLInputElement>(null);

  const filteredCountries = SUPPORTED_COUNTRIES.filter((c) =>
    c.toLowerCase().includes(countryFilter.toLowerCase()),
  );

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (countryRef.current && !countryRef.current.contains(event.target as Node)) {
        setCountryOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const copyToClipboard = useCallback(async (text: string): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
  }, []);

  const setCopiedFeedback = useCallback((indices: number[]) => {
    setCopied(new Set(indices));
    setTimeout(() => setCopied(new Set()), 1500);
  }, []);

  const handleCopy = useCallback(
    async (index: number) => {
      const name = names[index];
      if (!name) return;
      await copyToClipboard(name);
      setCopiedFeedback([index]);
    },
    [names, copyToClipboard, setCopiedFeedback],
  );

  const handleCopyAll = useCallback(async () => {
    if (names.length === 0) return;
    await copyToClipboard(names.join("\n"));
    setCopiedFeedback(names.map((_, index) => index));
  }, [names, copyToClipboard, setCopiedFeedback]);

  const runGenerate = async (): Promise<void> => {
    setError("");
    const parsedQuantity = Number(quantity);
    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1 ||
      parsedQuantity > 50
    ) {
      setError("Quantity must be an integer between 1 and 50.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/generate-names", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gender, country, quantity: parsedQuantity }),
      });

      if (response.status === 429) {
        setError("Too many requests. Please try again later.");
        return;
      }

      if (!response.ok) {
        setError("Failed to generate names. Please try again later.");
        return;
      }

      const data = await response.json();
      const valid = Array.isArray(data.names)
        ? data.names.filter(
            (n: unknown) => typeof n === "string" && String(n).trim().length > 0,
          )
        : [];
      setNames(valid.slice(0, parsedQuantity));
    } catch {
      setError("Failed to generate names. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent): void => {
    event.preventDefault();
    runGenerate();
  };

  const handleGender = (value: "any" | "male" | "female"): void => {
    setGender(value);
  };

  const handleCountry = (value: string): void => {
    setCountry(value);
    setCountryOpen(false);
    setCountryFilter("");
  };

  const handleQuantityChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setQuantity(event.target.value);
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <header className="flex items-center justify-between mb-16">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-accent px-2 py-0.5 text-white font-medium text-sm leading-none">
            FN
          </span>
          <span className="text-xl font-bold text-foreground tracking-tight">
            Fake Name Generator
          </span>
        </div>
        <nav className="flex items-center gap-6 text-sm font-medium">
          <Link href="#generator" className="text-accent hover:underline">
            Generate
          </Link>
          <Link href="/about" className="text-accent hover:underline">
            About
          </Link>
          <Link href="/terms" className="text-accent hover:underline">
            Terms
          </Link>
          <Link href="/privacy" className="text-accent hover:underline">
            Privacy
          </Link>
        </nav>
      </header>

      <section className="mb-16">
        <h1 className="text-3xl font-bold tracking-tight">Free Fake Name Generator</h1>
        <p className="mt-4 text-lg text-muted">
          Generate random names instantly with AI. Choose a gender, select a country, and create
          realistic names for your projects.
        </p>
      </section>

      <section id="generator" className="mb-16">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-foreground">Gender</label>
              <div className="grid grid-cols-3 gap-2">
                {GENDERS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={gender === option.value}
                    aria-label={option.label}
                    onClick={() => handleGender(option.value)}
                    className={`rounded-md border border-solid px-3 py-2 text-sm font-medium transition-colors ${
                      gender === option.value
                        ? "bg-accent border-accent text-white"
                        : "border-border bg-background text-foreground hover:bg-accent/5"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2" ref={countryRef}>
              <label className="text-sm font-semibold text-foreground">Country</label>
              <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setCountryOpen((open) => !open);
                  if (!countryOpen) {
                    setCountryFilter("");
                  }
                }}
                  className="flex w-full items-center justify-between rounded-md border border-solid border-border bg-background px-3 py-2 text-sm text-foreground hover:bg-accent/5 focus:outline-none"
                >
                  <span>{country}</span>
                  <span className="ml-2 text-[10px]">▾</span>
                </button>
                {countryOpen && (
                  <div className="absolute z-10 mt-1 w-full rounded-md border border-solid border-border bg-background shadow-sm max-h-60 overflow-y-auto">
                    <input
                      autoFocus
                      type="text"
                      value={countryFilter}
                      onChange={(event) => setCountryFilter(event.target.value)}
                      placeholder="Search countries"
                      className="w-full px-3 py-2 text-sm text-foreground border-b border-solid border-border outline-none"
                    />
                    <ul className="py-1">
                      {filteredCountries.map((c) => (
                        <li key={c}>
                          <button
                            type="button"
                            onClick={() => handleCountry(c)}
                            className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                              c === country ? "bg-accent text-white" : "text-foreground hover:bg-accent/5"
                            }`}
                          >
                            {c}
                          </button>
                        </li>
                      ))}
                      {filteredCountries.length === 0 && (
                        <li className="px-3 py-2 text-sm text-muted">No countries found</li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-foreground">Quantity</label>
              <input
                ref={quantityRef}
                type="number"
                min="1"
                max="50"
                value={quantity}
                onChange={handleQuantityChange}
                required
                className="rounded-md border border-solid bg-background px-3 py-2 text-sm text-foreground outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading && (
                <span className="relative inline-block w-4 h-4">
                  <svg className="spinner animate-spin w-full h-full text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" cx="12" cy="12" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" fill="currentColor"></path>
                  </svg>
                </span>
              )}
              {loading ? "Generating…" : "Generate Names"}
            </button>
          </div>

          {error && (
            <p className="rounded-md border border-solid border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </form>
      </section>

      {names.length > 0 && (
        <section className="mt-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <p className="text-sm font-semibold text-foreground">
              {names.length} name{names.length !== 1 ? "s" : ""} generated
            </p>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <button
                onClick={handleCopyAll}
                disabled={loading}
                className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-md border border-solid border-border bg-background px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent/5 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                Copy All
              </button>
              <button
                onClick={runGenerate}
                disabled={loading}
                className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-70 disabled:cursor-not-allowed"
              >
                Generate Again
              </button>
            </div>
          </div>

          <ul className="divide-y divide-solid divide-border rounded-md border border-solid bg-background shadow-sm">
            {names.map((name, index) => (
              <li key={index} className="px-4 py-3 flex items-center justify-between group">
                <span className="text-foreground">{name}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(index)}
                  aria-label={`Copy "${name}"`}
                  className="rounded-md border border-solid border-transparent px-3 py-1.5 text-xs font-medium text-accent transition-colors hover:bg-accent/5"
                >
                  {copied.has(index) ? "Copied!" : "Copy"}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
