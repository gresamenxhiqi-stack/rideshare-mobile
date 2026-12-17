export type StatusKerkese = "ne_pritje" | "e_pranuar" | "e_refuzuar";
export type Roli = "udhetar" | "shofer";

export function autorizoPranimin(roli: Roli, pronar: boolean): boolean {
  return roli === "shofer" && pronar;
}

export function llogaritPranimin(input: {
  statusAktual: StatusKerkese;
  vende: number;
  veprimi: "prano" | "refuzo";
}) {
  if (input.statusAktual !== "ne_pritje") {
    return { ok: false, status: input.statusAktual, vende: input.vende, gabim: "trajtuar" as const };
  }
  if (input.veprimi === "refuzo") {
    return { ok: true, status: "e_refuzuar" as const, vende: input.vende, gabim: null };
  }
  if (input.vende <= 0) {
    return { ok: false, status: "ne_pritje" as const, vende: 0, gabim: "pa_vende" as const };
  }
  return { ok: true, status: "e_pranuar" as const, vende: input.vende - 1, gabim: null };
}
