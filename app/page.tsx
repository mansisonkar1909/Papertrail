import Link from "next/link";
import { db } from "@/lib/db";
import { dueDate, flag, topTen, STAGES, TODAY } from "@/lib/rules";

export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const { stage = "", risk = "", view } = await searchParams;
  const all = await db.order.findMany();
  const rows = view === "top"
    ? topTen(all)
    : all.filter((o) => (!stage || o.stage === stage) && (!risk || flag(o) === risk))
        .sort((a, b) => dueDate(a).localeCompare(dueDate(b)));
  return (
    <main>
      <h1>{view === "top" ? "Work on these first" : "Orders"}</h1>
      <p>Today is {TODAY}. <Link href="/">All orders</Link> | <Link href="/?view=top">Top 10 for today</Link> | <Link href="/status">Customer page</Link></p>
      {view !== "top" && (
        <form>
          <select name="stage" defaultValue={stage} aria-label="Stage">
            <option value="">Any stage</option>
            {[...STAGES, "ON_HOLD"].map((s) => <option key={s}>{s}</option>)}
          </select>
          <select name="risk" defaultValue={risk} aria-label="Lateness">
            <option value="">Any lateness</option><option value="LATE">Late</option><option value="AT_RISK">At risk</option>
          </select>
          <button>Filter</button>
        </form>
      )}
      <table>
        <thead><tr><th>Order</th><th>Customer</th><th>Stage</th><th>Due</th><th>Needed by</th><th>Status</th></tr></thead>
        <tbody>{rows.map((o) => (
          <tr key={o.reference}>
            <td><Link href={`/orders/${o.reference}`}>{o.reference}</Link></td><td>{o.customerName}</td>
            <td>{o.stage.replaceAll("_", " ")}</td><td>{dueDate(o)}</td><td>{o.neededBy ?? "-"}</td>
            <td className={flag(o)}>{flag(o).replace("_", " ")}</td>
          </tr>))}
        </tbody>
      </table>
      {!rows.length && <p>No orders match. Change the filters.</p>}
    </main>
  );
}
