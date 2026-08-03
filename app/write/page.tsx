"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Bold, Italic, Heading, Code, Link, Image, Eye, EyeOff, Save, Send, ChevronDown, ChevronRight, Check, Clock, FileText, Hash, X, AlertCircle } from 'lucide-react';
import { Reveal } from "@/components/Reveal";
import { ALL_TAGS } from "@/lib/data";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface EditorState {
  title: string;
  content: string;
  slug: string;
  excerpt: string;
  seoDescription: string;
  selectedTags: string[];
  saveStatus: "idle" | "saving" | "saved" | "error";
  isMetaOpen: boolean;
  previewMode: boolean;
  publishStatus: "draft" | "published";
}

// ---------------------------------------------------------------------------
// Minimal Markdown → HTML renderer (no external deps)
// ---------------------------------------------------------------------------
function renderMarkdown(md: string): string {
  if (!md) return "";
  let html = md
    // Headings
    .replace(/^#{6}\s(.+)$/gm, "<h6>$1</h6>")
    .replace(/^#{5}\s(.+)$/gm, "<h5>$1</h5>")
    .replace(/^#{4}\s(.+)$/gm, "<h4>$1</h4>")
    .replace(/^#{3}\s(.+)$/gm, "<h3>$1</h3>")
    .replace(/^#{2}\s(.+)$/gm, "<h2>$2</h2>".replace("$2", "$1"))
    .replace(/^#\s(.+)$/gm, "<h1>$1</h1>")
    // Bold + italic
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/_(.+?)_/g, "<em>$1</em>")
    // Inline code
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    // Fenced code blocks
    .replace(/```[\w]*\n([\s\S]*?)```/g, "<pre><code>$1</code></pre>")
    // Blockquote
    .replace(/^>\s(.+)$/gm, "<blockquote>$1</blockquote>")
    // Unordered list items
    .replace(/^\s*[-*+]\s(.+)$/gm, "<li>$1</li>")
    // Ordered list items
    .replace(/^\s*\d+\.\s(.+)$/gm, "<li>$1</li>")
    // Images
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" />')
    // Links
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    // Horizontal rule
    .replace(/^---$/gm, "<hr />")
    // Paragraphs (double newline)
    .replace(/\n\n(?!<[h1-6|ul|ol|li|pre|blockquote|hr])/g, "</p><p>")
    // Single newline to <br> inside paragraphs
    .replace(/(?<!>)\n(?!<)/g, "<br />");

  return `<p>${html}</p>`;
}

// ---------------------------------------------------------------------------
// Toolbar button
// ---------------------------------------------------------------------------
interface ToolbarButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}

function ToolbarButton({ icon, label, onClick, active }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200",
        "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
        active && "bg-[var(--muted)] text-[var(--foreground)]"
      )}
    >
      {icon}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Tag pill
// ---------------------------------------------------------------------------
function TagPill({
  tag,
  selected,
  onToggle,
}: {
  tag: string;
  selected: boolean;
  onToggle: (tag: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggle(tag)}
      className={cn(
        "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-all duration-200",
        "border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
        selected
          ? "bg-[var(--brand-accent)] text-[var(--brand-accent-fg)] border-[var(--brand-accent)]"
          : "bg-transparent text-[var(--muted-foreground)] border-[var(--border)] hover:border-[var(--brand-accent)] hover:text-[var(--foreground)]"
      )}
    >
      {selected && <Check className="w-3 h-3" />}
      {tag}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Save status indicator
// ---------------------------------------------------------------------------
function SaveStatus({ status }: { status: EditorState["saveStatus"] }) {
  const t = useTranslations();
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={status}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 4 }}
        transition={{ duration: 0.2 }}
        className={cn(
          "flex items-center gap-1.5 text-xs font-medium",
          status === "saved" && "text-emerald-500",
          status === "saving" && "text-[var(--muted-foreground)]",
          status === "error" && "text-red-500",
          status === "idle" && "text-[var(--muted-foreground)]"
        )}
      >
        {status === "saving" && (
          <>
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="inline-block"
            >
              <Clock className="w-3.5 h-3.5" />
            </motion.span>
            {t("editor.statusSaving")}
          </>
        )}
        {status === "saved" && (
          <>
            <Check className="w-3.5 h-3.5" />
            {t("editor.statusSaved")}
          </>
        )}
        {status === "error" && (
          <>
            <AlertCircle className="w-3.5 h-3.5" />
            {t("editor.statusError")}
          </>
        )}
        {status === "idle" && (
          <>
            <FileText className="w-3.5 h-3.5" />
            {t("editor.statusIdle")}
          </>
        )}
      </motion.span>
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
export default function WritePage() {
  const t = useTranslations();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [state, setState] = useState<EditorState>({
    title: "",
    content: `# My New Post\n\nStart writing here. This editor supports **bold**, *italic*, \`inline code\`, and more.\n\n## A Section Heading\n\nYou can write paragraphs, add [links](https://example.com), and embed images.\n\n\`\`\`js\nconst hello = "world";\nconsole.log(hello);\n\`\`\`\n\n> A blockquote for emphasis.\n\n- Item one\n- Item two\n- Item three\n`,
    slug: "",
    excerpt: "",
    seoDescription: "",
    selectedTags: [],
    saveStatus: "idle",
    isMetaOpen: false,
    previewMode: false,
    publishStatus: "draft",
  });

  // Auto-save simulation
  const triggerAutoSave = useCallback(() => {
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    setState((prev) => ({ ...prev, saveStatus: "saving" }));
    autoSaveTimerRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, saveStatus: "saved" }));
      setTimeout(() => {
        setState((prev) =>
          prev.saveStatus === "saved" ? { ...prev, saveStatus: "idle" } : prev
        );
      }, 2500);
    }, 1200);
  }, []);

  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, []);

  const updateField = useCallback(
    <K extends keyof EditorState>(key: K, value: EditorState[K]) => {
      setState((prev) => ({ ...prev, [key]: value }));
      if (key === "content" || key === "title") triggerAutoSave();
    },
    [triggerAutoSave]
  );

  // Auto-generate slug from title
  const handleTitleChange = useCallback(
    (value: string) => {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 80);
      setState((prev) => ({ ...prev, title: value, slug }));
      triggerAutoSave();
    },
    [triggerAutoSave]
  );

  // Toolbar insertion helpers
  const insertAtCursor = useCallback((before: string, after = "") => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = ta.value.slice(start, end);
    const newValue =
      ta.value.slice(0, start) + before + selected + after + ta.value.slice(end);
    setState((prev) => ({ ...prev, content: newValue }));
    // Restore cursor
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(
        start + before.length,
        start + before.length + selected.length
      );
    });
  }, []);

  const toolbarActions = [
    {
      icon: <Bold className="w-4 h-4" />,
      label: t("editor.toolbarBold"),
      action: () => insertAtCursor("**", "**"),
    },
    {
      icon: <Italic className="w-4 h-4" />,
      label: t("editor.toolbarItalic"),
      action: () => insertAtCursor("*", "*"),
    },
    {
      icon: <Heading className="w-4 h-4" />,
      label: t("editor.toolbarHeading"),
      action: () => insertAtCursor("## "),
    },
    {
      icon: <Code className="w-4 h-4" />,
      label: t("editor.toolbarCode"),
      action: () => insertAtCursor("`", "`"),
    },
    {
      icon: <Link className="w-4 h-4" />,
      label: t("editor.toolbarLink"),
      action: () => insertAtCursor("[", "](https://)"),
    },
    {
      icon: <Image className="w-4 h-4" />,
      label: t("editor.toolbarImage"),
      action: () => insertAtCursor("![alt text](", ")"),
    },
  ];

  const toggleTag = useCallback((tag: string) => {
    setState((prev) => ({
      ...prev,
      selectedTags: prev.selectedTags.includes(tag)
        ? prev.selectedTags.filter((t) => t !== tag)
        : [...prev.selectedTags, tag],
    }));
  }, []);

  const wordCount = state.content
    .replace(/[#*`>_\[\]()!]/g, "")
    .split(/\s+/)
    .filter(Boolean).length;

  const charCount = state.content.length;

  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col">
      {/* ------------------------------------------------------------------ */}
      {/* Editor Header                                                        */}
      {/* ------------------------------------------------------------------ */}
      <Reveal>
        <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/95 backdrop-blur-sm">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center gap-3">
            {/* Title input */}
            <div className="flex-1 w-full">
              <input
                type="text"
                value={state.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder={t("editor.titlePlaceholder")}
                className={cn(
                  "w-full bg-transparent text-[var(--foreground)] text-lg font-semibold",
                  "placeholder:text-[var(--muted-foreground)] border-none outline-none",
                  "focus:ring-0 tracking-tight"
                )}
                aria-label={t("editor.titleLabel")}
              />
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-3 shrink-0">
              <SaveStatus status={state.saveStatus} />

              <button
                type="button"
                onClick={() =>
                  updateField("previewMode", !state.previewMode)
                }
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200",
                  "border border-[var(--border)] hover:border-[var(--brand-accent)]",
                  "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                )}
                aria-pressed={state.previewMode}
              >
                {state.previewMode ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
                {state.previewMode
                  ? t("editor.editMode")
                  : t("editor.previewMode")}
              </button>

              <button
                type="button"
                onClick={() => {
                  setState((prev) => ({
                    ...prev,
                    publishStatus: "published",
                    saveStatus: "saving",
                  }));
                  setTimeout(() => {
                    setState((prev) => ({ ...prev, saveStatus: "saved" }));
                  }, 1000);
                }}
                className={cn(
                  "flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200",
                  "bg-[var(--brand-accent)] text-[var(--brand-accent-fg)]",
                  "hover:opacity-90 active:scale-95",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2"
                )}
              >
                <Send className="w-4 h-4" />
                {state.publishStatus === "published"
                  ? t("editor.published")
                  : t("editor.publish")}
              </button>
            </div>
          </div>
        </header>
      </Reveal>

      {/* ------------------------------------------------------------------ */}
      {/* Split Pane                                                           */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-[1600px] mx-auto w-full">
        {/* Left: Editor */}
        <AnimatePresence initial={false}>
          {!state.previewMode && (
            <motion.div
              key="editor-pane"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="flex-1 flex flex-col border-r border-[var(--border)] min-h-[60vh] lg:min-h-0"
            >
              {/* Toolbar */}
              <div className="flex items-center gap-1 px-4 py-2 border-b border-[var(--border)] bg-[var(--muted)]/30">
                {toolbarActions.map((action) => (
                  <ToolbarButton
                    key={action.label}
                    icon={action.icon}
                    label={action.label}
                    onClick={action.action}
                  />
                ))}
                <div className="ml-auto flex items-center gap-3 text-xs text-[var(--muted-foreground)]">
                  <span>{wordCount} {t("editor.words")}</span>
                  <span>{charCount} {t("editor.chars")}</span>
                </div>
              </div>

              {/* Textarea */}
              <textarea
                ref={textareaRef}
                value={state.content}
                onChange={(e) => updateField("content", e.target.value)}
                placeholder={t("editor.contentPlaceholder")}
                spellCheck
                className={cn(
                  "flex-1 w-full resize-none bg-transparent p-6",
                  "text-[var(--foreground)] font-mono text-sm leading-relaxed",
                  "placeholder:text-[var(--muted-foreground)]",
                  "border-none outline-none focus:ring-0",
                  "min-h-[400px] lg:min-h-0"
                )}
                aria-label={t("editor.contentLabel")}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right: Preview */}
        <motion.div
          layout
          className={cn(
            "flex-1 flex flex-col overflow-auto",
            state.previewMode ? "w-full" : "hidden lg:flex"
          )}
        >
          <div className="flex items-center gap-2 px-4 py-2 border-b border-[var(--border)] bg-[var(--muted)]/30">
            <Eye className="w-4 h-4 text-[var(--muted-foreground)]" />
            <span className="text-xs font-medium text-[var(--muted-foreground)]">
              {t("editor.livePreview")}
            </span>
          </div>

          <div className="flex-1 overflow-auto p-6 lg:p-10">
            {state.title && (
              <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] mb-6 leading-tight">
                {state.title}
              </h1>
            )}
            {state.content ? (
              <div
                className={cn(
                  "prose prose-neutral max-w-none",
                  "prose-headings:text-[var(--foreground)] prose-headings:font-bold prose-headings:tracking-tight",
                  "prose-p:text-[var(--foreground)] prose-p:leading-relaxed",
                  "prose-a:text-[var(--brand-accent)] prose-a:no-underline hover:prose-a:underline",
                  "prose-code:text-[var(--foreground)] prose-code:bg-[var(--muted)] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm",
                  "prose-pre:bg-[var(--muted)] prose-pre:border prose-pre:border-[var(--border)] prose-pre:rounded-xl",
                  "prose-blockquote:border-l-[var(--brand-accent)] prose-blockquote:text-[var(--muted-foreground)]",
                  "prose-strong:text-[var(--foreground)]",
                  "prose-li:text-[var(--foreground)]",
                  "prose-hr:border-[var(--border)]"
                )}
                dangerouslySetInnerHTML={{ __html: renderMarkdown(state.content) }}
              />
            ) : (
              <p className="text-[var(--muted-foreground)] italic text-sm">
                {t("editor.previewEmpty")}
              </p>
            )}
          </div>
        </motion.div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Metadata Form (collapsible)                                          */}
      {/* ------------------------------------------------------------------ */}
      <Reveal>
        <div className="border-t border-[var(--border)] bg-[var(--background)]">
          <div className="max-w-[1600px] mx-auto">
            {/* Toggle */}
            <button
              type="button"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  isMetaOpen: !prev.isMetaOpen,
                }))
              }
              className={cn(
                "w-full flex items-center justify-between px-6 py-4",
                "text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
                "transition-colors duration-200",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-inset"
              )}
              aria-expanded={state.isMetaOpen}
            >
              <span className="flex items-center gap-2">
                <Hash className="w-4 h-4" />
                {t("editor.metaToggle")}
              </span>
              <motion.span
                animate={{ rotate: state.isMetaOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="w-4 h-4" />
              </motion.span>
            </button>

            {/* Collapsible content */}
            <AnimatePresence initial={false}>
              {state.isMetaOpen && (
                <motion.div
                  key="meta-panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-8 grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[var(--border)]">
                    {/* Slug */}
                    <div className="space-y-1.5 pt-6">
                      <label
                        htmlFor="slug"
                        className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]"
                      >
                        {t("editor.slugLabel")}
                      </label>
                      <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--muted)]/30 focus-within:border-[var(--brand-accent)] transition-colors">
                        <span className="text-[var(--muted-foreground)] text-sm select-none">
                          /posts/
                        </span>
                        <input
                          id="slug"
                          type="text"
                          value={state.slug}
                          onChange={(e) => updateField("slug", e.target.value)}
                          placeholder={t("editor.slugPlaceholder")}
                          className="flex-1 bg-transparent text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted-foreground)]"
                        />
                      </div>
                    </div>

                    {/* Excerpt */}
                    <div className="space-y-1.5 pt-6">
                      <label
                        htmlFor="excerpt"
                        className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]"
                      >
                        {t("editor.excerptLabel")}
                      </label>
                      <textarea
                        id="excerpt"
                        value={state.excerpt}
                        onChange={(e) => updateField("excerpt", e.target.value)}
                        placeholder={t("editor.excerptPlaceholder")}
                        rows={3}
                        className={cn(
                          "w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--muted)]/30",
                          "text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]",
                          "outline-none focus:border-[var(--brand-accent)] transition-colors resize-none"
                        )}
                      />
                    </div>

                    {/* SEO Description */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="seo-desc"
                        className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]"
                      >
                        {t("editor.seoLabel")}
                      </label>
                      <textarea
                        id="seo-desc"
                        value={state.seoDescription}
                        onChange={(e) =>
                          updateField("seoDescription", e.target.value)
                        }
                        placeholder={t("editor.seoPlaceholder")}
                        rows={3}
                        maxLength={160}
                        className={cn(
                          "w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--muted)]/30",
                          "text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]",
                          "outline-none focus:border-[var(--brand-accent)] transition-colors resize-none"
                        )}
                      />
                      <p className="text-xs text-[var(--muted-foreground)] text-right">
                        {state.seoDescription.length}/160
                      </p>
                    </div>

                    {/* Tags */}
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                        {t("editor.tagsLabel")}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {ALL_TAGS.map((tag) => (
                          <TagPill
                            key={tag}
                            tag={tag}
                            selected={state.selectedTags.includes(tag)}
                            onToggle={toggleTag}
                          />
                        ))}
                      </div>
                      {state.selectedTags.length > 0 && (
                        <p className="text-xs text-[var(--muted-foreground)]">
                          {state.selectedTags.length} {t("editor.tagsSelected")}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </Reveal>

      {/* ------------------------------------------------------------------ */}
      {/* Publish Controls                                                     */}
      {/* ------------------------------------------------------------------ */}
      <Reveal>
        <footer className="border-t border-[var(--border)] bg-[var(--muted)]/20">
          <div className="max-w-[1600px] mx-auto px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {/* Status badge */}
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border",
                  state.publishStatus === "published"
                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                    : "bg-[var(--muted)] text-[var(--muted-foreground)] border-[var(--border)]"
                )}
              >
                <span
                  className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    state.publishStatus === "published"
                      ? "bg-emerald-500"
                      : "bg-[var(--muted-foreground)]"
                  )}
                />
                {state.publishStatus === "published"
                  ? t("editor.statusPublished")
                  : t("editor.statusDraft")}
              </span>

              {state.selectedTags.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {state.selectedTags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-[var(--muted)] text-[var(--muted-foreground)] border border-[var(--border)]"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => toggleTag(tag)}
                        aria-label={`${t("editor.removeTag")} ${tag}`}
                        className="hover:text-[var(--foreground)] transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  {state.selectedTags.length > 3 && (
                    <span className="text-xs text-[var(--muted-foreground)]">
                      +{state.selectedTags.length - 3} {t("editor.moreTags")}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setState((prev) => ({
                    ...prev,
                    publishStatus: "draft",
                    saveStatus: "saving",
                  }));
                  setTimeout(() => {
                    setState((prev) => ({ ...prev, saveStatus: "saved" }));
                  }, 900);
                }}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200",
                  "border border-[var(--border)] bg-[var(--background)]",
                  "text-[var(--foreground)] hover:border-[var(--brand-accent)] hover:bg-[var(--muted)]/50",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                )}
              >
                <Save className="w-4 h-4" />
                {t("editor.saveDraft")}
              </button>

              <button
                type="button"
                onClick={() =>
                  updateField("previewMode", !state.previewMode)
                }
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200",
                  "border border-[var(--border)] bg-[var(--background)]",
                  "text-[var(--foreground)] hover:border-[var(--brand-accent)] hover:bg-[var(--muted)]/50",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                )}
              >
                <Eye className="w-4 h-4" />
                {t("editor.previewPost")}
              </button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setState((prev) => ({
                    ...prev,
                    publishStatus: "published",
                    saveStatus: "saving",
                  }));
                  setTimeout(() => {
                    setState((prev) => ({ ...prev, saveStatus: "saved" }));
                  }, 1000);
                }}
                className={cn(
                  "flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200",
                  "bg-[var(--brand-accent)] text-[var(--brand-accent-fg)]",
                  "hover:opacity-90 shadow-[0_2px_8px_rgba(0,0,0,0.12)]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2"
                )}
              >
                <Send className="w-4 h-4" />
                {state.publishStatus === "published"
                  ? t("editor.updatePost")
                  : t("editor.publishPost")}
              </motion.button>
            </div>
          </div>
        </footer>
      </Reveal>
    </div>
  );
}