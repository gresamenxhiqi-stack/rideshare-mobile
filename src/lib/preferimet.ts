import "server-only";
import { getSql } from "./db";

export type GjendjaPreferimit = {
  ruajtur: boolean;
  gjithsej: number;
};

export async function gjendjaPreferimit(
  githubId: string,
  udhetimId: string,
): Promise<GjendjaPreferimit> {
  const sql = getSql();
  const rows = await sql`
    SELECT
      EXISTS (
        SELECT 1 FROM preferimet
        WHERE github_id = ${githubId} AND udhetim_id = ${udhetimId}
      ) AS ruajtur,
      (SELECT COUNT(*)::int FROM preferimet WHERE github_id = ${githubId})
        AS gjithsej
  `;
  return rows[0] as GjendjaPreferimit;
}
