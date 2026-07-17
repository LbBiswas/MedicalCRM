import bcrypt from "bcryptjs";

const BCRYPT_COST = 12;

export class PasswordService {
  public async hash(password: string): Promise<string> {
    return bcrypt.hash(password, BCRYPT_COST);
  }

  public async verify(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}

export const passwordService = new PasswordService();
