import { db } from "@/lib/db";
import { nextState, TODAY } from "@/lib/rules";

export async function POST(req: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const form = await req.formData().catch(() => new FormData());
  const text = (k: string) => String(form.get(k) ?? "").trim();
  const browser = req.headers.get("accept")?.includes("text/html");
  const reply = (status: number, error?: string) =>
    browser
      ? Response.redirect(new URL(`/orders/${ref}${error ? `?error=${encodeURIComponent(error)}` : ""}`, req.url), 303)
      : Response.json(error ? { error } : { ok: true }, { status });

  const who = text("who");
  if (!who) return reply(400, "Enter your name");
  const order = await db.order.findUnique({ where: { reference: ref } });
  if (!order) return reply(404, "Order not found");
  // "from" is the stage the user saw: stops a double click moving two steps
  if (text("from") !== order.stage) return reply(409, "Order is not in that stage. Reload and try again");

  let next: ReturnType<typeof nextState>;
  try {
    next = nextState(order, text("move"), text("reason"));
  } catch (e) {
    return reply(409, (e as Error).message);
  }
  const saved = await db.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: { reference: ref, stage: order.stage },
      data: { ...next, stageSince: TODAY },
    });
    if (count) {
      const why = next.holdReason ? ` (${next.holdReason})` : "";
      await tx.history.create({ data: { reference: ref, who, change: `${order.stage} to ${next.stage}${why}` } });
    }
    return count;
  });
  return saved ? reply(200) : reply(409, "Someone else changed this order");
}
