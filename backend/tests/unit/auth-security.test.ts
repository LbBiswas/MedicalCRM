import { passwordService } from "../../src/modules/auth/password.service";
import { tokenService } from "../../src/modules/auth/token.service";

describe("Sprint 1 auth security primitives", () => {
  it("hashes and verifies passwords without storing plaintext", async () => {
    const password = "AdminPass123";
    const hash = await passwordService.hash(password);

    expect(hash).not.toBe(password);
    await expect(passwordService.verify(password, hash)).resolves.toBe(true);
    await expect(passwordService.verify("WrongPass123", hash)).resolves.toBe(false);
  });

  it("creates and verifies access tokens with session identifiers", () => {
    const token = tokenService.createAccessToken({
      userId: "85c91b28-725c-45a9-8245-28150d953fa4",
      username: "admin",
      sessionId: "06be64fd-8737-4ed1-850e-53adfbb18f17"
    });

    const payload = tokenService.verifyAccessToken(token);

    expect(payload.sub).toBe("85c91b28-725c-45a9-8245-28150d953fa4");
    expect(payload.username).toBe("admin");
    expect(payload.sessionId).toBe("06be64fd-8737-4ed1-850e-53adfbb18f17");
  });

  it("hashes refresh tokens deterministically without exposing token value", () => {
    const refreshToken = tokenService.createRefreshToken();
    const hash = tokenService.hashRefreshToken(refreshToken);

    expect(hash).not.toBe(refreshToken);
    expect(tokenService.hashRefreshToken(refreshToken)).toBe(hash);
  });
});
