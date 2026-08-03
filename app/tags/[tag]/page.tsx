"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Tag, BookOpen, ArrowLeft, ChevronLeft, ChevronRight, Clock, Calendar } from 'lucide-react';
import { Reveal } from "@/components/Reveal";
import { staggerContainer, fadeInUp } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { MOCK_POSTS, ALL_TAGS, type Post } from "@/lib/data";

const POSTS_PER_PAGE = 6;

interface TagPageClientProps {
  tag: string;
}

function TagPageClient({ tag }: TagPageClientProps) {
  const t = useTranslations();
  const decodedTag = decodeURIComponent(tag);

  const matchingPosts = useMemo(
    () =>
      MOCK_POSTS.filter((p) =>
        p.tags.some((t) => t.toLowerCase() === decodedTag.toLowerCase())
      ),
    [decodedTag]
  );

  const relatedTags = useMemo(() => {
    const tagSet = new Set<string>();
    matchingPosts.forEach((p) =>
      p.tags.forEach((t) => {
        if (t.toLowerCase() !== decodedTag.toLowerCase()) tagSet.add(t);
      })
    );
    return Array.from(tagSet).slice(0, 8);
  }, [matchingPosts, decodedTag]);

  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredPosts = useMemo(() => {
    if (activeFilter === "All") return matchingPosts;
    return matchingPosts.filter((p) =>
      p.tags.some((t) => t.toLowerCase() === activeFilter.toLowerCase())
    );
  }, [matchingPosts, activeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const paginatedPosts = filteredPosts.slice(
    (currentPage - 1) * POSTS_PER_PAGE,
    currentPage * POSTS_PER_PAGE
  );

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const filterOptions = ["All", ...relatedTags];

  return (
    <main className="min-h-screen bg-[hsl(var(--background))]">
      {/* Tag Header */}
      <Reveal>
        <section className="border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]">
          <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-1.5 text-sm text-[hsl(var(--muted-foreground))] transition-colors hover:text-[hsl(var(--foreground))]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t("tagArchive.backToHome")}
            </Link>

            <div className="mt-4 flex flex-wrap items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent)]/10 ring-1 ring-[var(--accent)]/20">
                <Tag className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-bold tracking-tight text-[hsl(var(--foreground))] sm:text-4xl">
                    {decodedTag}
                  </h1>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/10 px-3 py-1 text-sm font-semibold text-[var(--accent)] ring-1 ring-[var(--accent)]/20">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("tagArchive.postCount", { count: matchingPosts.length })}
                  </span>
                </div>
                <p className="mt-2 text-base text-[hsl(var(--muted-foreground))] leading-relaxed max-w-xl">
                  {t("tagArchive.headerDescription", { tag: decodedTag })}
                </p>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Related Tags Filter Bar */}
      {relatedTags.length > 0 && (
        <Reveal delay={0.05}>
          <section className="border-b border-[hsl(var(--border))] bg-[hsl(var(--background))] sticky top-0 z-10 backdrop-blur-sm">
            <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6 lg:px-8">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                <span className="shrink-0 text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wider mr-1">
                  {t("tagArchive.filterLabel")}
                </span>
                {filterOptions.map((filter) => (
                  <button
                    key={filter}
                    onClick={() => handleFilterChange(filter)}
                    className={cn(
                      "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium border transition-all duration-200",
                      activeFilter === filter
                        ? "bg-[var(--accent)] text-black border-[var(--accent)] shadow-sm"
                        : "bg-transparent text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))] hover:border-[var(--accent)]/50 hover:text-[hsl(var(--foreground))]"
                    )}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </Reveal>
      )}

      {/* Posts Grid */}
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {paginatedPosts.length === 0 ? (
          <Reveal>
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[hsl(var(--muted))]/50">
                <BookOpen className="h-8 w-8 text-[hsl(var(--muted-foreground))]" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-semibold text-[hsl(var(--foreground))]">
                {t("tagArchive.emptyTitle")}
              </h2>
              <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
                {t("tagArchive.emptyDescription")}
              </p>
              <button
                onClick={() => handleFilterChange("All")}
                className="mt-6 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-black transition-opacity hover:opacity-90"
              >
                {t("tagArchive.clearFilter")}
              </button>
            </div>
          </Reveal>
        ) : (
          <motion.div
            key={`${activeFilter}-${currentPage}`}
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {paginatedPosts.map((post) => (
              <PostCard key={post.slug} post={post} t={t} />
            ))}
          </motion.div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <Reveal delay={0.1}>
            <div className="mt-12 flex items-center justify-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                aria-label={t("tagArchive.prevPage")}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200",
                  currentPage === 1
                    ? "border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] opacity-40 cursor-not-allowed"
                    : "border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                )}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  aria-label={t("tagArchive.goToPage", { page })}
                  aria-current={currentPage === page ? "page" : undefined}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border text-sm font-medium transition-all duration-200",
                    currentPage === page
                      ? "bg-[var(--accent)] border-[var(--accent)] text-black shadow-sm"
                      : "border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-[var(--accent)]/50 hover:text-[hsl(var(--foreground))]"
                  )}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                aria-label={t("tagArchive.nextPage")}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200",
                  currentPage === totalPages
                    ? "border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] opacity-40 cursor-not-allowed"
                    : "border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                )}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </Reveal>
        )}
      </section>

      {/* All Tags CTA */}
      <Reveal delay={0.1}>
        <section className="border-t border-[hsl(var(--border))] bg-[hsl(var(--card))]">
          <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-[hsl(var(--foreground))]">
                  {t("tagArchive.exploreTitle")}
                </h2>
                <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
                  {t("tagArchive.exploreDescription")}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {ALL_TAGS.slice(0, 6).map((tagName) => (
                  <Link
                    key={tagName}
                    href={`/tags/${encodeURIComponent(tagName)}`}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium border transition-all duration-200",
                      tagName.toLowerCase() === decodedTag.toLowerCase()
                        ? "bg-[var(--accent)] border-[var(--accent)] text-black"
                        : "border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-[var(--accent)]/50 hover:text-[hsl(var(--foreground))] bg-transparent"
                    )}
                  >
                    {tagName}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      </Reveal>
    </main>
  );
}

interface PostCardProps {
  post: Post;
  t: ReturnType<typeof useTranslations>;
}

function PostCard({ post, t }: PostCardProps) {
  return (
    <motion.article
      variants={fadeInUp}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_16px_-4px_rgba(0,0,0,0.08)] transition-shadow duration-300 hover:shadow-[0_2px_4px_rgba(0,0,0,0.06),0_12px_32px_-8px_rgba(0,0,0,0.14)]"
    >
      {post.image && (
        <Link href={`/posts/${post.slug}`} tabIndex={-1} aria-hidden="true">
          <div className="relative h-44 w-full overflow-hidden bg-[hsl(var(--muted))]">
            <img
              src={post.image}
              alt={post.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        </Link>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {post.tags.slice(0, 2).map((tag) => (
            <Link
              key={tag}
              href={`/tags/${encodeURIComponent(tag)}`}
              className="rounded-full bg-[var(--accent)]/10 px-2.5 py-0.5 text-xs font-medium text-[var(--accent)] ring-1 ring-[var(--accent)]/20 transition-colors hover:bg-[var(--accent)]/20"
            >
              {tag}
            </Link>
          ))}
        </div>

        <Link href={`/posts/${post.slug}`} className="group/title flex-1">
          <h3 className="text-base font-semibold leading-snug text-[hsl(var(--foreground))] transition-colors group-hover/title:text-[var(--accent)] line-clamp-2">
            {post.title}
          </h3>
        </Link>

        <p className="mt-2 text-sm leading-relaxed text-[hsl(var(--muted-foreground))] line-clamp-2">
          {post.excerpt}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-[hsl(var(--border))] pt-4">
          <span className="text-xs font-medium text-[hsl(var(--foreground))]">
            {post.author}
          </span>
          <div className="flex items-center gap-3 text-xs text-[hsl(var(--muted-foreground))]">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {post.date}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {post.readTime}
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

interface TagPageProps {
  params: { tag: string };
}

export async function generateStaticParams() {
  return ALL_TAGS.map((tag) => ({ tag: encodeURIComponent(tag) }));
}

export default function TagPage({ params }: TagPageProps) {
  return <TagPageClient tag={params.tag} />;
}