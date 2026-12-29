import { expect, test } from "vitest";
import { dueDate, flag, nextState, topTen } from "../lib/rules";

const o = { reference: "X", service: "FINGERPRINT", receivedOn: "2027-01-08", stage: "RECEIVED", heldFrom: null, neededBy: null };

test("weekend receipt starts counting on Monday", () => {
  expect(dueDate({ ...o, service: "POLICE_CERT", receivedOn: "2027-01-02" })).toBe("2027-01-15");
});
test("late and at-risk boundaries", () => {
  expect(flag(o, "2027-01-13")).toBe("AT_RISK"); // due today
  expect(flag(o, "2027-01-11")).toBe("AT_RISK"); // 2 working days before
  expect(flag(o, "2027-01-08")).toBe("OK");
  expect(flag(o, "2027-01-14")).toBe("LATE");
});
test("hold needs a reason and resume returns to the same stage", () => {
  expect(() => nextState(o, "hold", " ")).toThrow();
  const held = nextState({ stage: "SUBMITTED", heldFrom: null }, "hold", "missing photo");
  expect(nextState(held, "resume").stage).toBe("SUBMITTED");
});
test("delivered orders and held orders cannot advance", () => {
  expect(() => nextState({ stage: "DELIVERED", heldFrom: null }, "advance")).toThrow();
  expect(() => nextState({ stage: "DELIVERED", heldFrom: null }, "hold", "x")).toThrow();
  expect(() => nextState({ stage: "ON_HOLD", heldFrom: "ISSUED" }, "advance")).toThrow();
});
test("top 10 skips delivered and puts earlier deadline first", () => {
  const list = [
    { ...o, reference: "B" },
    { ...o, reference: "A", receivedOn: "2027-01-04" },
    { ...o, reference: "C", stage: "DELIVERED" },
  ];
  expect(topTen(list).map((x) => x.reference)).toEqual(["A", "B"]);
});