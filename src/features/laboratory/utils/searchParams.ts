export const omitEmptySearchParams = <TParams extends Record<string, unknown>>(
  params: TParams
): Partial<TParams> =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== ''
    )
  ) as Partial<TParams>;
