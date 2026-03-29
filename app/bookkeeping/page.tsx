/**
 * Orqa - Professional Edition
 * Orqa is an open-source, multi-page budgeting web app built with Next.js, PostgreSQL, and Prisma.
 * Version: 1.0.0
 * Kenneth D'silva (Modracx), Copyright (c) March 2026
 * Licensed under the MIT License – https://opensource.org/licenses/MIT
 */
import { AppShell, PageIntro } from "@/app/_components/app-shell";
import { createTransaction } from "@/lib/actions";
import { getBookkeepingData } from "@/lib/data";
import { formatCurrency } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function BookkeepingPage() {
  const { user, months, totals } = await getBookkeepingData();

  return (
    <AppShell activePath="/bookkeeping" user={user}>
      <PageIntro
        eyebrow="Books"
        title="General transaction ledger."
        copy="Sales and receipts are credits (+). Purchases and payments are debits (−). Set an opening balance in Workspace Settings."
      />

      {/* Form + Summary side by side */}
      <section className="ledger-top">
        <form action={createTransaction} className="panel panel-accent">
          <div className="panel-heading">
            <span className="panel-kicker">New entry</span>
            <h2>Log Transaction</h2>
          </div>
          <input type="hidden" name="userId" value={user.id} />
          <div className="ledger-form-row">
            <label>
              Date
              <input name="date" type="date" required />
            </label>
            <label>
              Amount
              <input name="amount" type="number" min="0.01" step="0.01" required />
            </label>
          </div>
          <label>
            Description
            <input name="description" placeholder="Client invoice #42" required />
          </label>
          <label>
            Type
            <select name="type" required defaultValue="">
              <option value="" disabled>Select type</option>
              <option value="Sale">Sale — revenue from selling</option>
              <option value="Receipt">Receipt — money received</option>
              <option value="Purchase">Purchase — goods or supplies bought</option>
              <option value="Payment">Payment — bill or obligation paid</option>
            </select>
          </label>
          <label>
            Note
            <textarea name="note" rows={2} placeholder="Optional" />
          </label>
          <button type="submit">Save transaction</button>
        </form>

        <aside className="panel ledger-summary-panel">
          <div className="panel-heading">
            <span className="panel-kicker">All time</span>
            <h2>Summary</h2>
          </div>
          <div className="ledger-stat-list">
            <div className="ledger-stat-row">
              <span>Opening Balance</span>
              <strong>{formatCurrency(totals.openingBalance, user.preferredCurrency, user.locale)}</strong>
            </div>
            <div className="ledger-stat-divider" />
            <div className="ledger-stat-row">
              <span>Total In</span>
              <strong style={{ color: "var(--teal)" }}>
                +{formatCurrency(totals.totalIn, user.preferredCurrency, user.locale)}
              </strong>
            </div>
            <div className="ledger-stat-row">
              <span>Total Out</span>
              <strong style={{ color: "var(--accent)" }}>
                −{formatCurrency(totals.totalOut, user.preferredCurrency, user.locale)}
              </strong>
            </div>
            <div className="ledger-stat-divider" />
            <div className="ledger-stat-row ledger-stat-closing">
              <span>Closing Balance</span>
              <strong style={{ color: totals.closingBalance >= 0 ? "var(--teal)" : "var(--accent)" }}>
                {formatCurrency(totals.closingBalance, user.preferredCurrency, user.locale)}
              </strong>
            </div>
          </div>
        </aside>
      </section>

      {/* Monthly ledger */}
      <section className="budget-list">
        {months.length === 0 ? (
          <article className="empty-state">
            <h2>No transactions yet</h2>
            <p>Log the first transaction to start the ledger.</p>
          </article>
        ) : (
          months.map((month) => {
            const label = new Date(month.key + "-02").toLocaleDateString(user.locale, {
              month: "long",
              year: "numeric",
            });

            return (
              <article className="budget-card" key={month.key}>
                <div className="ledger-month-header">
                  <div>
                    <p className="budget-category">Monthly ledger</p>
                    <h2>{label}</h2>
                  </div>
                  <div className="ledger-month-meta">
                    <span>
                      Opening&nbsp;
                      <strong>{formatCurrency(month.openingBalance, user.preferredCurrency, user.locale)}</strong>
                    </span>
                    <span style={{ color: "var(--teal)" }}>
                      In&nbsp;
                      <strong>+{formatCurrency(month.totalIn, user.preferredCurrency, user.locale)}</strong>
                    </span>
                    <span style={{ color: "var(--accent)" }}>
                      Out&nbsp;
                      <strong>−{formatCurrency(month.totalOut, user.preferredCurrency, user.locale)}</strong>
                    </span>
                  </div>
                </div>

                <ul className="ledger-rows">
                  {month.transactions.map((tx) => (
                    <li key={tx.id} className="ledger-row">
                      <span className="ledger-row-date">
                        {new Date(tx.date).toLocaleDateString(user.locale, {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                      <span className="ledger-row-desc">
                        {tx.description}
                        {tx.note ? <em>{tx.note}</em> : null}
                      </span>
                      <span className="ledger-row-type">{tx.type}</span>
                      <strong
                        className="ledger-row-amount"
                        style={{ color: tx.isCredit ? "var(--teal)" : "var(--accent)" }}
                      >
                        {tx.isCredit ? "+" : "−"}
                        {formatCurrency(tx.amount, user.preferredCurrency, user.locale)}
                      </strong>
                    </li>
                  ))}
                </ul>

                <div className="ledger-month-footer">
                  <span>Closing balance</span>
                  <strong style={{ color: month.closingBalance >= 0 ? "var(--teal)" : "var(--accent)" }}>
                    {formatCurrency(month.closingBalance, user.preferredCurrency, user.locale)}
                  </strong>
                </div>
              </article>
            );
          })
        )}
      </section>
    </AppShell>
  );
}
