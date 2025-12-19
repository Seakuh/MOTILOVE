import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { ClaimUsernameDto } from './dto/claim-username.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('anonymous')
  @ApiOperation({ summary: 'Create anonymous user and get JWT' })
  async createAnonymous() {
    const { user, token } = await this.authService.createAnonymousUser();
    return {
      userId: user._id,
      token,
    };
  }

  @Post('username')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Claim a unique username' })
  async claimUsername(@Request() req, @Body() dto: ClaimUsernameDto) {
    const user = await this.authService.claimUsername(req.user.userId, dto.username);
    return {
      userId: user._id,
      username: user.username,
    };
  }
}
