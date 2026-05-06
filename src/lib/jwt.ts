import { SignJWT, jwtVerify } from "jose";
import type { Rol } from "@prisma/client";

export interface JwtPayload {
  sub: number;
  nombre: string;
  email: string;
  rol: Rol;
}

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET environment variable is not set");
  return new TextEncoder().encode(secret);
}

const ALGORITHM = "HS256";
const EXPIRY = "8h";

export async function signToken(payload: JwtPayload): Promise<string> {
  return new SignJWT({ nombre: payload.nombre, email: payload.email, rol: payload.rol })
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(String(payload.sub))
    .setIssuedAt()
    .setExpirationTime(EXPIRY)
    .sign(getSecret());
}

export async function validateToken(token: string): Promise<JwtPayload> {
  const { payload } = await jwtVerify(token, getSecret(), {
    algorithms: [ALGORITHM],
  });
  return {
    sub: Number(payload.sub),
    nombre: payload["nombre"] as string,
    email: payload["email"] as string,
    rol: payload["rol"] as Rol,
  };
}
