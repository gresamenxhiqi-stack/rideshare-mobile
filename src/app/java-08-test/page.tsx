import Link from "next/link";
import Vendtakimi from "@/components/Vendtakimi";

export default function Java08Test() {
  return (
    <main className="page-shell detail-page">
      <Link className="back-link" href="/">← <span>Kthehu te RideShare</span></Link>
      <p className="eyebrow detail-label">JAVA 8 · FAQE TESTIMI</p>
      <h1>Vendtakimi i Artës</h1>
      <p className="hero-copy">
        Simulim me të dhëna fiktive. Kjo faqe nuk lidhet me Neon dhe nuk ruan
        koordinata reale.
      </p>
      <section className="detail-card" aria-label="Udhëtim fiktiv">
        <div className="detail-row"><span>Udhëtarja</span><strong>Arta</strong></div>
        <div className="detail-row"><span>Udhëtimi</span><strong>Ferizaj → Kolegji AAB</strong></div>
        <div className="detail-row"><span>Ora · vende</span><strong>08:15 · 2 vende</strong></div>
      </section>
      <Vendtakimi testMode />
      <p className="fine-print">Rifillo faqen për një provë të re. Zgjedhja është vetëm lokale.</p>
    </main>
  );
}
