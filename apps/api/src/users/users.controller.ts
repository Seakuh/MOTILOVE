import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Query,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { ImageService } from '../image/image.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { UpdateRandomOptDto } from './dto/update-random-opt.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('users')
@Controller()
export class UsersController {
  constructor(
    private usersService: UsersService,
    private imageService: ImageService,
  ) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  async getMe(@Request() req) {
    const user = await this.usersService.findById(req.user.userId);
    return user;
  }

  @Patch('me/profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update profile (displayName, bio)' })
  async updateProfile(@Request() req, @Body() dto: UpdateProfileDto) {
    const user = await this.usersService.updateProfile(req.user.userId, dto);
    return user;
  }

  @Patch('me/status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update status text' })
  async updateStatus(@Request() req, @Body() dto: UpdateStatusDto) {
    const user = await this.usersService.updateStatus(req.user.userId, dto);
    return user;
  }

  @Patch('me/random-opt')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle random message pool opt-in' })
  async updateRandomOpt(@Request() req, @Body() dto: UpdateRandomOptDto) {
    const user = await this.usersService.updateRandomOpt(req.user.userId, dto);
    return user;
  }

  @Post('me/avatar')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Upload avatar image' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('avatar'))
  async uploadAvatar(@Request() req, @UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Validate file type
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Only JPEG and PNG images are allowed');
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException('File size must be less than 5MB');
    }

    const avatarUrl = await this.imageService.uploadAvatar(file);
    const user = await this.usersService.updateAvatar(req.user.userId, avatarUrl);

    return {
      avatarUrl: user.avatarUrl,
    };
  }

  @Get('users/search')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Search users by username' })
  async searchUsers(@Query('query') query: string) {
    if (!query || query.trim().length === 0) {
      return [];
    }
    const users = await this.usersService.searchByUsername(query);
    return users;
  }

  @Get('users/random')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a random user from opt-in pool' })
  async getRandomUser(@Request() req) {
    const user = await this.usersService.getRandomUser(req.user.userId);
    if (!user) {
      return { message: 'No users available in random pool' };
    }
    return user;
  }
}
