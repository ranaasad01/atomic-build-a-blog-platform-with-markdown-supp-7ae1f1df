"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Search, Tag, Clock, ArrowRight, TrendingUp, BookOpen, Rss, ChevronDown } from 'lucide-react';
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/Reveal";
import { staggerContainer, fadeInUp, scaleIn } from "@/lib/motion";
import { MOCK_POSTS, ALL_TAGS, BLOG_NAME, BLOG_TAGLINE, type Post } from "@/lib/data";

const FILTER_TAGS = ["All", "Technology", "Writing", "Design", "Performance", "MDX", "React", "Next.js", "Accessibility"];

const TRENDING_POSTS = MOCK_POSTS.slice(0, 3);
const FEATURED = MOCK_POSTS.find((p) => p.featured) ?? MOCK_POSTS[0];
const RECENT_POSTS = MOCK_POSTS.slice(1);

export default function HomePostFeedPage() {
  const t = useTranslations();
  const [activeTag, setActiveTag] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(6);

  const filteredPosts = useMemo(() => {
    let posts = MOCK_POSTS;
    if (activeTag !== "All") {
      posts = posts.filter((p) => p.tags.includes(activeTag));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }
    return posts;
  }, [activeTag, searchQuery]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredPosts.length;

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Hero Banner */}
      <Reveal>
        <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--card)] py-20 md:py-28">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,var(--brand-glow),transparent)]" />
          <div className="relative mx-auto max-w-4xl px-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-1.5 text-xs font-medium text-[var(--muted-foreground)]"
            >
              <Rss className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
              {t("feed.badge")}
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: "easeOut", delay: 0.08 }}
              className="mb-4 text-4xl font-bold tracking-tight text-[var(--foreground)] md:text-5xl lg:text-6xl"
            >
              {t("feed.hero.title")}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: "easeOut", delay: 0.14 }}
              className="mx-auto max-w-xl text-base leading-relaxed text-[var(--muted-foreground)] md:text-lg"
            >
              {t("feed.hero.subtitle")}
            </motion.p>

            {/* Search */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: "easeOut", delay: 0.2 }}
              className="mx-auto mt-8 max-w-lg"
            >
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(6);
                  }}
                  placeholder={t("feed.search.placeholder")}
                  aria-label={t("feed.search.ariaLabel")}
                  className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] py-3 pl-11 pr-5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/40 transition-all duration-200"
                />
              </div>
            </motion.div>
          </div>
        </section>
      </Reveal>

      <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_320px]">
          {/* Main Feed */}
          <div>
            {/* Tag Filter */}
            <Reveal>
              <div className="mb-8 flex flex-wrap gap-2">
                {FILTER_TAGS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => {
                      setActiveTag(tag);
                      setVisibleCount(6);
                    }}
                    aria-pressed={activeTag === tag}
                    className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]/50 ${
                      activeTag === tag
                        ? "border-[var(--brand-accent)] bg-[var(--brand-accent)] text-[var(--brand-accent-fg)]"
                        : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:border-[var(--brand-accent)]/50 hover:text-[var(--foreground)]"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </Reveal>

            {/* Results count */}
            {(searchQuery || activeTag !== "All") && (
              <Reveal>
                <p className="mb-6 text-sm text-[var(--muted-foreground)]">
                  {filteredPosts.length === 0
                    ? t("feed.results.none")
                    : t("feed.results.count", { count: filteredPosts.length })}
                </p>
              </Reveal>
            )}

            {/* Featured Post (only when no filter active) */}
            {activeTag === "All" && !searchQuery && (
              <Reveal className="mb-10">
                <Link
                  href={`/posts/${FEATURED.slug}`}
                  className="group block overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.10)] transition-all duration-300 hover:shadow-[0_4px_32px_-8px_rgba(0,0,0,0.18)] hover:-translate-y-0.5 md:flex"
                >
                  {FEATURED.image && (
                    <div className="relative h-52 shrink-0 overflow-hidden md:h-auto md:w-80">
                      <img
                        src={FEATURED.image}
                        alt={FEATURED.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent md:bg-gradient-to-r" />
                    </div>
                  )}
                  <div className="flex flex-col justify-between p-6 md:p-8">
                    <div>
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[var(--brand-accent)] px-3 py-0.5 text-xs font-semibold text-[var(--brand-accent-fg)]">
                          {t("feed.featured.label")}
                        </span>
                        {FEATURED.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-0.5 text-xs text-[var(--muted-foreground)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h2 className="mb-3 text-xl font-bold leading-snug tracking-tight text-[var(--foreground)] group-hover:text-[var(--brand-accent)] transition-colors duration-200 md:text-2xl">
                        {FEATURED.title}
                      </h2>
                      <p className="text-sm leading-relaxed text-[var(--muted-foreground)] line-clamp-3">
                        {FEATURED.excerpt}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center justify-between">
                      <div className="flex items-center gap-3 text-xs text-[var(--muted-foreground)]">
                        <span>{FEATURED.author}</span>
                        <span className="h-1 w-1 rounded-full bg-[var(--muted-foreground)]" />
                        <span>{FEATURED.date}</span>
                        <span className="h-1 w-1 rounded-full bg-[var(--muted-foreground)]" />
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {FEATURED.readTime}
                        </span>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[var(--brand-accent)] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              </Reveal>
            )}

            {/* Post Grid */}
            {filteredPosts.length === 0 ? (
              <Reveal>
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] py-20 text-center">
                  <BookOpen className="mb-4 h-10 w-10 text-[var(--muted-foreground)]" aria-hidden="true" />
                  <p className="text-base font-medium text-[var(--foreground)]">{t("feed.empty.title")}</p>
                  <p className="mt-1 text-sm text-[var(--muted-foreground)]">{t("feed.empty.subtitle")}</p>
                  <button
                    onClick={() => {
                      setActiveTag("All");
                      setSearchQuery("");
                    }}
                    className="mt-5 rounded-full border border-[var(--border)] bg-[var(--card)] px-5 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--background)] transition-colors duration-200"
                  >
                    {t("feed.empty.reset")}
                  </button>
                </div>
              </Reveal>
            ) : (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 gap-6 sm:grid-cols-2"
              >
                {visiblePosts.map((post, i) => (
                  <PostCard key={post.slug} post={post} index={i} t={t} />
                ))}
              </motion.div>
            )}

            {/* Load More */}
            {hasMore && (
              <Reveal className="mt-10 flex justify-center">
                <button
                  onClick={() => setVisibleCount((c) => c + 6)}
                  className="group flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-6 py-2.5 text-sm font-medium text-[var(--foreground)] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-[var(--background)] transition-all duration-200"
                >
                  <ChevronDown className="h-4 w-4 text-[var(--muted-foreground)] transition-transform duration-200 group-hover:translate-y-0.5" aria-hidden="true" />
                  {t("feed.loadMore")}
                </button>
              </Reveal>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-8">
            {/* Trending */}
            <Reveal>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_16px_-4px_rgba(0,0,0,0.08)]">
                <div className="mb-5 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-[var(--brand-accent)]" aria-hidden="true" />
                  <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--foreground)]">
                    {t("feed.sidebar.trending")}
                  </h2>
                </div>
                <ol className="space-y-5">
                  {TRENDING_POSTS.map((post, i) => (
                    <li key={post.slug}>
                      <Link
                        href={`/posts/${post.slug}`}
                        className="group flex gap-4"
                      >
                        <span className="mt-0.5 shrink-0 text-2xl font-bold tabular-nums text-[var(--border)] transition-colors duration-200 group-hover:text-[var(--brand-accent)]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <p className="text-sm font-medium leading-snug text-[var(--foreground)] group-hover:text-[var(--brand-accent)] transition-colors duration-200 line-clamp-2">
                            {post.title}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {post.readTime}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>

            {/* All Tags */}
            <Reveal delay={0.08}>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_16px_-4px_rgba(0,0,0,0.08)]">
                <div className="mb-5 flex items-center gap-2">
                  <Tag className="h-4 w-4 text-[var(--brand-accent)]" aria-hidden="true" />
                  <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--foreground)]">
                    {t("feed.sidebar.allTags")}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ALL_TAGS.map((tag) => (
                    <Link
                      key={tag}
                      href={`/tags/${tag.toLowerCase().replace(/\s+/g, "-")}`}
                      className="rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1 text-xs text-[var(--muted-foreground)] transition-all duration-200 hover:border-[var(--brand-accent)]/50 hover:text-[var(--foreground)]"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Newsletter CTA */}
            <Reveal delay={0.16}>
              <div className="relative overflow-hidden rounded-2xl border border-[var(--brand-accent)]/20 bg-[var(--card)] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_16px_-4px_rgba(0,0,0,0.08)]">
                <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[var(--brand-accent)]/10 blur-2xl" />
                <BookOpen className="mb-3 h-6 w-6 text-[var(--brand-accent)]" aria-hidden="true" />
                <h2 className="mb-1 text-sm font-semibold text-[var(--foreground)]">
                  {t("feed.newsletter.title")}
                </h2>
                <p className="mb-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
                  {t("feed.newsletter.body")}
                </p>
                <Link
                  href="/write"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-accent)] px-4 py-2.5 text-xs font-semibold text-[var(--brand-accent-fg)] transition-all duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]/50"
                >
                  {t("feed.newsletter.cta")}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </aside>
        </div>
      </div>
    </main>
  );
}

interface PostCardProps {
  post: Post;
  index: number;
  t: ReturnType<typeof useTranslations>;
}

function PostCard({ post, index, t }: PostCardProps) {
  return (
    <motion.article
      variants={fadeInUp}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_16px_-4px_rgba(0,0,0,0.08)] transition-all duration-300 hover:shadow-[0_4px_32px_-8px_rgba(0,0,0,0.16)] hover:-translate-y-0.5"
    >
      {post.image && (
        <Link href={`/posts/${post.slug}`} tabIndex={-1} aria-hidden="true">
          <div className="relative h-44 overflow-hidden">
            <img
              src={post.image}
              alt={post.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
        </Link>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {post.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-0.5 text-xs text-[var(--muted-foreground)]"
            >
              {tag}
            </span>
          ))}
        </div>
        <Link href={`/posts/${post.slug}`} className="flex-1">
          <h3 className="mb-2 text-base font-semibold leading-snug tracking-tight text-[var(--foreground)] group-hover:text-[var(--brand-accent)] transition-colors duration-200 line-clamp-2">
            {post.title}
          </h3>
          <p className="text-sm leading-relaxed text-[var(--muted-foreground)] line-clamp-3">
            {post.excerpt}
          </p>
        </Link>
        <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-4">
          <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
            <span className="font-medium text-[var(--foreground)]">{post.author}</span>
            <span className="h-1 w-1 rounded-full bg-[var(--muted-foreground)]" />
            <span>{post.date}</span>
          </div>
          <span className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {post.readTime}
          </span>
        </div>
      </div>
    </motion.article>
  );
}