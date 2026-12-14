import type { WorkshopEvent } from "@/data/workshop-fixtures";

export function workshopLabels(
  id: WorkshopEvent["id"],
  legacy: (key: "ceramicPainting" | "blockPrinting" | "ceramicPaintingDescription" | "blockPrintingDescription") => string,
  event: (key: `events.${Exclude<WorkshopEvent["id"], "ceramicPainting" | "blockPrinting">}.${"title" | "description"}`) => string,
) {
  if (id === "ceramicPainting" || id === "blockPrinting") {
    return { title: legacy(id), description: legacy(`${id}Description`) };
  }
  return { title: event(`events.${id}.title`), description: event(`events.${id}.description`) };
}
