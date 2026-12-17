"use client";

import { signIn, signOut } from "next-auth/react";

export default function Hyrja({
  brenda,
  callbackUrl = "/panel",
}: {
  brenda: boolean;
  callbackUrl?: string;
}) {
  return brenda ? (
    <button className="action action--secondary" onClick={() => signOut({ callbackUrl: "/panel" })}>
      Dil
    </button>
  ) : (
    <button className="action action--primary" onClick={() => signIn("github", { callbackUrl })}>
      Hyr me GitHub
    </button>
  );
}
