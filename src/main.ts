import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: 'http://localhost:4000', // Next.js origin
    credentials: true,               // needed if you send cookies/auth headers
  });

  
  const config = new DocumentBuilder()
    .setTitle('My API')
    .setDescription('The API description – built with NestJS')
    .setVersion('1.0')
    // .addTag('users', 'Everything about users')
    // .addTag('auth')
    // .addBearerAuth()                           // ← if you use JWT / Bearer tokens
    // .addBasicAuth()                            // ← if using basic auth
    // .addServer('https://api.example.com', 'Production server')
    // .addServer('http://localhost:3000', 'Local dev')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    // Optional advanced options (most people don't need these)
    operationIdFactory: (controllerKey: string, methodKey: string) => {
      return `${controllerKey}_${methodKey}`;
    },
    // deepObject: true,   // better support for complex query params
  });

  // Serve Swagger UI at /api or /docs or /swagger
  SwaggerModule.setup('docs', app, document, {
    // Custom UI options
    customCss: '.swagger-ui .topbar { display: none }', // hide top bar
    customSiteTitle: 'My Awesome API',
    // customfavIcon: '/favicon.ico',
    swaggerOptions: {
      persistAuthorization: true, // keep bearer token after refresh
      // docExpansion: 'none',    // collapse all by default
      // tryItOutEnabled: false,
    },
  });

  await app.listen(process.env.PORT ?? 3000);

}
bootstrap();
