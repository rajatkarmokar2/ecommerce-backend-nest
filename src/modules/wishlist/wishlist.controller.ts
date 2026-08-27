import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';

import { WishlistService } from './wishlist.service';
import { type AuthRequest } from 'src/common/guards/auth.guard';
import { ROLES } from 'src/common/enums/role.enum';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('wishlist')
@Roles(ROLES.ADMIN, ROLES.USER)
export class WishlistController {
  constructor(
    private readonly wishlistService: WishlistService,
  ) { }

  @Get()
  async getWishlist(@Req() req: AuthRequest) {
    return this.wishlistService.getWishlist(
      req.user.id,
    );
  }

  @Post()
  async addToWishlist(
    @Req() req: AuthRequest,
    @Body('productId') productId: string,
  ) {
    return this.wishlistService.addToWishlist(
      req.user.id,
      productId,
    );
  }

  @Delete(':productId')
  async removeFromWishlist(
    @Req() req: AuthRequest,
    @Param('productId') productId: string,
  ) {
    return this.wishlistService.removeFromWishlist(
      req.user.id,
      productId,
    );
  }

  @Delete()
  async clearWishlist(
    @Req() req: AuthRequest,
  ) {
    return this.wishlistService.clearWishlist(
      req.user.id,
    );
  }

  @Get(':productId')
  async isInWishlist(
    @Req() req: AuthRequest,
    @Param('productId') productId: string,
  ) {
    return this.wishlistService.isInWishlist(
      req.user.id,
      productId,
    );
  }
}