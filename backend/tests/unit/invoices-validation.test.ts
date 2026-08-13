import {
  createInvoiceFromChargeSheetSchema,
  invoiceIdParamsSchema,
  invoiceActionSchema,
  searchInvoicesSchema
} from "../../src/modules/billing/invoices.validators";

describe("invoice validation", () => {
  it("rejects client supplied generated and total fields on create", () => {
    const result = createInvoiceFromChargeSheetSchema.safeParse({
      chargeSheetId: "22222222-2222-4222-8222-222222222222",
      invoiceNumber: "INV2026000001",
      grossAmount: 999,
      createdBy: "44444444-4444-4444-8444-444444444444"
    });

    expect(result.success).toBe(false);
  });

  it("requires a charge sheet id for create", () => {
    expect(createInvoiceFromChargeSheetSchema.safeParse({}).success).toBe(false);
  });

  it("requires expected version for invoice actions", () => {
    expect(invoiceActionSchema.safeParse({ reason: "Invalid invoice" }).success).toBe(false);
  });

  it("accepts invoice number route identifiers", () => {
    expect(invoiceIdParamsSchema.safeParse({ id: "INV2026000001" }).success).toBe(true);
  });

  it("normalizes search defaults", () => {
    expect(searchInvoicesSchema.parse({})).toMatchObject({
      page: 0,
      size: 20,
      sortBy: "createdAt",
      sortDirection: "desc"
    });
  });
});
