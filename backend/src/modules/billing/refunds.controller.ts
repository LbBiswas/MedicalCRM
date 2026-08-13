import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { refundsService, type RefundsService } from "./refunds.service";
import type { RefundServiceContext } from "./refunds.types";
import type {
  CreateRefundInput,
  RefundLifecycleActionInput,
  SearchRefundsInput
} from "./refunds.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

function serviceContext(request: Request): RefundServiceContext {
  return {
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? ""
  };
}

export class RefundsController {
  public constructor(private readonly service: RefundsService = refundsService) {}

  public async search(request: Request, response: Response): Promise<void> {
    const input: unknown = request.method === "GET" ? request.query : request.body;
    const result = await this.service.searchRefunds(
      serviceContext(request),
      input as SearchRefundsInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Refunds loaded", result);
  }

  public async get(request: Request, response: Response): Promise<void> {
    const result = await this.service.findRefund(serviceContext(request), param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Refund loaded", result);
  }

  public async create(request: Request, response: Response): Promise<void> {
    const result = await this.service.requestRefund(
      serviceContext(request),
      request.body as CreateRefundInput
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Refund requested", result);
  }

  public async approve(request: Request, response: Response): Promise<void> {
    const input = request.body as RefundLifecycleActionInput;
    const result = await this.service.approveRefund(
      serviceContext(request),
      param(request, "id"),
      input.expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Refund approved", result);
  }

  public async reject(request: Request, response: Response): Promise<void> {
    const input = request.body as RefundLifecycleActionInput;
    const result = await this.service.rejectRefund(
      serviceContext(request),
      param(request, "id"),
      input.expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Refund rejected", result);
  }

  public async process(request: Request, response: Response): Promise<void> {
    const input = request.body as RefundLifecycleActionInput;
    const result = await this.service.processRefund(
      serviceContext(request),
      param(request, "id"),
      input.expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Refund processed", result);
  }
}

export const refundsController = new RefundsController();
