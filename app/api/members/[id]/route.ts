import { NextResponse } from "next/server";
import { ruleFailure } from "@/lib/http";
import { store } from "@/lib/store";
import { parseMemberFields } from "@/lib/validate";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = parseMemberFields(body, { requireName: false });
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  try {
    return NextResponse.json(store.setRole(id, parsed.value.role!));
  } catch (e) {
    return ruleFailure(e);
  }
}

/** Removing someone who holds issues needs `?confirm=true`; their issues become unassigned. */
export async function DELETE(req: Request, { params }: Params) {
  const { id } = await params;
  const confirm = new URL(req.url).searchParams.get("confirm") === "true";
  try {
    store.removeMember(id, { confirm });
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    return ruleFailure(e);
  }
}
