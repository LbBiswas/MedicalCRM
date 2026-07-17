import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { mastersService } from "./masters.service";
import type { CreateMasterInput, UpdateMasterInput } from "./masters.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

export class MastersController {
  public async list(request: Request, response: Response): Promise<void> {
    const data = await mastersService.list(param(request, "type"), request.query);
    sendSuccess(response, HTTP_STATUS.OK, "Masters loaded", data);
  }

  public async create(request: Request, response: Response): Promise<void> {
    const data = await mastersService.create(
      request,
      param(request, "type"),
      request.body as CreateMasterInput
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Master created", data);
  }

  public async update(request: Request, response: Response): Promise<void> {
    const data = await mastersService.update(
      request,
      param(request, "id"),
      request.body as UpdateMasterInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Master updated", data);
  }
}

export const mastersController = new MastersController();
