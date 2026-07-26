import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../../config/db";

export interface User {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export class AuthService {
  static findByEmail(email: string): User | undefined {
    return db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(email) as User | undefined;
  }

  static findById(id: number): User | undefined {
    return db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(id) as User | undefined;
  }

  static async register(name: string, email: string, password: string) {
    const existing = this.findByEmail(email);
    if (existing) {
      throw new Error("E-mail já cadastrado.");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = db
      .prepare(
        "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)"
      )
      .run(name, email, passwordHash);

    const user = this.findById(result.lastInsertRowid as number)!;
    return this.toPublicUser(user);
  }

  static async login(email: string, password: string) {
    const user = this.findByEmail(email);
    if (!user) {
      throw new Error("Credenciais inválidas.");
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      throw new Error("Credenciais inválidas.");
    }

    const token = this.generateToken(user.id);
    return { token, user: this.toPublicUser(user) };
  }

  static generateToken(userId: number): string {
    return jwt.sign({ userId }, process.env.JWT_SECRET as string, {
      expiresIn: (process.env.JWT_EXPIRES_IN as string) || "7d",
    });
  }

  static toPublicUser(user: User) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.created_at,
    };
  }
}
