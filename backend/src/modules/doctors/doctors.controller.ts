import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { doctorsService } from "./doctors.service";
import type { DoctorSearchInput, DoctorUpdateInput, DoctorWriteInput } from "./doctors.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

export class DoctorsController {
  public async search(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctors loaded",
      await doctorsService.search(request.body as DoctorSearchInput)
    );
  }

  public async get(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctor loaded",
      await doctorsService.get(request.context.hospital?.id ?? "", param(request, "id"))
    );
  }

  public async create(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Doctor created",
      await doctorsService.create(request, request.body as DoctorWriteInput)
    );
  }

  public async update(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctor updated",
      await doctorsService.update(request, param(request, "id"), request.body as DoctorUpdateInput)
    );
  }

  public async softDelete(request: Request, response: Response): Promise<void> {
    await doctorsService.softDelete(request, param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Doctor deleted", {});
  }

  public async stats(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctor stats loaded",
      await doctorsService.stats(param(request, "hospitalId"))
    );
  }
}

export const doctorsController = new DoctorsController();
