"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Tag, Search, ArrowRight, Clock, Calendar, TrendingUp, Cpu, Globe, Code2, Layers, Zap, BookOpen } from 'lucide-react';
import { Reveal } from "@/components/Reveal";
import { staggerContainer, fadeInUp } from "@/lib/motion";
import { MOCK_POSTS, ALL_TAGS, type Post } from "@/lib/data";

const TECH_TAGS = [
  "Technology",
  "Next.js",
  "React",
  "JavaScript",
  "Node.js",
  "MDX",
  "Performance",
  "Tooling",
  "Code",
  "Open Source",
];

const TECH_POSTS: Post[] = MOCK_POSTS.filter((p) =>
  p.tags.some((t) =>
    TECH_TAGS.map((tt) => tt.toLowerCase()).includes(t.toLowerCase())
  )
);

const SUPPLEMENTAL_POSTS: Post[] = [
  {
    slug: "understanding-react-server-components",
    title: "Understanding React Server Components: A Practical Guide",
    excerpt:
      "Server Components change how we think about data fetching and rendering. This guide walks through the mental model with real examples.",
    author: "Jordan Mercer",
    date: "June 18, 2025",
    readTime: "10 min read",
    tags: ["React", "Next.js", "Performance"],
    image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/66c444a3e9f6497581c0af1a5d428fc8.png",
  },
  {
    slug: "node-js-streams-for-large-file-processing",
    title: "Node.js Streams for Large File Processing",
    excerpt:
      "When you need to process gigabytes of data without blowing up memory, streams are your best friend. Here's how to use them effectively.",
    author: "Priya Sundaram",
    date: "June 20, 2025",
    readTime: "8 min read",
    tags: ["Node.js", "Performance", "Code"],
    image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/c409457111eb4b9088d97019a5cb0f94.png",
  },
  {
    slug: "open-source-contribution-guide-for-beginners",
    title: "Your First Open Source Contribution: A No-Nonsense Guide",
    excerpt:
      "Contributing to open source is less intimidating than it looks. This guide covers finding good first issues, writing clean PRs, and getting merged.",
    author: "Anika Osei",
    date: "June 22, 2025",
    readTime: "7 min read",
    tags: ["Open Source", "Workflow", "Career"],
    image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/f8b1599b28e44eaaad2e1744548860c6.png",
  },
  {
    slug: "javascript-performance-profiling-chrome-devtools",
    title: "JavaScript Performance Profiling With Chrome DevTools",
    excerpt:
      "Most performance problems are invisible until you profile them. Learn to read flame charts, spot long tasks, and fix the real bottlenecks.",
    author: "Jordan Mercer",
    date: "June 25, 2025",
    readTime: "12 min read",
    tags: ["JavaScript", "Performance", "Tooling"],
    image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/092715e7136445e49bf46bb9105b0341.png",
  },
  {
    slug: "building-a-cli-tool-with-typescript",
    title: "Building a CLI Tool With TypeScript From Scratch",
    excerpt:
      "TypeScript isn't just for the browser. This walkthrough covers argument parsing, file I/O, colored output, and publishing to npm.",
    author: "Priya Sundaram",
    date: "June 28, 2025",
    readTime: "9 min read",
    tags: ["TypeScript", "Node.js", "Tooling"],
    image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/e3713af72ec0433289b2a12cb50786b2.jpg",
  },
  {
    slug: "web-components-in-2025",
    title: "Web Components in 2025: Are They Finally Ready?",
    excerpt:
      "Custom elements, shadow DOM, and HTML templates have matured. We look at the current state of Web Components and where they fit alongside React.",
    author: "Anika Osei",
    date: "July 1, 2025",
    readTime: "6 min read",
    tags: ["JavaScript", "Code", "Technology"],
    image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/64ec11f89968441b923b93352464565d.png",
  },
];

const ALL_TECH_POSTS: Post[] = [
  ...TECH_POSTS,
  ...SUPPLEMENTAL_POSTS.filter(
    (sp) => !TECH_POSTS.some((tp) => tp.slug === sp.slug)
  ),
];

const SUBTAG_FILTERS = [
  "All",
  "React",
  "Next.js",
  "JavaScript",
  "Node.js",
  "Performance",
  "Tooling",
  "Open Source",
  "Code",
  "MDX",
];

const TECH_STATS = [
  { icon: BookOpen, value: String(ALL_TECH_POSTS.length), label: "Articles" },
  { icon: TrendingUp, value: "4", label: "Contributors" },
  { icon: Zap, value: "8", label: "Sub-topics" },
  { icon: Globe, value: "2025", label: "Latest year" },
];

const FEATURED_TECH_POST = ALL_TECH_POSTS[0];

function PostCard({ post, index }: { post: Post; index: number }) {
  return (
    <Reveal delay={index * 0.06}>
      <motion.article
        whileHover={{ y: -3 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="group bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_16px_-4px_rgba(0,0,0,0.08)] hover:shadow-[0_2px_4px_rgba(0,0,0,0.06),0_12px_32px_-8px_rgba(0,0,0,0.14)] transition-shadow duration-300"
      >
        {post.image && (
          <div className="relative h-44 overflow-hidden bg-[var(--muted)]">
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
        )}
        <div className="p-5">
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.tags.slice(0, 2).map((tag) => (
              <Link
                key={tag}
                href={`/tags/${tag.toLowerCase().replace(/\s+/g, "-")}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20 transition-colors"
              >
                <Tag className="h-2.5 w-2.5" aria-hidden="true" />
                {tag}
              </Link>
            ))}
          </div>
          <h3 className="text-base font-semibold text-[var(--foreground)] leading-snug mb-2 group-hover:text-[var(--accent)] transition-colors line-clamp-2">
            <Link href={`/posts/${post.slug}`}>{post.title}</Link>
          </h3>
          <p className="text-sm text-[var(--muted-foreground)] leading-relaxed line-clamp-2 mb-4">
            {post.excerpt}
          </p>
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                {post.date}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {post.readTime}
              </span>
            </div>
            <Link
              href={`/posts/${post.slug}`}
              className="flex items-center gap-1 text-[var(--accent)] font-medium hover:gap-2 transition-all duration-200"
              aria-label={`Read ${post.title}`}
            >
              Read
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </motion.article>
    </Reveal>
  );
}

export default function TagsTechnologyPage() {
  const t = useTranslations();
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPosts = useMemo(() => {
    let posts = ALL_TECH_POSTS;
    if (activeFilter !== "All") {
      posts = posts.filter((p) =>
        p.tags.some((t) => t.toLowerCase() === activeFilter.toLowerCase())
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return posts;
  }, [activeFilter, searchQuery]);

  const relatedTags = ALL_TAGS.filter(
    (tag) => !TECH_TAGS.includes(tag) && tag !== "Technology"
  ).slice(0, 8);

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Hero */}
      <section className="relative border-b border-[var(--border)] bg-gradient-to-br from-[var(--background)] via-[var(--muted)]/30 to-[var(--background)] overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[var(--accent)]/5 blur-3xl translate-x-1/3 -translate-y-1/3" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-[var(--accent)]/4 blur-2xl -translate-x-1/4 translate-y-1/4" />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <Reveal>
            <div className="flex items-center gap-2 mb-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                <Cpu className="h-3 w-3" aria-hidden="true" />
                {t("tagsTech.badge")}
              </span>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[var(--foreground)] mb-4 text-balance">
              {t("tagsTech.heading")}
            </h1>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="text-lg text-[var(--muted-foreground)] max-w-2xl leading-relaxed mb-10 text-pretty">
              {t("tagsTech.subheading")}
            </p>
          </Reveal>
          {/* Stats row */}
          <Reveal delay={0.2}>
            <div className="flex flex-wrap gap-6">
              {TECH_STATS.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="flex items-center gap-2">
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--accent)]/10">
                      <Icon className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="text-lg font-bold text-[var(--foreground)]">{stat.value}</span>
                      <span className="text-sm text-[var(--muted-foreground)] ml-1">{stat.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Featured post */}
      {FEATURED_TECH_POST && (
        <Reveal>
          <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-center gap-2 mb-6">
              <Layers className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span className="text-sm font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">
                {t("tagsTech.featuredLabel")}
              </span>
            </div>
            <motion.article
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2 }}
              className="group grid md:grid-cols-2 gap-0 bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-[0_2px_4px_rgba(0,0,0,0.04),0_8px_32px_-8px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_8px_rgba(0,0,0,0.06),0_20px_48px_-12px_rgba(0,0,0,0.16)] transition-shadow duration-300"
            >
              {FEATURED_TECH_POST.image && (
                <div className="relative h-56 md:h-auto overflow-hidden bg-[var(--muted)]">
                  <img
                    src={FEATURED_TECH_POST.image}
                    alt={FEATURED_TECH_POST.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/10" />
                </div>
              )}
              <div className="p-8 flex flex-col justify-center">
                <div className="flex flex-wrap gap-2 mb-4">
                  {FEATURED_TECH_POST.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/tags/${tag.toLowerCase().replace(/\s+/g, "-")}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20 transition-colors"
                    >
                      <Tag className="h-3 w-3" aria-hidden="true" />
                      {tag}
                    </Link>
                  ))}
                </div>
                <h2 className="text-2xl font-bold text-[var(--foreground)] leading-snug mb-3 group-hover:text-[var(--accent)] transition-colors">
                  <Link href={`/posts/${FEATURED_TECH_POST.slug}`}>
                    {FEATURED_TECH_POST.title}
                  </Link>
                </h2>
                <p className="text-[var(--muted-foreground)] leading-relaxed mb-6">
                  {FEATURED_TECH_POST.excerpt}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-[var(--muted-foreground)]">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {FEATURED_TECH_POST.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {FEATURED_TECH_POST.readTime}
                    </span>
                  </div>
                  <Link
                    href={`/posts/${FEATURED_TECH_POST.slug}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold hover:opacity-90 transition-opacity"
                  >
                    {t("tagsTech.readArticle")}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.article>
          </section>
        </Reveal>
      )}

      {/* Filter + Search bar */}
      <Reveal>
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("tagsTech.searchPlaceholder")}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] transition-colors"
              />
            </div>
            <p className="text-sm text-[var(--muted-foreground)] shrink-0">
              {filteredPosts.length} {t("tagsTech.articlesCount")}
            </p>
          </div>
          {/* Sub-tag filters */}
          <div className="flex flex-wrap gap-2">
            {SUBTAG_FILTERS.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                  activeFilter === filter
                    ? "bg-[var(--accent)] text-white shadow-sm"
                    : "bg-[var(--muted)] text-[var(--muted-foreground)] hover:bg-[var(--accent)]/10 hover:text-[var(--accent)]"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Post grid */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {filteredPosts.length > 0 ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredPosts.map((post, i) => (
              <PostCard key={post.slug} post={post} index={i} />
            ))}
          </motion.div>
        ) : (
          <Reveal>
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[var(--muted)] flex items-center justify-center mb-4">
                <Code2 className="h-8 w-8 text-[var(--muted-foreground)]" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
                {t("tagsTech.emptyHeading")}
              </h3>
              <p className="text-[var(--muted-foreground)] text-sm max-w-xs">
                {t("tagsTech.emptyBody")}
              </p>
              <button
                onClick={() => { setActiveFilter("All"); setSearchQuery(""); }}
                className="mt-5 px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                {t("tagsTech.clearFilters")}
              </button>
            </div>
          </Reveal>
        )}
      </section>

      {/* Related tags */}
      <Reveal>
        <section className="border-t border-[var(--border)] bg-[var(--muted)]/30">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="flex items-center gap-2 mb-6">
              <Tag className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[var(--foreground)]">
                {t("tagsTech.relatedTagsHeading")}
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {relatedTags.map((tag) => (
                <Link
                  key={tag}
                  href={`/tags/${tag.toLowerCase().replace(/\s+/g, "-")}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--card)] text-sm font-medium text-[var(--foreground)] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent)]/5 transition-all duration-200"
                >
                  <Tag className="h-3 w-3" aria-hidden="true" />
                  {tag}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* CTA */}
      <Reveal>
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[var(--accent)]/10 via-[var(--accent)]/5 to-transparent border border-[var(--accent)]/20 p-10 text-center">
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-[var(--accent)]/8 blur-3xl translate-x-1/2 -translate-y-1/2 pointer-events-none" />
            <div className="relative">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[var(--accent)]/15 mb-5">
                <Cpu className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--foreground)] mb-3 tracking-tight">
                {t("tagsTech.ctaHeading")}
              </h2>
              <p className="text-[var(--muted-foreground)] max-w-md mx-auto mb-7 leading-relaxed">
                {t("tagsTech.ctaBody")}
              </p>
              <Link
                href="/write"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] text-white font-semibold hover:opacity-90 transition-opacity shadow-[0_2px_8px_rgba(0,0,0,0.12)]"
              >
                {t("tagsTech.ctaButton")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </Reveal>
    </main>
  );
}