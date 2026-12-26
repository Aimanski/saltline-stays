"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/lib/client";

export function CancelButton({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function cancel() {
    setBusy(true);
    const result = await postJson(`/api/bookings/${id}/cancel`);
    setBusy(false);
    if (result.ok) { setAsking(false); router.refresh(); } else setError(result.error);
  }
  return (
    <div className="cancel" aria-live="polite">
      {asking ? <>
        <p>This frees your dates right away.</p>
        <button type="button" className="ghost" onClick={cancel} disabled={busy}>{label}</button>
        <button type="button" className="ghost" onClick={() => setAsking(false)}>Keep it</button>
      </> : <button type="button" className="ghost" onClick={() => setAsking(true)}>{label}</button>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
