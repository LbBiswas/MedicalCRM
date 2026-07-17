import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";

export type AuthUserRecord = Prisma.UserGetPayload<{
  include: {
    memberships: {
      include: {
        hospital: true;
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: {
                    permission: true;
                  };
                };
              };
            };
          };
        };
      };
    };
  };
}>;

export class AuthRepository {
  public findUserByLogin(login: string): Promise<AuthUserRecord | null> {
    return prisma.user.findFirst({
      where: {
        deletedAt: null,
        OR: [{ username: login }, { email: login }]
      },
      include: this.userInclude()
    });
  }

  public findUserById(userId: string): Promise<AuthUserRecord | null> {
    return prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      include: this.userInclude()
    });
  }

  public async markLoginSuccess(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() }
    });
  }

  public async markLoginFailure(
    userId: string,
    failedLoginCount: number,
    lockedUntil?: Date
  ): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { failedLoginCount, lockedUntil }
    });
  }

  public async createRefreshToken(input: {
    readonly userId: string;
    readonly tokenHash: string;
    readonly sessionId: string;
    readonly expiresAt: Date;
    readonly ipAddress?: string;
    readonly userAgent?: string;
    readonly deviceLabel?: string;
  }): Promise<void> {
    await prisma.refreshToken.create({
      data: {
        userId: input.userId,
        tokenHash: input.tokenHash,
        sessionId: input.sessionId,
        expiresAt: input.expiresAt,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
        deviceLabel: input.deviceLabel
      }
    });
  }

  public findRefreshToken(tokenHash: string) {
    return prisma.refreshToken.findUnique({ where: { tokenHash } });
  }

  public findActiveSession(userId: string, sessionId: string) {
    return prisma.refreshToken.findFirst({
      where: {
        userId,
        sessionId,
        revokedAt: null,
        expiresAt: { gt: new Date() }
      }
    });
  }

  public async rotateRefreshToken(input: {
    readonly currentTokenHash: string;
    readonly nextTokenHash: string;
    readonly userId: string;
    readonly sessionId: string;
    readonly expiresAt: Date;
    readonly ipAddress?: string;
    readonly userAgent?: string;
  }): Promise<void> {
    await prisma.$transaction(async (transaction) => {
      const next = await transaction.refreshToken.create({
        data: {
          userId: input.userId,
          tokenHash: input.nextTokenHash,
          sessionId: input.sessionId,
          expiresAt: input.expiresAt,
          ipAddress: input.ipAddress,
          userAgent: input.userAgent
        }
      });
      await transaction.refreshToken.update({
        where: { tokenHash: input.currentTokenHash },
        data: { revokedAt: new Date(), replacedByTokenId: next.id }
      });
    });
  }

  public async revokeSession(userId: string, sessionId: string): Promise<void> {
    await prisma.refreshToken.updateMany({
      where: { userId, sessionId, revokedAt: null },
      data: { revokedAt: new Date() }
    });
  }

  public async revokeAllUserSessions(userId: string): Promise<void> {
    await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() }
    });
  }

  public async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash, failedLoginCount: 0, lockedUntil: null }
    });
  }

  private userInclude() {
    return {
      memberships: {
        include: {
          hospital: true,
          roles: {
            include: {
              role: {
                include: {
                  permissions: {
                    include: {
                      permission: true
                    }
                  }
                }
              }
            }
          }
        }
      }
    } satisfies Prisma.UserInclude;
  }
}
