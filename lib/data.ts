/**
 * Orqa - Professional Edition
 * Orqa is an open-source, multi-page budgeting web app built with Next.js, PostgreSQL, and Prisma.
 * Version: 1.0.0
 * Kenneth D'silva (Modracx), Copyright (c) March 2026
 * Licensed under the MIT License – https://opensource.org/licenses/MIT
 */
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/money";
import { getUserContext, resolveUserById } from "@/lib/user-context";

const CREDIT_TYPES = ["Sale", "Receipt"];

export async function getDashboardData(userId?: number) {
  const context = userId ? null : await getUserContext();
  const user = userId ? await resolveUserById(userId) : context!.activeUser;
  const users = context?.users ?? [user];

  const [budgets, rawTransactions] = await Promise.all([
    prisma.budget.findMany({
      where: { userId: user.id },
      include: {
        expenses: {
          where: { userId: user.id },
          orderBy: { spentAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.transaction.findMany({
      where: { userId: user.id },
    }),
  ]);

  const normalizedBudgets = budgets.map((budget) => {
    const limit = toNumber(budget.amount.toString());
    const spent = budget.expenses.reduce(
      (sum, expense) => sum + toNumber(expense.amount.toString()),
      0,
    );
    return {
      id: budget.id,
      name: budget.name,
      category: budget.category,
      month: budget.month.toISOString(),
      limit,
      spent,
      remaining: limit - spent,
      expenses: budget.expenses.map((expense) => ({
        id: expense.id,
        title: expense.title,
        amount: toNumber(expense.amount.toString()),
        spentAt: expense.spentAt.toISOString(),
        note: expense.note,
      })),
    };
  });

  const totalBudgeted = normalizedBudgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = normalizedBudgets.reduce((sum, b) => sum + b.spent, 0);

  const openingBalance = toNumber(user.openingBalance.toString());
  const ledgerNet = rawTransactions.reduce((sum, tx) => {
    const val = toNumber(tx.amount.toString());
    return CREDIT_TYPES.includes(tx.type) ? sum + val : sum - val;
  }, 0);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      preferredCurrency: user.preferredCurrency,
      locale: user.locale,
      openingBalance,
    },
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      preferredCurrency: u.preferredCurrency,
      locale: u.locale,
      openingBalance: toNumber(u.openingBalance.toString()),
    })),
    budgets: normalizedBudgets,
    totals: {
      budgeted: totalBudgeted,
      spent: totalSpent,
      remaining: totalBudgeted - totalSpent,
    },
    ledgerNet: openingBalance + ledgerNet,
  };
}

export async function getBookkeepingData(userId?: number) {
  const context = userId ? null : await getUserContext();
  const user = userId ? await resolveUserById(userId) : context!.activeUser;

  const transactions = await prisma.transaction.findMany({
    where: { userId: user.id },
    orderBy: { date: "asc" },
  });

  const openingBalance = toNumber(user.openingBalance.toString());

  // Group transactions by YYYY-MM
  const monthMap = new Map<string, Array<{
    id: number;
    date: string;
    description: string;
    type: string;
    amount: number;
    note: string | null;
  }>>();

  for (const tx of transactions) {
    const key = tx.date.toISOString().slice(0, 7); // "2026-03"
    if (!monthMap.has(key)) monthMap.set(key, []);
    monthMap.get(key)!.push({
      id: tx.id,
      date: tx.date.toISOString(),
      description: tx.description,
      type: tx.type,
      amount: toNumber(tx.amount.toString()),
      note: tx.note,
    });
  }

  // Build monthly periods with opening/closing balances
  let runningBalance = openingBalance;
  const months: Array<{
    key: string;
    openingBalance: number;
    closingBalance: number;
    totalIn: number;
    totalOut: number;
    transactions: Array<{
      id: number;
      date: string;
      description: string;
      type: string;
      amount: number;
      isCredit: boolean;
      note: string | null;
    }>;
  }> = [];

  for (const [key, txs] of monthMap) {
    const totalIn = txs
      .filter((tx) => CREDIT_TYPES.includes(tx.type))
      .reduce((sum, tx) => sum + tx.amount, 0);
    const totalOut = txs
      .filter((tx) => !CREDIT_TYPES.includes(tx.type))
      .reduce((sum, tx) => sum + tx.amount, 0);

    const monthOpening = runningBalance;
    const monthClosing = monthOpening + totalIn - totalOut;
    runningBalance = monthClosing;

    months.push({
      key,
      openingBalance: monthOpening,
      closingBalance: monthClosing,
      totalIn,
      totalOut,
      // Reverse within each month so most-recent shows first
      transactions: [...txs].reverse().map((tx) => ({
        ...tx,
        isCredit: CREDIT_TYPES.includes(tx.type),
      })),
    });
  }

  const allTotalIn = months.reduce((sum, m) => sum + m.totalIn, 0);
  const allTotalOut = months.reduce((sum, m) => sum + m.totalOut, 0);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      preferredCurrency: user.preferredCurrency,
      locale: user.locale,
      openingBalance,
    },
    // Reverse months so most-recent period is first
    months: [...months].reverse(),
    totals: {
      openingBalance,
      totalIn: allTotalIn,
      totalOut: allTotalOut,
      closingBalance: openingBalance + allTotalIn - allTotalOut,
    },
  };
}
