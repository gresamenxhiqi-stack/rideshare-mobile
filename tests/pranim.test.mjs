import test from "node:test";
import assert from "node:assert/strict";

import { autorizoPranimin, llogaritPranimin } from "../src/lib/pranimi.ts";

test("Rasti 1: pranimi i vlefshëm konsumon një vend", () => {
  const prona = autorizoPranimin("shofer", true);
  assert.equal(prona, true);

  const rezultat = llogaritPranimin({
    statusAktual: "ne_pritje",
    vende: 1,
    veprimi: "prano",
  });
  assert.equal(rezultat.ok, true);
  assert.equal(rezultat.status, "e_pranuar");
  assert.equal(rezultat.vende, 0);
});

test("Rasti 2: vendi i fundit është zënë dhe pranimi tjetër merr konflikt", () => {
  const parimi = llogaritPranimin({
    statusAktual: "ne_pritje",
    vende: 0,
    veprimi: "prano",
  });
  assert.equal(parimi.ok, false);
  assert.equal(parimi.status, "ne_pritje");
  assert.equal(parimi.vende, 0);
  assert.equal(parimi.gabim, "pa_vende");
});

test("Rasti 3: shoferi tjetër nuk ka leje", () => {
  assert.equal(autorizoPranimin("shofer", false), false);
  assert.equal(autorizoPranimin("udhetar", true), false);
});
