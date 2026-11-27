import { PrismaClient } from "@prisma/client";
import { products } from "./catalog";

const prisma = new PrismaClient();

async function ensurePricesAndServices() {
  const total = await prisma.product.count();
  const unset = await prisma.product.count({ where: { basePrice: 0 } });
  if (total > 0 && unset === total) {
    const rows = await prisma.product.findMany({ select: { id: true, price: true } });
    for (const row of rows) {
      await prisma.product.update({ where: { id: row.id }, data: { basePrice: row.price } });
    }
    console.log("Set base price equal to the current selling price. Change it on each cycle.");
  }

  if (await prisma.service.count()) return;

  const assembly = await prisma.service.create({
    data: {
      name: "Assembly and safety check",
      price: 0,
      description: "Built in the workshop and checked before handover.",
    },
  });
  const tune = await prisma.service.create({
    data: {
      name: "30-day tune",
      price: 0,
      description: "One free adjustment within 30 days.",
    },
  });
  await prisma.service.create({
    data: { name: "6-month service", price: 899, description: "Cables, brakes, and a safety check." },
  });
  await prisma.service.create({
    data: { name: "1-year service", price: 1499, description: "A full workshop service for the year." },
  });

  const cycles = await prisma.product.findMany({
    where: { category: { not: "accessories" } },
    select: { id: true },
  });
  if (cycles.length) {
    await prisma.cycleService.createMany({
      data: cycles.flatMap((cycle) => [
        { productId: cycle.id, serviceId: assembly.id },
        { productId: cycle.id, serviceId: tune.id },
      ]),
    });
  }
  console.log("Added workshop services.");
}

async function main() {
  const count = await prisma.product.count();
  if (count === 0) {
    await prisma.product.createMany({
      data: products.map((product) => ({
        slug: product.slug,
        name: product.name,
        category: product.category,
        subCategory: product.subCategory ?? null,
        price: product.price,
        basePrice: product.price,
        badge: product.badge ?? null,
        accent: product.accent,
        description: product.description,
        specs: JSON.stringify(product.specs),
        imageUrl: product.imageUrl,
        gallery: JSON.stringify(product.gallery),
        frames360: JSON.stringify(product.frames360 ?? []),
        videoUrl: product.videoUrl ?? null,
        inStock: true,
      })),
    });
    console.log(`Seeded ${products.length} cycles.`);
  } else {
    console.log(`Catalog already has ${count} products. Seed left them alone.`);
  }

  await ensurePricesAndServices();
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
