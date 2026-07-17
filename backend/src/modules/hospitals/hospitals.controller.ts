import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { hospitalsService } from "./hospitals.service";
import type {
  CreateHospitalInput,
  ListHospitalsInput,
  UpdateHospitalInput
} from "./hospitals.validators";

function routeParam(request: Request, key: string): string {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export class HospitalsController {
  public async list(request: Request, response: Response): Promise<void> {
    const data = await hospitalsService.list(request.query as unknown as ListHospitalsInput);
    sendSuccess(response, HTTP_STATUS.OK, "Hospitals loaded", data);
  }

  public async get(request: Request, response: Response): Promise<void> {
    const data = await hospitalsService.get(routeParam(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Hospital loaded", data);
  }

  public async create(request: Request, response: Response): Promise<void> {
    const data = await hospitalsService.create(request, request.body as CreateHospitalInput);
    sendSuccess(response, HTTP_STATUS.CREATED, "Hospital created", data);
  }

  public async update(request: Request, response: Response): Promise<void> {
    const data = await hospitalsService.update(
      request,
      routeParam(request, "id"),
      request.body as UpdateHospitalInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "Hospital updated", data);
  }

  public async deactivate(request: Request, response: Response): Promise<void> {
    await hospitalsService.deactivate(request, routeParam(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Hospital deactivated", {});
  }

  public async userHospitals(request: Request, response: Response): Promise<void> {
    const data = await hospitalsService.userHospitals(routeParam(request, "username"));
    sendSuccess(response, HTTP_STATUS.OK, "User hospitals loaded", data);
  }
}

export const hospitalsController = new HospitalsController();
