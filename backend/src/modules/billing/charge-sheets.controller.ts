import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { chargeSheetsService, type ChargeSheetsService } from "./charge-sheets.service";
import type { ChargeSheetServiceContext } from "./charge-sheets.types";
import type {
  ChargeSheetVersionInput,
  CreateChargeSheetInput,
  SearchChargeSheetsInput,
  UpdateChargeSheetInput
} from "./charge-sheets.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

function serviceContext(request: Request): ChargeSheetServiceContext {
  return {
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? ""
  };
}

export class ChargeSheetsController {
  public constructor(private readonly service: ChargeSheetsService = chargeSheetsService) {}

  public async search(request: Request, response: Response): Promise<void> {
    const result = await this.service.search(
      serviceContext(request),
      request.body as SearchChargeSheetsInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Charge sheets loaded", result);
  }

  public async get(request: Request, response: Response): Promise<void> {
    const result = await this.service.get(serviceContext(request), param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Charge sheet loaded", result);
  }

  public async create(request: Request, response: Response): Promise<void> {
    const result = await this.service.create(
      serviceContext(request),
      request.body as CreateChargeSheetInput
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Charge sheet created", result);
  }

  public async update(request: Request, response: Response): Promise<void> {
    const result = await this.service.update(
      serviceContext(request),
      param(request, "id"),
      request.body as UpdateChargeSheetInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Charge sheet updated", result);
  }

  public async submit(request: Request, response: Response): Promise<void> {
    const result = await this.service.submit(
      serviceContext(request),
      param(request, "id"),
      request.body as ChargeSheetVersionInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Charge sheet submitted", result);
  }

  public async verify(request: Request, response: Response): Promise<void> {
    const result = await this.service.verify(
      serviceContext(request),
      param(request, "id"),
      request.body as ChargeSheetVersionInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Charge sheet verified", result);
  }

  public async post(request: Request, response: Response): Promise<void> {
    const result = await this.service.post(
      serviceContext(request),
      param(request, "id"),
      request.body as ChargeSheetVersionInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Charge sheet posted", result);
  }

  public async softDelete(request: Request, response: Response): Promise<void> {
    const result = await this.service.softDelete(
      serviceContext(request),
      param(request, "id"),
      request.body as ChargeSheetVersionInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Charge sheet deleted", result);
  }
}

export const chargeSheetsController = new ChargeSheetsController();
