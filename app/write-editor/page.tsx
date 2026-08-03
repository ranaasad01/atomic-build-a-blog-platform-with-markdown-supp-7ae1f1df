"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bold, Italic, Link, Image, List, FileText, Eye, Edit, Save, Download, Hash, Quote, Code, Minus, ChevronDown, Check, X, AlertCircle, Clock, Tag, Star } from 'lucide-react';
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/Reveal";
import { ALL_TAGS, BLOG_NAME } from "@/lib/data";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

interface EditorState {
  title: string;
  content: string;
  excerpt: string;
  tags: string[];
  featured: boolean;
  status: "draft" | "published" | "scheduled";
}

type ViewMode = "write" | "preview" | "split";

// ─── Markdown renderer (minimal, client-side) ────────────────────────────────

function renderMarkdown(md: string): string {
  let html = md
    // Headings
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    // Bold / italic
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/_(.+?)_/g, "<em>$1</em>")
    // Inline code
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    // Blockquote
    .replace(/^> (.+)$/gm, "<blockquote>$1</blockquote>")
    // Horizontal rule
    .replace(/^---$/gm, "<hr />")
    // Unordered list items
    .replace(/^\- (.+)$/gm, "<li>$1</li>")
    // Links
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')
    // Images
    .replace(/!\[(.+?)\]\((.+?)\)/g, '<img src="$2" alt="$1" />')
    // Paragraphs (double newline)
    .replace(/\n\n/g, "</p><p>")
    // Wrap in paragraph
    .replace(/^(?!<[h|b|e|c|l|i|a|p|h])(.+)$/gm, (match) => {
      if (match.trim() === "") return match;
      if (match.startsWith("<")) return match;
      return match;
    });

  // Wrap consecutive <li> in <ul>
  html = html.replace(/(<li>.*<\/li>)/gs, "<ul>$1</ul>");

  return `<p>${html}</p>`;
}

// ─── Toolbar button ───────────────────────────────────────────────────────────

interface ToolbarBtnProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}

function ToolbarBtn({ icon, label, onClick, active }: ToolbarBtnProps) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-lg text-sm transition-all duration-200",
        active
          ? "bg-[var(--brand-accent)] text-[var(--brand-accent-fg)]"
          : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
      )}
    >
      {icon}
    </motion.button>
  );
}

// ─── Tag pill ─────────────────────────────────────────────────────────────────

function TagPill({
  tag,
  onRemove,
}: {
  tag: string;
  onRemove: (t: string) => void;
}) {
  return (
    <motion.span
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="inline-flex items-center gap-1 rounded-full border border-[var(--brand-accent)]/30 bg-[var(--brand-accent)]/10 px-2.5 py-0.5 text-xs font-medium text-[var(--brand-accent)]"
    >
      {tag}
      <button
        type="button"
        aria-label={`Remove tag ${tag}`}
        onClick={() => onRemove(tag)}
        className="ml-0.5 rounded-full p-0.5 hover:bg-[var(--brand-accent)]/20 transition-colors"
      >
        <X className="h-3 w-3" />
      </button>
    </motion.span>
  );
}

// ─── Word count ───────────────────────────────────────────────────────────────

function wordCount(text: string): number {
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
}

function charCount(text: string): number {
  return text.length;
}

function estimateRead(text: string): string {
  const wpm = 200;
  const words = wordCount(text);
  const mins = Math.max(1, Math.round(words / wpm));
  return `${mins} min read`;
}

// ─── Starter template ─────────────────────────────────────────────────────────

const STARTER_CONTENT = `# Your Post Title

Write your introduction here. A strong opening paragraph draws readers in and sets the tone for everything that follows.

## First Section

Start with your main idea. Use **bold** for emphasis and *italics* for nuance. You can also use \`inline code\` for technical terms.

> A well-placed blockquote can add weight to an argument or highlight a key insight.

## Second Section

- First point worth making
- Second point that builds on the first
- Third point that ties it together

## Wrapping Up

End with something memorable. A call to action, a question for the reader, or a concise summary of what you covered.

---

*Thanks for reading.*
`;

// ─── Main component ───────────────────────────────────────────────────────────

export default function WriteEditorPage() {
  const t = useTranslations();

  const [viewMode, setViewMode] = useState<ViewMode>("write");
  const [editor, setEditor] = useState<EditorState>({
    title: "",
    content: STARTER_CONTENT,
    excerpt: "",
    tags: [],
    featured: false,
    status: "draft",
  });
  const [tagInput, setTagInput] = useState("");
  const [tagDropdownOpen, setTagDropdownOpen] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">(
    "idle"
  );
  const [wordCountVal, setWordCountVal] = useState(wordCount(STARTER_CONTENT));
  const [charCountVal, setCharCountVal] = useState(charCount(STARTER_CONTENT));
  const [readTimeVal, setReadTimeVal] = useState(estimateRead(STARTER_CONTENT));

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const tagDropdownRef = useRef<HTMLDivElement>(null);

  // Update stats when content changes
  useEffect(() => {
    setWordCountVal(wordCount(editor.content));
    setCharCountVal(charCount(editor.content));
    setReadTimeVal(estimateRead(editor.content));
  }, [editor.content]);

  // Close tag dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        tagDropdownRef.current &&
        !tagDropdownRef.current.contains(e.target as Node)
      ) {
        setTagDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // ── Toolbar actions ──────────────────────────────────────────────────────

  const insertAtCursor = useCallback((before: string, after = "") => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = ta.value.slice(start, end);
    const replacement = `${before}${selected || "text"}${after}`;
    const newVal =
      ta.value.slice(0, start) + replacement + ta.value.slice(end);
    setEditor((prev) => ({ ...prev, content: newVal }));
    // Restore cursor
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(
        start + before.length,
        start + before.length + (selected || "text").length
      );
    });
  }, []);

  const insertLinePrefix = useCallback((prefix: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const lineStart = ta.value.lastIndexOf("\n", start - 1) + 1;
    const newVal =
      ta.value.slice(0, lineStart) + prefix + ta.value.slice(lineStart);
    setEditor((prev) => ({ ...prev, content: newVal }));
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(
        start + prefix.length,
        start + prefix.length
      );
    });
  }, []);

  // ── Save simulation ──────────────────────────────────────────────────────

  const handleSave = useCallback(() => {
    setSaveState("saving");
    setTimeout(() => {
      setSaveState("saved");
      setTimeout(() => setSaveState("idle"), 2000);
    }, 900);
  }, []);

  // ── Tag management ───────────────────────────────────────────────────────

  const addTag = useCallback(
    (tag: string) => {
      const trimmed = tag.trim();
      if (!trimmed || editor.tags.includes(trimmed)) return;
      setEditor((prev) => ({ ...prev, tags: [...prev.tags, trimmed] }));
      setTagInput("");
      setTagDropdownOpen(false);
    },
    [editor.tags]
  );

  const removeTag = useCallback((tag: string) => {
    setEditor((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  }, []);

  const filteredTags = ALL_TAGS.filter(
    (t) =>
      !editor.tags.includes(t) &&
      t.toLowerCase().includes(tagInput.toLowerCase())
  );

  // ── Download as .md ──────────────────────────────────────────────────────

  const handleDownload = useCallback(() => {
    const frontmatter = `---\ntitle: "${editor.title || "Untitled"}"\nexcerpt: "${editor.excerpt}"\ntags: [${editor.tags.map((t) => `"${t}"`).join(", ")}]\ndate: "${new Date().toISOString().split("T")[0]}"\n---\n\n`;
    const blob = new Blob([frontmatter + editor.content], {
      type: "text/markdown",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(editor.title || "untitled")
      .toLowerCase()
      .replace(/\s+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [editor]);

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* ── Page header ── */}
      <Reveal>
        <div className="border-b border-[var(--border)] bg-[var(--card)] px-4 py-4 md:px-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-accent)]/10">
                <FileText className="h-5 w-5 text-[var(--brand-accent)]" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-base font-semibold leading-tight text-[var(--foreground)]">
                  {t("writeEditor.pageTitle")}
                </h1>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {t("writeEditor.pageSubtitle")}
                </p>
              </div>
            </div>

            {/* View mode toggle */}
            <div className="hidden items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--muted)] p-1 sm:flex">
              {(
                [
                  { mode: "write" as ViewMode, icon: <Edit className="h-4 w-4" />, label: t("writeEditor.modeWrite") },
                  { mode: "split" as ViewMode, icon: <Minus className="h-4 w-4 rotate-90" />, label: t("writeEditor.modeSplit") },
                  { mode: "preview" as ViewMode, icon: <Eye className="h-4 w-4" />, label: t("writeEditor.modePreview") },
                ] as { mode: ViewMode; icon: React.ReactNode; label: string }[]
              ).map(({ mode, icon, label }) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200",
                    viewMode === mode
                      ? "bg-[var(--background)] text-[var(--foreground)] shadow-sm"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  )}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                onClick={handleDownload}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="hidden items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-medium text-[var(--muted-foreground)] transition-all duration-200 hover:text-[var(--foreground)] sm:flex"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {t("writeEditor.download")}
              </motion.button>

              <motion.button
                type="button"
                onClick={handleSave}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className={cn(
                  "flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold transition-all duration-300",
                  saveState === "saved"
                    ? "bg-green-500/20 text-green-600 dark:text-green-400"
                    : "bg-[var(--brand-accent)] text-[var(--brand-accent-fg)] hover:opacity-90"
                )}
              >
                <AnimatePresence mode="wait">
                  {saveState === "saving" ? (
                    <motion.span
                      key="saving"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-1.5"
                    >
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                        className="block h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent"
                      />
                      {t("writeEditor.saving")}
                    </motion.span>
                  ) : saveState === "saved" ? (
                    <motion.span
                      key="saved"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-1.5"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("writeEditor.saved")}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="save"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-1.5"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("writeEditor.save")}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>
        </div>
      </Reveal>

      {/* ── Main layout ── */}
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-8">
        <div className="flex flex-col gap-6 lg:flex-row">

          {/* ── Editor / Preview pane ── */}
          <div className="flex min-w-0 flex-1 flex-col gap-4">

            {/* Title input */}
            <Reveal>
              <input
                type="text"
                value={editor.title}
                onChange={(e) =>
                  setEditor((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder={t("writeEditor.titlePlaceholder")}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5 py-4 text-2xl font-bold text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/40 transition-all duration-200"
              />
            </Reveal>

            {/* Toolbar */}
            <Reveal delay={0.05}>
              <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-3 py-2">
                <ToolbarBtn
                  icon={<Hash className="h-4 w-4" />}
                  label="Heading"
                  onClick={() => insertLinePrefix("## ")}
                />
                <ToolbarBtn
                  icon={<Bold className="h-4 w-4" />}
                  label="Bold"
                  onClick={() => insertAtCursor("**", "**")}
                />
                <ToolbarBtn
                  icon={<Italic className="h-4 w-4" />}
                  label="Italic"
                  onClick={() => insertAtCursor("*", "*")}
                />
                <ToolbarBtn
                  icon={<Code className="h-4 w-4" />}
                  label="Inline code"
                  onClick={() => insertAtCursor("`", "`")}
                />
                <div className="mx-1 h-5 w-px bg-[var(--border)]" />
                <ToolbarBtn
                  icon={<Quote className="h-4 w-4" />}
                  label="Blockquote"
                  onClick={() => insertLinePrefix("> ")}
                />
                <ToolbarBtn
                  icon={<List className="h-4 w-4" />}
                  label="List item"
                  onClick={() => insertLinePrefix("- ")}
                />
                <ToolbarBtn
                  icon={<Minus className="h-4 w-4" />}
                  label="Horizontal rule"
                  onClick={() => insertAtCursor("\n\n---\n\n")}
                />
                <div className="mx-1 h-5 w-px bg-[var(--border)]" />
                <ToolbarBtn
                  icon={<Link className="h-4 w-4" />}
                  label="Link"
                  onClick={() => insertAtCursor("[", "](https://)")}
                />
                <ToolbarBtn
                  icon={<Image className="h-4 w-4" />}
                  label="Image"
                  onClick={() => insertAtCursor("![alt text](", ")")}
                />

                {/* Stats */}
                <div className="ml-auto flex items-center gap-3 text-xs text-[var(--muted-foreground)]">
                  <span className="hidden sm:inline">
                    {wordCountVal} {t("writeEditor.words")}
                  </span>
                  <span className="hidden md:inline">
                    {charCountVal} {t("writeEditor.chars")}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {readTimeVal}
                  </span>
                </div>
              </div>
            </Reveal>

            {/* Editor / Preview area */}
            <Reveal delay={0.1}>
              <div
                className={cn(
                  "overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]",
                  viewMode === "split" ? "grid grid-cols-2 divide-x divide-[var(--border)]" : ""
                )}
              >
                {/* Write pane */}
                {(viewMode === "write" || viewMode === "split") && (
                  <div className="flex flex-col">
                    {viewMode === "split" && (
                      <div className="border-b border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--muted-foreground)]">
                        {t("writeEditor.modeWrite")}
                      </div>
                    )}
                    <textarea
                      ref={textareaRef}
                      value={editor.content}
                      onChange={(e) =>
                        setEditor((prev) => ({
                          ...prev,
                          content: e.target.value,
                        }))
                      }
                      spellCheck
                      className="min-h-[520px] w-full resize-none bg-transparent p-5 font-mono text-sm leading-relaxed text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]/40 focus:outline-none"
                      placeholder={t("writeEditor.contentPlaceholder")}
                    />
                  </div>
                )}

                {/* Preview pane */}
                {(viewMode === "preview" || viewMode === "split") && (
                  <div className="flex flex-col">
                    {viewMode === "split" && (
                      <div className="border-b border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--muted-foreground)]">
                        {t("writeEditor.modePreview")}
                      </div>
                    )}
                    <div
                      className="prose prose-neutral dark:prose-invert min-h-[520px] max-w-none p-5 text-sm leading-relaxed text-[var(--foreground)] [&_a]:text-[var(--brand-accent)] [&_blockquote]:border-l-[var(--brand-accent)] [&_blockquote]:text-[var(--muted-foreground)] [&_code]:rounded [&_code]:bg-[var(--muted)] [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[var(--foreground)] [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:text-lg [&_h3]:font-semibold [&_hr]:border-[var(--border)] [&_li]:ml-4 [&_li]:list-disc [&_p]:mb-3 [&_ul]:mb-3"
                      dangerouslySetInnerHTML={{
                        __html: renderMarkdown(editor.content),
                      }}
                    />
                  </div>
                )}
              </div>
            </Reveal>

            {/* Mobile view toggle */}
            <Reveal delay={0.12}>
              <div className="flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--muted)] p-1 sm:hidden">
                {(
                  [
                    { mode: "write" as ViewMode, label: t("writeEditor.modeWrite") },
                    { mode: "preview" as ViewMode, label: t("writeEditor.modePreview") },
                  ] as { mode: ViewMode; label: string }[]
                ).map(({ mode, label }) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className={cn(
                      "flex-1 rounded-lg py-1.5 text-xs font-medium transition-all duration-200",
                      viewMode === mode
                        ? "bg-[var(--background)] text-[var(--foreground)] shadow-sm"
                        : "text-[var(--muted-foreground)]"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Reveal>
          </div>

          {/* ── Sidebar ── */}
          <aside className="flex w-full flex-col gap-4 lg:w-72 xl:w-80">

            {/* Status */}
            <Reveal delay={0.08}>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  {t("writeEditor.sidebarStatus")}
                </h2>
                <div className="flex flex-col gap-2">
                  {(
                    [
                      { value: "draft", label: t("writeEditor.statusDraft"), color: "text-amber-500" },
                      { value: "published", label: t("writeEditor.statusPublished"), color: "text-green-500" },
                      { value: "scheduled", label: t("writeEditor.statusScheduled"), color: "text-blue-500" },
                    ] as { value: EditorState["status"]; label: string; color: string }[]
                  ).map(({ value, label, color }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        setEditor((prev) => ({ ...prev, status: value }))
                      }
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl border px-3 py-2 text-sm font-medium transition-all duration-200",
                        editor.status === value
                          ? "border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/8 text-[var(--foreground)]"
                          : "border-transparent text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                      )}
                    >
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          value === "draft" ? "bg-amber-400" : value === "published" ? "bg-green-400" : "bg-blue-400"
                        )}
                      />
                      {label}
                      {editor.status === value && (
                        <Check className="ml-auto h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Excerpt */}
            <Reveal delay={0.12}>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  {t("writeEditor.sidebarExcerpt")}
                </h2>
                <textarea
                  value={editor.excerpt}
                  onChange={(e) =>
                    setEditor((prev) => ({ ...prev, excerpt: e.target.value }))
                  }
                  rows={3}
                  maxLength={200}
                  placeholder={t("writeEditor.excerptPlaceholder")}
                  className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--muted)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/40 transition-all duration-200"
                />
                <p className="mt-1 text-right text-xs text-[var(--muted-foreground)]">
                  {editor.excerpt.length}/200
                </p>
              </div>
            </Reveal>

            {/* Tags */}
            <Reveal delay={0.16}>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
                <h2 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("writeEditor.sidebarTags")}
                </h2>

                {/* Selected tags */}
                <div className="mb-3 flex min-h-[28px] flex-wrap gap-1.5">
                  <AnimatePresence>
                    {editor.tags.map((tag) => (
                      <TagPill key={tag} tag={tag} onRemove={removeTag} />
                    ))}
                  </AnimatePresence>
                  {editor.tags.length === 0 && (
                    <span className="text-xs text-[var(--muted-foreground)]/60">
                      {t("writeEditor.noTagsYet")}
                    </span>
                  )}
                </div>

                {/* Tag input + dropdown */}
                <div className="relative" ref={tagDropdownRef}>
                  <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--muted)] px-3 py-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => {
                        setTagInput(e.target.value);
                        setTagDropdownOpen(true);
                      }}
                      onFocus={() => setTagDropdownOpen(true)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (filteredTags[0]) addTag(filteredTags[0]);
                          else if (tagInput.trim()) addTag(tagInput);
                        }
                      }}
                      placeholder={t("writeEditor.tagInputPlaceholder")}
                      className="flex-1 bg-transparent text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]/50 focus:outline-none"
                    />
                    <ChevronDown className="h-3.5 w-3.5 text-[var(--muted-foreground)]" aria-hidden="true" />
                  </div>

                  <AnimatePresence>
                    {tagDropdownOpen && filteredTags.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.15)]"
                      >
                        {filteredTags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => addTag(tag)}
                            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-accent)]" />
                            {tag}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </Reveal>

            {/* Featured toggle */}
            <Reveal delay={0.2}>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
                <button
                  type="button"
                  onClick={() =>
                    setEditor((prev) => ({
                      ...prev,
                      featured: !prev.featured,
                    }))
                  }
                  className="flex w-full items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <Star
                      className={cn(
                        "h-4 w-4 transition-colors",
                        editor.featured
                          ? "fill-amber-400 text-amber-400"
                          : "text-[var(--muted-foreground)]"
                      )}
                      aria-hidden="true"
                    />
                    <div className="text-left">
                      <p className="text-sm font-medium text-[var(--foreground)]">
                        {t("writeEditor.featuredLabel")}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {t("writeEditor.featuredDesc")}
                      </p>
                    </div>
                  </div>
                  <div
                    className={cn(
                      "relative h-5 w-9 rounded-full transition-colors duration-300",
                      editor.featured
                        ? "bg-[var(--brand-accent)]"
                        : "bg-[var(--muted)]"
                    )}
                  >
                    <motion.span
                      layout
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className={cn(
                        "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm",
                        editor.featured ? "left-[18px]" : "left-0.5"
                      )}
                    />
                  </div>
                </button>
              </div>
            </Reveal>

            {/* Writing tips */}
            <Reveal delay={0.24}>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--muted)]/50 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-[var(--brand-accent)]" aria-hidden="true" />
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                    {t("writeEditor.tipsTitle")}
                  </h2>
                </div>
                <ul className="space-y-2">
                  {(Array.isArray(t.raw("writeEditor.tips")) ? t.raw("writeEditor.tips") : []) as { text: string }[]).map(
                    (tip, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[var(--muted-foreground)]"
                      >
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-accent)]/60" />
                        {tip.text}
                      </li>
                    )
                  )}
                </ul>
              </div>
            </Reveal>

            {/* Markdown cheatsheet */}
            <Reveal delay={0.28}>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  {t("writeEditor.cheatsheetTitle")}
                </h2>
                <div className="space-y-1.5">
                  {(Array.isArray(t.raw("writeEditor.cheatsheet")) ? t.raw("writeEditor.cheatsheet") : []) as { syntax: string; desc: string }[]).map(
                    (item, i) => (
                      <div key={i} className="flex items-center justify-between gap-2">
                        <code className="rounded bg-[var(--muted)] px-1.5 py-0.5 font-mono text-xs text-[var(--foreground)]">
                          {item.syntax}
                        </code>
                        <span className="text-xs text-[var(--muted-foreground)]">
                          {item.desc}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            </Reveal>
          </aside>
        </div>
      </div>
    </div>
  );
}