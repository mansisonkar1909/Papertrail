"use server";
import { db } from "@/lib/db";
import { dueDate, TODAY } from "@/lib/rules";

const WORDS: Record<string, string> = {
  RECEIVED: "We have received your order.",
  DOCS_CHECKED: "We have checked your documents.",
  SUBMITTED: "Your application has been submitted.",
  ISSUED: "Your document has been issued and will be delivered next.",
  DELIVERED: "Your document has been delivered.",
    ON_HOLD: "Your order is paused. Please contact our support team with your order reference.",
};

export async function lookUp(_: string, form: FormData) {
  const reference = String(form.get("reference")).trim().toUpperCase();
  const email = String(form.get("email")).trim().toLowerCase();
  const o = await db.order.findFirst({ where: { reference, email } });
  if (!o) return "We could not find an order with that reference and email.";
  // Deliberately no name, hold reason, staff names or internal flags
  if (o.stage === "DELIVERED" || o.stage === "ON_HOLD") return WORDS[o.stage];
  const due = dueDate(o);
  return `${WORDS[o.stage]} ${due < TODAY ? "It is taking longer than expected, and we are sorry." : `Expected by ${due}.`}`;
}
