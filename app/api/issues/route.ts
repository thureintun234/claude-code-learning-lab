import { NextResponse } from "next/server";
import { ruleFailure } from "@/lib/http";
import { store } from "@/lib/store";
import { parseIssueFields } from "@/lib/validate";

export async function GET() {
  return NextResponse.json(store.list());
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = parseIssueFields(body, { requireTitle: true });
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  try {
    const issue = store.create(parsed.value as { title: string });
    return NextResponse.json(issue, { status: 201 });
  } catch (e) {
    return ruleFailure(e);
  }
}
