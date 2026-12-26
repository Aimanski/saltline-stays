import Link from "next/link";
export default function NotFound() {
  return <div className="band empty"><h1>We couldn&apos;t find that page</h1><p>The link may be old or mistyped.</p><Link className="primary" href="/#homes">See all homes</Link></div>;
}
