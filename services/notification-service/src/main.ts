import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Module } from '@nestjs/common';
import { NotificationService } from './notifications.service';

@Module({
    imports: [ConfigModule.forRoot({ isGlobal: true })],
    providers: [NotificationService],
    exports: [NotificationService],
})
class NotificationAppModule { }

async function bootstrap() {
    const app = await NestFactory.create(NotificationAppModule);
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

    const port = process.env.PORT ?? 3004;
    await app.listen(port);
    console.log(`✅ Notification Service running on http://localhost:${port}`);
}
bootstrap();
