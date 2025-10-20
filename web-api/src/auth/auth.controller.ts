import { Controller, Post } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/')
  @MessagePattern('message_channel')
  create_user() {
    return this.authService.create_user();
  }
}
