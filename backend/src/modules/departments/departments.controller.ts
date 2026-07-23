import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { departmentsService } from "./departments.service";
import type {
  DepartmentRestSearchInput,
  DepartmentRestUpdateInput,
  DepartmentRestWriteInput,
  DepartmentSearchInput,
  DepartmentStatusInput,
  DepartmentUpdateInput,
  DepartmentWriteInput
} from "./departments.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

export class DepartmentsController {
  public async search(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Departments loaded",
      await departmentsService.search(request.body as DepartmentSearchInput)
    );
  }

  public async searchRest(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Departments loaded",
      await departmentsService.searchRest(
        request.context.hospital?.id ?? "",
        request.query as unknown as DepartmentRestSearchInput
      )
    );
  }

  public async byHospital(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Departments loaded",
      await departmentsService.byHospital(param(request, "hospitalId"))
    );
  }

  public async get(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Department loaded",
      await departmentsService.get(request.context.hospital?.id ?? "", param(request, "id"))
    );
  }

  public async create(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Department created",
      await departmentsService.create(request, request.body as DepartmentWriteInput)
    );
  }

  public async createRest(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Department created",
      await departmentsService.createRest(request, request.body as DepartmentRestWriteInput)
    );
  }

  public async update(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Department updated",
      await departmentsService.update(
        request,
        param(request, "id"),
        request.body as DepartmentUpdateInput
      )
    );
  }

  public async updateRest(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Department updated",
      await departmentsService.updateRest(
        request,
        param(request, "id"),
        request.body as DepartmentRestUpdateInput
      )
    );
  }

  public async updateStatus(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Department status updated",
      await departmentsService.updateStatus(
        request,
        param(request, "id"),
        request.body as DepartmentStatusInput
      )
    );
  }

  public async softDelete(request: Request, response: Response): Promise<void> {
    await departmentsService.softDelete(request, param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Department deleted", {});
  }
}

export const departmentsController = new DepartmentsController();
