"use client";

import { useState, useEffect, useRef } from "react";
import { motion, type Variants } from "framer-motion";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { ArrowLeft, Clock, Calendar, Tag, Share2, Bookmark, MessageCircle as Twitter, Code2 as Github, Heart, ChevronRight, Eye, MessageSquare, Copy, Check } from 'lucide-react';
import { Reveal } from "@/components/Reveal";
import { fadeInUp, staggerContainer, scaleIn } from "@/lib/motion";
import { MOCK_POSTS, MOCK_AUTHOR, FEATURED_POST } from "@/lib/data";
type getRelatedPosts = any;
const getRelatedPosts: any = [];

// ─── Inline mock data ────────────────────────────────────────────────────────

const POST = {
  slug: "dark-mode-for-reading-contrast-ratios-and-eye-strain",
  title: "Dark Mode for Reading: Contrast Ratios, Eye Strain, and the Science Behind It",
  excerpt:
    "Not all dark modes are created equal. We look at WCAG guidelines, real-world contrast ratios, and what makes a dark theme comfortable for long reading sessions.",
  author: "Anika Osei",
  date: "June 14, 2025",
  readTime: "5 min read",
  tags: ["Design", "Accessibility", "Dark Mode"],
  image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/7474ab2374e24635a3fb6844c9b2b548.jpeg",
  views: 2841,
  likes: 147,
  comments: 23,
};

const AUTHOR_DETAIL = {
  name: "Anika Osei",
  bio: "Design researcher and accessibility advocate. Writes about the intersection of visual design, cognitive science, and inclusive interfaces.",
  avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Anika%20Osei",
  twitter: "@anikaosei",
  github: "anikaosei",
  specialties: ["Accessibility", "Design Systems", "UX Research"],
};

const TOC_ITEMS = [
  { id: "intro", text: "Why Dark Mode Is Not One-Size-Fits-All", level: 2 },
  { id: "science", text: "The Science of Light, Contrast, and the Eye", level: 2 },
  { id: "wcag", text: "WCAG Contrast Requirements Explained", level: 2 },
  { id: "real-world", text: "Real-World Contrast Ratios in Popular Apps", level: 2 },
  { id: "eye-strain", text: "Eye Strain: What the Research Actually Says", level: 2 },
  { id: "building", text: "Building a Dark Mode That Reads Well", level: 2 },
  { id: "conclusion", text: "Conclusion", level: 2 },
];

const CONTENT_SECTIONS = [
  {
    id: "intro",
    heading: "Why Dark Mode Is Not One-Size-Fits-All",
    body: `Dark mode has become a standard feature expectation. Every major operating system ships with one, every design system documents one, and most users have a preference. But spend an hour reading on a poorly implemented dark theme and you will notice something: your eyes are tired in a different way than they would be on a bright screen.

The problem is that "dark mode" is a category, not a specification. A near-black background with pure white text is technically dark mode. So is a warm charcoal surface with off-white body copy. These two implementations produce wildly different reading experiences, and the difference comes down to contrast ratios, color temperature, and how the human visual system processes light.`,
  },
  {
    id: "science",
    heading: "The Science of Light, Contrast, and the Eye",
    body: `The human eye uses two types of photoreceptors: rods and cones. Cones handle color and fine detail in bright conditions; rods take over in low light. When you read on a screen in a dim room, your visual system is in a mixed state — bright enough for cones to be active, but dark enough that the surrounding environment activates rods too.

This creates a phenomenon called the Purkinje shift: your peak sensitivity moves toward the blue end of the spectrum in low light. This is why blue-tinted dark modes can feel harsh at night. The eye is already primed to be sensitive to blue wavelengths, and a cool-toned dark theme amplifies that sensitivity rather than reducing it.

Warm dark themes — those with a slight amber or sepia tint to the background — work with this physiology rather than against it. They reduce the blue channel contribution without sacrificing readability.`,
  },
  {
    id: "wcag",
    heading: "WCAG Contrast Requirements Explained",
    body: `The Web Content Accessibility Guidelines define contrast ratio as the relative luminance difference between foreground and background colors. The formula produces a ratio between 1:1 (no contrast) and 21:1 (black on white).

WCAG 2.1 requires a minimum ratio of 4.5:1 for normal text and 3:1 for large text (18pt or 14pt bold) at Level AA. Level AAA raises these to 7:1 and 4.5:1 respectively.

Here is where dark mode implementations often fail: they meet the minimum ratio but sit at the very edge of it. A ratio of 4.6:1 is technically compliant but uncomfortable for extended reading. Research from the Trace Research and Development Center suggests that ratios between 7:1 and 12:1 produce the best reading comfort for most users — well above the minimum.

The sweet spot for dark mode body text is a ratio between 8:1 and 11:1. Pure white (#FFFFFF) on pure black (#000000) achieves 21:1, which is actually too high for comfortable long-form reading — the extreme contrast causes halation, a visual artifact where bright text appears to bleed into the dark background.`,
  },
  {
    id: "real-world",
    heading: "Real-World Contrast Ratios in Popular Apps",
    body: `Measuring the actual contrast ratios used by well-regarded reading apps reveals a consistent pattern. The apps most praised for reading comfort cluster in a specific range.

iA Writer's dark mode uses a warm off-black (#1A1A1A) background with a slightly warm white (#F5F5F0) for body text, producing a ratio of approximately 15:1. The warmth of both colors reduces the harshness without sacrificing legibility.

Bear's dark theme uses a deep gray (#1C1C1E, Apple's system background) with a near-white (#EBEBF5) text color, landing at around 13:1. The slight blue tint in the text color is counterintuitive but works because it matches the cool cast of most display panels.

Medium's dark mode, by contrast, uses a cooler dark background (#191919) with pure white text, hitting 19:1. Many users report it feels harsh for long sessions — the ratio is technically fine but the color temperature mismatch creates fatigue.`,
  },
  {
    id: "eye-strain",
    heading: "Eye Strain: What the Research Actually Says",
    body: `The relationship between screen brightness, contrast, and eye strain is more nuanced than most dark mode advocates acknowledge. A 2018 study published in Ergonomics found that light mode produced better visual acuity and fewer errors in reading tasks under normal office lighting. Dark mode showed advantages primarily in low-light environments.

This suggests that the "dark mode is always better for your eyes" claim is an oversimplification. The optimal mode depends on ambient lighting. In a bright room, a light background reduces the contrast between the screen and the surrounding environment, reducing the accommodation effort your eyes make when shifting focus. In a dark room, a bright screen creates a stark luminance difference that forces your pupils to constantly adjust.

The practical takeaway: automatic switching based on ambient light (which iOS and macOS both support) is not just a convenience feature — it is the physiologically correct behavior.`,
  },
  {
    id: "building",
    heading: "Building a Dark Mode That Reads Well",
    body: `Given the research, here are the concrete decisions that produce a comfortable dark reading experience.

**Background color:** Avoid pure black. Use a dark gray in the range of #111111 to #1E1E1E. Adding a very slight warm tint (a touch of red or amber in the hex) helps with the Purkinje shift in low-light environments.

**Body text color:** Avoid pure white. Use an off-white in the range of #E8E8E8 to #F0F0F0. This brings the contrast ratio down from 21:1 to a more comfortable 14–16:1 range.

**Code blocks and secondary text:** Use a mid-gray for secondary content (#888888 to #AAAAAA) to create a clear visual hierarchy without introducing a third high-contrast color.

**Line length:** Keep body text between 60 and 75 characters per line. This is true for any reading context but matters more in dark mode, where the eye has less environmental context to anchor its position on the page.

**Font weight:** Slightly lighter weights (300–400) can feel more comfortable in dark mode than the 400–500 weights that work well on light backgrounds. The dark background makes text appear slightly bolder than it would on white.`,
  },
  {
    id: "conclusion",
    heading: "Conclusion",
    body: `Dark mode done well is not about inverting a light theme. It is about understanding how the visual system responds to luminance, color temperature, and contrast in low-light conditions, and making deliberate choices that work with that physiology.

The difference between a dark mode that feels premium and one that causes fatigue often comes down to a handful of hex values and a contrast ratio that sits in the 10–15:1 range rather than at the extremes. Small decisions, significant impact.

If you are building a reading-focused interface, measure your contrast ratios, test in actual low-light conditions, and consider automatic switching. Your readers' eyes will thank you.`,
  },
];

const RELATED = MOCK_POSTS.slice(0, 3);

// ─── Contrast ratio display data ─────────────────────────────────────────────

const CONTRAST_DATA = [
  { app: "iA Writer Dark", bg: "#1A1A1A", text: "#F5F5F0", ratio: "15.1:1", comfort: "Excellent" },
  { app: "Bear Dark", bg: "#1C1C1E", text: "#EBEBF5", ratio: "13.4:1", comfort: "Excellent" },
  { app: "Notion Dark", bg: "#191919", text: "#CFCFCF", ratio: "10.2:1", comfort: "Good" },
  { app: "Medium Dark", bg: "#191919", text: "#FFFFFF", ratio: "19.1:1", comfort: "Harsh" },
  { app: "GitHub Dark", bg: "#0D1117", text: "#E6EDF3", ratio: "14.8:1", comfort: "Excellent" },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function TableOfContents({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const t = useTranslations();
  return (
    <nav aria-label={t("postDetail.tocLabel")} className="sticky top-24">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--muted-foreground)] mb-4">
        {t("postDetail.tocTitle")}
      </p>
      <ul className="space-y-1">
        {TOC_ITEMS.map((item) => (
          <li key={item.id}>
            <button
              onClick={() => onSelect(item.id)}
              className={`text-left w-full text-sm leading-snug py-1 px-2 rounded-md transition-all duration-200 ${
                activeId === item.id
                  ? "text-[var(--brand-accent)] bg-[var(--brand-accent)]/10 font-medium"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              {item.text}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ContrastTable() {
  const t = useTranslations();
  return (
    <div className="my-8 rounded-xl border border-[var(--border)] overflow-hidden">
      <div className="bg-[var(--muted)]/40 px-4 py-3 border-b border-[var(--border)]">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--muted-foreground)]">
          {t("postDetail.contrastTableTitle")}
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)]">
              <th className="text-left px-4 py-3 text-[var(--muted-foreground)] font-medium">{t("postDetail.colApp")}</th>
              <th className="text-left px-4 py-3 text-[var(--muted-foreground)] font-medium">{t("postDetail.colSwatch")}</th>
              <th className="text-left px-4 py-3 text-[var(--muted-foreground)] font-medium">{t("postDetail.colRatio")}</th>
              <th className="text-left px-4 py-3 text-[var(--muted-foreground)] font-medium">{t("postDetail.colComfort")}</th>
            </tr>
          </thead>
          <tbody>
            {CONTRAST_DATA.map((row, i) => (
              <tr
                key={row.app}
                className={`border-b border-[var(--border)] last:border-0 ${i % 2 === 0 ? "" : "bg-[var(--muted)]/20"}`}
              >
                <td className="px-4 py-3 font-medium text-[var(--foreground)]">{row.app}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block w-5 h-5 rounded border border-white/10"
                      style={{ background: row.bg }}
                      aria-hidden="true"
                    />
                    <span
                      className="inline-block w-5 h-5 rounded border border-black/10"
                      style={{ background: row.text }}
                      aria-hidden="true"
                    />
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-[var(--foreground)]">{row.ratio}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      row.comfort === "Excellent"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : row.comfort === "Good"
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        : "bg-red-500/10 text-red-600 dark:text-red-400"
                    }`}
                  >
                    {row.comfort}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ShareBar({ title }: { title: string }) {
  const t = useTranslations();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-[var(--muted-foreground)] mr-1">{t("postDetail.share")}</span>
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleCopy}
        aria-label={t("postDetail.copyLink")}
        className="p-2 rounded-lg border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--brand-accent)] transition-all duration-200"
      >
        {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
      </motion.button>
      <motion.a
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("postDetail.shareTwitter")}
        className="p-2 rounded-lg border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--brand-accent)] transition-all duration-200"
      >
        <Twitter className="h-4 w-4" />
      </motion.a>
    </div>
  );
}

function RelatedCard({ post }: { post: (typeof MOCK_POSTS)[0] }) {
  const t = useTranslations();
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="group rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_-4px_rgba(0,0,0,0.08)] hover:shadow-[0_2px_4px_rgba(0,0,0,0.06),0_8px_24px_-8px_rgba(0,0,0,0.14)] transition-all duration-300"
    >
      {post.image && (
        <div className="aspect-[16/9] overflow-hidden bg-[var(--muted)]">
          <img
            src={post.image}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      )}
      <div className="p-5">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {post.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="text-xs px-2 py-0.5 rounded-full bg-[var(--brand-accent)]/10 text-[var(--brand-accent)] font-medium"
            >
              {tag}
            </span>
          ))}
        </div>
        <h3 className="font-semibold text-[var(--foreground)] leading-snug mb-2 group-hover:text-[var(--brand-accent)] transition-colors duration-200 line-clamp-2">
          {post.title}
        </h3>
        <p className="text-sm text-[var(--muted-foreground)] line-clamp-2 mb-4">{post.excerpt}</p>
        <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
          <span>{post.date}</span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {post.readTime}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function PostDetailPage() {
  const t = useTranslations();
  const [activeSection, setActiveSection] = useState("intro");
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [likeCount, setLikeCount] = useState(POST.likes);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  // Scroll spy
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );

    TOC_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleLike = () => {
    setLiked((prev) => !prev);
    setLikeCount((prev) => (liked ? prev - 1 : prev + 1));
  };

  const heroVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.1 },
    },
  };

  const heroChild: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* ── Hero ── */}
      <section className="border-b border-[var(--border)] bg-[var(--background)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10">
          {/* Back link */}
          <Reveal>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors duration-200 mb-8 group"
            >
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform duration-200" />
              {t("postDetail.backToFeed")}
            </Link>
          </Reveal>

          <motion.div variants={heroVariants} initial="hidden" animate="visible">
            {/* Tags */}
            <motion.div variants={heroChild} className="flex flex-wrap gap-2 mb-5">
              {POST.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/tags/${tag.toLowerCase().replace(/\s+/g, "-")}`}
                  className="inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-[var(--brand-accent)]/10 text-[var(--brand-accent)] font-medium hover:bg-[var(--brand-accent)]/20 transition-colors duration-200"
                >
                  <Tag className="h-3 w-3" aria-hidden="true" />
                  {tag}
                </Link>
              ))}
            </motion.div>

            {/* Title */}
            <motion.h1
              variants={heroChild}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--foreground)] leading-tight tracking-tight text-balance mb-5"
            >
              {POST.title}
            </motion.h1>

            {/* Excerpt */}
            <motion.p
              variants={heroChild}
              className="text-lg text-[var(--muted-foreground)] leading-relaxed max-w-2xl mb-8 text-pretty"
            >
              {POST.excerpt}
            </motion.p>

            {/* Meta row */}
            <motion.div
              variants={heroChild}
              className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[var(--muted-foreground)]"
            >
              <div className="flex items-center gap-2.5">
                <img
                  src={AUTHOR_DETAIL.avatar}
                  alt={AUTHOR_DETAIL.name}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-[var(--border)]"
                />
                <span className="font-medium text-[var(--foreground)]">{AUTHOR_DETAIL.name}</span>
              </div>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {POST.date}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {POST.readTime}
              </span>
              <span className="flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                {POST.views.toLocaleString("en-US")} {t("postDetail.views")}
              </span>
              <span className="flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                {POST.comments} {t("postDetail.comments")}
              </span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Hero image ── */}
      <Reveal>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="aspect-[21/9] rounded-2xl overflow-hidden bg-[var(--muted)] shadow-[0_2px_4px_rgba(0,0,0,0.06),0_12px_40px_-12px_rgba(0,0,0,0.18)] ring-1 ring-[var(--border)]">
            <img
              src={POST.image}
              alt={POST.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </Reveal>

      {/* ── Body layout: TOC + content + sidebar ── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr_180px] gap-10 lg:gap-12">

          {/* Left: TOC (desktop) */}
          <aside className="hidden lg:block">
            <Reveal>
              <TableOfContents activeId={activeSection} onSelect={scrollToSection} />
            </Reveal>
          </aside>

          {/* Center: Article content */}
          <article className="min-w-0">
            {CONTENT_SECTIONS.map((section, i) => (
              <Reveal key={section.id} delay={i * 0.04}>
                <section id={section.id} className="mb-12 scroll-mt-24">
                  <h2 className="text-xl sm:text-2xl font-bold text-[var(--foreground)] mb-4 tracking-tight">
                    {section.heading}
                  </h2>
                  {/* Inject contrast table after real-world section */}
                  {section.id === "real-world" ? (
                    <>
                      {section.body.split("\n\n").map((para, pi) => (
                        <p
                          key={pi}
                          className="text-base leading-relaxed text-[var(--foreground)] mb-4 last:mb-0"
                        >
                          {para}
                        </p>
                      ))}
                      <ContrastTable />
                    </>
                  ) : (
                    section.body.split("\n\n").map((para, pi) => {
                      // Handle bold markdown inline
                      const hasBold = para.includes("**");
                      if (hasBold) {
                        const parts = para.split(/\*\*(.*?)\*\*/g);
                        return (
                          <p
                            key={pi}
                            className="text-base leading-relaxed text-[var(--foreground)] mb-4 last:mb-0"
                          >
                            {parts.map((part, idx) =>
                              idx % 2 === 1 ? (
                                <strong key={idx} className="font-semibold">
                                  {part}
                                </strong>
                              ) : (
                                part
                              )
                            )}
                          </p>
                        );
                      }
                      return (
                        <p
                          key={pi}
                          className="text-base leading-relaxed text-[var(--foreground)] mb-4 last:mb-0"
                        >
                          {para}
                        </p>
                      );
                    })
                  )}
                </section>
              </Reveal>
            ))}

            {/* ── Engagement bar ── */}
            <Reveal>
              <div className="flex items-center justify-between py-6 border-t border-b border-[var(--border)] my-10">
                <div className="flex items-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={handleLike}
                    aria-label={t("postDetail.likePost")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-200 text-sm font-medium ${
                      liked
                        ? "bg-rose-500/10 border-rose-500/30 text-rose-500"
                        : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-rose-500/30 hover:text-rose-500"
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${liked ? "fill-rose-500" : ""}`} aria-hidden="true" />
                    {likeCount}
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => setBookmarked((b) => !b)}
                    aria-label={t("postDetail.bookmarkPost")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-200 text-sm font-medium ${
                      bookmarked
                        ? "bg-[var(--brand-accent)]/10 border-[var(--brand-accent)]/30 text-[var(--brand-accent)]"
                        : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--brand-accent)]/30 hover:text-[var(--brand-accent)]"
                    }`}
                  >
                    <Bookmark
                      className={`h-4 w-4 ${bookmarked ? "fill-[var(--brand-accent)]" : ""}`}
                      aria-hidden="true"
                    />
                    {bookmarked ? t("postDetail.saved") : t("postDetail.save")}
                  </motion.button>
                </div>

                <ShareBar title={POST.title} />
              </div>
            </Reveal>

            {/* ── Author card ── */}
            <Reveal>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_6px_20px_-6px_rgba(0,0,0,0.1)]">
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--muted-foreground)] mb-4">
                  {t("postDetail.writtenBy")}
                </p>
                <div className="flex items-start gap-4">
                  <img
                    src={AUTHOR_DETAIL.avatar}
                    alt={AUTHOR_DETAIL.name}
                    className="w-14 h-14 rounded-full object-cover ring-2 ring-[var(--border)] flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[var(--foreground)] text-lg mb-1">{AUTHOR_DETAIL.name}</h3>
                    <p className="text-sm text-[var(--muted-foreground)] leading-relaxed mb-3">
                      {AUTHOR_DETAIL.bio}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {AUTHOR_DETAIL.specialties.map((s) => (
                        <span
                          key={s}
                          className="text-xs px-2 py-0.5 rounded-full bg-[var(--muted)] text-[var(--muted-foreground)] font-medium"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-3">
                      {AUTHOR_DETAIL.twitter && (
                        <a
                          href={`https://twitter.com/${AUTHOR_DETAIL.twitter.replace("@", "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${AUTHOR_DETAIL.name} on Twitter`}
                          className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] hover:text-[var(--brand-accent)] transition-colors duration-200"
                        >
                          <Twitter className="h-3.5 w-3.5" aria-hidden="true" />
                          {AUTHOR_DETAIL.twitter}
                        </a>
                      )}
                      {AUTHOR_DETAIL.github && (
                        <a
                          href={`https://github.com/${AUTHOR_DETAIL.github}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${AUTHOR_DETAIL.name} on GitHub`}
                          className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] hover:text-[var(--brand-accent)] transition-colors duration-200"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          {AUTHOR_DETAIL.github}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </article>

          {/* Right: Sticky actions (desktop) */}
          <aside className="hidden lg:block">
            <Reveal>
              <div className="sticky top-24 flex flex-col gap-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--muted-foreground)] mb-1">
                  {t("postDetail.actions")}
                </p>

                <motion.button
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={handleLike}
                  aria-label={t("postDetail.likePost")}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all duration-200 ${
                    liked
                      ? "bg-rose-500/10 border-rose-500/30 text-rose-500"
                      : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-rose-500/30 hover:text-rose-500"
                  }`}
                >
                  <Heart className={`h-5 w-5 ${liked ? "fill-rose-500" : ""}`} aria-hidden="true" />
                  <span className="text-xs font-medium">{likeCount}</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setBookmarked((b) => !b)}
                  aria-label={t("postDetail.bookmarkPost")}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all duration-200 ${
                    bookmarked
                      ? "bg-[var(--brand-accent)]/10 border-[var(--brand-accent)]/30 text-[var(--brand-accent)]"
                      : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--brand-accent)]/30 hover:text-[var(--brand-accent)]"
                  }`}
                >
                  <Bookmark
                    className={`h-5 w-5 ${bookmarked ? "fill-[var(--brand-accent)]" : ""}`}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium">
                    {bookmarked ? t("postDetail.saved") : t("postDetail.save")}
                  </span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      navigator.clipboard.writeText(window.location.href).catch(() => {});
                    }
                  }}
                  aria-label={t("postDetail.copyLink")}
                  className="flex flex-col items-center gap-1 p-3 rounded-xl border border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--brand-accent)]/30 hover:text-[var(--brand-accent)] transition-all duration-200"
                >
                  <Share2 className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-medium">{t("postDetail.share")}</span>
                </motion.button>
              </div>
            </Reveal>
          </aside>
        </div>
      </div>

      {/* ── Related posts ── */}
      <section className="border-t border-[var(--border)] bg-[var(--muted)]/30 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-[var(--foreground)] tracking-tight">
                {t("postDetail.relatedTitle")}
              </h2>
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-sm text-[var(--brand-accent)] hover:underline font-medium"
              >
                {t("postDetail.viewAll")}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {RELATED.map((post, i) => (
              <motion.div key={post.slug} variants={scaleIn}>
                <Link href={`/posts/${post.slug}`} className="block h-full">
                  <RelatedCard post={post} />
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Newsletter CTA ── */}
      <Reveal>
        <section className="py-20 bg-[var(--background)]">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent)] mb-4">
              {t("postDetail.newsletterEyebrow")}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--foreground)] tracking-tight mb-4 text-balance">
              {t("postDetail.newsletterTitle")}
            </h2>
            <p className="text-[var(--muted-foreground)] leading-relaxed mb-8 text-pretty">
              {t("postDetail.newsletterBody")}
            </p>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                placeholder={t("postDetail.newsletterPlaceholder")}
                aria-label={t("postDetail.newsletterEmailLabel")}
                className="flex-1 px-4 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/40 focus:border-[var(--brand-accent)] transition-all duration-200"
              />
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[var(--brand-accent)] text-[var(--brand-accent-foreground)] text-sm font-semibold hover:opacity-90 transition-opacity duration-200 whitespace-nowrap"
              >
                {t("postDetail.newsletterCta")}
              </motion.button>
            </form>
            <p className="text-xs text-[var(--muted-foreground)] mt-3">
              {t("postDetail.newsletterDisclaimer")}
            </p>
          </div>
        </section>
      </Reveal>
    </main>
  );
}