import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { patientsService } from "./patients.service";
import type {
  PatientRegisterInput,
  PatientSearchInput,
  PatientUpdateInput
} from "./patients.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

export class PatientsController {
  public async search(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Patients loaded",
      await patientsService.search(request.body as PatientSearchInput)
    );
  }

  public async get(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Patient fetched successfully",
      await patientsService.get(request, param(request, "id"))
    );
  }

  public async register(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Patient registered",
      await patientsService.register(request, request.body as PatientRegisterInput)
    );
  }

  public async update(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Patient updated",
      await patientsService.update(
        request,
        param(request, "id"),
        request.body as PatientUpdateInput
      )
    );
  }

  public async softDelete(request: Request, response: Response): Promise<void> {
    await patientsService.softDelete(request, param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Patient deleted", {});
  }
}

export const patientsController = new PatientsController();
