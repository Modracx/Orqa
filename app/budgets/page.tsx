/**
 * Orqa - Professional Edition
 * Orqa is an open-source, multi-page budgeting web app built with Next.js, PostgreSQL, and Prisma.
 * Version: 1.0.0
 * Kenneth D'silva (Modracx), Copyright (c) March 2026
 * Licensed under the MIT License – https://opensource.org/licenses/MIT
 */
import { AppShell, PageIntro } from "@/app/_components/app-shell";
import { createBudget } from "@/lib/actions";
import { getDashboardData } from "@/lib/data";
import { formatCurrency } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function BudgetsPage() {
  const { user, budgets } = await getDashboardData();

  return (
    <AppShell activePath="/budgets" user={user}>
      <PageIntro eyebrow="Budgets" title="Plan budgets and track spending." />

      <section className="page-split">
        <form action={createBudget} className="panel">
          <div className="panel-heading">
            <span className="panel-kicker">New</span>
            <h2>New Budget</h2>
          </div>
          <input type="hidden" name="userId" value={user.id} />
          <div className="ledger-form-row">
            <label>
              Name
              <input name="name" placeholder="Household" required />
            </label>
            <label>
              Category
              <input name="category" placeholder="Bills" required />
            </label>
          </div>
          <div className="ledger-form-row">
            <label>
              Amount
              <input name="amount" type="number" min="0" step="0.01" required />
            </label>
            <label>
              Month
              <input name="month" type="month" required />
            </label>
          </div>
          <button type="submit">Create budget</button>
        </form>

        <section className="budget-list">
          {budgets.length === 0 ? (
            <article className="empty-state">
              <h2>No budgets yet</h2>
              <p>Create your first budget to start tracking expenses.</p>
            </article>
          ) : (
            budgets.map((budget) => {
              const usagePercent = budget.limit === 0 ? 0 : (budget.spent / budget.limit) * 100;

              return (
                <article className="budget-card" key={budget.id}>
                  <div className="budget-card-top">
                    <div>
                      <p className="budget-category">{budget.category}</p>
                      <h2>{budget.name}</h2>
                      <p className="budget-month">
                        {new Date(budget.month).toLocaleDateString(user.locale, {
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="budget-metrics">
                      <span>{formatCurrency(budget.spent, user.preferredCurrency, user.locale)} spent</span>
                      <strong>{formatCurrency(budget.remaining, user.preferredCurrency, user.locale)} left</strong>
                    </div>
                  </div>

                  <div className="progress-track" aria-hidden="true">
                    <div
                      className="progress-fill"
                      style={
                        {
                          width: `${Math.min(usagePercent, 100)}%`,
                          "--fill-width": `${Math.min(usagePercent, 100)}%`,
                        } as React.CSSProperties
                      }
                    />
                  </div>

                  <ul className="ledger-rows">
                    {budget.expenses.length === 0 ? (
                      <li className="expense-empty">No expenses recorded yet.</li>
                    ) : (
                      budget.expenses.map((expense) => (
                        <li key={expense.id} className="ledger-row" style={{ gridTemplateColumns: "3.5rem 1fr auto" }}>
                          <span className="ledger-row-date">
                            {new Date(expense.spentAt).toLocaleDateString(user.locale, {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                          <span className="ledger-row-desc">{expense.title}</span>
                          <strong className="ledger-row-amount">
                            {formatCurrency(expense.amount, user.preferredCurrency, user.locale)}
                          </strong>
                        </li>
                      ))
                    )}
                  </ul>
                </article>
              );
            })
          )}
        </section>
      </section>
    </AppShell>
  );
}
