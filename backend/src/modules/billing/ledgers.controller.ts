import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { ledgerService, type LedgerService, type LedgerServiceContext } from "./ledgers.service";
import type { SearchLedgerInput } from "./ledgers.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

function serviceContext(request: Request): LedgerServiceContext {
  const requestWithId = request as Request & { readonly requestId?: string };
  return {
    actorUserId: request.context.user?.id ?? "",
    correlationId: requestWithId.requestId,
    hospitalId: request.context.hospital?.id ?? ""
  };
}

export class LedgersController {
  public constructor(private readonly service: LedgerService = ledgerService) {}

  public async search(request: Request, response: Response): Promise<void> {
    const input = request.query as unknown as SearchLedgerInput;
    const result = await this.service.searchLedger(serviceContext(request), {
      ...input,
      eventFrom: input.eventFrom ? new Date(input.eventFrom) : undefined,
      eventTo: input.eventTo ? new Date(input.eventTo) : undefined
    });
    sendSuccess(response, HTTP_STATUS.OK, "Ledger entries loaded", result);
  }

  public async get(request: Request, response: Response): Promise<void> {
    const result = await this.service.findLedgerById(serviceContext(request), param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Ledger entry loaded", result);
  }

  public async getBySource(request: Request, response: Response): Promise<void> {
    const result = await this.service.findLedger(
      serviceContext(request),
      param(request, "aggregate"),
      param(request, "aggregateId")
    );
    sendSuccess(response, HTTP_STATUS.OK, "Ledger source entries loaded", result);
  }
}

export const ledgersController = new LedgersController();
