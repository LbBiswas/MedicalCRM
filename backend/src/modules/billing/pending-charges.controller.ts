import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import {
  pendingChargesService,
  type PendingChargesService,
  type PendingChargesServiceContext
} from "./pending-charges.service";
import type {
  PendingChargesParamsInput,
  PendingChargesQueryInput
} from "./pending-charges.validators";

function serviceContext(request: Request): PendingChargesServiceContext {
  return {
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? ""
  };
}

export class PendingChargesController {
  public constructor(private readonly service: PendingChargesService = pendingChargesService) {}

  public async getForPfa(request: Request, response: Response): Promise<void> {
    const params = request.params as unknown as PendingChargesParamsInput;
    const query = request.query as unknown as PendingChargesQueryInput;
    const result = await this.service.getForPfa(serviceContext(request), params.pfaId, query);
    sendSuccess(response, HTTP_STATUS.OK, "Pending charges loaded", result);
  }
}

export const pendingChargesController = new PendingChargesController();
