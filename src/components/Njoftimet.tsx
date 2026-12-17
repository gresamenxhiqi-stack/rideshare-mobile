"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type Njoftim = {
  id: string;
  kerkesaId: string;
  udhetimId: string;
  status: "e_pranuar" | "e_refuzuar";
  nisja: string;
  destinacioni: string;
  krijuarMe: string;
  lexuar: boolean;
};

export default function Njoftimet() {
  const [njoftimet, vendosNjoftimet] = useState<Njoftim[]>([]);
  const [gabim, vendosGabimin] = useState("");
  const neProces = useRef(false);

  const lexo = useCallback(async () => {
    if (neProces.current) return;
    neProces.current = true;
    try {
      const response = await fetch("/api/njoftimet", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Njoftimet nuk u lexuan.");
      vendosNjoftimet(body.njoftimet);
      vendosGabimin("");
    } catch (error) {
      vendosGabimin(error instanceof Error ? error.message : "Njoftimet nuk u lexuan.");
    } finally {
      neProces.current = false;
    }
  }, []);

  useEffect(() => {
    lexo();
    const timer = window.setInterval(lexo, 5000);
    return () => window.clearInterval(timer);
  }, [lexo]);

  return (
    <section className="notification-section" aria-labelledby="notifications-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">PËRGJIGJET E SHOFERIT</p>
          <h2 id="notifications-title">Njoftimet</h2>
        </div>
        <span className="trip-total">
          <strong>{njoftimet.filter((item) => !item.lexuar).length}</strong> të palexuara
        </span>
      </div>
      {gabim && <p role="status">{gabim}</p>}
      {!gabim && njoftimet.length === 0 && (
        <p className="muted">Nuk ka përgjigje të reja për kërkesat e tua.</p>
      )}
      <ul className="notification-list">
        {njoftimet.map((njoftim) => (
          <li key={njoftim.id} className={njoftim.lexuar ? "notification-item" : "notification-item notification-item--unread"}>
            <Link href={`/udhetimi/${encodeURIComponent(njoftim.udhetimId)}/kerkesa?kerkesa=${encodeURIComponent(njoftim.kerkesaId)}`}>
              <span className="notification-item__status">
                {njoftim.status === "e_pranuar" ? "Kërkesa u pranua" : "Kërkesa u refuzua"}
              </span>
              <span>{njoftim.nisja} → {njoftim.destinacioni}</span>
              <span className="fine-print">Hap kërkesën përkatëse</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
