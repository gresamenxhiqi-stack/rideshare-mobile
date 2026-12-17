import Link from "next/link";
import Hyrja from "@/components/Hyrja";
import Njoftimet from "@/components/Njoftimet";
import { profiliIm } from "@/lib/lejet";
import { ruajOren } from "./actions";

export const dynamic = "force-dynamic";

const mesazhet: Record<string, string> = {
  hyr: "Hyr në llogari para se të ndryshosh udhëtimin.",
  ndaluar: "Nuk ke leje për këtë udhëtim. Ora nuk ndryshoi.",
  fushe: "Shkruaj një orë të vlefshme, p.sh. 08:25. ID duhet të jetë 1, 2 ose 3.",
  ruajtur: "Ora u ruajt me sukses. Kontrollo listën dhe detajet.",
  databaza: "Nuk u lidhëm me databazën. Kontrollo Neon dhe provo përsëri.",
};

export default async function Panel({
  searchParams,
}: {
  searchParams: Promise<{ m?: string }>;
}) {
  const { m } = await searchParams;
  let profili;
  try {
    profili = await profiliIm();
  } catch {
    return (
      <main className="page-shell">
        <h1>Paneli im</h1>
        <p role="alert">{mesazhet.databaza}</p>
        <Link href="/panel">Provo përsëri</Link>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <header className="hero">
        <p className="eyebrow">RIDE SHARE · PANELI</p>
        <h1>Paneli im</h1>
      </header>
      {m && mesazhet[m] && <p role="status">{mesazhet[m]}</p>}
      {!profili ? (
        <p>Lista është publike. Për panelin hyr me llogarinë tënde GitHub.</p>
      ) : (
        <>
          <p>
            Përshëndetje, {profili.emri}. Roli: <strong>{profili.roli}</strong>.
          </p>
          <p>ID ime GitHub: <code>{profili.id}</code></p>
        </>
      )}
      <Hyrja brenda={Boolean(profili)} />
      {profili && <Njoftimet />}
      {profili?.roli === "shofer" ? (
        <form className="request-card" action={ruajOren}>
          <h2>Ndrysho orën e udhëtimit tim</h2>
          <input type="hidden" name="id" value="2" />
          <label htmlFor="ora">Ora e re</label>{" "}
          <input id="ora" name="ora" type="time" defaultValue="08:15" required />
          <button className="action action--primary" type="submit">Ruaj orën</button>
          <p>Formulari provon ID 2. Serveri verifikon pronarin edhe nëse ID ndryshohet.</p>
        </form>
      ) : (
        profili && <p>Si udhëtar mund të shohësh udhëtimet; nuk mund të ndryshosh orën.</p>
      )}
      <p><Link href="/">Kthehu te udhëtimet</Link></p>
      <p><Link href="/udhetimi/2/kerkesa">Provo kërkesën dhe sinkronizimin për udhëtimin 2</Link></p>
    </main>
  );
}
