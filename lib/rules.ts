export const TODAY = "2027-01-11"; // change "today" here only
export const STAGES = ["RECEIVED", "DOCS_CHECKED", "SUBMITTED", "ISSUED", "DELIVERED"];
const TARGET: Record<string, number> = { POLICE_CERT: 10, APOSTILLE: 7, FINGERPRINT: 3 };

export function addWorkingDays(date: string, days: number) {
  const d = new Date(date + "T00:00:00Z");
  while (days > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() % 6 !== 0) days--; // skip Sunday (0) and Saturday (6)
  }
  return d.toISOString().slice(0, 10);
}

type O = { service: string; receivedOn: string; stage: string; heldFrom: string | null; neededBy: string | null; reference: string };
export const dueDate = (o: O) => addWorkingDays(o.receivedOn, TARGET[o.service]);

export function flag(o: O, today = TODAY) {
  if (o.stage === "DELIVERED") return "OK";
  const due = dueDate(o);
  if (due < today) return "LATE";
  return due <= addWorkingDays(today, 2) ? "AT_RISK" : "OK";
}

export type Move = "advance" | "hold" | "resume";
export function nextState(o: { stage: string; heldFrom: string | null }, move: string, reason = "") {
  const i = STAGES.indexOf(o.stage);
  if (move === "advance" && i >= 0 && o.stage !== "DELIVERED")
    return { stage: STAGES[i + 1], heldFrom: null, holdReason: null };
  if (move === "hold" && i >= 0 && o.stage !== "DELIVERED") {
    if (!reason.trim()) throw new Error("A hold needs a reason");
    return { stage: "ON_HOLD", heldFrom: o.stage, holdReason: reason.trim() };
  }
  if (move === "resume" && o.stage === "ON_HOLD" && o.heldFrom)
    return { stage: o.heldFrom, heldFrom: null, holdReason: null };
  throw new Error(`Cannot ${move} an order in ${o.stage}`);
}

// Part 2: earliest real deadline, then not on hold, then closest to done
export function topTen<T extends O>(orders: T[]) {
  const key = (o: T) => {
    const due = dueDate(o);
    const deadline = o.neededBy && o.neededBy < due ? o.neededBy : due;
    const stage = STAGES.indexOf(o.stage === "ON_HOLD" ? o.heldFrom! : o.stage);
    return `${deadline}|${o.stage === "ON_HOLD" ? 1 : 0}|${9 - stage}|${o.reference}`;
  };
  return orders.filter((o) => o.stage !== "DELIVERED").sort((a, b) => key(a).localeCompare(key(b))).slice(0, 10);
}
