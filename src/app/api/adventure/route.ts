import type { NextRequest } from "next/server";
import type { AdventurePayload } from "@/api/types";
import { validateAdventureId } from "@/lib/adventure-id";
import { buildAdventureView } from "@/server/adventure-engine";
import { loadAdventureContext } from "@/server/adventure-store";
import { apiFail, apiOk } from "@/server/api-response";

export async function GET(request: NextRequest) {
  const rawId = request.nextUrl.searchParams.get("id") ?? "";
  const checked = validateAdventureId(rawId);
  if (!checked.ok) return apiFail(checked.code, 400);

  const { catalog, state } = await loadAdventureContext(checked.value, "oot");
  return apiOk<AdventurePayload>({
    adventureId: checked.value,
    view: buildAdventureView(state, catalog),
  });
}
