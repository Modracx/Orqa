/**
 * Orqa - Professional Edition
 * Orqa is an open-source, multi-page budgeting web app built with Next.js, PostgreSQL, and Prisma.
 * Version: 1.0.0
 * Kenneth D'silva (Modracx), Copyright (c) March 2026
 * Licensed under the MIT License – https://opensource.org/licenses/MIT
 */
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserById } from "@/lib/user-context";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const user = await resolveUserById(Number(searchParams.get("userId")) || undefined);
  const expenses = await prisma.expense.findMany({
    where: {
      userId: user.id,
    },
    include: {
      budget: true,
      account: true,
    },
    orderBy: {
      spentAt: "desc",
    },
  });

  return NextResponse.json(expenses);
}

export async function POST(request: Request) {
  const body = await request.json();
  const user = await resolveUserById(body.userId);
  const budget = await prisma.budget.findFirst({
    where: {
      id: body.budgetId,
      userId: user.id,
    },
  });

  if (!budget) {
    return NextResponse.json({ error: "Budget not found for user" }, { status: 400 });
  }

  if (body.accountId) {
    const account = await prisma.account.findFirst({
      where: {
        id: body.accountId,
        userId: user.id,
      },
    });

    if (!account) {
      return NextResponse.json({ error: "Account not found for user" }, { status: 400 });
    }
  }

  const expense = await prisma.expense.create({
    data: {
      userId: user.id,
      budgetId: body.budgetId,
      accountId: body.accountId || null,
      title: body.title,
      amount: body.amount,
      spentAt: new Date(body.spentAt),
      note: body.note || null,
    },
  });

  return NextResponse.json(expense, { status: 201 });
}
