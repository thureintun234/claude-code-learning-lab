import { NextResponse } from "next/server";
import { ruleFailure } from "@/lib/http";
import { store } from "@/lib/store";
import { parseIssueFields } from "@/lib/validate";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  const issue = store.get(id);
  if (!issue) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(issue);
}

export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = parseIssueFields(body, { requireTitle: false });
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  try {
    const issue = store.update(id, parsed.value);
    if (!issue) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(issue);
  } catch (e) {
    return ruleFailure(e);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const ok = store.delete(id);
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
