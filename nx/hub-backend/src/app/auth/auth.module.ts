import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { JwksService } from './jwks.service';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

@Module({
  imports: [JwtModule.register({})],
  controllers: [AuthController],
  providers: [JwksService, AuthService],
  exports: [JwksService, AuthService],
})
export class AuthModule {}
