import { randomUUID } from "crypto";
import type { Request } from "express";
import { env } from "../../config/env";
import {
  AuthenticationError,
  AuthorizationError,
  BusinessRuleError
} from "../../shared/errors/app-error";
import { auditService } from "../audit/audit.service";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { collectMembershipAccess, mapUserProfile } from "./auth.mapper";
import { AuthRepository } from "./auth.repository";
import type {
  ChangePasswordInput,
  LoginInput,
  RefreshInput,
  ResetPasswordInput
} from "./auth.validators";
import { passwordService } from "./password.service";
import { tokenService } from "./token.service";

function refreshExpiry(): Date {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + env.REFRESH_TOKEN_TTL_DAYS);
  return expiresAt;
}

function assertActiveUser(user: { status: string; lockedUntil: Date | null }): void {
  if (user.status !== "active") {
    throw new AuthorizationError("User is not active");
  }
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new AuthorizationError("User account is temporarily locked");
  }
}

export class AuthService {
  public constructor(private readonly authRepository = new AuthRepository()) {}

  public async login(request: Request, input: LoginInput) {
    const user = await this.authRepository.findUserByLogin(input.username);
    if (!user) {
      await auditService.record(request, "auth.login.failure", "user", undefined, {
        reason: "not_found"
      });
      throw new AuthenticationError("Invalid credentials");
    }

    assertActiveUser(user);
    const validPassword = await passwordService.verify(input.password, user.passwordHash);
    if (!validPassword) {
      const failedLoginCount = user.failedLoginCount + 1;
      const lockedUntil =
        failedLoginCount >= env.AUTH_FAILED_LOGIN_LIMIT
          ? new Date(Date.now() + env.AUTH_LOCKOUT_MINUTES * 60 * 1000)
          : undefined;
      await this.authRepository.markLoginFailure(user.id, failedLoginCount, lockedUntil);
      await auditService.record(request, "auth.login.failure", "user", user.id, {
        reason: "bad_password"
      });
      throw new AuthenticationError("Invalid credentials");
    }

    const requestedHospital = input.hospitalId ?? input.hospitalCode;
    const access = collectMembershipAccess(user, requestedHospital);
    if (access.roles.length === 0) {
      throw new AuthorizationError("No active hospital membership found");
    }

    const sessionId = randomUUID();
    const refreshToken = tokenService.createRefreshToken();
    await this.authRepository.createRefreshToken({
      userId: user.id,
      tokenHash: tokenService.hashRefreshToken(refreshToken),
      sessionId,
      expiresAt: refreshExpiry(),
      ipAddress: request.ip,
      userAgent: request.get("user-agent"),
      deviceLabel: input.deviceLabel
    });
    await this.authRepository.markLoginSuccess(user.id);
    await auditService.record(request, "auth.login.success", "user", user.id);

    const accessToken = tokenService.createAccessToken({
      userId: user.id,
      username: user.username,
      sessionId
    });

    return {
      token: accessToken,
      accessToken,
      refreshToken,
      user: mapUserProfile(user)
    };
  }

  public async me(userId: string) {
    const user = await this.authRepository.findUserById(userId);
    if (!user) {
      throw new AuthenticationError();
    }
    assertActiveUser(user);
    return { user: mapUserProfile(user) };
  }

  public async refresh(request: Request, input: RefreshInput) {
    const tokenHash = tokenService.hashRefreshToken(input.refreshToken);
    const current = await this.authRepository.findRefreshToken(tokenHash);
    if (!current || current.expiresAt <= new Date()) {
      throw new AuthenticationError("Invalid refresh token");
    }
    if (current.revokedAt) {
      await this.authRepository.revokeSession(current.userId, current.sessionId);
      await auditService.record(
        request,
        "auth.refresh.reuse_detected",
        "session",
        current.sessionId
      );
      throw new AuthenticationError("Invalid refresh token");
    }

    const user = await this.authRepository.findUserById(current.userId);
    if (!user) {
      throw new AuthenticationError();
    }
    assertActiveUser(user);

    const nextRefreshToken = tokenService.createRefreshToken();
    await this.authRepository.rotateRefreshToken({
      currentTokenHash: tokenHash,
      nextTokenHash: tokenService.hashRefreshToken(nextRefreshToken),
      userId: current.userId,
      sessionId: current.sessionId,
      expiresAt: refreshExpiry(),
      ipAddress: request.ip,
      userAgent: request.get("user-agent")
    });
    await auditService.record(request, "auth.refresh", "session", current.sessionId);

    return {
      accessToken: tokenService.createAccessToken({
        userId: user.id,
        username: user.username,
        sessionId: current.sessionId
      }),
      refreshToken: nextRefreshToken
    };
  }

  public async logout(request: Request): Promise<void> {
    const user = request.context.user;
    if (!user?.sessionId) {
      throw new AuthenticationError();
    }
    await this.authRepository.revokeSession(user.id, user.sessionId);
    await auditService.record(request, "auth.logout", "session", user.sessionId);
  }

  public async changePassword(request: Request, input: ChangePasswordInput): Promise<void> {
    const userId = request.context.user?.id;
    if (!userId) {
      throw new AuthenticationError();
    }
    const user = await this.authRepository.findUserById(userId);
    if (!user) {
      throw new AuthenticationError();
    }
    const validPassword = await passwordService.verify(input.currentPassword, user.passwordHash);
    if (!validPassword) {
      throw new AuthenticationError("Invalid current password");
    }
    await this.authRepository.updatePassword(userId, await passwordService.hash(input.newPassword));
    await this.authRepository.revokeAllUserSessions(userId);
    await auditService.record(request, "auth.password.change", "user", userId);
  }

  public async forgotPassword(request: Request, usernameOrEmail: string): Promise<void> {
    const user = await this.authRepository.findUserByLogin(usernameOrEmail);
    await auditService.record(request, "auth.password.forgot", "user", user?.id, {
      requested: true
    });
  }

  public async resetPassword(request: Request, input: ResetPasswordInput): Promise<void> {
    const permissions = request.context.user?.permissions ?? [];
    if (!permissions.includes(PERMISSIONS.USERS_UPDATE)) {
      throw new AuthorizationError();
    }
    const user = await this.authRepository.findUserById(input.userId);
    if (!user) {
      throw new BusinessRuleError("User cannot be reset");
    }
    await this.authRepository.updatePassword(
      input.userId,
      await passwordService.hash(input.newPassword)
    );
    await this.authRepository.revokeAllUserSessions(input.userId);
    await auditService.record(request, "auth.password.reset", "user", input.userId);
  }
}

export const authService = new AuthService();
