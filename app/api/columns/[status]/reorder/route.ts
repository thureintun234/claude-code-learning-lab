import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { STATUSES, type Status } from "@/lib/types";

type Params = { params: Promise<{ status: string }> };

export async function PUT(req: Request, { params }: Params) {
  const { status } = await params;
  if (!STATUSES.some((s) => s.key === status)) {
    return NextResponse.json({ error: `Unknown status: ${status}` }, { status: 400 });
  }
  const body = await req.json().catch(() => null);
  if (!Array.isArray(body?.orderedIds) || !body.orderedIds.every((id: unknown) => typeof id === "string")) {
    return NextResponse.json({ error: "orderedIds must be an array of strings" }, { status: 400 });
  }
  const result = store.reorder(status as Status, body.orderedIds);
  if (!result) return NextResponse.json({ error: "orderedIds contains an unknown or duplicate id" }, { status: 400 });
  return NextResponse.json(result);
}
