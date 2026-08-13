import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { allocationService, type AllocationService } from "./allocations.service";
import type { PaymentServiceContext } from "./payments.types";
import type {
  AllocationLifecycleActionInput,
  CreateAllocationInput,
  SearchAllocationsInput
} from "./payments.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

function serviceContext(request: Request): PaymentServiceContext {
  return {
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? ""
  };
}

export class AllocationsController {
  public constructor(private readonly service: AllocationService = allocationService) {}

  public async search(request: Request, response: Response): Promise<void> {
    const input = request.query as unknown as SearchAllocationsInput;
    const context = serviceContext(request);
    const result = await this.service.searchAllocations(context, {
      ...input,
      hospitalId: context.hospitalId,
      dateFrom: input.dateFrom ? new Date(input.dateFrom) : undefined,
      dateTo: input.dateTo ? new Date(input.dateTo) : undefined
    });
    sendSuccess(response, HTTP_STATUS.OK, "Allocations loaded", result);
  }

  public async get(request: Request, response: Response): Promise<void> {
    const result = await this.service.getAllocation(serviceContext(request), param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Allocation loaded", result);
  }

  public async create(request: Request, response: Response): Promise<void> {
    const body = request.body as CreateAllocationInput;
    const result = await this.service.allocatePayment(
      serviceContext(request),
      body.paymentId,
      body
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Allocation created", result);
  }

  public async update(request: Request, response: Response): Promise<void> {
    void (request.body as AllocationLifecycleActionInput);
    await this.service.updateAllocation(serviceContext(request), param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Allocation updated", null);
  }

  public async delete(request: Request, response: Response): Promise<void> {
    void (request.body as AllocationLifecycleActionInput);
    await this.service.cancelAllocation(serviceContext(request), param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Allocation cancelled", null);
  }
}

export const allocationsController = new AllocationsController();
