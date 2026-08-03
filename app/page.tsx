"use client";

import { motion, type Variants } from "framer-motion";
import Link from "next/link";
import { ArrowRight, BookOpen, Edit3, Tag, Star, Clock, User, Sparkles, FileText, Zap } from 'lucide-react';
import { Reveal } from "@/components/Reveal";
import { BLOG_NAME, BLOG_TAGLINE, MOCK_POSTS, MOCK_AUTHOR, FEATURED_POST } from "@/lib/data";
import { staggerContainer, fadeInUp, scaleIn } from "@/lib/motion";

const STATS = [
  { value: "48", label: "Published posts" },
  { value: "12", label: "Contributing writers" },
  { value: "6", label: "Topic areas" },
  { value: "~8 min", label: "Average read time" },
];

const FEATURES = [
  {
    icon: FileText,
    title: "Write in Markdown",
    description:
      "A distraction-free editor with live preview. Paste raw Markdown or use keyboard shortcuts — the output is always clean HTML.",
  },
  {
    icon: Zap,
    title: "Instant syntax highlighting",
    description:
      "Code blocks render with Shiki at build time. Zero client-side JavaScript, accurate language detection, and a theme that matches the site.",
  },
  {
    icon: Tag,
    title: "Tag-based discovery",
    description:
      "Every post belongs to one or more tags. Readers can browse by topic and find related writing without a search bar.",
  },
  {
    icon: BookOpen,
    title: "Auto-generated TOC",
    description:
      "Long posts get a sticky table of contents built from heading structure. Scroll-spy keeps the active section highlighted.",
  },
  {
    icon: Clock,
    title: "Accurate read times",
    description:
      "Read-time estimates are computed from word count at build time, not guessed. Readers know what they're committing to.",
  },
  {
    icon: User,
    title: "Author profiles",
    description:
      "Each writer gets a profile page with a bio, post history, and social links. Bylines link directly to the author's page.",
  },
];

const RECENT_POSTS = MOCK_POSTS.slice(0, 3);

const TESTIMONIALS = [
  {
    quote:
      "Plaintext is the only blogging tool I've used where the reading experience feels as considered as the writing experience.",
    name: "Priya Sundaram",
    role: "Technical writer",
  },
  {
    quote:
      "I moved my entire newsletter archive here. The Markdown import took ten minutes and everything rendered perfectly.",
    name: "Anika Osei",
    role: "Software engineer and writer",
  },
  {
    quote:
      "The TOC and syntax highlighting work exactly the way I want them to without any configuration. That's rare.",
    name: "Marcus Webb",
    role: "Open source maintainer",
  },
];

const heroVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const heroLine: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden border-b border-[var(--border)] px-6 py-24 md:py-36">
        {/* subtle mesh glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% -10%, var(--accent-glow, rgba(99,102,241,0.08)) 0%, transparent 70%)",
          }}
        />

        <motion.div
          className="mx-auto max-w-3xl text-center"
          variants={heroVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={heroLine}>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-1.5 text-xs font-medium text-[var(--muted-foreground)] mb-8">
              <Sparkles size={12} className="text-[var(--accent)]" />
              Markdown-first publishing
            </span>
          </motion.div>

          <motion.h1
            variants={heroLine}
            className="text-5xl font-bold tracking-tight leading-[1.1] md:text-7xl text-balance mb-6"
          >
            {BLOG_NAME}
          </motion.h1>

          <motion.p
            variants={heroLine}
            className="text-lg md:text-xl text-[var(--muted-foreground)] leading-relaxed text-pretty max-w-xl mx-auto mb-10"
          >
            {BLOG_TAGLINE} Long-form essays, technical deep-dives, and creative writing — all stored as plain text.
          </motion.p>

          <motion.div
            variants={heroLine}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/write"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-foreground)] shadow-[0_1px_2px_rgba(0,0,0,0.06),0_4px_16px_-4px_rgba(0,0,0,0.14)] transition-all duration-300 hover:opacity-90 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <Edit3 size={15} />
              Start writing
            </Link>
            <Link
              href="/tags/technology"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-6 py-3 text-sm font-semibold text-[var(--foreground)] transition-all duration-300 hover:border-[var(--accent)]/40 hover:bg-[var(--accent)]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              Browse posts
              <ArrowRight size={15} />
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* ── Stats bar ── */}
      <Reveal>
        <section className="border-b border-[var(--border)] bg-[var(--card)] px-6 py-10">
          <div className="mx-auto max-w-4xl grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="text-3xl font-bold tracking-tight text-[var(--foreground)]">{s.value}</p>
                <p className="mt-1 text-sm text-[var(--muted-foreground)]">{s.label}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* ── Recent posts ── */}
      <Reveal>
        <section id="posts" className="px-6 py-20 md:py-28">
          <div className="mx-auto max-w-5xl">
            <div className="flex items-end justify-between mb-12">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)] mb-2">
                  Recent writing
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">
                  From the archive
                </h2>
              </div>
              <Link
                href="/tags/technology"
                className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
              >
                All posts <ArrowRight size={14} />
              </Link>
            </div>

            <motion.div
              className="grid gap-6 md:grid-cols-3"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
            >
              {RECENT_POSTS.map((post, i) => (
                <motion.article
                  key={post.slug}
                  variants={fadeInUp}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className="group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_16px_-8px_rgba(0,0,0,0.08)] transition-shadow duration-300 hover:shadow-[0_2px_4px_rgba(0,0,0,0.06),0_12px_32px_-8px_rgba(0,0,0,0.14)]"
                >
                  {post.image && (
                    <div className="aspect-[16/9] overflow-hidden bg-[var(--muted)]">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="flex flex-col flex-1 p-6">
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {post.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[var(--accent)]/10 px-2.5 py-0.5 text-xs font-medium text-[var(--accent)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h3 className="text-base font-semibold leading-snug text-[var(--foreground)] mb-2 group-hover:text-[var(--accent)] transition-colors">
                      <Link href={`/posts/${post.slug}`} className="focus-visible:outline-none">
                        {post.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-[var(--muted-foreground)] leading-relaxed flex-1 mb-4">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-[var(--muted-foreground)] border-t border-[var(--border)] pt-4 mt-auto">
                      <span>{post.author}</span>
                      <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                      <span>{post.date}</span>
                      <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                      <span>{post.readTime}</span>
                    </div>
                  </div>
                </motion.article>
              ))}
            </motion.div>

            <div className="mt-8 text-center sm:hidden">
              <Link
                href="/tags/technology"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
              >
                All posts <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      </Reveal>

      {/* ── Features ── */}
      <Reveal>
        <section
          id="features"
          className="border-t border-[var(--border)] bg-[var(--card)] px-6 py-20 md:py-28"
        >
          <div className="mx-auto max-w-5xl">
            <div className="max-w-xl mb-14">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)] mb-2">
                How it works
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[var(--foreground)] mb-4">
                Built for writers who care about the details
              </h2>
              <p className="text-[var(--muted-foreground)] leading-relaxed">
                Every feature in Plaintext exists because a writer asked for it. Nothing is bolted on for the sake of a feature list.
              </p>
            </div>

            <motion.div
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
            >
              {FEATURES.map((f) => (
                <motion.div
                  key={f.title}
                  variants={scaleIn}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10">
                    <f.icon size={18} className="text-[var(--accent)]" />
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--foreground)] mb-2">{f.title}</h3>
                  <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{f.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>
      </Reveal>

      {/* ── Featured post (full-bleed split) ── */}
      <Reveal>
        <section className="border-t border-[var(--border)] px-6 py-20 md:py-28">
          <div className="mx-auto max-w-5xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)] mb-8">
              Editor's pick
            </p>
            <div className="grid md:grid-cols-2 gap-10 items-center">
              <div className="order-2 md:order-1">
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {(FEATURED_POST?.tags ?? ["Next.js", "MDX"]).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[var(--accent)]/10 px-2.5 py-0.5 text-xs font-medium text-[var(--accent)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--foreground)] leading-snug mb-4 text-balance">
                  {FEATURED_POST?.title ?? "How I Built a Static Blog With Next.js 14 and MDX"}
                </h2>
                <p className="text-[var(--muted-foreground)] leading-relaxed mb-6">
                  {FEATURED_POST?.excerpt ??
                    "A step-by-step walkthrough of setting up a content pipeline using the App Router, next-mdx-remote, and Tailwind Typography."}
                </p>
                <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)] mb-8">
                  <span className="font-medium text-[var(--foreground)]">
                    {FEATURED_POST?.author ?? "Jordan Mercer"}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                  <span>{FEATURED_POST?.date ?? "May 28, 2025"}</span>
                  <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                  <span>{FEATURED_POST?.readTime ?? "11 min read"}</span>
                </div>
                <Link
                  href={`/posts/${FEATURED_POST?.slug ?? "how-i-built-a-static-blog-with-nextjs-14-and-mdx"}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition-all duration-300 hover:opacity-90 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  Read the post <ArrowRight size={14} />
                </Link>
              </div>
              <div className="order-1 md:order-2 rounded-2xl overflow-hidden border border-[var(--border)] shadow-[0_2px_4px_rgba(0,0,0,0.06),0_12px_32px_-8px_rgba(0,0,0,0.12)] aspect-[4/3] bg-[var(--muted)]">
                <img
                  src={FEATURED_POST?.image ?? "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/59d85973383340f489b9c15442cba8b1.webp"}
                  alt={FEATURED_POST?.title ?? "Featured post"}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* ── Testimonials ── */}
      <Reveal>
        <section
          id="about"
          className="border-t border-[var(--border)] bg-[var(--card)] px-6 py-20 md:py-28"
        >
          <div className="mx-auto max-w-5xl">
            <div className="text-center max-w-xl mx-auto mb-14">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)] mb-2">
                From the community
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">
                Writers who switched to plain text
              </h2>
            </div>

            <motion.div
              className="grid gap-6 md:grid-cols-3"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
            >
              {TESTIMONIALS.map((t, i) => (
                <motion.div
                  key={t.name}
                  variants={fadeInUp}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  <div className="flex gap-0.5 mb-4">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} size={13} className="fill-[var(--accent)] text-[var(--accent)]" />
                    ))}
                  </div>
                  <p className="text-sm text-[var(--foreground)] leading-relaxed mb-5">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div>
                    <p className="text-sm font-semibold text-[var(--foreground)]">{t.name}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">{t.role}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>
      </Reveal>

      {/* ── CTA ── */}
      <Reveal>
        <section
          id="contact"
          className="border-t border-[var(--border)] px-6 py-20 md:py-28"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)] mb-4">
              Get started
            </p>
            <h2 className="text-4xl font-bold tracking-tight text-[var(--foreground)] mb-5 text-balance">
              Your first post is one file away
            </h2>
            <p className="text-[var(--muted-foreground)] leading-relaxed mb-10 text-pretty">
              Open the editor, write in Markdown, and publish. No CMS dashboard to configure, no theme to wrestle with. Just text that becomes a well-formatted post.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/write"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-7 py-3.5 text-sm font-semibold text-[var(--accent-foreground)] shadow-[0_1px_2px_rgba(0,0,0,0.06),0_4px_16px_-4px_rgba(0,0,0,0.14)] transition-all duration-300 hover:opacity-90 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <Edit3 size={15} />
                Open the editor
              </Link>
              <Link
                href="/tags/technology"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-7 py-3.5 text-sm font-semibold text-[var(--foreground)] transition-all duration-300 hover:border-[var(--accent)]/40 hover:bg-[var(--accent)]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <BookOpen size={15} />
                Read the archive
              </Link>
            </div>
          </div>
        </section>
      </Reveal>
    </main>
  );
}