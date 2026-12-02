import type { NextRequest } from "next/server";
import type { AdventurePayload, ShuffleChoicesRequest } from "@/api/types";
import { validateAdventureId } from "@/lib/adventure-id";
import { buildAdventureView } from "@/server/adventure-engine";
import { readAdventureCatalog, readAdventureState } from "@/server/adventure-store";
import { apiFail, apiOk } from "@/server/api-response";

export async function POST(request: NextRequest) {
  let body: Partial<ShuffleChoicesRequest>;
  try {
    body = (await request.json()) as Partial<ShuffleChoicesRequest>;
  } catch {
    return apiFail("invalid_request", 400);
  }

  const checked = validateAdventureId(body.adventureId ?? "");
  if (!checked.ok) return apiFail(checked.code, 400);

  const rawStep = body.shuffleStep;
  if (typeof rawStep !== "number" || !Number.isInteger(rawStep) || rawStep < 0 || rawStep > 1000) {
    return apiFail("invalid_request", 400);
  }

  const catalog = await readAdventureCatalog("oot");
  const current = await readAdventureState(checked.value, catalog);

  return apiOk<AdventurePayload>({
    adventureId: checked.value,
    view: buildAdventureView(current, catalog, rawStep),
  });
}
