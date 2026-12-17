"use client";

import { useState } from "react";

type Status = "idle" | "loading" | "granted" | "denied" | "unsupported" | "timeout" | "error";

export default function Vendtakimi({ testMode = false }: { testMode?: boolean }) {
  const [status, setStatus] = useState<Status>("idle");
  const [manualPlace, setManualPlace] = useState("");
  const [confirmedPlace, setConfirmedPlace] = useState("");
  const [testCase, setTestCase] = useState("granted");

  function useDeviceLocation() {
    if (testMode) {
      setStatus(testCase as Status);
      if (testCase === "granted") setManualPlace("Vendndodhja ime");
      return;
    }
    if (!("geolocation" in navigator)) {
      setStatus("unsupported");
      return;
    }

    setStatus("loading");
    navigator.geolocation.getCurrentPosition(
      () => {
        setStatus("granted");
        setManualPlace("Vendndodhja ime");
      },
      (error) => {
        setStatus(
          error.code === error.PERMISSION_DENIED
            ? "denied"
            : error.code === error.TIMEOUT
              ? "timeout"
              : "error",
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }

  function confirmPlace() {
    const place = manualPlace.trim();
    if (!place) {
      setConfirmedPlace("");
      return;
    }
    setConfirmedPlace(place);
  }

  const message =
    status === "granted"
      ? "Pika e nisjes u mor me leje. Koordinatat nuk shfaqen dhe nuk ruhen."
      : status === "denied"
        ? "Leja u refuzua. Mund të shkruash vetë vendtakimin."
        : status === "unsupported"
          ? "Pajisja nuk e mbështet vendndodhjen. Shkruaj vetë vendtakimin."
          : status === "timeout"
            ? "Leximi i vendndodhjes mori shumë kohë. Shkruaj vetë vendtakimin."
          : status === "error"
            ? "Vendndodhja nuk u mor. Provo përsëri ose shkruaj vetë vendtakimin."
            : status === "loading"
              ? "Po kërkojmë lejen dhe pikën e nisjes…"
              : "Leja kërkohet vetëm pasi të shtypësh butonin.";

  return (
    <section className="location-card" aria-labelledby="location-title">
      <p className="eyebrow">PIKA E NISJES</p>
      <h2 id="location-title">Zgjidh vendtakimin</h2>
      <p className="muted">{message}</p>
      {testMode && (
        <label className="location-label" htmlFor="test-case">
          Rasti i telefonit (simulim)
          <select
            id="test-case"
            className="location-input"
            value={testCase}
            onChange={(event) => setTestCase(event.target.value)}
          >
            <option value="granted">Rasti 1 · Leja pranohet</option>
            <option value="denied">Rasti 2 · Leja refuzohet</option>
            <option value="timeout">Rasti 3 · Koha mbaron</option>
            <option value="unsupported">Rasti 3 · Pa mbështetje</option>
          </select>
        </label>
      )}
      <button
        className="action action--primary"
        type="button"
        onClick={useDeviceLocation}
        disabled={status === "loading"}
      >
        {status === "loading" ? "Po kërkohet…" : "Përdor vendndodhjen time"}
      </button>
      <label className="location-label" htmlFor="manual-place">
        Shkruaj vendtakimin
      </label>
      <input
        id="manual-place"
        className="location-input"
        value={manualPlace}
        onChange={(event) => setManualPlace(event.target.value)}
        placeholder="p.sh. Te biblioteka"
        maxLength={120}
      />
      <button
        className="action action--secondary location-confirm"
        type="button"
        onClick={confirmPlace}
        disabled={!manualPlace.trim()}
      >
        Konfirmo në telefon
      </button>
      <div className="location-result" role="status" aria-live="polite">
        <strong>{confirmedPlace ? "Vendtakimi i konfirmuar" : "Ende pa zgjedhje"}</strong>
        <span>
          {confirmedPlace
            ? confirmedPlace
            : "Zgjedhje lokale · nuk është dërguar te shoferi."}
        </span>
      </div>
      <p className="fine-print">Zgjedhje lokale · nuk është dërguar te shoferi.</p>
    </section>
  );
}
