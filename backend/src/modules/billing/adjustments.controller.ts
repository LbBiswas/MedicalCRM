import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { adjustmentsService, type AdjustmentsService } from "./adjustments.service";
import type { AdjustmentServiceContext } from "./adjustments.types";
import type { CreateAdjustmentInput, SearchAdjustmentsInput } from "./adjustments.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

function serviceContext(request: Request): AdjustmentServiceContext {
  return {
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? ""
  };
}

export class AdjustmentsController {
  public constructor(private readonly service: AdjustmentsService = adjustmentsService) {}

  public async search(request: Request, response: Response): Promise<void> {
    const result = await this.service.search(
      serviceContext(request),
      request.body as SearchAdjustmentsInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Adjustments loaded", result);
  }

  public async get(request: Request, response: Response): Promise<void> {
    const result = await this.service.get(serviceContext(request), param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Adjustment loaded", result);
  }

  public async create(request: Request, response: Response): Promise<void> {
    const result = await this.service.create(
      serviceContext(request),
      request.body as CreateAdjustmentInput
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Adjustment requested", result);
  }
}

export const adjustmentsController = new AdjustmentsController();
