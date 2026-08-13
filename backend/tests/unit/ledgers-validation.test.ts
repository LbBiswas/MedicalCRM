import { searchLedgerSchema } from "../../src/modules/billing/ledgers.validators";

describe("ledger validation", () => {
  it("coerces browser query pagination values for ledger search", () => {
    const result = searchLedgerSchema.parse({
      page: "0",
      size: "20",
      sortBy: "eventTimestamp",
      sortDirection: "desc"
    });

    expect(result).toEqual({
      page: 0,
      size: 20,
      sortBy: "eventTimestamp",
      sortDirection: "desc"
    });
  });

  it("rejects invalid browser query pagination values", () => {
    expect(() =>
      searchLedgerSchema.parse({
        page: "-1",
        size: "20",
        sortBy: "eventTimestamp",
        sortDirection: "desc"
      })
    ).toThrow();
  });
});
