import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { parseMemberFields } from "@/lib/validate";

export async function GET() {
  return NextResponse.json(store.listMembers());
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = parseMemberFields(body, { requireName: true });
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const member = store.addMember({ name: parsed.value.name!, role: parsed.value.role ?? "member" });
  return NextResponse.json(member, { status: 201 });
}
