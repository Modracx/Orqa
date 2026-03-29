/**
 * Orqa - Professional Edition
 * Orqa is an open-source, multi-page budgeting web app built with Next.js, PostgreSQL, and Prisma.
 * Version: 1.0.0
 * Kenneth D'silva (Modracx), Copyright (c) March 2026
 * Licensed under the MIT License – https://opensource.org/licenses/MIT
 */
import { AppShell, PageIntro } from "@/app/_components/app-shell";
import { createExpense } from "@/lib/actions";
import { getDashboardData } from "@/lib/data";
import { formatCurrency } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function ExpensesPage() {
  const { user, budgets } = await getDashboardData();
  const recentExpenses = budgets
    .flatMap((budget) =>
      budget.expenses.map((expense) => ({
        ...expense,
        budgetName: budget.name,
        budgetCategory: budget.category,
      })),
    )
    .sort((a, b) => new Date(b.spentAt).getTime() - new Date(a.spentAt).getTime());

  return (
    <AppShell activePath="/expenses" user={user}>
      <PageIntro eyebrow="Expenses" title="Record and review spending." />

      <section className="page-split">
        <form action={createExpense} className="panel panel-accent">
          <div className="panel-heading">
            <span className="panel-kicker">New</span>
            <h2>Log Expense</h2>
          </div>
          <input type="hidden" name="userId" value={user.id} />
          <label>
            Budget
            <select name="budgetId" required defaultValue="">
              <option value="" disabled>Select a budget</option>
              {budgets.map((budget) => (
                <option key={budget.id} value={budget.id}>
                  {budget.name} · {budget.category}
                </option>
              ))}
            </select>
          </label>
          <div className="ledger-form-row">
            <label>
              Title
              <input name="title" placeholder="Groceries" required />
            </label>
            <label>
              Amount
              <input name="amount" type="number" min="0" step="0.01" required />
            </label>
          </div>
          <label>
            Date
            <input name="spentAt" type="date" required />
          </label>
          <label>
            Note
            <textarea name="note" rows={2} placeholder="Optional" />
          </label>
          <button type="submit" disabled={budgets.length === 0}>
            Save expense
          </button>
        </form>

        <section className="budget-list">
          {recentExpenses.length === 0 ? (
            <article className="empty-state">
              <h2>No expenses yet</h2>
              <p>Record the first expense to start building the ledger.</p>
            </article>
          ) : (
            <article className="budget-card">
              <div className="budget-card-top">
                <div>
                  <p className="budget-category">Ledger</p>
                  <h2>All Expenses</h2>
                  <p className="budget-month">Most recent first</p>
                </div>
                <div className="budget-metrics">
                  <strong>
                    {formatCurrency(
                      recentExpenses.reduce((s, e) => s + e.amount, 0),
                      user.preferredCurrency,
                      user.locale,
                    )}
                  </strong>
                  <span>{recentExpenses.length} entries</span>
                </div>
              </div>
              <ul className="ledger-rows">
                {recentExpenses.map((expense) => (
                  <li key={expense.id} className="ledger-row" style={{ gridTemplateColumns: "3.5rem 1fr auto" }}>
                    <span className="ledger-row-date">
                      {new Date(expense.spentAt).toLocaleDateString(user.locale, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <span className="ledger-row-desc">
                      {expense.title}
                      <em>{expense.budgetName} · {expense.budgetCategory}</em>
                    </span>
                    <strong className="ledger-row-amount">
                      {formatCurrency(expense.amount, user.preferredCurrency, user.locale)}
                    </strong>
                  </li>
                ))}
              </ul>
            </article>
          )}
        </section>
      </section>
    </AppShell>
  );
}
