import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { paymentsService, type PaymentsService } from "./payments.service";
import type { PaymentServiceContext } from "./payments.types";
import type {
  AllocatePaymentInput,
  CreatePaymentInput,
  PaymentLifecycleActionInput,
  SearchPaymentsInput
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

export class PaymentsController {
  public constructor(private readonly service: PaymentsService = paymentsService) {}

  public async search(request: Request, response: Response): Promise<void> {
    const input: unknown = request.method === "GET" ? request.query : request.body;
    const result = await this.service.searchPayments(
      serviceContext(request),
      input as SearchPaymentsInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Payments loaded", result);
  }

  public async get(request: Request, response: Response): Promise<void> {
    const result = await this.service.getPayment(serviceContext(request), param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Payment loaded", result);
  }

  public async create(request: Request, response: Response): Promise<void> {
    const result = await this.service.createPayment(
      serviceContext(request),
      request.body as CreatePaymentInput
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Payment created", result);
  }

  public async allocate(request: Request, response: Response): Promise<void> {
    const result = await this.service.allocatePayment(
      serviceContext(request),
      param(request, "id"),
      request.body as AllocatePaymentInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Payment allocated", result);
  }

  public async complete(request: Request, response: Response): Promise<void> {
    const input = request.body as PaymentLifecycleActionInput;
    const result = await this.service.completePayment(
      serviceContext(request),
      param(request, "id"),
      input.expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Payment completed", result);
  }

  public async cancel(request: Request, response: Response): Promise<void> {
    const input = request.body as PaymentLifecycleActionInput;
    const result = await this.service.cancelPayment(
      serviceContext(request),
      param(request, "id"),
      input.expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Payment cancelled", result);
  }

  public async voidPayment(request: Request, response: Response): Promise<void> {
    const input = request.body as PaymentLifecycleActionInput;
    const result = await this.service.markVoided(
      serviceContext(request),
      param(request, "id"),
      input.expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Payment voided", result);
  }

  public async fail(request: Request, response: Response): Promise<void> {
    const input = request.body as PaymentLifecycleActionInput;
    const result = await this.service.markFailed(
      serviceContext(request),
      param(request, "id"),
      input.expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Payment failed", result);
  }
}

export const paymentsController = new PaymentsController();
