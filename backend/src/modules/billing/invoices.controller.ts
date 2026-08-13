import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { invoicesService, type InvoicesService } from "./invoices.service";
import type { InvoiceServiceContext } from "./invoices.types";
import type {
  CreateInvoiceFromChargeSheetInput,
  InvoiceActionInput,
  SearchInvoicesInput
} from "./invoices.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

function serviceContext(request: Request): InvoiceServiceContext {
  return {
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? ""
  };
}

export class InvoicesController {
  public constructor(private readonly service: InvoicesService = invoicesService) {}

  public async search(request: Request, response: Response): Promise<void> {
    const result = await this.service.search(
      serviceContext(request),
      request.body as SearchInvoicesInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Invoices loaded", result);
  }

  public async get(request: Request, response: Response): Promise<void> {
    const result = await this.service.get(serviceContext(request), param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Invoice loaded", result);
  }

  public async createFromChargeSheet(request: Request, response: Response): Promise<void> {
    const result = await this.service.createFromChargeSheet(
      serviceContext(request),
      request.body as CreateInvoiceFromChargeSheetInput
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Invoice created", result);
  }

  public async cancel(request: Request, response: Response): Promise<void> {
    const result = await this.service.cancel(
      serviceContext(request),
      param(request, "id"),
      request.body as InvoiceActionInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Invoice cancelled", result);
  }

  public async voidInvoice(request: Request, response: Response): Promise<void> {
    const result = await this.service.voidInvoice(
      serviceContext(request),
      param(request, "id"),
      request.body as InvoiceActionInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Invoice voided", result);
  }
}

export const invoicesController = new InvoicesController();
