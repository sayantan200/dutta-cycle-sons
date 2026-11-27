"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

const schema = z.object({
  name: z.string().trim().min(2, "Name the service.").max(80),
  description: z.string().trim().max(400).optional(),
  price: z.coerce.number().int("Use a whole rupee price.").min(0, "Price cannot be negative.").max(1_000_000),
  active: z.boolean(),
});

export async function saveService(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  await requireAdmin();
  const parsed = schema.safeParse({
    name: formData.get("name"),
    description: String(formData.get("description") || "") || undefined,
    price: formData.get("price"),
    active: formData.get("active") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };

  const data = {
    name: parsed.data.name,
    description: parsed.data.description || "",
    price: parsed.data.price,
    active: parsed.data.active,
  };
  const id = String(formData.get("id") || "");
  if (id) {
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) return { error: "That service is gone." };
    await prisma.service.update({ where: { id }, data });
  } else {
    await prisma.service.create({ data });
  }
  revalidatePath("/", "layout");
  redirect("/admin/services");
}

export async function deleteService(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (id) await prisma.service.deleteMany({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/admin/services");
}
