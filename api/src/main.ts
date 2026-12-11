import 'reflect-metadata';

import {
  BadRequestException,
  Logger,
  ValidationPipe,
  ValidationError,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';

const DEFAULT_PORT = 3000;
const HTTP_HOST = '0.0.0.0';

function readPort(rawValue: string | undefined): number {
  if (rawValue === undefined || rawValue.trim().length === 0) {
    return DEFAULT_PORT;
  }

  const port = Number(rawValue);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid PORT value: ' + rawValue);
  }

  return port;
}

function flattenValidationErrors(
  errors: ValidationError[],
  parentPath = '',
): string[] {
  const details: string[] = [];

  for (const error of errors) {
    const propertyPath =
      parentPath.length > 0
        ? parentPath + '.' + error.property
        : error.property;

    for (const message of Object.values(error.constraints ?? {})) {
      details.push(propertyPath + ': ' + message);
    }

    if (error.children !== undefined && error.children.length > 0) {
      details.push(...flattenValidationErrors(error.children, propertyPath));
    }
  }

  return details;
}

function createValidationException(
  errors: ValidationError[],
): BadRequestException {
  return new BadRequestException({
    statusCode: 400,
    code: 'VALIDATION_ERROR',
    message: 'The request payload is invalid.',
    details: flattenValidationErrors(errors),
  });
}

export async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      exceptionFactory: createValidationException,
    }),
  );

  app.enableCors({
    origin: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.enableShutdownHooks();

  const port = readPort(process.env.PORT);

  await app.listen(port, HTTP_HOST);

  Logger.log(
    'Orders API listening on http://localhost:' + port,
    'Bootstrap',
  );
}

if (require.main === module) {
  void bootstrap().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;

    Logger.error(
      'Orders API failed to start: ' + message,
      stack,
      'Bootstrap',
    );
    process.exit(1);
  });
}