import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { rbacService } from "./rbac.service";

export class RbacController {
  public async listRoles(_request: Request, response: Response): Promise<void> {
    sendSuccess(response, HTTP_STATUS.OK, "Roles loaded", await rbacService.listRoles());
  }

  public async listPermissions(_request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Permissions loaded",
      await rbacService.listPermissions()
    );
  }
}

export const rbacController = new RbacController();
