import { corsPreflightResponse } from "@/lib/api/middleware";

export async function OPTIONS() {
  return corsPreflightResponse();
}
