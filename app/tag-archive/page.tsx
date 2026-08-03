"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Search, Tag, ArrowRight, Hash, TrendingUp, BookOpen, Filter } from 'lucide-react';
import { Reveal } from "@/components/Reveal";
import { staggerContainer, fadeInUp } from "@/lib/motion";
import { ALL_TAGS, MOCK_POSTS, type Post } from "@/lib/data";

const TAG_COLORS: Record<string, string> = {
  Technology: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  Writing: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  "Open Source": "bg-green-500/10 text-green-600 border-green-500/20",
  Design: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  Performance: "bg-red-500/10 text-red-600 border-red-500/20",
  Tooling: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",
  Code: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
  Typography: "bg-rose-500/10 text-rose-600 border-rose-500/20",
  UX: "bg-violet-500/10 text-violet-600 border-violet-500/20",
  Accessibility: "bg-teal-500/10 text-teal-600 border-teal-500/20",
  MDX: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  React: "bg-sky-500/10 text-sky-600 border-sky-500/20",
  "Next.js": "bg-slate-500/10 text-slate-600 border-slate-500/20",
  JavaScript: "bg-yellow-500/10 text-yellow-700 border-yellow-500/20",
  "Node.js": "bg-lime-500/10 text-lime-700 border-lime-500/20",
  Workflow: "bg-fuchsia-500/10 text-fuchsia-600 border-fuchsia-500/20",
  "Dark Mode": "bg-zinc-500/10 text-zinc-600 border-zinc-500/20",
  Career: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
};

const DEFAULT_COLOR = "bg-[var(--brand-accent)]/10 text-[var(--brand-accent)] border-[var(--brand-accent)]/20";

function getTagColor(tag: string): string {
  return TAG_COLORS[tag] ?? DEFAULT_COLOR;
}

interface TagStat {
  name: string;
  count: number;
  posts: Post[];
}

export default function TagArchivePage() {
  const t = useTranslations();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"alpha" | "count">("count");

  const tagStats = useMemo<TagStat[]>(() => {
    return ALL_TAGS.map((tag) => {
      const posts = MOCK_POSTS.filter((p) => p.tags.includes(tag));
      return { name: tag, count: posts.length, posts };
    });
  }, []);

  const filtered = useMemo(() => {
    let result = tagStats.filter((t) =>
      t.name.toLowerCase().includes(search.toLowerCase())
    );
    if (sortBy === "alpha") {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    } else {
      result = [...result].sort((a, b) => b.count - a.count);
    }
    return result;
  }, [tagStats, search, sortBy]);

  const totalPosts = MOCK_POSTS.length;
  const totalTags = ALL_TAGS.length;
  const topTags = [...tagStats].sort((a, b) => b.count - a.count).slice(0, 5);

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Hero */}
      <Reveal>
        <section className="relative border-b border-[var(--border)] bg-[var(--card)] overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 right-0 w-[480px] h-[480px] rounded-full bg-[var(--brand-accent)]/5 blur-3xl translate-x-1/3 -translate-y-1/3" />
            <div className="absolute bottom-0 left-0 w-[320px] h-[320px] rounded-full bg-[var(--brand-accent)]/4 blur-2xl -translate-x-1/4 translate-y-1/4" />
          </div>
          <div className="relative max-w-5xl mx-auto px-6 py-20 md:py-28">
            <div className="flex items-center gap-2 mb-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--brand-accent)]/10 text-[var(--brand-accent)] border border-[var(--brand-accent)]/20">
                <Hash className="h-3 w-3" aria-hidden="true" />
                {t("tagArchive.badge")}
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-[var(--foreground)] mb-4 text-balance">
              {t("tagArchive.heading")}
            </h1>
            <p className="text-lg text-[var(--muted-foreground)] max-w-xl leading-relaxed text-pretty">
              {t("tagArchive.subheading")}
            </p>

            {/* Stats row */}
            <div className="flex flex-wrap gap-6 mt-10">
              <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                <BookOpen className="h-4 w-4 text-[var(--brand-accent)]" aria-hidden="true" />
                <span>
                  <strong className="text-[var(--foreground)] font-semibold">{totalPosts}</strong>{" "}
                  {t("tagArchive.statPosts")}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                <Tag className="h-4 w-4 text-[var(--brand-accent)]" aria-hidden="true" />
                <span>
                  <strong className="text-[var(--foreground)] font-semibold">{totalTags}</strong>{" "}
                  {t("tagArchive.statTags")}
                </span>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      <div className="max-w-5xl mx-auto px-6 py-14 md:py-20 space-y-16">
        {/* Trending tags */}
        <Reveal>
          <section aria-labelledby="trending-heading">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="h-5 w-5 text-[var(--brand-accent)]" aria-hidden="true" />
              <h2 id="trending-heading" className="text-xl font-semibold text-[var(--foreground)]">
                {t("tagArchive.trendingHeading")}
              </h2>
            </div>
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
            >
              {topTags.map((tag, i) => (
                <motion.div key={tag.name} variants={fadeInUp}>
                  <Link
                    href={`/tags/${tag.name.toLowerCase().replace(/\s+/g, "-")}`}
                    className="group flex items-center justify-between p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-[var(--brand-accent)]/40 hover:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] transition-all duration-300"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-lg text-xs font-bold border ${getTagColor(tag.name)}`}
                        aria-hidden="true"
                      >
                        {i + 1}
                      </span>
                      <span className="font-medium text-[var(--foreground)] group-hover:text-[var(--brand-accent)] transition-colors duration-200">
                        {tag.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-[var(--muted-foreground)]">
                        {tag.count} {tag.count === 1 ? t("tagArchive.post") : t("tagArchive.posts")}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-[var(--muted-foreground)] group-hover:text-[var(--brand-accent)] group-hover:translate-x-0.5 transition-all duration-200"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </section>
        </Reveal>

        {/* Search + Sort controls */}
        <Reveal>
          <section aria-labelledby="all-tags-heading">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <h2 id="all-tags-heading" className="text-xl font-semibold text-[var(--foreground)]">
                {t("tagArchive.allTagsHeading")}
              </h2>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t("tagArchive.searchPlaceholder")}
                    aria-label={t("tagArchive.searchLabel")}
                    className="pl-9 pr-4 py-2 text-sm rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/40 focus:border-[var(--brand-accent)] transition-all duration-200 w-48"
                  />
                </div>
                <div className="flex items-center gap-1 p-1 rounded-lg border border-[var(--border)] bg-[var(--card)]">
                  <button
                    onClick={() => setSortBy("count")}
                    aria-pressed={sortBy === "count"}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
                      sortBy === "count"
                        ? "bg-[var(--brand-accent)] text-white shadow-sm"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    <TrendingUp className="h-3 w-3" aria-hidden="true" />
                    {t("tagArchive.sortCount")}
                  </button>
                  <button
                    onClick={() => setSortBy("alpha")}
                    aria-pressed={sortBy === "alpha"}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
                      sortBy === "alpha"
                        ? "bg-[var(--brand-accent)] text-white shadow-sm"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    <Filter className="h-3 w-3" aria-hidden="true" />
                    {t("tagArchive.sortAlpha")}
                  </button>
                </div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Hash className="h-10 w-10 text-[var(--muted-foreground)]/40 mb-4" aria-hidden="true" />
                <p className="text-[var(--muted-foreground)] text-sm">{t("tagArchive.noResults")}</p>
              </div>
            ) : (
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
              >
                {filtered.map((tag) => (
                  <motion.div key={tag.name} variants={fadeInUp}>
                    <Link
                      href={`/tags/${tag.name.toLowerCase().replace(/\s+/g, "-")}`}
                      className="group flex items-center justify-between p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-[var(--brand-accent)]/30 hover:shadow-[0_2px_12px_-2px_rgba(0,0,0,0.06)] transition-all duration-300"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border ${getTagColor(tag.name)}`}
                        >
                          <Hash className="h-3 w-3" aria-hidden="true" />
                          {tag.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-[var(--muted-foreground)]">
                          {tag.count}
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5 text-[var(--muted-foreground)] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-200"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </section>
        </Reveal>

        {/* Recent posts per top tag */}
        <Reveal>
          <section aria-labelledby="by-tag-heading">
            <h2 id="by-tag-heading" className="text-xl font-semibold text-[var(--foreground)] mb-8">
              {t("tagArchive.byTagHeading")}
            </h2>
            <div className="space-y-10">
              {topTags.filter((tg) => tg.posts.length > 0).map((tag, tIdx) => (
                <Reveal key={tag.name} delay={tIdx * 0.06}>
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <Link
                        href={`/tags/${tag.name.toLowerCase().replace(/\s+/g, "-")}`}
                        className="group flex items-center gap-2"
                      >
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border ${getTagColor(tag.name)}`}
                        >
                          <Hash className="h-3.5 w-3.5" aria-hidden="true" />
                          {tag.name}
                        </span>
                        <ArrowRight
                          className="h-4 w-4 text-[var(--muted-foreground)] group-hover:text-[var(--brand-accent)] group-hover:translate-x-0.5 transition-all duration-200"
                          aria-hidden="true"
                        />
                      </Link>
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {tag.count} {tag.count === 1 ? t("tagArchive.post") : t("tagArchive.posts")}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {tag.posts.slice(0, 2).map((post) => (
                        <Link
                          key={post.slug}
                          href={`/posts/${post.slug}`}
                          className="group flex flex-col gap-2 p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-[var(--brand-accent)]/30 hover:shadow-[0_4px_16px_-4px_rgba(0,0,0,0.08)] transition-all duration-300"
                        >
                          <h3 className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--brand-accent)] transition-colors duration-200 leading-snug line-clamp-2">
                            {post.title}
                          </h3>
                          <p className="text-xs text-[var(--muted-foreground)] line-clamp-2 leading-relaxed">
                            {post.excerpt}
                          </p>
                          <div className="flex items-center gap-3 mt-auto pt-1">
                            <span className="text-xs text-[var(--muted-foreground)]">{post.date}</span>
                            <span className="text-xs text-[var(--muted-foreground)]">{post.readTime}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>
        </Reveal>

        {/* CTA */}
        <Reveal>
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-10 md:p-14 text-center relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-[var(--brand-accent)]/6 blur-3xl rounded-full" />
            </div>
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--brand-accent)]/10 text-[var(--brand-accent)] border border-[var(--brand-accent)]/20 mb-5">
                <BookOpen className="h-3 w-3" aria-hidden="true" />
                {t("tagArchive.ctaBadge")}
              </span>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--foreground)] mb-3 text-balance">
                {t("tagArchive.ctaHeading")}
              </h2>
              <p className="text-[var(--muted-foreground)] max-w-md mx-auto mb-8 leading-relaxed text-pretty">
                {t("tagArchive.ctaBody")}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/write"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--brand-accent)] text-white text-sm font-medium hover:opacity-90 hover:shadow-[0_4px_16px_-4px_rgba(0,0,0,0.2)] transition-all duration-200"
                >
                  {t("tagArchive.ctaWrite")}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] text-sm font-medium hover:border-[var(--brand-accent)]/40 transition-all duration-200"
                >
                  {t("tagArchive.ctaBrowse")}
                </Link>
              </div>
            </div>
          </section>
        </Reveal>
      </div>
    </main>
  );
}