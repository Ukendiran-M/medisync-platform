import {
    Injectable,
    UnauthorizedException,
    BadRequestException,
    ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { RedisService } from '../redis/redis.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly redisService: RedisService,
    ) { }

    async login(loginDto: LoginDto): Promise<{ accessToken: string; refreshToken: string }> {
        // In a real setup, we call the auth microservice or validate against DB
        // For the gateway, we validate and issue tokens
        const { email, password } = loginDto;

        // Proxy to internal auth service for validation
        const user = await this.validateUserCredentials(email, password);
        if (!user) {
            throw new UnauthorizedException('Invalid email or password');
        }

        return this.generateTokens(user);
    }

    async register(registerDto: RegisterDto) {
        // Proxy registration to internal service
        // Returns the created user + tokens
        return this.proxyToAuthService('register', registerDto);
    }

    async refreshToken(token: string): Promise<{ accessToken: string; refreshToken: string }> {
        try {
            const payload = this.jwtService.verify(token, {
                secret: this.configService.getOrThrow('JWT_REFRESH_SECRET'),
            });

            // Check if refresh token is blacklisted
            const isBlacklisted = await this.redisService.get(`blacklist:${token}`);
            if (isBlacklisted) {
                throw new UnauthorizedException('Token has been revoked');
            }

            // Blacklist old refresh token (rotation)
            const ttl = payload.exp - Math.floor(Date.now() / 1000);
            await this.redisService.set(`blacklist:${token}`, '1', ttl);

            return this.generateTokens(payload);
        } catch {
            throw new UnauthorizedException('Invalid or expired refresh token');
        }
    }

    async logout(userId: string, accessToken: string): Promise<void> {
        // Blacklist the access token
        const payload = this.jwtService.decode(accessToken) as any;
        if (payload?.exp) {
            const ttl = payload.exp - Math.floor(Date.now() / 1000);
            if (ttl > 0) {
                await this.redisService.set(`blacklist:${accessToken}`, '1', ttl);
            }
        }

        // Clear session
        await this.redisService.del(`session:${userId}`);
    }

    private async generateTokens(user: any) {
        const payload = {
            sub: user.id,
            email: user.email,
            organizationId: user.organizationId,
            role: user.role,
            permissions: user.permissions,
        };

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                expiresIn: this.configService.get('JWT_EXPIRES_IN', '15m'),
                secret: this.configService.getOrThrow('JWT_SECRET'),
            }),
            this.jwtService.signAsync(payload, {
                expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN', '7d'),
                secret: this.configService.getOrThrow('JWT_REFRESH_SECRET'),
            }),
        ]);

        // Store session in Redis
        await this.redisService.set(
            `session:${user.id}`,
            JSON.stringify({ userId: user.id, organizationId: user.organizationId }),
            7 * 24 * 60 * 60, // 7 days
        );

        return { accessToken, refreshToken };
    }

    private async validateUserCredentials(email: string, password: string) {
        // TODO: Proxy to medisync-service auth endpoint
        // Placeholder — implement actual HTTP call
        return null;
    }

    private async proxyToAuthService(action: string, data: any) {
        // TODO: Proxy to internal service
        return data;
    }
}
