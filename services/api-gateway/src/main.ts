import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        logger: ['log', 'error', 'warn', 'debug'],
    });

    const configService = app.get(ConfigService);
    const port = configService.get<number>('PORT', 3000);
    const nodeEnv = configService.get<string>('NODE_ENV', 'development');

    // Security
    app.use(
        helmet({
            contentSecurityPolicy: nodeEnv === 'production',
            crossOriginEmbedderPolicy: nodeEnv === 'production',
        }),
    );

    // CORS
    app.enableCors({
        origin:
            nodeEnv === 'production'
                ? [configService.get('FRONTEND_URL', ''), configService.get('ADMIN_URL', '')]
                : '*',
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        credentials: true,
    });

    // Global prefix & versioning
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

    // Global pipes
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: { enableImplicitConversion: true },
        }),
    );

    // Global filters & interceptors
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new LoggingInterceptor(), new TransformInterceptor());

    // Swagger documentation (non-production)
    if (nodeEnv !== 'production') {
        const config = new DocumentBuilder()
            .setTitle('MediSync AI Platform API')
            .setDescription(
                'Enterprise Healthcare AI SaaS - Prior Authorization, Claims, and AI Medical Scribe APIs',
            )
            .setVersion('1.0')
            .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'JWT')
            .addTag('Auth', 'Authentication & authorization')
            .addTag('Organizations', 'Organization management')
            .addTag('Users', 'User management')
            .addTag('Patients', 'Patient management')
            .addTag('MediSync', 'Prior authorization & claims')
            .addTag('ClinicaNote', 'AI medical scribe')
            .addTag('Analytics', 'Reports and dashboards')
            .addTag('Billing', 'Subscription & billing')
            .addTag('Health', 'Health checks')
            .build();

        const document = SwaggerModule.createDocument(app, config);
        SwaggerModule.setup('api/docs', app, document, {
            swaggerOptions: { persistAuthorization: true },
        });

        console.log(`📚 Swagger docs available at http://localhost:${port}/api/docs`);
    }

    await app.listen(port);
    console.log(`🚀 API Gateway running on http://localhost:${port}`);
    console.log(`🌍 Environment: ${nodeEnv}`);
}

bootstrap();
