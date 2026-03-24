import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { HubJwtClaims } from '@org/auth-shared';

@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService) {}

  sign(claims: HubJwtClaims): string {
    return this.jwt.sign(claims);
  }

  verify(token: string): HubJwtClaims {
    return this.jwt.verify(token) as HubJwtClaims;
  }
}
