import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const profili = await profiliIm();
    if (!profili) return Response.json({ error: "Hyr në llogari." }, { status: 401 });

    const sql = getSql();
    const rows = await sql`
      SELECT n.id, n.kerkesa_id, n.status, n.krijuar_me, n.lexuar_me,
             k.udhetim_id, u.nisja, u.destinacioni
      FROM njoftimet n
      JOIN kerkesat_udhetimi k ON k.id = n.kerkesa_id
      JOIN udhetimet u ON u.id = k.udhetim_id
      WHERE n.github_id = ${profili.id}
      ORDER BY n.krijuar_me DESC, n.id
      LIMIT 50
    `;

    return Response.json({
      njoftimet: rows.map((row) => ({
        id: String(row.id),
        kerkesaId: String(row.kerkesa_id),
        udhetimId: String(row.udhetim_id),
        status: row.status,
        nisja: String(row.nisja),
        destinacioni: String(row.destinacioni),
        krijuarMe: row.krijuar_me,
        lexuar: row.lexuar_me !== null,
      })),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Njoftimet nuk mund të lexohen tani." }, { status: 503 });
  }
}
