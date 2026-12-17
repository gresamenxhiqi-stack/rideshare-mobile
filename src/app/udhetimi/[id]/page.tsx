import Link from "next/link";
import { notFound } from "next/navigation";
import Vendtakimi from "@/components/Vendtakimi";
import FavoritiUdhetimi from "@/components/FavoritiUdhetimi";
import Hyrja from "@/components/Hyrja";
import { profiliIm } from "@/lib/lejet";
import { gjendjaPreferimit } from "@/lib/preferimet";
import { gjejUdhetimin, type Udhetim } from "@/lib/udhetimet";

export const dynamic = "force-dynamic";

export default async function Detajet({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let udhetim: Udhetim | undefined;
  let profili: Awaited<ReturnType<typeof profiliIm>> = null;
  let gjendja = { ruajtur: false, gjithsej: 0 };
  try {
    udhetim = await gjejUdhetimin(id);
    profili = await profiliIm();
    if (profili && udhetim) {
      gjendja = await gjendjaPreferimit(profili.id, id);
    }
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
    <main className="page-shell detail-page">
      <Link className="back-link" href="/">← <span>Kthehu te udhëtimet</span></Link>
      <p className="eyebrow detail-label">DETAJET E UDHËTIMIT</p>
      <h1>{udhetim.nisja} <span aria-hidden="true">→</span> {udhetim.destinacioni}</h1>
      <p className="hero-copy">Një udhëtim i përbashkët drejt AAB.</p>

      <section className="detail-card" aria-label="Informacioni i udhëtimit">
        <div className="detail-row"><span>Ora e nisjes</span><strong>{udhetim.ora}</strong></div>
        <div className="detail-row"><span>Vendtakimi</span><strong>{udhetim.vendtakimi}</strong></div>
        <div className="detail-row"><span>Vende të lira</span><strong>{udhetim.vende}</strong></div>
      </section>

      <section className="favorite-section" aria-label="Të preferuarat">
        {profili ? (
          <>
            <p className="eyebrow">{profili.emri} · {profili.roli === "shofer" ? "Shofer" : "Udhëtar"}</p>
            <FavoritiUdhetimi
              udhetimId={id}
              fillimishtRuajtur={gjendja.ruajtur}
              fillimishtGjithsej={gjendja.gjithsej}
            />
          </>
        ) : (
          <div className="favorite-card">
            <h2>Ruaje udhëtimin e preferuar</h2>
            <p className="muted">Hyr në llogarinë tënde për ta ruajtur dhe për ta parë pas rifreskimit.</p>
            <Hyrja brenda={false} callbackUrl={`/udhetimi/${id}`} />
            <p className="fine-print">Preferim personal · jo rezervim</p>
          </div>
        )}
      </section>

      <Vendtakimi />

      {udhetim.vende > 0 ? (
        <Link className="action action--primary action--wide" href={`/udhetimi/${id}/kerkesa`}>
          Kërko vend <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <>
          <p role="status">Kërkesa është joaktive sepse nuk ka vende të lira.</p>
          <button className="action action--disabled action--wide" disabled>
            Nuk ka vende të lira
          </button>
        </>
      )}
      <p className="fine-print">Kërkesa ruhet në server dhe sinkronizohet automatikisht çdo 5 sekonda.</p>
    </main>
  );
}
