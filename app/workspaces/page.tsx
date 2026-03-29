/**
 * Orqa - Professional Edition
 * Orqa is an open-source, multi-page budgeting web app built with Next.js, PostgreSQL, and Prisma.
 * Version: 1.0.0
 * Kenneth D'silva (Modracx), Copyright (c) March 2026
 * Licensed under the MIT License – https://opensource.org/licenses/MIT
 */
import { AppShell, PageIntro } from "@/app/_components/app-shell";
import {
  CURRENCIES,
  createWorkspace,
  switchWorkspace,
  updateWorkspaceSettings,
} from "@/lib/actions";
import { getDashboardData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function WorkspacesPage() {
  const { user, users } = await getDashboardData();

  return (
    <AppShell activePath="/workspaces" user={user}>
      <PageIntro eyebrow="Workspaces" title="Manage workspaces and currency." />

      <section className="form-grid">
        <form action={switchWorkspace} className="panel panel-minimal">
          <div className="panel-heading">
            <span className="panel-kicker">Switch</span>
            <h2>Active Workspace</h2>
            <p>Select a workspace to make it active.</p>
          </div>
          <label>
            Workspace
            <select name="userId" defaultValue={String(user.id)}>
              {users.map((workspaceUser) => (
                <option key={workspaceUser.id} value={workspaceUser.id}>
                  {workspaceUser.name}
                </option>
              ))}
            </select>
          </label>
          <button type="submit">Switch workspace</button>
        </form>

        <form action={updateWorkspaceSettings} className="panel panel-minimal">
          <div className="panel-heading">
            <span className="panel-kicker">Settings</span>
            <h2>Workspace Settings</h2>
            <p>Currency and opening balance for this workspace.</p>
          </div>
          <input type="hidden" name="userId" value={user.id} />
          <label>
            Preferred currency
            <select name="preferredCurrency" defaultValue={user.preferredCurrency}>
              {CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} · {currency.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Opening balance
            <input
              name="openingBalance"
              type="number"
              step="0.01"
              defaultValue={user.openingBalance}
              placeholder="0.00"
            />
          </label>
          <button type="submit">Save settings</button>
        </form>

        <form action={createWorkspace} className="panel panel-minimal">
          <div className="panel-heading">
            <span className="panel-kicker">New</span>
            <h2>New Workspace</h2>
            <p>Add another isolated workspace with its own currency.</p>
          </div>
          <label>
            Name
            <input name="name" placeholder="Rhea Finance" required />
          </label>
          <label>
            Email
            <input name="email" type="email" placeholder="optional@workspace.com" />
          </label>
          <label>
            Base currency
            <select name="preferredCurrency" defaultValue="USD">
              {CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} · {currency.label}
                </option>
              ))}
            </select>
          </label>
          <button type="submit">Create workspace</button>
        </form>
      </section>

      <section className="account-grid">
        {users.map((workspaceUser) => (
          <article className="account-card" key={workspaceUser.id}>
            <div className="account-card-top">
              <div>
                <p className="budget-category">
                  {workspaceUser.id === user.id ? "Active workspace" : "Workspace"}
                </p>
                <h2>{workspaceUser.name}</h2>
                <p className="budget-month">{workspaceUser.email || "No email assigned"}</p>
              </div>
              <div className="budget-metrics">
                <span>Currency</span>
                <strong>{workspaceUser.preferredCurrency}</strong>
              </div>
            </div>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
