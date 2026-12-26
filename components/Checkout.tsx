"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { postJson } from "@/lib/client";
import { money } from "@/lib/pricing";

export function Checkout({ id, expiresAt, totalCents }: { id: string; expiresAt: string; totalCents: number }) {
  const router = useRouter();
  const [left, setLeft] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.ceil((Date.parse(expiresAt) - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  const over = left === 0;
  useEffect(() => { if (over) router.refresh(); }, [over, router]);

  async function pay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const result = await postJson(`/api/bookings/${id}/pay`, { name: form.get("name"), email: form.get("email"), outcome: form.get("outcome") });
    if (!result.ok) setError(result.error);
    if (result.ok || result.status === 410) router.refresh();
    setBusy(false);
  }

  return (
    <form onSubmit={pay} className="form">
      <p className="timer">{left === null ? "Your dates are held." : <>Your dates are held for <strong>{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</strong></>}</p>
      <label htmlFor="name">Full name</label>
      <input id="name" name="name" autoComplete="name" required maxLength={100} />
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" autoComplete="email" required maxLength={200} />
      <fieldset>
        <legend>Demo payment</legend>
        <p className="soft">This is a sample site. No card is needed and no money moves.</p>
        <label className="radio"><input type="radio" name="outcome" value="approve" defaultChecked /> Approve the payment</label>
        <label className="radio"><input type="radio" name="outcome" value="decline" /> Decline it, to see the error</label>
      </fieldset>
      <div aria-live="polite">{error && <p className="error">{error}</p>}</div>
      <button className="primary" disabled={busy || over}>{busy ? "Confirming" : `Confirm demo payment of ${money(totalCents, true)}`}</button>
    </form>
  );
}
