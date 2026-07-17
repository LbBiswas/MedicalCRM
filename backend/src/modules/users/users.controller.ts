import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { usersService } from "./users.service";
import type {
  AssignHospitalRolesInput,
  CreateUserInput,
  ListUsersInput,
  UpdateUserInput
} from "./users.validators";

function routeId(request: Request): string {
  const id = request.params.id;
  return Array.isArray(id) ? (id[0] ?? "") : (id ?? "");
}

export class UsersController {
  public async list(request: Request, response: Response): Promise<void> {
    const data = await usersService.list(request.query as unknown as ListUsersInput);
    sendSuccess(response, HTTP_STATUS.OK, "Users loaded", data);
  }

  public async get(request: Request, response: Response): Promise<void> {
    const data = await usersService.get(routeId(request));
    sendSuccess(response, HTTP_STATUS.OK, "User loaded", data);
  }

  public async create(request: Request, response: Response): Promise<void> {
    const data = await usersService.create(request, request.body as CreateUserInput);
    sendSuccess(response, HTTP_STATUS.CREATED, "User created", data);
  }

  public async update(request: Request, response: Response): Promise<void> {
    const data = await usersService.update(
      request,
      routeId(request),
      request.body as UpdateUserInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "User updated", data);
  }

  public async activate(request: Request, response: Response): Promise<void> {
    await usersService.activate(request, routeId(request));
    sendSuccess(response, HTTP_STATUS.OK, "User activated", {});
  }

  public async deactivate(request: Request, response: Response): Promise<void> {
    await usersService.deactivate(request, routeId(request));
    sendSuccess(response, HTTP_STATUS.OK, "User deactivated", {});
  }

  public async softDelete(request: Request, response: Response): Promise<void> {
    await usersService.softDelete(request, routeId(request));
    sendSuccess(response, HTTP_STATUS.OK, "User deleted", {});
  }

  public async assignHospitalRoles(request: Request, response: Response): Promise<void> {
    const data = await usersService.assignHospitalRoles(
      request,
      routeId(request),
      request.body as AssignHospitalRolesInput
    );
    sendSuccess(response, HTTP_STATUS.OK, "User hospital roles updated", data);
  }
}

export const usersController = new UsersController();
