import type { DealType, StageDealsResponseType } from "../services/deals/ideals-service";

export function moveDealInStagePage(
  page: StageDealsResponseType,
  deal: DealType,
  pageStageId: number,
  fromStageId: number,
  toStageId: number,
  limit: number,
  search?: string,
): StageDealsResponseType {
  if (fromStageId === toStageId ||
    (pageStageId !== fromStageId && pageStageId !== toStageId) ||
    (search && !deal.name.toLowerCase().includes(search.toLowerCase()))) return page;

  const exists = page.deals.some((item) => item.id === deal.id);
  const remaining = page.deals.filter((item) => item.id !== deal.id);
  if (pageStageId === fromStageId) {
    return { ...page, deals: remaining, total: Math.max(0, page.total - (exists ? 1 : 0)) };
  }
  return {
    ...page,
    deals: [{ ...deal, stageId: toStageId }, ...remaining].slice(0, limit),
    total: page.total + (exists ? 0 : 1),
  };
}
