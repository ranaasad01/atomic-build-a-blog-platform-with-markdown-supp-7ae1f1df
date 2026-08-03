"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowLeft, Clock, Calendar, Copy, Check, MessageCircle as Twitter, Code2 as Github, ArrowRight, BookOpen, Mail } from 'lucide-react';
import { MOCK_POSTS, MOCK_AUTHOR, FEATURED_POST, Post } from "@/lib/data";
type getRelatedPosts = any;
const getRelatedPosts: any = [];
type TOCHeading = any;
const TOCHeading: any = [];
import { fadeInUp, fadeIn, staggerContainer, scaleIn } from "@/lib/motion";
import { Reveal } from "@/components/Reveal";

// ---------------------------------------------------------------------------
// Inline mock markdown content keyed by slug
// ---------------------------------------------------------------------------
const MOCK_CONTENT: Record<string, string> = {
  "how-i-built-a-static-blog-with-nextjs-14-and-mdx": `
## Why I Chose Next.js 14 and MDX

When I set out to rebuild my blog, I had one constraint: I wanted to write in plain markdown, ship static HTML, and never touch a CMS again. Next.js 14's App Router with MDX ticked every box.

MDX lets you embed React components directly inside markdown files. That means interactive demos, custom callout boxes, and syntax-highlighted code blocks all live alongside prose — no special tooling required.

## Setting Up the Content Pipeline

The first step is installing the necessary packages and configuring the App Router to understand \`.mdx\` files.

\`\`\`bash
npm install @next/mdx @mdx-js/loader @mdx-js/react
npm install -D @types/mdx
\`\`\`

Then update \`next.config.mjs\` to wrap your config with \`withMDX\`:

\`\`\`js
import createMDX from "@next/mdx";

const withMDX = createMDX({
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
  },
});

export default withMDX({
  pageExtensions: ["js", "jsx", "ts", "tsx", "md", "mdx"],
});
\`\`\`

## Organizing Your Posts

I keep all posts under \`content/posts/\` as \`.mdx\` files. Each file exports a \`metadata\` object at the top:

\`\`\`ts
export const metadata = {
  title: "How I Built a Static Blog",
  date: "2025-05-28",
  tags: ["Next.js", "MDX"],
  excerpt: "A step-by-step walkthrough...",
};
\`\`\`

A small helper in \`lib/posts.ts\` reads every file in that directory, imports the metadata, and returns a sorted array — no database required.

## Tailwind Typography

The \`@tailwindcss/typography\` plugin gives you the \`prose\` class, which styles raw HTML output from markdown with sensible defaults. Add it to your MDX wrapper component:

\`\`\`tsx
export default function PostLayout({ children }: { children: React.ReactNode }) {
  return (
    <article className="prose prose-neutral dark:prose-invert max-w-2xl mx-auto">
      {children}
    </article>
  );
}
\`\`\`

## Syntax Highlighting With Shiki

For code blocks I use Shiki as a rehype plugin. It runs at build time, so there is zero client-side JavaScript for highlighting:

\`\`\`ts
import rehypeShiki from "@shikijs/rehype";

const withMDX = createMDX({
  options: {
    rehypePlugins: [
      [rehypeShiki, { theme: "github-dark-dimmed" }],
    ],
  },
});
\`\`\`

## Deploying to Vercel

Because every page is statically generated at build time, deployment is a single \`git push\`. Vercel picks up the changes, runs \`next build\`, and serves the new HTML from its edge network within seconds.

## What I Would Do Differently

If I were starting over, I would reach for \`next-mdx-remote\` instead of the built-in MDX loader. It gives you more flexibility for loading content from arbitrary sources — a database, a CMS, or a remote API — without changing your authoring format.

## Conclusion

The combination of Next.js 14, MDX, and Tailwind Typography is the leanest content pipeline I have ever shipped. The entire blog is a handful of TypeScript files and a folder of markdown documents. No database, no CMS, no vendor lock-in.
`,
};

const FALLBACK_CONTENT = `
## Introduction

This post explores one of the most interesting topics in modern web development. Whether you are a seasoned engineer or just getting started, there is something here for everyone.

## The Core Idea

At its heart, the concept is straightforward: write once, deploy everywhere. The tooling has matured to the point where the developer experience is genuinely delightful.

\`\`\`typescript
// A simple example to illustrate the concept
interface Config {
  theme: "light" | "dark";
  fontSize: number;
  lineHeight: number;
}

function applyConfig(config: Config): void {
  document.documentElement.style.setProperty(
    "--font-size",
    \`\${config.fontSize}px\`
  );
}
\`\`\`

## Going Deeper

Once you have the basics down, the real power comes from composition. Small, focused utilities combine into something much larger than the sum of their parts.

### Performance Considerations

Always measure before optimizing. The browser's built-in profiler is your best friend here. Look for long tasks, layout thrashing, and unnecessary re-renders.

\`\`\`bash
# Run a Lighthouse audit from the command line
npx lighthouse https://yoursite.com --output html --view
\`\`\`

### Accessibility First

Every feature you build should be keyboard-navigable and screen-reader friendly from day one. Retrofitting accessibility is ten times harder than building it in.

## Practical Takeaways

- Start with the simplest solution that could possibly work.
- Add complexity only when the problem demands it.
- Write tests for the behavior, not the implementation.
- Document the "why," not the "what."

## Conclusion

The best tools are the ones that get out of your way. When the tooling disappears and you are left with just the problem and the solution, that is when the real work begins.
`;

// ---------------------------------------------------------------------------
// Parse markdown into tokens for rendering (no external deps)
// ---------------------------------------------------------------------------
type Token =
  | { type: "h2"; id: string; text: string }
  | { type: "h3"; id: string; text: string }
  | { type: "code"; lang: string; code: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "blockquote"; text: string }
  | { type: "p"; text: string }
  | { type: "hr" };

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function parseMarkdown(md: string): Token[] {
  const lines = md.split("\n");
  const tokens: Token[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trimStart().startsWith("```")) {
      const lang = line.trim().slice(3).trim() || "text";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      tokens.push({ type: "code", lang, code: codeLines.join("\n") });
      i++;
      continue;
    }

    // H2
    if (/^## /.test(line)) {
      const text = line.slice(3).trim();
      tokens.push({ type: "h2", id: slugifyHeading(text), text });
      i++;
      continue;
    }

    // H3
    if (/^### /.test(line)) {
      const text = line.slice(4).trim();
      tokens.push({ type: "h3", id: slugifyHeading(text), text });
      i++;
      continue;
    }

    // HR
    if (/^---+$/.test(line.trim())) {
      tokens.push({ type: "hr" });
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      const bqLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        bqLines.push(lines[i].slice(2));
        i++;
      }
      tokens.push({ type: "blockquote", text: bqLines.join(" ") });
      continue;
    }

    // Unordered list
    if (/^[-*] /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*] /.test(lines[i])) {
        items.push(lines[i].slice(2).trim());
        i++;
      }
      tokens.push({ type: "ul", items });
      continue;
    }

    // Ordered list
    if (/^\d+\. /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\. /, "").trim());
        i++;
      }
      tokens.push({ type: "ol", items });
      continue;
    }

    // Paragraph (skip blank lines)
    if (line.trim() !== "") {
      const paraLines: string[] = [];
      while (i < lines.length && lines[i].trim() !== "" && !/^[#>`\-*]/.test(lines[i]) && !/^\d+\. /.test(lines[i]) && !lines[i].trimStart().startsWith("```")) {
        paraLines.push(lines[i]);
        i++;
      }
      if (paraLines.length > 0) {
        tokens.push({ type: "p", text: paraLines.join(" ") });
      }
      continue;
    }

    i++;
  }

  return tokens;
}

function extractTOC(tokens: Token[]): TOCHeading[] {
  return tokens
    .filter((t) => t.type === "h2" || t.type === "h3")
    .map((t) => {
      if (t.type === "h2") return { id: t.id, text: t.text, level: 2 };
      if (t.type === "h3") return { id: t.id, text: t.text, level: 3 };
      return { id: "", text: "", level: 2 };
    })
    .filter((h) => h.id);
}

// ---------------------------------------------------------------------------
// Inline text renderer (bold, italic, inline code, links)
// ---------------------------------------------------------------------------
function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded px-1.5 py-0.5 text-sm font-mono bg-[hsl(var(--muted))] text-[var(--accent)] border border-[hsl(var(--border))]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={idx} className="font-semibold text-[hsl(var(--foreground))]">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={idx} className="italic">{part.slice(1, -1)}</em>;
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <a key={idx} href={linkMatch[2]} className="text-[var(--accent)] underline underline-offset-2 hover:opacity-80 transition-opacity">
          {linkMatch[1]}
        </a>
      );
    }
    return part;
  });
}

// ---------------------------------------------------------------------------
// Code block with copy button
// ---------------------------------------------------------------------------
function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [code]);

  return (
    <div className="group relative my-6 rounded-xl overflow-hidden border border-[hsl(var(--border))] shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
      <div className="flex items-center justify-between px-4 py-2 bg-[hsl(var(--muted))] border-b border-[hsl(var(--border))]">
        <span className="text-xs font-mono text-[hsl(var(--muted-foreground))] uppercase tracking-wider">
          {lang}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors px-2 py-1 rounded-md hover:bg-[hsl(var(--border))]"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check size={12} />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-5 bg-[hsl(var(--card))] text-sm leading-relaxed">
        <code className="font-mono text-[hsl(var(--foreground))]">{code}</code>
      </pre>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Markdown renderer
// ---------------------------------------------------------------------------
function MarkdownRenderer({ content }: { content: string }) {
  const tokens = parseMarkdown(content);

  return (
    <div className="space-y-1">
      {tokens.map((token, idx) => {
        switch (token.type) {
          case "h2":
            return (
              <h2
                key={idx}
                id={token.id}
                className="mt-10 mb-4 text-2xl font-bold tracking-tight text-[hsl(var(--foreground))] scroll-mt-24"
              >
                {token.text}
              </h2>
            );
          case "h3":
            return (
              <h3
                key={idx}
                id={token.id}
                className="mt-7 mb-3 text-lg font-semibold text-[hsl(var(--foreground))] scroll-mt-24"
              >
                {token.text}
              </h3>
            );
          case "code":
            return <CodeBlock key={idx} lang={token.lang} code={token.code} />;
          case "blockquote":
            return (
              <blockquote
                key={idx}
                className="my-6 border-l-4 border-[var(--accent)] pl-5 py-1 italic text-[hsl(var(--muted-foreground))] bg-[hsl(var(--muted))] rounded-r-lg pr-4"
              >
                {renderInline(token.text)}
              </blockquote>
            );
          case "ul":
            return (
              <ul key={idx} className="my-4 space-y-2 pl-5">
                {token.items.map((item, ii) => (
                  <li key={ii} className="flex items-start gap-2 text-[hsl(var(--foreground))] leading-relaxed">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--accent)] flex-shrink-0" />
                    <span>{renderInline(item)}</span>
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={idx} className="my-4 space-y-2 pl-5 list-decimal marker:text-[var(--accent)]">
                {token.items.map((item, ii) => (
                  <li key={ii} className="text-[hsl(var(--foreground))] leading-relaxed pl-1">
                    {renderInline(item)}
                  </li>
                ))}
              </ol>
            );
          case "hr":
            return <hr key={idx} className="my-8 border-[hsl(var(--border))]" />;
          case "p":
            return (
              <p key={idx} className="my-4 text-[hsl(var(--foreground))] leading-[1.8] text-[1.0625rem]">
                {renderInline(token.text)}
              </p>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Table of Contents
// ---------------------------------------------------------------------------
function TableOfContents({ headings, activeId }: { headings: TOCHeading[]; activeId: string }) {
  if (headings.length === 0) return null;

  return (
    <nav aria-label="Table of contents" className="space-y-1">
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[hsl(var(--muted-foreground))]">
        On this page
      </p>
      {headings.map((h) => (
        <a
          key={h.id}
          href={`#${h.id}`}
          className={`block text-sm leading-snug transition-all duration-200 py-0.5 border-l-2 ${
            h.level === 3 ? "pl-5" : "pl-3"
          } ${
            activeId === h.id
              ? "border-[var(--accent)] text-[hsl(var(--foreground))] font-medium"
              : "border-transparent text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:border-[hsl(var(--border))]"
          }`}
        >
          {h.text}
        </a>
      ))}
    </nav>
  );
}

// ---------------------------------------------------------------------------
// Related post card
// ---------------------------------------------------------------------------
const cardHover: Variants = {
  rest: { y: 0, boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 12px -4px rgba(0,0,0,0.08)" },
  hover: { y: -4, boxShadow: "0 4px 16px rgba(0,0,0,0.10), 0 12px 32px -8px rgba(0,0,0,0.14)" },
};

function RelatedPostCard({ post }: { post: Post }) {
  return (
    <motion.div
      variants={cardHover}
      initial="rest"
      whileHover="hover"
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="group rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] overflow-hidden"
    >
      <Link href={`/posts/${post.slug}`} className="block">
        {post.image && (
          <div className="aspect-[16/9] overflow-hidden bg-[hsl(var(--muted))]">
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}
        <div className="p-5">
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="text-xs font-medium px-2 py-0.5 rounded-full bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"
              >
                {tag}
              </span>
            ))}
          </div>
          <h3 className="font-semibold text-[hsl(var(--foreground))] leading-snug mb-2 group-hover:text-[var(--accent)] transition-colors line-clamp-2">
            {post.title}
          </h3>
          <p className="text-sm text-[hsl(var(--muted-foreground))] line-clamp-2 leading-relaxed">
            {post.excerpt}
          </p>
          <div className="mt-4 flex items-center gap-3 text-xs text-[hsl(var(--muted-foreground))]">
            <span className="flex items-center gap-1">
              <Calendar size={11} />
              {post.date}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={11} />
              {post.readTime}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Newsletter CTA
// ---------------------------------------------------------------------------
function NewsletterCTA() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-8 md:p-10 text-center shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20">
        <Mail size={22} className="text-[var(--accent)]" />
      </div>
      <h2 className="text-2xl font-bold tracking-tight text-[hsl(var(--foreground))] mb-2">
        Stay in the loop
      </h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-6 max-w-sm mx-auto leading-relaxed">
        New essays and deep-dives land in your inbox every week. No noise, no spam, just good writing.
      </p>
      {submitted ? (
        <div className="flex items-center justify-center gap-2 text-[var(--accent)] font-medium">
          <Check size={18} />
          <span>You are on the list. Talk soon.</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
            className="flex-1 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-4 py-2.5 text-sm text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 transition-shadow"
          />
          <button
            type="submit"
            className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-black hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 whitespace-nowrap"
          >
            Subscribe
          </button>
        </form>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
export default function PostDetailPage({ params }: { params: { slug: string } }) {
  const { slug } = params;

  // Find post from mock data
  const post = MOCK_POSTS.find((p) => p.slug === slug) ?? FEATURED_POST ?? MOCK_POSTS[0];
  const author = MOCK_AUTHOR;

  // Get content
  const rawContent = MOCK_CONTENT[slug] ?? FALLBACK_CONTENT;
  const tokens = parseMarkdown(rawContent);
  const tocHeadings = extractTOC(tokens);

  // Related posts
  const related = getRelatedPosts(post.slug, post.tags, 3);

  // Active TOC heading via scroll tracking
  const [activeId, setActiveId] = useState<string>("");
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const headingEls = tocHeadings
      .map((h) => document.getElementById(h.id))
      .filter(Boolean) as HTMLElement[];

    if (headingEls.length === 0) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-80px 0px -60% 0px", threshold: 0 }
    );

    headingEls.forEach((el) => observerRef.current?.observe(el));
    return () => observerRef.current?.disconnect();
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main className="min-h-screen bg-[hsl(var(--background))]">
      {/* Back link */}
      <Reveal>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors group"
          >
            <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-0.5" />
            Back to all posts
          </Link>
        </div>
      </Reveal>

      {/* Post header */}
      <Reveal delay={0.05}>
        <header className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-8">
          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-5">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/tags/${tag.toLowerCase()}`}
                className="text-xs font-semibold px-3 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20 hover:bg-[var(--accent)]/20 transition-colors"
              >
                {tag}
              </Link>
            ))}
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[hsl(var(--foreground))] leading-tight text-balance max-w-3xl mb-6">
            {post.title}
          </h1>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-[hsl(var(--muted-foreground))]">
            <div className="flex items-center gap-2.5">
              {author.avatar ? (
                <img
                  src={author.avatar}
                  alt={post.author}
                  className="h-8 w-8 rounded-full object-cover ring-2 ring-[hsl(var(--border))]"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-[var(--accent)]/20 flex items-center justify-center text-xs font-bold text-[var(--accent)]">
                  {post.author.charAt(0)}
                </div>
              )}
              <span className="font-medium text-[hsl(var(--foreground))]">{post.author}</span>
            </div>
            <span className="hidden sm:block text-[hsl(var(--border))]">·</span>
            <span className="flex items-center gap-1.5">
              <Calendar size={13} />
              {post.date}
            </span>
            <span className="hidden sm:block text-[hsl(var(--border))]">·</span>
            <span className="flex items-center gap-1.5">
              <Clock size={13} />
              {post.readTime}
            </span>
            <span className="hidden sm:block text-[hsl(var(--border))]">·</span>
            <span className="flex items-center gap-1.5">
              <BookOpen size={13} />
              {tocHeadings.length} sections
            </span>
          </div>
        </header>
      </Reveal>

      {/* Featured image */}
      {post.image && (
        <Reveal delay={0.1}>
          <div className="mx-auto max-w-6xl px-4 sm:px-6 pb-10">
            <div className="rounded-2xl overflow-hidden border border-[hsl(var(--border))] shadow-[0_4px_24px_rgba(0,0,0,0.08)] aspect-[21/9] bg-[hsl(var(--muted))]">
              <img
                src={post.image}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </Reveal>
      )}

      {/* Content area: TOC + article */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pb-16">
        <div className="flex gap-12 xl:gap-16">
          {/* Sticky TOC — desktop only */}
          {tocHeadings.length > 0 && (
            <aside className="hidden lg:block w-56 xl:w-64 flex-shrink-0">
              <div className="sticky top-24">
                <Reveal delay={0.15}>
                  <TableOfContents headings={tocHeadings} activeId={activeId} />
                </Reveal>
              </div>
            </aside>
          )}

          {/* Article body */}
          <article className="flex-1 min-w-0 max-w-2xl">
            <Reveal delay={0.12}>
              <MarkdownRenderer content={rawContent} />
            </Reveal>

            {/* Author bio card */}
            <Reveal delay={0.05} className="mt-14">
              <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 flex gap-5 items-start shadow-[0_1px_4px_rgba(0,0,0,0.04),0_6px_20px_-6px_rgba(0,0,0,0.08)]">
                {author.avatar ? (
                  <img
                    src={author.avatar}
                    alt={author.name}
                    className="h-14 w-14 rounded-full object-cover ring-2 ring-[hsl(var(--border))] flex-shrink-0"
                  />
                ) : (
                  <div className="h-14 w-14 rounded-full bg-[var(--accent)]/15 flex items-center justify-center text-xl font-bold text-[var(--accent)] flex-shrink-0">
                    {author.name.charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[hsl(var(--muted-foreground))] mb-1">
                    Written by
                  </p>
                  <h3 className="font-bold text-[hsl(var(--foreground))] text-lg leading-tight mb-2">
                    {author.name}
                  </h3>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed mb-3">
                    {author.bio}
                  </p>
                  {author.specialties && author.specialties.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {author.specialties.map((s) => (
                        <span
                          key={s}
                          className="text-xs px-2 py-0.5 rounded-full bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    {author.twitter && (
                      <a
                        href={`https://twitter.com/${author.twitter}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
                      >
                        <Twitter size={13} />
                        @{author.twitter}
                      </a>
                    )}
                    {author.github && (
                      <a
                        href={`https://github.com/${author.github}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
                      >
                        <Github size={13} />
                        {author.github}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          </article>
        </div>
      </div>

      {/* Related posts */}
      {related.length > 0 && (
        <Reveal>
          <section className="border-t border-[hsl(var(--border))] bg-[hsl(var(--muted))]/40 py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold tracking-tight text-[hsl(var(--foreground))]">
                  Related reading
                </h2>
                <Link
                  href="/"
                  className="flex items-center gap-1.5 text-sm font-medium text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors group"
                >
                  All posts
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {related.map((rp, i) => (
                  <motion.div key={rp.slug} variants={fadeInUp} custom={i}>
                    <RelatedPostCard post={rp} />
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </section>
        </Reveal>
      )}

      {/* Newsletter CTA */}
      <Reveal>
        <section className="py-16 bg-[hsl(var(--background))]">
          <div className="mx-auto max-w-2xl px-4 sm:px-6">
            <NewsletterCTA />
          </div>
        </section>
      </Reveal>
    </main>
  );
}