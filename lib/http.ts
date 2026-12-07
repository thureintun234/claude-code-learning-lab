import { NextResponse } from "next/server";
/** Maps a store error to its HTTP response: 404 for a missing person, 409 for a broken rule. Anything else rethrows. */
export function ruleFailure(e: unknown) {
  const err = e as { kind?: string; message?: string; extra?: Record<string, unknown> };
  if (err?.kind === "missing") return NextResponse.json({ error: err.message }, { status: 404 });
  if (err?.kind === "rule") return NextResponse.json({ error: err.message, ...err.extra }, { status: 409 });
  throw e;
}
