import Link from "next/link";
import { KartaUdhetimi } from "@/components/KartaUdhetimi";
import { lexoUdhetimet, type Udhetim } from "@/lib/udhetimet";

export const dynamic = "force-dynamic";

export default async function Home() {
  let udhetimet: Udhetim[];
  try {
    udhetimet = await lexoUdhetimet();
  } catch {
    return (
      <main className="page-shell">
        <nav className="topbar"><Link className="brand" href="/">ride<span>share</span></Link><Link href="/panel">Paneli im</Link></nav>
        <section className="error-card">
          <span className="error-icon" aria-hidden="true">!</span>
          <p className="eyebrow">LIDHJA U NDËRPRE</p>
          <h1>Nuk arritëm te udhëtimet.</h1>
          <p role="alert">Kontrollo lidhjen me databazën dhe provo përsëri.</p>
        </section>
        <div className="hero-actions">
          <a className="action action--primary" href="/">Provo përsëri</a>
          <Link className="panel-link" href="/java-08-test">Provo Java 8 pa databazë</Link>
        </div>
      </main>
    );
  }
  return (
    <main className="page-shell">
      <nav className="topbar">
        <Link className="brand" href="/">ride<span>share</span></Link>
        <Link className="panel-link" href="/panel">Hyr / Paneli im <span aria-hidden="true">↗</span></Link>
      </nav>
      <header className="hero">
        <p className="eyebrow"><span className="live-dot" /> RIDE SHARE · AAB</p>
        <h1>Shko më larg,<br /><span>bashkë.</span></h1>
        <p className="hero-copy">Gjej udhëtimin tënd të radhës drejt AAB. Zgjidh nisjen, shiko detajet dhe udhëto me qetësi.</p>
        <div className="hero-actions">
          <a className="action action--primary" href="#trips-heading">Gjej udhëtim <span aria-hidden="true">↓</span></a>
          <span className="route-pill"><span className="route-pin">●</span><span>Prishtinë & rrethinë</span></span>
        </div>
      </header>

      <section aria-labelledby="trips-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SOT · 08 MAJ</p>
            <h2 id="trips-heading">Udhëtimet e afërta</h2>
          </div>
          <span className="trip-total"><strong>{udhetimet.length}</strong> në dispozicion</span>
        </div>
        {udhetimet.length === 0 ? (
          <div className="empty-state"><span aria-hidden="true">✦</span><p>Nuk ka udhëtime për momentin.</p><small>Provo përsëri më vonë.</small></div>
        ) : <div className="trip-list">
          {udhetimet.map((udhetim) => (
            <KartaUdhetimi key={udhetim.id} udhetim={udhetim} />
          ))}
        </div>}
      </section>
      {!process.env.DATABASE_URL && (
        <p className="fine-print" role="status">
          Pamje demonstrative pa Neon. Për kërkesa dhe sinkronizim real, konfiguro <code>DATABASE_URL</code>, OAuth dhe ekzekuto skemat SQL.
        </p>
      )}
      <footer className="page-footer"><span>●</span> Prototip mësimor · Nuk kryhen rezervime reale <span>·</span> Të dhënat janë publike</footer>
    </main>
  );
}
