export type HubJwtClaims = {
  sub: string; // user id
  tenantId: string;
  email: string;
  plan: string;
  scopes: string[];
  exp: number;
  iat: number;
  iss: string;
};

export const HUB_JWKS_URL = '/.well-known/jwks.json';

export interface AuthValidationResult {
  valid: boolean;
  claims?: HubJwtClaims;
  error?: string;
}
