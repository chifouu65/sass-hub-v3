import { Controller, Get } from '@nestjs/common';
import { JwksService } from './jwks.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly jwks: JwksService) {}

  @Get('jwks.json')
  getJwks() {
    return this.jwks.getJwks();
  }
}
