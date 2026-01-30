// src/config/keycloak.config.ts
import * as dotenv from 'dotenv';
dotenv.config();

export const keycloakConfig = {
  domain: process.env.KEYCLOAK_DOMAIN!,
  realm: process.env.KEYCLOAK_REALM!,
  clientId: process.env.KEYCLOAK_CLIENT_ID!,
  clientSecret: process.env.KEYCLOAK_CLIENT_SECRET!,
  issuer: `${process.env.KEYCLOAK_DOMAIN}/realms/${process.env.KEYCLOAK_REALM}`,
  jwksUri: `${process.env.KEYCLOAK_DOMAIN}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/certs`,
};
