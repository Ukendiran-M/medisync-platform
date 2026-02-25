import { NestFactory } from '@nestjs/core';
import { ClinicaModule } from './clinica.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
    const app = await NestFactory.create(ClinicaModule);

    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.enableCors({ origin: process.env.WEB_ORIGIN || 'http://localhost:4000' });
    app.setGlobalPrefix('api/clinica');

    const config = new DocumentBuilder()
        .setTitle('ClinicaNote Service')
        .setDescription('Real-time AI Medical Scribe — Note Management API')
        .setVersion('1.0')
        .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'JWT')
        .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/clinica/docs', app, document);

    const port = process.env.PORT || 3002;
    await app.listen(port);
    console.log(`ClinicaNote Service running on http://localhost:${port}/api/clinica`);
}
bootstrap();
