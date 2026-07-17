import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { staffService } from "./staff.service";
import type { StaffListInput, StaffUpdateInput, StaffWriteInput } from "./staff.validators";

const idParam = (request: Request): string => {
  const value = request.params.id;
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

export class StaffController {
  public async list(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Staff loaded",
      await staffService.list(request.query as unknown as StaffListInput)
    );
  }

  public async create(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Staff profile created",
      await staffService.create(request, request.body as StaffWriteInput)
    );
  }

  public async update(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Staff profile updated",
      await staffService.update(request, idParam(request), request.body as StaffUpdateInput)
    );
  }
}

export const staffController = new StaffController();
