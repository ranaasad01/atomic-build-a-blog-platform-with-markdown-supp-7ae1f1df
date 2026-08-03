"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Code2 as Github, MessageCircle as Twitter, Mail } from 'lucide-react';
import { useTranslations } from "next-intl";
import { navLinks, BLOG_NAME, AUTHOR_NAME, BLOG_TAGLINE } from "@/lib/data";
import { fadeInUp } from "@/lib/motion";

export function Footer() {
  const pathname = usePathname();
  const t = useTranslations();
  const navT = t.raw("nav") as Record<string, string>;
  const footerT = t.raw("footer") as Record<string, string>;

  function handleNavClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) {
    if (href.startsWith("#")) {
      if (pathname === "/") {
        e.preventDefault();
        document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      }
    }
  }

  function getHref(href: string) {
    if (href.startsWith("#")) {
      return pathname === "/" ? href : "/" + href;
    }
    return href;
  }

  return (
    <footer
      className="border-t border-[var(--border)] bg-[var(--card)] mt-auto"
      aria-label="Site footer"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-10"
        >
          {/* Brand column */}
          <div className="md:col-span-1">
            <Link
              href="/"
              className="font-['Libre_Bodoni',Georgia,serif] text-lg font-bold text-[var(--foreground)] hover:text-[var(--primary)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded"
            >
              {BLOG_NAME}
            </Link>
            <p className="mt-3 text-sm text-[var(--muted-foreground)] leading-relaxed max-w-xs">
              {BLOG_TAGLINE}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
                className="p-1.5 rounded text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:bg-[var(--accent)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <Twitter className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="p-1.5 rounded text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:bg-[var(--accent)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="mailto:hello@inkwell.dev"
                aria-label="Email"
                className="p-1.5 rounded text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:bg-[var(--accent)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Navigation column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--muted-foreground)] mb-4">
              {footerT["nav_heading"] ?? "Navigation"}
            </h3>
            <ul className="space-y-2">
              {navLinks.map((link) => (
                <li key={link.key}>
                  <Link
                    href={getHref(link.href)}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className="text-sm text-[var(--muted-foreground)] hover:text-[var(--primary)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded"
                  >
                    {navT[link.key] ?? link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Topics column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--muted-foreground)] mb-4">
              {footerT["topics_heading"] ?? "Topics"}
            </h3>
            <ul className="space-y-2">
              {(
                Array.isArray(t.raw("footer.topics"))
                  ? (t.raw("footer.topics") as string[])
                  : []
              ).map((topic, i) => (
                <li key={i}>
                  <Link
                    href={`/tags/${topic.toLowerCase().replace(/\s+/g, "-")}`}
                    className="text-sm text-[var(--muted-foreground)] hover:text-[var(--primary)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded"
                  >
                    {topic}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-[var(--muted-foreground)]">
            {footerT["copyright"]
              ? footerT["copyright"].replace("{year}", "2025")
              : `© 2025 ${BLOG_NAME}. All rights reserved.`}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            {footerT["made_by"]
              ? footerT["made_by"].replace("{author}", AUTHOR_NAME)
              : `Written by ${AUTHOR_NAME}`}
          </p>
        </div>
      </div>
    </footer>
  );
}