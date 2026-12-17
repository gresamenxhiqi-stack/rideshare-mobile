import Link from "next/link";
import { notFound } from "next/navigation";
import GjendjaKerkeses from "@/components/GjendjaKerkeses";
import { gjejUdhetimin, type Udhetim } from "@/lib/udhetimet";

export const dynamic = "force-dynamic";

export default async function Kerkesa({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ kerkesa?: string }>;
}) {
  const { id } = await params;
  const { kerkesa } = await searchParams;
  let udhetim: Udhetim | undefined;
  try {
    udhetim = await gjejUdhetimin(id);
  } catch {
    return (
      <main className="page-shell">
        <h1>RideShare</h1>
        <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>
        <Link href="/">← Kthehu te lista</Link>
      </main>
    );
  }
  if (!udhetim) notFound();

  return (
    <main className="page-shell request-page">
      <Link className="back-link" href={`/udhetimi/${id}`}>
        ← <span>Kthehu te detajet</span>
      </Link>
      {udhetim.vende > 0 || kerkesa ? (
        <>
          <GjendjaKerkeses udhetimId={id} kerkesaId={kerkesa} />
          <Link className="action action--secondary action--wide" href={`/udhetimi/${id}`}>
            Kthehu te detajet
          </Link>
        </>
      ) : (
        <section className="request-card">
          <h1>Nuk ka vende të lira</h1>
          <p className="muted">Zgjidh një udhëtim tjetër nga lista.</p>
          <Link className="action action--primary action--wide" href="/">Kthehu te lista</Link>
        </section>
      )}
    </main>
  );
}
