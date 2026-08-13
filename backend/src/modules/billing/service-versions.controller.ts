import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import {
  billingServiceVersionsService,
  type BillingServiceVersionsService
} from "./service-versions.service";
import type { BillingServiceVersionServiceContext } from "./service-versions.types";
import type { SearchBillingServiceVersionsInput } from "./service-versions.validators";

function serviceContext(request: Request): BillingServiceVersionServiceContext {
  return {
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? ""
  };
}

export class BillingServiceVersionsController {
  public constructor(
    private readonly service: BillingServiceVersionsService = billingServiceVersionsService
  ) {}

  public async search(request: Request, response: Response): Promise<void> {
    const result = await this.service.search(
      serviceContext(request),
      request.body as SearchBillingServiceVersionsInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Billing service versions loaded", result);
  }
}

export const billingServiceVersionsController = new BillingServiceVersionsController();
