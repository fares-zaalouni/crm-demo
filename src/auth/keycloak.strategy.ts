// src/auth/keycloak.strategy.ts
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import * as jwksRsa from 'jwks-rsa';
import { keycloakConfig } from './config/keycloak.config';

@Injectable()
export class KeycloakStrategy extends PassportStrategy(Strategy, 'keycloak') {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      audience: keycloakConfig.clientId, // backend client ID
      issuer: keycloakConfig.issuer,
      algorithms: ['RS256'],
      secretOrKeyProvider: jwksRsa.passportJwtSecret({
        cache: true,
        rateLimit: true,
        jwksRequestsPerMinute: 5,
        jwksUri: keycloakConfig.jwksUri,
      }),
    });
  }

  async validate(payload: any) {
    // Attach full roles info to request.user
    return {
      sub: payload.sub,
      username: payload.preferred_username,
      email: payload.email,
      azp: payload.azp,
      // Realm roles
      realmRoles: payload.realm_access?.roles || [],
      // Client roles for this backend
      clientRoles: payload.resource_access?.[keycloakConfig.clientId]?.roles || [],
      // Optional: keep the full token payload if you ever need it
      rawPayload: payload,
    };
  }
}
