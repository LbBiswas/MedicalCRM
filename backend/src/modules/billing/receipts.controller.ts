import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { receiptsService, type ReceiptsService } from "./receipts.service";
import type { ReceiptServiceContext } from "./receipts.types";
import type {
  CreateReceiptInput,
  ReprintReceiptInput,
  SearchReceiptsInput
} from "./receipts.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

function serviceContext(request: Request): ReceiptServiceContext {
  return {
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? ""
  };
}

export class ReceiptsController {
  public constructor(private readonly service: ReceiptsService = receiptsService) {}

  public async search(request: Request, response: Response): Promise<void> {
    const input: unknown = request.method === "GET" ? request.query : request.body;
    const result = await this.service.searchReceipts(
      serviceContext(request),
      input as SearchReceiptsInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Receipts loaded", result);
  }

  public async get(request: Request, response: Response): Promise<void> {
    const result = await this.service.findReceipt(serviceContext(request), param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Receipt loaded", result);
  }

  public async getByReceiptNumber(request: Request, response: Response): Promise<void> {
    const result = await this.service.findReceiptByNumber(
      serviceContext(request),
      param(request, "receiptNumber")
    );
    sendSuccess(response, HTTP_STATUS.OK, "Receipt loaded", result);
  }

  public async create(request: Request, response: Response): Promise<void> {
    const result = await this.service.generateReceipt(
      serviceContext(request),
      request.body as CreateReceiptInput
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Receipt created", result);
  }

  public async reprint(request: Request, response: Response): Promise<void> {
    const result = await this.service.reprintReceipt(
      serviceContext(request),
      param(request, "id"),
      request.body as ReprintReceiptInput
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Receipt reissued", result);
  }
}

export const receiptsController = new ReceiptsController();
