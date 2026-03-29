/**
 * Orqa - Professional Edition
 * Orqa is an open-source, multi-page budgeting web app built with Next.js, PostgreSQL, and Prisma.
 * Version: 1.0.0
 * Kenneth D'silva (Modracx), Copyright (c) March 2026
 * Licensed under the MIT License – https://opensource.org/licenses/MIT
 */
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const ACTIVE_USER_COOKIE = "orqa-active-user";

async function ensurePrimaryUser() {
  let primaryUser = await prisma.user.findFirst({
    orderBy: {
      id: "asc",
    },
  });

  if (!primaryUser) {
    primaryUser = await prisma.user.create({
      data: {
        name: "Primary Workspace",
        email: "primary@orqa.local",
        preferredCurrency: "USD",
        locale: "en-US",
      },
    });
  }

  return primaryUser;
}

export async function getUserContext() {
  const cookieStore = await cookies();
  const cookieUserId = Number(cookieStore.get(ACTIVE_USER_COOKIE)?.value);
  const users = await prisma.user.findMany({
    orderBy: {
      createdAt: "asc",
    },
  });

  const ensuredUsers = users.length > 0 ? users : [await ensurePrimaryUser()];
  const activeUser =
    ensuredUsers.find((user) => user.id === cookieUserId) ??
    ensuredUsers[0];

  return {
    users: ensuredUsers,
    activeUser,
  };
}

export async function setActiveUserCookie(userId: number) {
  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_USER_COOKIE, String(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
}

export async function resolveUserById(userId?: number | null) {
  if (userId) {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (user) {
      return user;
    }
  }

  const { activeUser } = await getUserContext();
  return activeUser;
}
