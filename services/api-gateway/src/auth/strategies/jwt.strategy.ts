import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { JWTPayload } from '@medisync/types';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
    constructor(private readonly configService: ConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.getOrThrow('JWT_SECRET'),
            issuer: 'medisync-platform',
            audience: 'medisync-users',
        });
    }

    async validate(payload: JWTPayload) {
        return {
            id: payload.sub,
            email: payload.email,
            organizationId: payload.organizationId,
            role: payload.role,
            permissions: payload.permissions,
        };
    }
}
