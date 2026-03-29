/**
 * Orqa - Professional Edition
 * Orqa is an open-source, multi-page budgeting web app built with Next.js, PostgreSQL, and Prisma.
 * Version: 1.0.0
 * Kenneth D'silva (Modracx), Copyright (c) March 2026
 * Licensed under the MIT License – https://opensource.org/licenses/MIT
 */
import Link from "next/link";

type AppShellProps = {
  activePath: "/" | "/workspaces" | "/budgets" | "/expenses" | "/bookkeeping";
  user: {
    name: string;
    preferredCurrency: string;
  };
  children: React.ReactNode;
};

const NAV_ITEMS: Array<{ href: AppShellProps["activePath"]; label: string }> = [
  { href: "/", label: "Overview" },
  { href: "/workspaces", label: "Workspaces" },
  { href: "/budgets", label: "Budgets" },
  { href: "/expenses", label: "Expenses" },
  { href: "/bookkeeping", label: "Books" },
];

export function AppShell({ activePath, user, children }: AppShellProps) {
  return (
    <main className="page-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark">O</div>
          <div>
            <p className="brand-name">Orqa</p>
            <p className="brand-meta">Budgeting & bookkeeping</p>
          </div>
        </div>
        <nav className="primary-nav" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={item.href === activePath ? "nav-link nav-link-active" : "nav-link"}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="topbar-meta">
          <div className="status-pill">
            <span className="status-dot" />
            <span>{user.preferredCurrency} workspace</span>
          </div>
          <div className="topbar-period">
            <span>Active</span>
            <strong>{user.name}</strong>
          </div>
        </div>
      </header>
      {children}
    </main>
  );
}

export function PageIntro({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: string;
  copy?: string;
}) {
  return (
    <section className="section-heading section-heading-wide">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        {copy ? <p className="section-copy">{copy}</p> : null}
      </div>
    </section>
  );
}
