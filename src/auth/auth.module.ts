// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { AuthGuard, PassportModule } from '@nestjs/passport';
import { KeycloakStrategy } from './keycloak.strategy';
import { RolesGuard } from './roles.guard';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [PassportModule.register({ defaultStrategy: 'keycloak' })],
  providers: [KeycloakStrategy,
    {
      provide: APP_GUARD,
      useClass: AuthGuard('keycloak'), // Add this first
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    }],
  exports: [PassportModule],
})
export class AuthModule { }
