/**
 * Orqa - Professional Edition
 * Orqa is an open-source, multi-page budgeting web app built with Next.js, PostgreSQL, and Prisma.
 * Version: 1.0.0
 * Kenneth D'silva (Modracx), Copyright (c) March 2026
 * Licensed under the MIT License – https://opensource.org/licenses/MIT
 */
import Link from "next/link";
import { AppShell } from "@/app/_components/app-shell";
import { getDashboardData } from "@/lib/data";
import { formatCurrency } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { user, users, budgets, totals, ledgerNet } = await getDashboardData();
  const activeMonth =
    budgets.length > 0
      ? new Date(budgets[0].month).toLocaleDateString(user.locale, {
          month: "long",
          year: "numeric",
        })
      : null;

  return (
    <AppShell activePath="/" user={user}>
      <section className="hero">
        <div className="hero-copy-block">
          <p className="eyebrow">Overview</p>
          <h1>Simple budgeting, clear books.</h1>
          <p className="hero-copy">
            Plan budgets, log expenses, and keep a transaction ledger across any currency.
          </p>
          <div className="hero-ribbon">
            <span>{users.length} {users.length === 1 ? "workspace" : "workspaces"}</span>
            <span>{user.preferredCurrency}</span>
            {activeMonth ? <span>{activeMonth}</span> : null}
          </div>
        </div>
        <div className="hero-side-panel">
          <div className="hero-side-header">
            <span>Workspace</span>
            <strong>{user.name}</strong>
          </div>
          <div className="totals-grid">
            <article className="metric-card">
              <span>Budgeted</span>
              <strong>{formatCurrency(totals.budgeted, user.preferredCurrency, user.locale)}</strong>
              <small>Planned this period</small>
            </article>
            <article className="metric-card">
              <span>Spent</span>
              <strong>{formatCurrency(totals.spent, user.preferredCurrency, user.locale)}</strong>
              <small>Recorded expenses</small>
            </article>
            <article className="metric-card">
              <span>Remaining</span>
              <strong>{formatCurrency(totals.remaining, user.preferredCurrency, user.locale)}</strong>
              <small>Left in budgets</small>
            </article>
            <article className="metric-card">
              <span>Ledger Net</span>
              <strong style={{ color: ledgerNet >= 0 ? "var(--teal)" : "var(--accent)" }}>
                {formatCurrency(ledgerNet, user.preferredCurrency, user.locale)}
              </strong>
              <small>Books balance</small>
            </article>
          </div>
        </div>
      </section>

      <section className="summary-strip">
        <article className="summary-card">
          <span>Budgets</span>
          <strong>{budgets.length}</strong>
          <small>Active categories</small>
        </article>
        <article className="summary-card">
          <span>Coverage</span>
          <strong>{totals.budgeted > 0 ? Math.round((totals.spent / totals.budgeted) * 100) : 0}%</strong>
          <small>Budget consumption</small>
        </article>
        <article className="summary-card">
          <span>Currency</span>
          <strong>{user.preferredCurrency}</strong>
          <small>This workspace</small>
        </article>
        <article className="summary-card">
          <span>Workspaces</span>
          <strong>{users.length}</strong>
          <small>Total profiles</small>
        </article>
      </section>

      <section className="summary-strip">
        <Link href="/workspaces" className="summary-card summary-link-card">
          <span>Workspaces</span>
          <strong>Users & currency</strong>
          <small>Switch workspace and set currency.</small>
        </Link>
        <Link href="/budgets" className="summary-card summary-link-card">
          <span>Budgets</span>
          <strong>Plan & track</strong>
          <small>Create monthly categories and review spending.</small>
        </Link>
        <Link href="/expenses" className="summary-card summary-link-card">
          <span>Expenses</span>
          <strong>Record spending</strong>
          <small>Log expenses against budgets.</small>
        </Link>
        <Link href="/bookkeeping" className="summary-card summary-link-card">
          <span>Books</span>
          <strong>Daily ledger</strong>
          <small>Sales, receipts, purchases, payments.</small>
        </Link>
      </section>
    </AppShell>
  );
}
