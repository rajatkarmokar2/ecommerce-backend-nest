import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '../user/schemas/user.schema';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { CookieOptions, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { COOKIE_TOKEN_KEY } from 'src/common/constants/key.constant';
import { JwtPayload } from '../../common/guards/auth.guard';

@Injectable()
export class AuthService {
  private readonly isProduction: boolean;
  private readonly cookieOptions: CookieOptions;

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
    private configService: ConfigService,
  ) {
    this.isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';

    this.cookieOptions = {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: this.isProduction ? 'none' : 'lax',
      path: '/', // 🔥 important
    };
  }

  async register(body: RegisterDto) {
    const existingUser = await this.userModel.findOne({ email: body.email });

    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(body.password, 10);

    const user = await this.userModel.create({
      ...body,
      password: hashedPassword,
    });

    const { password, ...safeUser } = user.toObject();

    return { success: true, user: safeUser };
  }

  async login(res: Response, body: LoginDto) {
    const user = await this.userModel.findOne({ email: body.email });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(body.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload: JwtPayload = {
      _id: user._id.toString(),
      email: user.email,
      role: user.role,
    };
    const token = this.jwtService.sign(payload);

    const { password, ...safeUser } = user.toObject();

    res.cookie(COOKIE_TOKEN_KEY, token, {
      ...this.cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return {
      success: true,
      data: safeUser,
    };
  }

  async getProfile({ userId }: { userId: Types.ObjectId }) {
    const data = await this.userModel.findById(userId);
    return { success: true, data };
  }

  async logout(res: Response, userId: Types.ObjectId) {
    res.clearCookie(COOKIE_TOKEN_KEY, this.cookieOptions);

    return { success: true, message: 'Logged out successfully' };
  }
}
