import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Request } from 'express';
import { Model } from 'mongoose';
import { User, UserDocument } from '../../user/schemas/user.schema';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { COOKIE_TOKEN_KEY } from 'src/common/constants/key.constant';
import { ConfigService } from '@nestjs/config';

export interface AuthRequest extends Request {
  user: UserDocument;
}

export interface JwtPayload {
  _id: string;
  email: string;
  role: string;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private reflector: Reflector,
    private configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // ✅ allow public routes
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<AuthRequest>();
    const token = req.cookies?.[COOKIE_TOKEN_KEY];

    if (!token) {
      throw new UnauthorizedException('No token');
    }

    try {
      const decoded = this.jwtService.verify<JwtPayload>(token, {
        secret: this.configService.get('JWT_SECRET'),
      });

      const userId = decoded._id;

      if (!userId) {
        throw new UnauthorizedException('Token expired or invalid');
      }

      const user = await this.userModel.findById(userId).select('-password');

      if (!user?._id) {
        throw new UnauthorizedException('User not found');
      }

      req.user = user;

      return true;
    } catch {
      throw new UnauthorizedException('Token expired or invalid');
    }
  }
}
