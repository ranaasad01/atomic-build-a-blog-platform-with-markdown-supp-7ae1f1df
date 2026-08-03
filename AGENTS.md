# AGENTS.md

Project conventions for AI agents and humans editing this codebase.

## Original request
Build a blog platform with markdown support

## Goal
Build a content-first editorial blog platform with markdown support, post feed, post detail, markdown editor, and tag archive pages.

## Project type
blog

## Design system — match this exactly
- Color tokens: `--background: #F9F6F1`, `--foreground: #1C1917`, `--card: #FFFFFF`, `--border: #DDD8D0`, `--muted-foreground: #6B6460`, `--primary: #B45309`, `--accent: #E8F4F0`, `--brand-primary: #18181B`, `--brand-on-primary: #FFFFFF`, `--brand-secondary: #3F3F46`, `--brand-accent: #EC4899`, `--brand-muted: #E8ECF0`

## Existing components — reuse these, don't create near-duplicates
- LanguageToggle (components/LanguageToggle.tsx)
- LocaleProvider (components/LocaleProvider.tsx)

## Existing i18n namespaces
Every translation key must be namespaced (`hero.title`, never a bare `title`) so two components never collide on the same catalog slot. Reuse one of these, or pick a new, distinct name:
`editor`, `feed`, `footer`, `home`, `nav`, `post`, `postDetail`, `tagArchive`, `tags`, `tagsTech`, `write`, `writeEditor`

When editing or adding pages: preserve the design system above, reuse existing components and the shared nav data file, and keep the established structure and tone.
