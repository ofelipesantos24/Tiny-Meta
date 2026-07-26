import { Request, Response } from "express";
import { z } from "zod";
import { AuthService } from "./auth.service";
import { AuthenticatedRequest } from "../../middleware/auth";

const registerSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres."),
  email: z.string().email("E-mail inválido."),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres."),
});

const loginSchema = z.object({
  email: z.string().email("E-mail inválido."),
  password: z.string().min(1, "Senha é obrigatória."),
});

export class AuthController {
  static async register(req: Request, res: Response) {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }

    try {
      const user = await AuthService.register(
        parsed.data.name,
        parsed.data.email,
        parsed.data.password
      );
      return res.status(201).json({ user });
    } catch (err) {
      return res.status(409).json({ error: (err as Error).message });
    }
  }

  static async login(req: Request, res: Response) {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }

    try {
      const { token, user } = await AuthService.login(
        parsed.data.email,
        parsed.data.password
      );
      return res.json({ token, user });
    } catch (err) {
      return res.status(401).json({ error: (err as Error).message });
    }
  }

  static async me(req: AuthenticatedRequest, res: Response) {
    const user = AuthService.findById(req.userId as number);
    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }
    return res.json({ user: AuthService.toPublicUser(user) });
  }
}
