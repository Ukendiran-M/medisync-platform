import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { BillingAppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(BillingAppModule);

    app.setGlobalPrefix('api/billing');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.enableCors();

    const config = new DocumentBuilder()
        .setTitle('MediSync Billing Service')
        .setDescription('Razorpay payments, subscription management, and usage tracking')
        .setVersion('1.0')
        .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'JWT')
        .build();
    SwaggerModule.setup('api/billing/docs', app, SwaggerModule.createDocument(app, config));

    const port = process.env.PORT ?? 3003;
    await app.listen(port);
    console.log(`✅ Billing Service running on http://localhost:${port}/api/billing`);
}
bootstrap();
