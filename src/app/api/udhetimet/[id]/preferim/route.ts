import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";
import { gjendjaPreferimit } from "@/lib/preferimet";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (process.env.JAVA09_FORCE_FAVORITE_FAILURE === "true") {
      return Response.json({ error: "Ruajtja u refuzua për provë." }, { status: 503 });
    }

    const profili = await profiliIm();
    if (!profili) {
      return Response.json({ error: "Hyr për të ruajtur udhëtimin." }, { status: 401 });
    }

    const { id } = await params;
    const sql = getSql();
    const udhetimet = await sql`SELECT id FROM udhetimet WHERE id = ${id}`;
    if (udhetimet.length === 0) {
      return Response.json({ error: "Udhëtimi nuk u gjet." }, { status: 404 });
    }

    await sql`
      INSERT INTO preferimet (github_id, udhetim_id)
      VALUES (${profili.id}, ${id})
      ON CONFLICT (github_id, udhetim_id) DO NOTHING
    `;

    const gjendja = await gjendjaPreferimit(profili.id, id);
    return Response.json(gjendja, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json(
      { error: "Nuk u ruajt. Kontrollo lidhjen me databazën dhe provo përsëri." },
      { status: 503 },
    );
  }
}
