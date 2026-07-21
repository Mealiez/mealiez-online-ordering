import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: { tenantId: string } }
) {
  return NextResponse.json({ tenantId: params.tenantId });
}