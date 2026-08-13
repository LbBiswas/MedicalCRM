import { PrismaInvoiceRepository } from "../../src/modules/billing/invoices.repository";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const invoiceId = "22222222-2222-4222-8222-222222222222";

interface FindFirstArgs {
  readonly where: {
    readonly OR: readonly unknown[];
  };
}

function repositoryFixture() {
  const findFirst = jest.fn<Promise<null>, [FindFirstArgs]>().mockResolvedValue(null);
  const client = {
    invoice: {
      findFirst
    }
  };
  const repository = new PrismaInvoiceRepository(client as never);
  return { findFirst, repository };
}

describe("invoices repository", () => {
  it("looks up invoice numbers without querying the uuid id column", async () => {
    const { findFirst, repository } = repositoryFixture();

    await repository.findByIdentifier(hospitalId, "INV2026000004");

    expect(findFirst.mock.calls[0]?.[0].where.OR).toEqual([
      { invoiceNumber: { equals: "INV2026000004", mode: "insensitive" } }
    ]);
  });

  it("keeps uuid lookup compatibility for internal callers", async () => {
    const { findFirst, repository } = repositoryFixture();

    await repository.findByIdentifier(hospitalId, invoiceId);

    expect(findFirst.mock.calls[0]?.[0].where.OR).toEqual([
      { id: invoiceId },
      { invoiceNumber: { equals: invoiceId, mode: "insensitive" } }
    ]);
  });
});
