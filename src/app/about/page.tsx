import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      <header className="mb-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-accent hover:underline text-sm font-medium"
        >
          ← Back to Fake Name Generator
        </Link>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">About Fake Name Generator</h1>
      </header>

      <article className="space-y-8 text-sm leading-relaxed">
        <section>
          <h2 className="font-semibold text-foreground">What is Fake Name Generator?</h2>
          <p>
            Fake Name Generator is a clean, single-page website that generates random human names
            using AI. It is powered by the OpenRouter API, which routes requests to a capable
            language model that produces realistic first and last name combinations.
          </p>
          <p className="mt-2">
            Whether you need placeholder names for software development, character names for
            fiction writing, test data for quality assurance, or sample names for design mockups,
            Fake Name Generator lets you create them instantly — choosing your preferred gender,
            country, and quantity.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-foreground">What we do</h2>
          <ul className="list-disc list-inside space-y-2 text-muted mt-2">
            <li>Generate random first and last name combinations.</li>
            <li>Filter by gender: any, male, or female.</li>
            <li>Filter by country from 24 supported countries.</li>
            <li>Generate between 1 and 50 names at a time.</li>
            <li>Copy individual names with a single click.</li>
            <li>Copy all generated names at once.</li>
            <li>Display a loading indicator while names are being generated.</li>
            <li>Prevent accidental duplicate submissions during active requests.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-semibold text-foreground">Supported countries</h2>
          <p className="text-muted">
            United States, United Kingdom, Canada, Australia, Bangladesh, India, Germany, France,
            Italy, Spain, Japan, South Korea, Brazil, Mexico, Netherlands, Sweden, Norway, Denmark,
            Ireland, New Zealand, Pakistan, Philippines, Indonesia, Nigeria, South Africa.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-foreground">What we do not do</h2>
          <p>
            Fake Name Generator has one purpose: to generate random human names. We intentionally do
            not provide:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted mt-2">
            <li>Email generation</li>
            <li>Username generation</li>
            <li>Phone number generation</li>
            <li>Date of birth generation</li>
            <li>Fake address generation</li>
            <li>Full fake identity generation</li>
            <li>Blog or article pages</li>
            <li>Unnecessary content sections</li>
          </ul>
        </section>

        <section>
          <h2 className="font-semibold text-foreground">Design and performance</h2>
          <p>
            The site is built with a clean white / light UI, dark navy typography, and a restrained
            blue accent for a modern, professional SaaS appearance. It is mobile-first and fully
            responsive, uses semantic HTML, has no dark theme, no unnecessary animations, and no
            unnecessary images — keeping page load fast and layout stable.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-foreground">Privacy and security</h2>
          <p>
            All AI requests go through a secure backend endpoint. Your OpenRouter API key is stored
            server-side in environment variables and is never exposed in frontend code or
            client-side JavaScript. We do not store or log your generated names, and we do not
            collect personal data beyond the form values needed to make a generation request.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-foreground">Technology</h2>
          <ul className="list-disc list-inside space-y-2 text-muted mt-2">
            <li>Next.js 16 (App Router)</li>
            <li>TypeScript</li>
            <li>Tailwind CSS v4</li>
            <li>OpenRouter API for AI name generation</li>
            <li>npm package manager</li>
          </ul>
        </section>

        <section className="pt-8">
          <Link
            href="/terms"
            className="text-accent hover:underline text-sm font-medium mr-4"
          >
            Terms of Service
          </Link>
          <Link
            href="/privacy"
            className="text-accent hover:underline text-sm font-medium"
          >
            Privacy Policy
          </Link>
        </section>
      </article>
    </main>
  );
}
