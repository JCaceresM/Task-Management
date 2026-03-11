import { INestApplication } from '@nestjs/common';
import helmet from 'helmet';

export function setupApp(app: INestApplication) {
  // Security Middlewares
  app.use(helmet());
  app.enableCors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  });

  app.setGlobalPrefix('api');
}
