"use client";
import { useActionState } from "react";
import { lookUp } from "./actions";

export default function Page() {
  const [message, action, pending] = useActionState(lookUp, "");
  return (
    <main>
      <h1>Where is my order?</h1>
      <form action={action}>
        <input name="reference" placeholder="Order reference" required />
        <input name="email" type="email" placeholder="Email" required />
        <button disabled={pending}>Check status</button>
      </form>
      <p role="status">{message}</p>
    </main>
  );
}
