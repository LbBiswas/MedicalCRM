export function mapTax(tax: {
  id: string;
  hospitalId: string | null;
  taxCode: string;
  taxName: string;
  rate: { toString(): string };
  description: string | null;
  active: boolean;
  effectiveFrom: Date;
  effectiveTo: Date | null;
}) {
  return {
    id: tax.id,
    hospitalId: tax.hospitalId,
    taxCode: tax.taxCode,
    taxName: tax.taxName,
    rate: Number(tax.rate.toString()),
    description: tax.description,
    active: tax.active,
    effectiveFrom: tax.effectiveFrom.toISOString().slice(0, 10),
    effectiveTo: tax.effectiveTo?.toISOString().slice(0, 10) ?? null
  };
}
