import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { taxesService } from "./taxes.service";
import type { CreateTaxInput, UpdateTaxInput } from "./taxes.validators";

const idParam = (request: Request): string => {
  const value = request.params.id;
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

export class TaxesController {
  public async active(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Active taxes loaded",
      await taxesService.active(request.query)
    );
  }

  public async create(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Tax created",
      await taxesService.create(request, request.body as CreateTaxInput)
    );
  }

  public async update(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Tax updated",
      await taxesService.update(request, idParam(request), request.body as UpdateTaxInput)
    );
  }
}

export const taxesController = new TaxesController();
