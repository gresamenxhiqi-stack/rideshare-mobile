"use client";

import { useRef, useState } from "react";

export default function FavoritiUdhetimi({
  udhetimId,
  fillimishtRuajtur,
  fillimishtGjithsej,
}: {
  udhetimId: string;
  fillimishtRuajtur: boolean;
  fillimishtGjithsej: number;
}) {
  const [ruajtur, setRuajtur] = useState(fillimishtRuajtur);
  const [gjithsej, setGjithsej] = useState(fillimishtGjithsej);
  const [nePritje, setNePritje] = useState(false);
  const [mesazhi, setMesazhi] = useState(
    fillimishtRuajtur ? "U ruajt te të preferuarat." : "Nuk është te të preferuarat.",
  );
  const kerkesaNeProces = useRef(false);

  async function ruajPreferimin() {
    if (kerkesaNeProces.current) return;

    const ishteRuajtur = ruajtur;
    const numriParaKerkeses = gjithsej;
    kerkesaNeProces.current = true;
    setNePritje(true);
    if (!ishteRuajtur) {
      setRuajtur(true);
      setGjithsej((vlera) => vlera + 1);
    }
    setMesazhi(
      ishteRuajtur
        ? "Po verifikohet ruajtja në server."
        : "Po presim konfirmimin e serverit.",
    );

    try {
      const pergjigjja = await fetch(`/api/udhetimet/${encodeURIComponent(udhetimId)}/preferim`, {
        method: "POST",
      });
      const teDhena: unknown = await pergjigjja.json();
      if (
        !pergjigjja.ok ||
        typeof teDhena !== "object" ||
        teDhena === null ||
        !("gjithsej" in teDhena) ||
        typeof teDhena.gjithsej !== "number" ||
        !("ruajtur" in teDhena) ||
        teDhena.ruajtur !== true
      ) {
        throw new Error("Ruajtja nuk u konfirmua.");
      }

      setGjithsej(teDhena.gjithsej);
      setMesazhi("U ruajt te të preferuarat.");
    } catch {
      setRuajtur(ishteRuajtur);
      setGjithsej(numriParaKerkeses);
      setMesazhi(
        ishteRuajtur
          ? "Nuk u verifikua kërkesa; preferimi i ruajtur më parë mbetet."
          : "Nuk u ruajt. Provo përsëri.",
      );
    } finally {
      kerkesaNeProces.current = false;
      setNePritje(false);
    }
  }

  return (
    <section className="favorite-card" aria-label="Preferimi i udhëtimit">
      <div className="favorite-card__count">
        <strong>Të preferuarat</strong>
        <strong aria-live="polite">{gjithsej}</strong>
      </div>
      <button
        className="action action--primary action--wide favorite-button"
        type="button"
        onClick={ruajPreferimin}
        disabled={nePritje}
        aria-pressed={ruajtur}
      >
        {nePritje
          ? ruajtur ? "★ Po verifikohet…" : "★ Po ruhet…"
          : ruajtur ? "★ Ruaj përsëri" : "☆ Ruaj udhëtimin"}
      </button>
      <p className="favorite-status" role="status" aria-live="polite">{mesazhi}</p>
      <p className="fine-print">Preferim personal · jo rezervim</p>
    </section>
  );
}
