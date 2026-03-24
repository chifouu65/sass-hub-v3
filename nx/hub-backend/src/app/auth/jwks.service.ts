import { Injectable } from '@nestjs/common';

@Injectable()
export class JwksService {
  getJwks() {
    // TODO: load keys from config/rotation
    return { keys: [] };
  }
}
