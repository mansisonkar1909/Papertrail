import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { dueDate } from "@/lib/rules";

export default async function Page({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ error?: string }> }) {
  const { ref } = await params;
  const { error } = await searchParams;
  const o = await db.order.findUnique({ where: { reference: ref }, include: { history: { orderBy: { id: "desc" } } } });
  if (!o) notFound();
  const held = o.stage === "ON_HOLD";
  return (
    <main>
      <Link href="/">Back to orders</Link>
      <h1>{o.reference}: {o.customerName}</h1>
      <p>{o.service}, {o.stage}, due {dueDate(o)}</p>
      {held && <p>Hold reason: {o.holdReason || "No reason recorded"}</p>}
      {error && <p role="alert" className="LATE">{error}</p>}
      {o.stage !== "DELIVERED" && (
        <form method="post" action={`/api/orders/${o.reference}`}>
          <input type="hidden" name="from" value={o.stage} />
          <input name="who" placeholder="Your name" required />
          {!held && <input name="reason" placeholder="Hold reason" />}
          {held ? <button name="move" value="resume">Take off hold</button> : (<>
            <button name="move" value="advance">Move to next stage</button>
            <button name="move" value="hold">Put on hold</button>
          </>)}
        </form>
      )}
      <h2>History</h2>
      {o.history.length ? <ul>{o.history.map((h) => <li key={h.id}>{h.at.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}, {h.who}: {h.change}</li>)}</ul> : <p>No changes yet.</p>}
    </main>
  );
}
