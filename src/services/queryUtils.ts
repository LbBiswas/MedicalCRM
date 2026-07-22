export const DEFAULT_PAGE = 0;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export const normalizePage = (page?: number) => Math.max(DEFAULT_PAGE, page ?? DEFAULT_PAGE);

export const normalizePageSize = (size?: number) =>
  Math.min(MAX_PAGE_SIZE, Math.max(1, size ?? DEFAULT_PAGE_SIZE));
