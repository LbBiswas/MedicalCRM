import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import {
  billingCatalogManagementService,
  type BillingCatalogManagementService
} from "./catalog-management.service";
import type { BillingCatalogManagementServiceContext } from "./catalog-management.types";
import type {
  CreateBillingServiceInput,
  CreateBillingServiceVersionInput,
  BillingPendingApprovalSummaryQueryInput,
  RejectBillingServiceVersionInput,
  SearchBillingServicesInput,
  UpdateBillingServiceInput
} from "./catalog-management.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

function serviceContext(request: Request): BillingCatalogManagementServiceContext {
  return {
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? ""
  };
}

export class BillingCatalogManagementController {
  public constructor(
    private readonly service: BillingCatalogManagementService = billingCatalogManagementService
  ) {}

  public async search(request: Request, response: Response): Promise<void> {
    const result = await this.service.searchServices(
      serviceContext(request),
      request.body as SearchBillingServicesInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Billing services loaded", result);
  }

  public async get(request: Request, response: Response): Promise<void> {
    const result = await this.service.getService(
      serviceContext(request),
      param(request, "serviceCode")
    );
    sendSuccess(response, HTTP_STATUS.OK, "Billing service loaded", result);
  }

  public async pendingApprovalSummary(request: Request, response: Response): Promise<void> {
    const query = request.query as unknown as BillingPendingApprovalSummaryQueryInput;
    const result = await this.service.getPendingApprovalSummary(serviceContext(request), query.categories);
    sendSuccess(response, HTTP_STATUS.OK, "Billing service pending approvals loaded", result);
  }

  public async create(request: Request, response: Response): Promise<void> {
    const result = await this.service.createService(
      serviceContext(request),
      request.body as CreateBillingServiceInput
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Billing service created", result);
  }

  public async update(request: Request, response: Response): Promise<void> {
    const result = await this.service.updateService(
      serviceContext(request),
      param(request, "serviceCode"),
      request.body as UpdateBillingServiceInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Billing service updated", result);
  }

  public async createVersion(request: Request, response: Response): Promise<void> {
    const result = await this.service.createVersion(
      serviceContext(request),
      param(request, "serviceCode"),
      request.body as CreateBillingServiceVersionInput
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Billing service version created", result);
  }

  public async submitVersion(request: Request, response: Response): Promise<void> {
    const result = await this.service.submitVersion(
      serviceContext(request),
      param(request, "serviceCode"),
      Number(param(request, "versionNumber"))
    );
    sendSuccess(response, HTTP_STATUS.OK, "Billing service version submitted", result);
  }

  public async approveVersion(request: Request, response: Response): Promise<void> {
    const result = await this.service.approveVersion(
      serviceContext(request),
      param(request, "serviceCode"),
      Number(param(request, "versionNumber"))
    );
    sendSuccess(response, HTTP_STATUS.OK, "Billing service version approved", result);
  }

  public async rejectVersion(request: Request, response: Response): Promise<void> {
    const result = await this.service.rejectVersion(
      serviceContext(request),
      param(request, "serviceCode"),
      Number(param(request, "versionNumber")),
      request.body as RejectBillingServiceVersionInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Billing service version rejected", result);
  }

  public async activateVersion(request: Request, response: Response): Promise<void> {
    const result = await this.service.activateVersion(
      serviceContext(request),
      param(request, "serviceCode"),
      Number(param(request, "versionNumber"))
    );
    sendSuccess(response, HTTP_STATUS.OK, "Billing service version activated", result);
  }

  public async deactivateVersion(request: Request, response: Response): Promise<void> {
    const result = await this.service.deactivateVersion(
      serviceContext(request),
      param(request, "serviceCode"),
      Number(param(request, "versionNumber"))
    );
    sendSuccess(response, HTTP_STATUS.OK, "Billing service version deactivated", result);
  }
}

export const billingCatalogManagementController = new BillingCatalogManagementController();
