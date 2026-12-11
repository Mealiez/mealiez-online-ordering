import { corsPreflightResponse } from "@/lib/api/middleware";

export async function OPTIONS() {
  return corsPreflightResponse();
}

export async function GET() {
  return corsPreflightResponse();
}

export async function POST() {
  return corsPreflightResponse();
}

export async function PATCH() {
  return corsPreflightResponse();
}

export async function DELETE() {
  return corsPreflightResponse();
}
