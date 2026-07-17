import type { Request } from "express";
import type { Prisma } from "@prisma/client";
import { auditService } from "../audit/audit.service";
import { mapMaster } from "./masters.mapper";
import { MastersRepository } from "./masters.repository";
import type { CreateMasterInput, ListMastersInput, UpdateMasterInput } from "./masters.validators";

export class MastersService {
  public constructor(private readonly mastersRepository = new MastersRepository()) {}

  public async list(type: string, input: ListMastersInput) {
    return (await this.mastersRepository.list(type, input)).map(mapMaster);
  }

  public async create(request: Request, type: string, input: CreateMasterInput) {
    const master = await this.mastersRepository.create(type, {
      hospital: input.hospitalId ? { connect: { id: input.hospitalId } } : undefined,
      commonCode: input.commonCode,
      commonDesc: input.commonDesc,
      parentCommonCode: input.parentCommonCode,
      commonSrlNo: input.commonSrlNo,
      editable: input.editable,
      active: input.active,
      metadata: input.metadata as Prisma.InputJsonObject
    });
    await auditService.record(request, "masters.create", "common_master", master.id);
    return mapMaster(master);
  }

  public async update(request: Request, id: string, input: UpdateMasterInput) {
    const master = await this.mastersRepository.update(id, input as Prisma.CommonMasterUpdateInput);
    await auditService.record(request, "masters.update", "common_master", id);
    return mapMaster(master);
  }
}

export const mastersService = new MastersService();
