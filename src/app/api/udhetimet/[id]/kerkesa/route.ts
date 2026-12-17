import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";
import { autorizoPranimin, llogaritPranimin } from "@/lib/pranimi";

export const dynamic = "force-dynamic";

type Gjendja = {
  udhetim: {
    id: string;
    nisja: string;
    destinacioni: string;
    ora: string;
    vendtakimi: string;
    vende: number;
  };
  kerkesa: {
    id: string;
    status: "ne_pritje" | "e_pranuar" | "e_refuzuar";
  } | null;
  roli: "udhetar" | "shofer";
  pronar: boolean;
};

async function leximi(
  id: string,
  githubId: string,
  requestId?: string | null,
): Promise<Gjendja | null> {
  const sql = getSql();
  const rows = await sql`
    SELECT u.id, u.nisja, u.destinacioni, u.ora, u.vendtakimi, u.vende,
           u.shofer_id, p.roli,
           k.id AS kerkesa_id, k.status AS kerkesa_status
    FROM udhetimet u
    JOIN profilet p ON p.github_id = ${githubId}
    LEFT JOIN LATERAL (
      SELECT k.id, k.status
      FROM kerkesat_udhetimi k
      WHERE k.udhetim_id = u.id
        AND (${requestId ?? null}::text IS NULL OR k.id = ${requestId ?? null})
        AND (
          k.udhetar_id = ${githubId}
          OR u.shofer_id = ${githubId}
        )
      ORDER BY k.perditesuar_me DESC
      LIMIT 1
    ) k ON true
    WHERE u.id = ${id}
  `;
  if (rows.length === 0) return null;

  const row = rows[0];
  return {
    udhetim: {
      id: String(row.id),
      nisja: String(row.nisja),
      destinacioni: String(row.destinacioni),
      ora: String(row.ora),
      vendtakimi: String(row.vendtakimi),
      vende: Number(row.vende),
    },
    kerkesa: row.kerkesa_id
      ? { id: String(row.kerkesa_id), status: row.kerkesa_status }
      : null,
    roli: row.roli,
    pronar: row.shofer_id === githubId,
  };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const profili = await profiliIm();
    if (!profili) return Response.json({ error: "Hyr në llogari." }, { status: 401 });
    const { id } = await params;
    const requestId = new URL(_request.url).searchParams.get("kerkesa");
    const gjendja = await leximi(id, profili.id, requestId);
    if (!gjendja) return Response.json({ error: "Udhëtimi nuk u gjet." }, { status: 404 });
    if (requestId && gjendja.kerkesa) {
      const sql = getSql();
      await sql`
        UPDATE njoftimet
        SET lexuar_me = COALESCE(lexuar_me, NOW())
        WHERE github_id = ${profili.id} AND kerkesa_id = ${requestId}
      `;
    }
    return Response.json(gjendja, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Nuk u lexua gjendja. Provo përsëri." }, { status: 503 });
  }
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const profili = await profiliIm();
    if (!profili) return Response.json({ error: "Hyr në llogari." }, { status: 401 });
    if (profili.roli !== "udhetar") {
      return Response.json({ error: "Vetëm udhëtari mund të dërgojë kërkesë." }, { status: 403 });
    }

    const { id } = await params;
    const sql = getSql();
    const inserted = await sql`
      INSERT INTO kerkesat_udhetimi (udhetim_id, udhetar_id)
      SELECT u.id, ${profili.id}
      FROM udhetimet u
      WHERE u.id = ${id} AND u.vende > 0
      ON CONFLICT (udhetim_id, udhetar_id) DO NOTHING
      RETURNING id
    `;
    if (inserted.length === 0) {
      const gjendja = await leximi(id, profili.id);
      return Response.json(gjendja ?? { error: "Nuk u ruajt kërkesa." }, {
        status: gjendja ? 200 : 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const gjendja = await leximi(id, profili.id);
    return Response.json(gjendja, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Kërkesa nuk u ruajt." }, { status: 503 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const profili = await profiliIm();
    if (!profili) return Response.json({ error: "Hyr në llogari." }, { status: 401 });
    if (profili.roli !== "shofer") {
      return Response.json({ error: "Pranimi lejohet vetëm për shoferin pronar." }, { status: 403 });
    }

    const body = await request.json().catch(() => null) as {
      kerkesaId?: unknown;
      veprimi?: unknown;
    } | null;
    const requestId = typeof body?.kerkesaId === "string" ? body.kerkesaId : null;
    const action = body?.veprimi;
    if (!requestId || (action !== "prano" && action !== "refuzo")) {
      return Response.json({ error: "Zgjidh kërkesën dhe përgjigjen." }, { status: 400 });
    }
    if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(requestId)) {
      return Response.json({ error: "ID-ja e kërkesës ka format të pavlefshëm." }, { status: 400 });
    }

    const { id } = await params;
    const status = action === "prano" ? "e_pranuar" : "e_refuzuar";
    const sql = getSql();
    const trips = await sql`
      SELECT id, shofer_id = ${profili.id} AS pronar
      FROM udhetimet
      WHERE id = ${id}
    `;
    if (trips.length === 0) {
      return Response.json({ error: "Udhëtimi nuk u gjet." }, { status: 404 });
    }
    if (!autorizoPranimin(profili.roli, trips[0].pronar === true)) {
      return Response.json({ error: "Pranimi lejohet vetëm për shoferin pronar." }, { status: 403 });
    }

    const answered = await sql`
      WITH target AS (
        SELECT k.id AS request_id
        FROM kerkesat_udhetimi k
        JOIN udhetimet u ON u.id = k.udhetim_id
        WHERE k.udhetim_id = ${id}
          AND k.id = ${requestId}
          AND k.status = 'ne_pritje'
          AND u.shofer_id = ${profili.id}
          AND EXISTS (
            SELECT 1 FROM profilet p
            WHERE p.github_id = ${profili.id} AND p.roli = 'shofer'
          )
        LIMIT 1
        FOR UPDATE OF k
      ), updated_trip AS (
        UPDATE udhetimet u
        SET vende = u.vende - CASE WHEN ${status} = 'e_pranuar' THEN 1 ELSE 0 END
        WHERE u.id = ${id}
          AND u.shofer_id = ${profili.id}
          AND EXISTS (
            SELECT 1 FROM profilet p
            WHERE p.github_id = ${profili.id} AND p.roli = 'shofer'
          )
          AND (${status} = 'e_refuzuar' OR u.vende > 0)
          AND EXISTS (SELECT 1 FROM target)
        RETURNING u.id
      ), updated_request AS (
        UPDATE kerkesat_udhetimi k
        SET status = ${status}, perditesuar_me = NOW()
        FROM target t
        JOIN updated_trip t2 ON t2.id = ${id}
        WHERE k.id = t.request_id
          AND k.status = 'ne_pritje'
        RETURNING k.id, k.udhetar_id
      ), inserted_notification AS (
        INSERT INTO njoftimet (github_id, kerkesa_id, status)
        SELECT udhetar_id, id, ${status}
        FROM updated_request
        ON CONFLICT (kerkesa_id, status) DO NOTHING
        RETURNING id
      )
      SELECT id, udhetar_id FROM updated_request
    `;

    if (answered.length === 0) {
      const gjendja = await leximi(id, profili.id, requestId);
      if (!gjendja?.kerkesa) {
        return Response.json({ error: "Kërkesa nuk u gjet." }, { status: 404 });
      }
      const rezultat = llogaritPranimin({
        statusAktual: gjendja.kerkesa.status,
        vende: gjendja.udhetim.vende,
        veprimi: action,
      });
      if (rezultat.gabim === "trajtuar") {
        return Response.json({ error: "Kërkesa është trajtuar tashmë. Rifresko gjendjen." }, {
          status: 409,
          headers: { "Cache-Control": "no-store" },
        });
      }
      if (rezultat.gabim === "pa_vende") {
        return Response.json({ error: "Nuk ka vende të lira për ta pranuar këtë kërkesë." }, {
          status: 409,
          headers: { "Cache-Control": "no-store" },
        });
      }
      return Response.json({ error: "Veprimi nuk u krye. Rifresko gjendjen dhe provo përsëri." }, {
        status: 409,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const gjendja = await leximi(id, profili.id, requestId);
    return Response.json(gjendja, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Pranimi nuk u ruajt." }, { status: 503 });
  }
}
