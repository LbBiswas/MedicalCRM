import type { NextFunction, Request, Response } from "express";
import { AuthenticationError } from "../shared/errors/app-error";
import { collectMembershipAccess } from "../modules/auth/auth.mapper";
import { AuthRepository } from "../modules/auth/auth.repository";
import { tokenService } from "../modules/auth/token.service";

const authRepository = new AuthRepository();

export async function authMiddleware(
  request: Request,
  _response: Response,
  next: NextFunction
): Promise<void> {
  const authorization = request.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    next(new AuthenticationError());
    return;
  }

  try {
    const payload = tokenService.verifyAccessToken(authorization.slice("Bearer ".length));
    const session = await authRepository.findActiveSession(payload.sub, payload.sessionId);
    if (!session) {
      next(new AuthenticationError("Session is invalid or expired"));
      return;
    }
    const user = await authRepository.findUserById(payload.sub);
    if (!user || user.status !== "active" || (user.lockedUntil && user.lockedUntil > new Date())) {
      next(new AuthenticationError("User is not active"));
      return;
    }
    const access = collectMembershipAccess(user);
    request.context = {
      ...request.context,
      user: {
        id: user.id,
        username: user.username,
        permissions: access.permissions,
        roles: access.roles,
        sessionId: payload.sessionId
      }
    };
    next();
  } catch (error) {
    next(error);
  }
}
