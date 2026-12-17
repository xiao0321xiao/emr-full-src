import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { SharedTokenService } from './shared-token.service';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

@Injectable()
export class SharedTokenGuard implements CanActivate {
  constructor(
    private readonly sharedTokenService: SharedTokenService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization header');
    }

    const token = authHeader.slice(7);
    const isValid = await this.sharedTokenService.validateToken(token);
    if (!isValid) {
      throw new UnauthorizedException('Invalid or inactive token');
    }

    // Attach token to request for downstream use
    (request as Request & { sharedToken: string }).sharedToken = token;

    // Update last used timestamp (fire-and-forget, don't block response)
    void this.sharedTokenService.touchLastUsed(token);

    return true;
  }
}
