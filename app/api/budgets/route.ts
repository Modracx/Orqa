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
  const budgets = await prisma.budget.findMany({
    where: {
      userId: user.id,
    },
    include: {
      expenses: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return NextResponse.json(budgets);
}

export async function POST(request: Request) {
  const body = await request.json();
  const user = await resolveUserById(body.userId);
  const budget = await prisma.budget.create({
    data: {
      userId: user.id,
      name: body.name,
      category: body.category,
      amount: body.amount,
      month: new Date(body.month),
    },
  });

  return NextResponse.json(budget, { status: 201 });
}
