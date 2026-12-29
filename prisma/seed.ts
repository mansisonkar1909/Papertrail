import { PrismaClient } from "@prisma/client";
import orders from "../orders.json";

const db = new PrismaClient();
async function main() {
  for (const o of orders) {
    const data = { ...o, email: o.email.trim().toLowerCase() };
    // update: {} means re-running never overwrites changes made in the app
    await db.order.upsert({ where: { reference: o.reference }, update: {}, create: data });
  }
}
main().finally(() => db.$disconnect());
