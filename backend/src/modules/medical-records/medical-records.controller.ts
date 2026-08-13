import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import {
  medicalRecordResponseMapper,
  type MedicalRecordResponseMapper
} from "./medical-records.response-mapper";
import {
  medicalRecordService,
  type ClinicalServiceContext,
  type MedicalRecordAmendmentCommand,
  type MedicalRecordUpdateCommand,
  type MedicalRecordService
} from "./medical-records.service";
import type { CreateMedicalRecordRequest } from "./medical-records.dto";
import type {
  MedicalRecordLockRequestInput,
  MedicalRecordSearchQueryInput
} from "./medical-records.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

function serviceContext(request: Request): ClinicalServiceContext {
  return {
    requestId: request.context.requestId,
    correlationId: request.context.correlationId,
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? "",
    ipAddress: request.ip,
    userAgent: request.get("user-agent")
  };
}

export class MedicalRecordController {
  public constructor(
    private readonly service: MedicalRecordService = medicalRecordService,
    private readonly mapper: MedicalRecordResponseMapper = medicalRecordResponseMapper
  ) {}

  public async search(request: Request, response: Response): Promise<void> {
    const result = await this.service.search(
      request.query as unknown as MedicalRecordSearchQueryInput
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Medical records loaded",
      this.mapper.toListResponse(result)
    );
  }

  public async register(request: Request, response: Response): Promise<void> {
    const body: unknown = request.body;
    const result = await this.service.registerMedicalRecord(
      serviceContext(request),
      body as CreateMedicalRecordRequest
    );
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Medical record registered",
      this.mapper.toDetailResponse(result)
    );
  }

  public async getDetail(request: Request, response: Response): Promise<void> {
    const result = await this.service.getDetail(serviceContext(request), param(request, "id"));
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Medical record loaded",
      this.mapper.toDetailResponse(result)
    );
  }

  public async update(request: Request, response: Response): Promise<void> {
    const body: unknown = request.body;
    const result = await this.service.update(
      serviceContext(request),
      param(request, "id"),
      body as MedicalRecordUpdateCommand
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Medical record updated",
      this.mapper.toDetailResponse(result)
    );
  }

  public async lock(request: Request, response: Response): Promise<void> {
    const result = await this.service.lock(
      serviceContext(request),
      param(request, "id"),
      request.body as MedicalRecordLockRequestInput
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Medical record locked",
      this.mapper.toDetailResponse(result)
    );
  }

  public async amend(request: Request, response: Response): Promise<void> {
    const body: unknown = request.body;
    const result = await this.service.amend(
      serviceContext(request),
      param(request, "id"),
      body as MedicalRecordAmendmentCommand
    );
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Medical record amendment created",
      this.mapper.toDetailResponse(result)
    );
  }
}

export const medicalRecordController = new MedicalRecordController();
