import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const configuration = {
    database: Boolean(process.env.DATABASE_URL),
    github: Boolean(process.env.GITHUB_ID && process.env.GITHUB_SECRET),
    nextAuth: Boolean(process.env.NEXTAUTH_SECRET && process.env.NEXTAUTH_URL),
  };

  if (!configuration.database) {
    return Response.json({ ok: false, configuration, error: "DATABASE_URL mungon." }, { status: 503 });
  }

  try {
    const sql = getSql();
    const rows = await sql`SELECT COUNT(*)::int AS count FROM udhetimet`;
    return Response.json({ ok: true, configuration, trips: rows[0]?.count ?? 0 });
  } catch {
    return Response.json(
      { ok: false, configuration, error: "Databaza nuk u arrit ose skema mungon." },
      { status: 503 },
    );
  }
}
