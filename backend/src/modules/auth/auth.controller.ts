import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { authService } from "./auth.service";
import type {
  ChangePasswordInput,
  LoginInput,
  RefreshInput,
  ResetPasswordInput
} from "./auth.validators";

export class AuthController {
  public async login(request: Request, response: Response): Promise<void> {
    const data = await authService.login(request, request.body as LoginInput);
    sendSuccess(response, HTTP_STATUS.OK, "Login successful", data);
  }

  public async me(request: Request, response: Response): Promise<void> {
    const data = await authService.me(request.context.user?.id ?? "");
    sendSuccess(response, HTTP_STATUS.OK, "Profile loaded", data);
  }

  public async refresh(request: Request, response: Response): Promise<void> {
    const data = await authService.refresh(request, request.body as RefreshInput);
    sendSuccess(response, HTTP_STATUS.OK, "Token refreshed", data);
  }

  public async logout(request: Request, response: Response): Promise<void> {
    await authService.logout(request);
    sendSuccess(response, HTTP_STATUS.OK, "Logout successful", {});
  }

  public async changePassword(request: Request, response: Response): Promise<void> {
    await authService.changePassword(request, request.body as ChangePasswordInput);
    sendSuccess(response, HTTP_STATUS.OK, "Password changed", {});
  }

  public async forgotPassword(request: Request, response: Response): Promise<void> {
    const body = request.body as { usernameOrEmail: string };
    await authService.forgotPassword(request, body.usernameOrEmail);
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "If the account exists, reset instructions will be sent",
      {}
    );
  }

  public async resetPassword(request: Request, response: Response): Promise<void> {
    await authService.resetPassword(request, request.body as ResetPasswordInput);
    sendSuccess(response, HTTP_STATUS.OK, "Password reset", {});
  }
}

export const authController = new AuthController();
