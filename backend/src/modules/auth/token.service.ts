import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { env } from "../../config/env";
import { AuthenticationError } from "../../shared/errors/app-error";

export interface AccessTokenPayload {
  readonly sub: string;
  readonly username: string;
  readonly sessionId: string;
  readonly iat: number;
  readonly exp: number;
}

function base64UrlEncode(value: Buffer | string): string {
  return Buffer.from(value)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(value: string): Buffer {
  const padded = value.padEnd(value.length + ((4 - (value.length % 4)) % 4), "=");
  return Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

function sign(input: string, secret: string): string {
  return base64UrlEncode(createHmac("sha256", secret).update(input).digest());
}

export class TokenService {
  public createAccessToken(input: {
    readonly userId: string;
    readonly username: string;
    readonly sessionId: string;
  }): string {
    const now = Math.floor(Date.now() / 1000);
    const payload: AccessTokenPayload = {
      sub: input.userId,
      username: input.username,
      sessionId: input.sessionId,
      iat: now,
      exp: now + env.ACCESS_TOKEN_TTL_SECONDS
    };
    const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const body = base64UrlEncode(JSON.stringify(payload));
    return `${header}.${body}.${sign(`${header}.${body}`, env.JWT_ACCESS_SECRET)}`;
  }

  public verifyAccessToken(token: string): AccessTokenPayload {
    const parts = token.split(".");
    if (parts.length !== 3) {
      throw new AuthenticationError("Invalid access token");
    }

    const header = parts[0];
    const payload = parts[1];
    const signature = parts[2];
    if (!header || !payload || !signature) {
      throw new AuthenticationError("Invalid access token");
    }
    const expected = sign(`${header}.${payload}`, env.JWT_ACCESS_SECRET);
    const providedBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);

    if (
      providedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(providedBuffer, expectedBuffer)
    ) {
      throw new AuthenticationError("Invalid access token");
    }

    const parsed = JSON.parse(base64UrlDecode(payload).toString("utf8")) as AccessTokenPayload;
    if (parsed.exp <= Math.floor(Date.now() / 1000)) {
      throw new AuthenticationError("Access token expired");
    }

    return parsed;
  }

  public createRefreshToken(): string {
    return base64UrlEncode(randomBytes(48));
  }

  public hashRefreshToken(token: string): string {
    return createHmac("sha256", env.JWT_REFRESH_SECRET).update(token).digest("hex");
  }
}

export const tokenService = new TokenService();
