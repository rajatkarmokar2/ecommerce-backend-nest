import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { Roles } from './decorators/roles.decorator';
import { ROLES } from 'src/common/enums/role.enum';
import { Public } from './decorators/public.decorator';
import { type AuthRequest } from '../../common/guards/auth.guard';
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async login(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return await this.authService.login(res, body);
  }

  @Public()
  @Post('register')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @UsePipes(new ValidationPipe({ whitelist: true }))
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @Roles(ROLES.ADMIN, ROLES.USER)
  @Get('profile')
  getProfile(@Req() req: AuthRequest) {
    return this.authService.getProfile({ userId: req.user._id });
  }

  @Post('logout')
  logout(@Req() req: AuthRequest, @Res({ passthrough: true }) res: Response) {
    return this.authService.logout(res, req.user._id);
  }
}
