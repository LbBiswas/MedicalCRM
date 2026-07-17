import type { Request } from "express";
import { auditService } from "../audit/audit.service";
import { mapTax } from "./taxes.mapper";
import { TaxesRepository } from "./taxes.repository";
import type { ActiveTaxQuery, CreateTaxInput, UpdateTaxInput } from "./taxes.validators";

export class TaxesService {
  public constructor(private readonly taxesRepository = new TaxesRepository()) {}

  public async active(input: ActiveTaxQuery) {
    return (await this.taxesRepository.active(input.hospitalId)).map(mapTax);
  }

  public async create(request: Request, input: CreateTaxInput) {
    const tax = await this.taxesRepository.create({
      hospital: input.hospitalId ? { connect: { id: input.hospitalId } } : undefined,
      taxCode: input.taxCode,
      taxName: input.taxName,
      rate: input.rate,
      description: input.description,
      active: input.active,
      effectiveFrom: new Date(input.effectiveFrom),
      effectiveTo: input.effectiveTo ? new Date(input.effectiveTo) : undefined
    });
    await auditService.record(request, "taxes.create", "tax", tax.id);
    return mapTax(tax);
  }

  public async update(request: Request, id: string, input: UpdateTaxInput) {
    const tax = await this.taxesRepository.update(id, {
      taxName: input.taxName,
      rate: input.rate,
      description: input.description,
      active: input.active,
      effectiveFrom: input.effectiveFrom ? new Date(input.effectiveFrom) : undefined,
      effectiveTo: input.effectiveTo ? new Date(input.effectiveTo) : undefined
    });
    await auditService.record(request, "taxes.update", "tax", id);
    return mapTax(tax);
  }
}

export const taxesService = new TaxesService();
