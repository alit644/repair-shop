import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

// لتشفير كلمة المرور
export const hashPassword = (password: string): Promise<string>  => {
  return bcrypt.hash(password, SALT_ROUNDS);

}

// فك عملية التشفير
export const verifyPassword = (password: string, storedHash: string): Promise<boolean> => {
  return bcrypt.compare(password, storedHash)
}