/**
 * Orqa - Professional Edition
 * Orqa is an open-source, multi-page budgeting web app built with Next.js, PostgreSQL, and Prisma.
 * Version: 1.0.0
 * Kenneth D'silva (Modracx), Copyright (c) March 2026
 * Licensed under the MIT License – https://opensource.org/licenses/MIT
 */
import { prisma } from "@/lib/prisma";
import { setActiveUserCookie } from "@/lib/user-context";
import { revalidatePath } from "next/cache";

export const CURRENCIES = [
  { code: "USD", label: "US Dollar" },
  { code: "EUR", label: "Euro" },
  { code: "GBP", label: "British Pound" },
  { code: "INR", label: "Indian Rupee" },
  { code: "CAD", label: "Canadian Dollar" },
  { code: "AUD", label: "Australian Dollar" },
  { code: "JPY", label: "Japanese Yen" },
  { code: "SGD", label: "Singapore Dollar" },
] as const;

function revalidateAppPages() {
  revalidatePath("/");
  revalidatePath("/workspaces");
  revalidatePath("/budgets");
  revalidatePath("/expenses");
  revalidatePath("/bookkeeping");
}

export async function switchWorkspace(formData: FormData) {
  "use server";

  const userId = Number(formData.get("userId"));

  if (!userId) {
    return;
  }

  await setActiveUserCookie(userId);
  revalidateAppPages();
}

export async function createWorkspace(formData: FormData) {
  "use server";

  const name = String(formData.get("name") || "");
  const email = String(formData.get("email") || "");
  const preferredCurrency = String(formData.get("preferredCurrency") || "USD");

  if (!name) {
    return;
  }

  const user = await prisma.user.create({
    data: {
      name,
      email: email || null,
      preferredCurrency,
    },
  });

  await setActiveUserCookie(user.id);
  revalidateAppPages();
}

export async function updateWorkspaceSettings(formData: FormData) {
  "use server";

  const userId = Number(formData.get("userId"));
  const preferredCurrency = String(formData.get("preferredCurrency") || "USD");
  const openingBalance = Number(formData.get("openingBalance") ?? 0);

  if (!userId) {
    return;
  }

  await prisma.user.update({
    where: { id: userId },
    data: { preferredCurrency, openingBalance: Number.isNaN(openingBalance) ? 0 : openingBalance },
  });

  await setActiveUserCookie(userId);
  revalidateAppPages();
}

export async function createBudget(formData: FormData) {
  "use server";

  const userId = Number(formData.get("userId"));
  const name = String(formData.get("name") || "");
  const category = String(formData.get("category") || "");
  const amount = Number(formData.get("amount"));
  const month = String(formData.get("month") || "");

  if (!userId || !name || !category || !month || Number.isNaN(amount)) {
    return;
  }

  await prisma.budget.create({
    data: {
      userId,
      name,
      category,
      amount,
      month: new Date(`${month}-01T00:00:00.000Z`),
    },
  });

  revalidateAppPages();
}

export async function createExpense(formData: FormData) {
  "use server";

  const userId = Number(formData.get("userId"));
  const budgetId = Number(formData.get("budgetId"));
  const title = String(formData.get("title") || "");
  const amount = Number(formData.get("amount"));
  const spentAt = String(formData.get("spentAt") || "");
  const note = String(formData.get("note") || "");

  if (!userId || !budgetId || !title || !spentAt || Number.isNaN(amount)) {
    return;
  }

  const budget = await prisma.budget.findFirst({
    where: {
      id: budgetId,
      userId,
    },
  });

  if (!budget) {
    return;
  }

  await prisma.expense.create({
    data: {
      userId,
      budgetId,
      title,
      amount,
      spentAt: new Date(spentAt),
      note: note || null,
    },
  });

  revalidateAppPages();
}

export async function createTransaction(formData: FormData) {
  "use server";

  const userId = Number(formData.get("userId"));
  const description = String(formData.get("description") || "");
  const type = String(formData.get("type") || "");
  const amount = Number(formData.get("amount"));
  const date = String(formData.get("date") || "");
  const note = String(formData.get("note") || "");

  const validTypes = ["Sale", "Receipt", "Purchase", "Payment"];

  if (!userId || !description || !validTypes.includes(type) || !date || Number.isNaN(amount) || amount <= 0) {
    return;
  }

  await prisma.transaction.create({
    data: {
      userId,
      description,
      type,
      amount,
      date: new Date(date),
      note: note || null,
    },
  });

  revalidateAppPages();
}
