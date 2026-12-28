"use client";

import type { Dictionary } from "@/lib/i18n";

export const AUTHOR_LINKS = {
  github: "https://github.com/rastrahm/legal-title-bridge",
  gitlab: "https://gitlab.com/rastrahm/legal-title-bridge",
  portfolio: "https://rastrahm.site",
  linkedin: "https://www.linkedin.com/in/rolando-strahm/",
} as const;

/**
 * Site footer with links to the author's repositories and profiles.
 */
export function AppFooter({ dict }: { dict: Dictionary }) {
  const links = [
    { href: AUTHOR_LINKS.github, label: dict.footerGithub },
    { href: AUTHOR_LINKS.gitlab, label: dict.footerGitlab },
    { href: AUTHOR_LINKS.portfolio, label: dict.footerPortfolio },
    { href: AUTHOR_LINKS.linkedin, label: dict.footerLinkedin },
  ];
  return (
    <footer
      className="mt-auto border-t border-slate-800 bg-slate-950/80"
      data-testid="app-footer"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-sm">
        <p className="text-slate-400">{dict.footerBy}</p>
        <nav aria-label={dict.footerLabel} className="flex flex-wrap gap-4">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 transition hover:text-cyan-200"
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
