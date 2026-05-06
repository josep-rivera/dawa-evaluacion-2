import type { Rol } from "@prisma/client";

declare global {
  namespace Express {
    interface Request {
      user?: {
        sub: number;
        nombre: string;
        email: string;
        rol: Rol;
      };
    }
  }
}

export {};
