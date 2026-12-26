import { money, type Quote } from "@/lib/pricing";

export function PriceLines({ quote: q }: { quote: Quote }) {
  return (
    <dl className="lines">
      <div><dt>{q.nights} {q.nights === 1 ? "night" : "nights"}, {money(q.nightlyCents)} on average</dt><dd>{money(q.subtotalCents, true)}</dd></div>
      {q.discountCents > 0 && <div className="off"><dt>Weekly discount</dt><dd>-{money(q.discountCents, true)}</dd></div>}
      <div><dt>Cleaning</dt><dd>{money(q.cleaningCents, true)}</dd></div>
      <div><dt>Sample lodging tax, 12%</dt><dd>{money(q.taxCents, true)}</dd></div>
      <div className="total"><dt>Total</dt><dd>{money(q.totalCents, true)}</dd></div>
    </dl>
  );
}
