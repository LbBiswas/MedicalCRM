import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import type {
  CreatePatientFinancialAccountInput,
  SearchPatientFinancialAccountsInput,
  UpdatePatientFinancialAccountStatusInput
} from "./patient-financial-accounts.validators";
import {
  patientFinancialAccountsService,
  type PatientFinancialAccountsService
} from "./patient-financial-accounts.service";
import type { PatientFinancialAccountServiceContext } from "./patient-financial-accounts.types";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

function serviceContext(request: Request): PatientFinancialAccountServiceContext {
  return {
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? ""
  };
}

export class PatientFinancialAccountsController {
  public constructor(
    private readonly service: PatientFinancialAccountsService = patientFinancialAccountsService
  ) {}

  public async search(request: Request, response: Response): Promise<void> {
    const result = await this.service.search(
      serviceContext(request),
      request.body as SearchPatientFinancialAccountsInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Patient financial accounts loaded", result);
  }

  public async get(request: Request, response: Response): Promise<void> {
    const result = await this.service.get(serviceContext(request), param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Patient financial account loaded", result);
  }

  public async getByPatient(request: Request, response: Response): Promise<void> {
    const result = await this.service.getByPatient(
      serviceContext(request),
      param(request, "patientId")
    );
    sendSuccess(response, HTTP_STATUS.OK, "Patient financial account loaded", result);
  }

  public async create(request: Request, response: Response): Promise<void> {
    const result = await this.service.create(
      serviceContext(request),
      request.body as CreatePatientFinancialAccountInput
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Patient financial account created", result);
  }

  public async updateStatus(request: Request, response: Response): Promise<void> {
    const result = await this.service.updateStatus(
      serviceContext(request),
      param(request, "id"),
      request.body as UpdatePatientFinancialAccountStatusInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Patient financial account status updated", result);
  }

  public async softDelete(request: Request, response: Response): Promise<void> {
    const result = await this.service.softDelete(
      serviceContext(request),
      param(request, "id"),
      (request.body as { readonly expectedVersion: number }).expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Patient financial account deleted", result);
  }
}

export const patientFinancialAccountsController = new PatientFinancialAccountsController();
