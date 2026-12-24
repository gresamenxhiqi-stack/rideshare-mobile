import Link from "next/link";

export default function DemoJava15() {
  return (
    <main className="page-shell">
      <nav className="topbar">
        <Link className="brand" href="/">ride<span>share</span></Link>
        <Link className="panel-link" href="/panel">Paneli im</Link>
      </nav>

      <header className="hero">
        <p className="eyebrow">DEMO DAY · JAVA 15</p>
        <h1>Një vend<br /><span>drejt AAB-së.</span></h1>
        <p className="hero-copy">
          Demonstrimi tregon listën, kërkesën për vend dhe rezultatin pas pranimit.
        </p>
      </header>

      <section className="trip-list" aria-label="Hapat e demonstrimit">
        <article className="request-card">
          <p className="eyebrow">1 · ARTA ZGJEDH</p>
          <h2>Hap udhëtimin</h2>
          <p>Shfaq nisjen, destinacionin, orën dhe vendet e lira.</p>
          <Link className="action action--primary action--wide" href="/udhetimi/1">
            Hap udhëtimin e demonstrimit
          </Link>
        </article>
        <article className="request-card">
          <p className="eyebrow">2 · ARTA KËRKON</p>
          <h2>Dërgo kërkesën</h2>
          <p>Dërgo si udhëtar dhe shfaq statusin ne pritje.</p>
          <Link className="action action--primary action--wide" href="/udhetimi/1/kerkesa">
            Provo ekranin e kërkesës
          </Link>
        </article>
        <article className="request-card">
          <p className="eyebrow">3 · DRITONI PRANON</p>
          <h2>Shiko rezultatin</h2>
          <p>Pronari pranon kërkesën; vendet, statusi dhe njoftimi sinkronizohen.</p>
          <Link className="action action--secondary action--wide" href="/panel">
            Hap panelin e shoferit
          </Link>
        </article>
      </section>
    </main>
  );
}
