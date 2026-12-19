import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";

export interface AuthenticatedRequest extends Request {
  userId: string;
  userEmail?: string;
}

@Injectable()
export class SupabaseJwtGuard implements CanActivate {
  private jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

  private getJwks() {
    if (!this.jwks) {
      const jwksUrl =
        process.env.SUPABASE_JWKS_URL ??
        (process.env.SUPABASE_URL
          ? `${process.env.SUPABASE_URL.replace(/\/$/, "")}/auth/v1/.well-known/jwks.json`
          : "");
      if (!jwksUrl) {
        throw new UnauthorizedException(
          "Auth verification is not configured on the server.",
        );
      }
      this.jwks = createRemoteJWKSet(new URL(jwksUrl));
    }
    return this.jwks;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      throw new UnauthorizedException("Missing Bearer token.");
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException("Empty Bearer token.");
    }

    try {
      const { payload } = await jwtVerify(token, this.getJwks());
      if (typeof payload.sub !== "string" || !payload.sub) {
        throw new UnauthorizedException("Token missing subject claim.");
      }
      req.userId = payload.sub;
      if (typeof payload.email === "string") {
        req.userEmail = payload.email;
      }
      return true;
    } catch {
      throw new UnauthorizedException("Invalid or expired session token.");
    }
  }
}
