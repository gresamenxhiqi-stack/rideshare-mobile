"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Gjendja = {
  udhetim: {
    id: string;
    nisja: string;
    destinacioni: string;
    ora: string;
    vendtakimi: string;
    vende: number;
  };
  kerkesa: { id: string; status: "ne_pritje" | "e_pranuar" | "e_refuzuar" } | null;
  roli: "udhetar" | "shofer";
  pronar: boolean;
};

export default function GjendjaKerkeses({
  udhetimId,
  kerkesaId,
}: {
  udhetimId: string;
  kerkesaId?: string;
}) {
  const [gjendja, vendosGjendjen] = useState<Gjendja | null>(null);
  const [offline, vendosOffline] = useState(false);
  const [neProces, vendosNeProces] = useState(false);
  const [mesazhi, vendosMesazhin] = useState("Po lexon gjendjen nga serveri");
  const neProcesLeximi = useRef(false);
  const url = `/api/udhetimet/${encodeURIComponent(udhetimId)}/kerkesa${kerkesaId ? `?kerkesa=${encodeURIComponent(kerkesaId)}` : ""}`;

  const lexo = useCallback(async () => {
    if (neProcesLeximi.current) return;
    neProcesLeximi.current = true;
    try {
      const pergjigjja = await fetch(url, {
        cache: "no-store",
        headers: { "Cache-Control": "no-cache" },
      });
      const eDhena = await pergjigjja.json();
      if (!pergjigjja.ok) throw new Error(eDhena.error ?? "Leximi dështoi.");
      vendosGjendjen(eDhena);
      vendosOffline(false);
      vendosMesazhin("Gjendja u lexua nga serveri");
    } catch {
      vendosOffline(true);
      vendosMesazhin("Po rilidhemi · të dhënat mund të jenë të vjetra");
    } finally {
      neProcesLeximi.current = false;
    }
  }, [url]);

  useEffect(() => {
    lexo();
    const timer = window.setInterval(lexo, 5000);
    return () => window.clearInterval(timer);
  }, [lexo]);

  useEffect(() => {
    function shfrytzoOnline() { lexo(); }
    window.addEventListener("online", shfrytzoOnline);
    return () => window.removeEventListener("online", shfrytzoOnline);
  }, [lexo]);

  async function veprim(method: "POST" | "PATCH", veprimi?: "prano" | "refuzo") {
    if (!gjendja || neProces || offline) return;
    vendosNeProces(true);
    vendosMesazhin(method === "POST" ? "Po dërgohet kërkesa" : "Po ruhet pranimi");
    try {
      const pergjigjja = await fetch(url, {
        method,
        ...(method === "PATCH" ? {
          headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
          body: JSON.stringify({ kerkesaId: gjendja.kerkesa?.id, veprimi }),
        } : {}),
      });
      const eDhena = await pergjigjja.json();
      if (!pergjigjja.ok) {
        vendosOffline(false);
        vendosMesazhin(eDhena.error ?? `Veprimi dështoi (${pergjigjja.status}).`);
        return;
      }
      vendosGjendjen(eDhena);
      vendosOffline(false);
      vendosMesazhin(method === "POST" ? "Kërkesa u dërgua" : veprimi === "prano" ? "Pranimi u ruajt" : "Refuzimi u ruajt");
      await lexo();
    } catch {
      vendosOffline(true);
      vendosMesazhin("Veprimi nuk u konfirmua · Po rilidhemi");
    } finally {
      vendosNeProces(false);
    }
  }

  if (!gjendja) {
    return <section className="request-card"><p role="status">{mesazhi}</p></section>;
  }

  const status = gjendja.kerkesa?.status;
  const statusText = !status ? "Pa kërkesë" : status === "ne_pritje" ? "Në pritje" : status === "e_pranuar" ? "U pranua" : "U refuzua";

  return (
    <section className="request-card" aria-labelledby="request-title">
      <p className="eyebrow">{gjendja.roli === "shofer" ? "KËRKESA E UDHËTARIT" : "KËRKESA IME"}</p>
      <h1 id="request-title">{statusText}</h1>
      <div className="detail-row"><span>Vende të lira</span><strong>{gjendja.udhetim.vende}</strong></div>
      <p role="status" aria-live="polite">{mesazhi}</p>
      {offline && <p role="alert">Po rilidhemi · të dhënat mund të jenë të vjetra</p>}

      {gjendja.roli === "udhetar" && !status && (
        <button
          className="action action--primary action--wide"
          type="button"
          disabled={neProces || offline || gjendja.udhetim.vende === 0}
          onClick={() => veprim("POST")}
        >
          {neProces ? "Po dërgon…" : "Kërko një vend"}
        </button>
      )}

      {gjendja.roli === "shofer" && gjendja.pronar && status === "ne_pritje" && (
        <button
          className="action action--primary action--wide"
          type="button"
          disabled={neProces || offline || gjendja.udhetim.vende === 0}
          onClick={() => veprim("PATCH", "prano")}
        >
          {neProces ? "Po ruan…" : "Prano kërkesën"}
        </button>
      )}

      {gjendja.roli === "shofer" && gjendja.pronar && status === "ne_pritje" && (
        <button
          className="action action--secondary action--wide"
          type="button"
          disabled={neProces || offline}
          onClick={() => veprim("PATCH", "refuzo")}
        >
          Refuzo kërkesën
        </button>
      )}

      {(status === "e_pranuar" || status === "e_refuzuar") && (
        <button className="action action--disabled action--wide" type="button" disabled>
          {status === "e_pranuar" ? "Kërkesa u pranua" : "Kërkesa u refuzua"}
        </button>
      )}
      <p className="fine-print">Përditësim automatik çdo 5 sekonda</p>
    </section>
  );
}
