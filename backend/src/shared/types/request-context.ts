import type { Request } from "express";

export interface AuthenticatedUserContext {
  readonly id: string;
  readonly username: string;
  readonly permissions: readonly string[];
  readonly roles: readonly string[];
  readonly sessionId?: string;
}

export interface HospitalContext {
  readonly id: string;
  readonly code: string;
}

export interface RequestContext {
  readonly requestId: string;
  readonly correlationId: string;
  readonly user?: AuthenticatedUserContext;
  readonly hospital?: HospitalContext;
}

export interface RequestWithContext extends Request {
  context: RequestContext;
}
