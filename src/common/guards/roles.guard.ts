import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../../modules/auth/decorators/roles.decorator';
import { AuthRequest } from './auth.guard';
import { ROLES } from 'src/common/enums/role.enum';
import { COOKIE_TOKEN_KEY } from '../constants/key.constant';
import { IS_PUBLIC_KEY } from 'src/modules/auth/decorators/public.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) { }

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const token = req.cookies?.[COOKIE_TOKEN_KEY];

    if (!token) {
      if (isPublic) return true;
      throw new UnauthorizedException('No token');
    }

    const allowedRoles = this.reflector.getAllAndOverride<ROLES>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!allowedRoles || allowedRoles.length === 0) {
      return true;
    }

    const user = req.user;

    if (!user) {
      throw new UnauthorizedException('User not authenticated');
    }

    if (!user.role) {
      throw new ForbiddenException('No role assigned');
    }

    const hasRole = allowedRoles.includes(user.role);

    if (!hasRole) {
      throw new ForbiddenException('Forbidden');
    }

    return true;
  }
}
