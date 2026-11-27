import { prisma } from "@/lib/db";

export function isAdminEmail(email: string) {
  const list = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}

export async function upsertUser(input: {
  email: string;
  name?: string | null;
  image?: string | null;
}) {
  const email = input.email.toLowerCase();
  const makeAdmin = isAdminEmail(email);
  const existing = await prisma.user.findUnique({ where: { email } });

  if (!existing) {
    return prisma.user.create({
      data: {
        email,
        name: input.name,
        image: input.image,
        role: makeAdmin ? "admin" : "customer",
      },
    });
  }

  return prisma.user.update({
    where: { email },
    data: {
      name: input.name ?? existing.name,
      image: input.image ?? existing.image,
      role: makeAdmin ? "admin" : existing.role,
    },
  });
}
