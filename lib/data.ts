export interface NavLink {
  label: string;
  href: string;
  key: string;
}

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  readTime: string;
  tags: string[];
  image?: string;
  content?: string;
  featured?: boolean;
}

export interface Author {
  name: string;
  bio: string;
  avatar?: string;
  twitter?: string;
  github?: string;
  website?: string;
  specialties?: string[];
}

export const BLOG_NAME = "Inkwell";
export const BLOG_TAGLINE = "Ideas worth reading, written in plain text.";
export const AUTHOR_NAME = "Jordan Mercer";

export const navLinks: NavLink[] = [
  { label: "Home", href: "/", key: "home" },
  { label: "Write", href: "/write", key: "write" },
  { label: "Tags", href: "/tags/technology", key: "tags" },
];

export const ALL_TAGS = [
  "Technology",
  "Design",
  "Writing",
  "Open Source",
  "JavaScript",
  "MDX",
  "Performance",
  "Accessibility",
  "Typography",
  "Workflow",
  "Next.js",
  "Node.js",
  "React",
  "Dark Mode",
  "UX",
  "Tooling",
  "Tutorial",
  "Career",
];

export const MOCK_POSTS: Post[] = [
  {
    slug: "how-i-built-a-static-blog-with-nextjs-14-and-mdx",
    title: "How I Built a Static Blog With Next.js 14 and MDX",
    excerpt:
      "A step-by-step walkthrough of setting up a content pipeline using the App Router, next-mdx-remote, and Tailwind Typography.",
    author: "Jordan Mercer",
    date: "May 28, 2025",
    readTime: "11 min read",
    tags: ["Next.js", "MDX", "Tutorial"],
    image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/59d85973383340f489b9c15442cba8b1.webp",
    featured: true,
  },
  {
    slug: "syntax-highlighting-without-the-bloat-shiki-vs-prism",
    title: "Syntax Highlighting Without the Bloat: Shiki vs. Prism.js",
    excerpt:
      "A practical comparison of the two most popular code highlighting libraries, with bundle size benchmarks and real rendering examples.",
    author: "Anika Osei",
    date: "June 3, 2025",
    readTime: "7 min read",
    tags: ["Performance", "Tooling", "Code"],
    image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/107f77f8746845cdba4476102101f6b9.png",
  },
  {
    slug: "writing-for-the-web-why-line-length-matters",
    title: "Writing for the Web: Why Your Line Length Matters More Than Your Font",
    excerpt:
      "Typography research shows that line length has a bigger impact on reading comfort than typeface choice. Here's what the data says.",
    author: "Jordan Mercer",
    date: "June 7, 2025",
    readTime: "6 min read",
    tags: ["Typography", "Design", "UX"],
    image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/64d9e0a945ad4029b40103f19d31d6de.png",
  },
  {
    slug: "table-of-contents-done-right-auto-generating-toc-from-markdown",
    title: "Table of Contents Done Right: Auto-Generating TOC From Markdown Headings",
    excerpt:
      "A deep dive into remark plugins and scroll-spy logic for building a sticky, accessible table of contents from any MDX document.",
    author: "Priya Sundaram",
    date: "June 10, 2025",
    readTime: "9 min read",
    tags: ["Accessibility", "MDX", "React"],
    image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/a8d96b7f180d483d8f5a976db088615f.jpeg",
  },
  {
    slug: "dark-mode-for-reading-contrast-ratios-eye-strain-science",
    title: "Dark Mode for Reading: Contrast Ratios, Eye Strain, and the Science Behind It",
    excerpt:
      "Not all dark modes are created equal. We look at WCAG guidelines, real-world contrast ratios, and what makes a dark theme comfortable.",
    author: "Anika Osei",
    date: "June 14, 2025",
    readTime: "5 min read",
    tags: ["Design", "Accessibility", "Dark Mode"],
    image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/7474ab2374e24635a3fb6844c9b2b548.jpeg",
  },
  {
    slug: "from-draft-to-published-markdown-first-writing-workflow",
    title: "From Draft to Published: A Markdown-First Writing Workflow",
    excerpt:
      "How to go from raw ideas in a plain text file to a polished, SEO-optimized post using only open-source tools and a terminal.",
    author: "Jordan Mercer",
    date: "June 18, 2025",
    readTime: "10 min read",
    tags: ["Writing", "Workflow", "Open Source"],
    image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/16fd828893f34ebd80512be2f69a4181.webp",
  },
];

export const FEATURED_POST: Post = {
  slug: "the-markdown-renaissance-why-plain-text-is-winning-again",
  title: "The Markdown Renaissance: Why Plain Text Is Winning Again",
  excerpt:
    "From Notion to Obsidian to GitHub READMEs, plain text is staging a quiet comeback. We explore why developers and writers alike are returning to the simplicity of markdown — and what that means for the future of publishing.",
  author: "Jordan Mercer",
  date: "June 12, 2025",
  readTime: "8 min read",
  tags: ["Technology", "Writing", "Open Source"],
  image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/2708cbb068e44f9db375ecd64bf88fbc.jpg",
  featured: true,
};

export const MOCK_AUTHOR: Author = {
  name: "Marcus Hale",
  bio: "Marcus Hale is a senior software engineer and technical writer focused on JavaScript runtimes, web performance, and developer tooling. He has spent the last eight years building production systems at scale and translating low-level concepts into clear, practical writing.",
  avatar: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/e20f322c7fef44f494dae1ed55fcb3a1.jpg",
  twitter: "@marcushale_dev",
  github: "github.com/marcushale",
  website: "marcushale.dev",
  specialties: ["JavaScript", "Node.js", "Web Performance", "Developer Tooling"],
};