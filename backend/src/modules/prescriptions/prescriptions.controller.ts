import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import {
  prescriptionResponseMapper,
  type PrescriptionResponseMapper
} from "./prescriptions.response-mapper";
import {
  prescriptionService,
  type CancelPrescriptionCommand,
  type CreatePrescriptionCommand,
  type PrescriptionService,
  type PrescriptionServiceContext,
  type UpdatePrescriptionCommand
} from "./prescriptions.service";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

function serviceContext(request: Request): PrescriptionServiceContext {
  return {
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? ""
  };
}

export class PrescriptionsController {
  public constructor(
    private readonly service: PrescriptionService = prescriptionService,
    private readonly mapper: PrescriptionResponseMapper = prescriptionResponseMapper
  ) {}

  public async create(request: Request, response: Response): Promise<void> {
    const result = await this.service.createPrescription(
      serviceContext(request),
      request.body as CreatePrescriptionCommand
    );
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Prescription created",
      this.mapper.toDetailResponse(result)
    );
  }

  public async list(request: Request, response: Response): Promise<void> {
    const result = await this.service.listPrescriptions(
      serviceContext(request),
      request.query as unknown as Parameters<PrescriptionService["listPrescriptions"]>[1]
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Prescriptions loaded",
      this.mapper.toListResponse(result)
    );
  }

  public async getById(request: Request, response: Response): Promise<void> {
    const result = await this.service.getPrescription(
      serviceContext(request),
      param(request, "id")
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Prescription loaded",
      this.mapper.toDetailResponse(result)
    );
  }

  public async getByNumber(request: Request, response: Response): Promise<void> {
    const result = await this.service.getPrescriptionByNumber(
      serviceContext(request),
      param(request, "prescriptionNumber")
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Prescription loaded",
      this.mapper.toDetailResponse(result)
    );
  }

  public async patientHistory(request: Request, response: Response): Promise<void> {
    const filters = {
      ...(request.query as unknown as Omit<
        Parameters<PrescriptionService["getPatientPrescriptionHistory"]>[1],
        "patientId"
      >),
      patientId: param(request, "patientId")
    };
    const result = await this.service.getPatientPrescriptionHistory(
      serviceContext(request),
      filters
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Patient prescriptions loaded",
      this.mapper.toListResponse(result)
    );
  }

  public async update(request: Request, response: Response): Promise<void> {
    const result = await this.service.updatePrescription(
      serviceContext(request),
      param(request, "id"),
      request.body as UpdatePrescriptionCommand
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Prescription updated",
      this.mapper.toDetailResponse(result)
    );
  }

  public async cancel(request: Request, response: Response): Promise<void> {
    const result = await this.service.cancelPrescription(
      serviceContext(request),
      param(request, "id"),
      request.body as CancelPrescriptionCommand
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Prescription cancelled",
      this.mapper.toDetailResponse(result)
    );
  }
}

export const prescriptionsController = new PrescriptionsController();
