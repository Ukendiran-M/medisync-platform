import {
    IsArray, IsDateString, IsEnum, IsNotEmpty, IsOptional,
    IsString, IsUUID, IsNumber, ArrayMinSize,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class ClaimLineItemDto {
    @ApiProperty({ example: 85.41 })
    @IsNotEmpty()
    procedureCode: string;

    @ApiPropertyOptional({ type: [String] })
    @IsOptional()
    @IsArray()
    modifiers?: string[];

    @ApiProperty({ type: [String] })
    @IsArray()
    @IsString({ each: true })
    diagnosisCodes: string[];

    @ApiProperty({ example: 1 })
    @IsNumber()
    units: number;

    @ApiProperty({ description: 'Charge in INR', example: 15000 })
    @IsNumber()
    chargeINR: number;

    @ApiProperty()
    @IsDateString()
    serviceDate: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    description?: string;
}

export class CreateClaimDto {
    @ApiProperty()
    @IsUUID()
    patientId: string;

    @ApiProperty()
    @IsUUID()
    payerId: string;

    @ApiProperty()
    @IsUUID()
    billingProviderId: string;

    @ApiProperty()
    @IsUUID()
    renderingProviderId: string;

    @ApiPropertyOptional({ description: 'Prior auth ID if applicable' })
    @IsOptional()
    @IsUUID()
    priorAuthId?: string;

    @ApiProperty({ enum: ['professional', 'institutional'] })
    @IsEnum(['professional', 'institutional'])
    claimType: 'professional' | 'institutional';

    @ApiProperty({ type: [ClaimLineItemDto] })
    @IsArray()
    @ArrayMinSize(1)
    @Type(() => ClaimLineItemDto)
    lineItems: ClaimLineItemDto[];

    // Indian-specific fields
    @ApiPropertyOptional({ description: 'ROHINI code for cashless claims', example: '110001001' })
    @IsOptional()
    @IsString()
    rohiniCode?: string;

    @ApiPropertyOptional({ description: 'TPA claim reference number' })
    @IsOptional()
    @IsString()
    tpaReferenceNumber?: string;

    @ApiPropertyOptional({ description: 'Insurance policy number' })
    @IsOptional()
    @IsString()
    policyNumber?: string;

    @ApiPropertyOptional({ description: 'ABHA ID (Ayushman Bharat Health Account)' })
    @IsOptional()
    @IsString()
    abhaId?: string;

    @ApiPropertyOptional({ description: 'PMJAY/Ayushman Bharat beneficiary ID' })
    @IsOptional()
    @IsString()
    pmjayBeneficiaryId?: string;

    @ApiPropertyOptional({ description: 'Admission date for IPD claims' })
    @IsOptional()
    @IsDateString()
    admissionDate?: string;

    @ApiPropertyOptional({ description: 'Discharge date for IPD claims' })
    @IsOptional()
    @IsDateString()
    dischargeDate?: string;

    @ApiPropertyOptional({ description: 'Ward type: general, semi-private, private, ICU' })
    @IsOptional()
    @IsEnum(['general', 'semi_private', 'private', 'icu', 'daycare'])
    wardType?: string;

    @ApiPropertyOptional({ description: 'Is this a cashless claim?' })
    @IsOptional()
    isCashless?: boolean;

    @ApiPropertyOptional({ description: 'Pre-authorization number from insurer/TPA' })
    @IsOptional()
    @IsString()
    preAuthNumber?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    notes?: string;
}

export class ClaimFilterDto {
    @IsOptional() status?: string;
    @IsOptional() @IsUUID() patientId?: string;
    @IsOptional() @IsUUID() payerId?: string;
    @IsOptional() isCashless?: boolean;
    @IsOptional() claimType?: string;
    @IsOptional() @IsDateString() startDate?: string;
    @IsOptional() @IsDateString() endDate?: string;
    @IsOptional() page?: number;
    @IsOptional() limit?: number;
}

export class SubmitClaimDto {
    @ApiPropertyOptional({ description: 'Force submit even with scrub warnings' })
    @IsOptional()
    forceSubmit?: boolean;
}

export class UpdateClaimStatusDto {
    @ApiProperty({ enum: ['ACCEPTED', 'REJECTED', 'PAID', 'DENIED'] })
    status: string;

    @ApiPropertyOptional()
    @IsOptional()
    payerClaimNumber?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    paidAmountINR?: number;

    @ApiPropertyOptional()
    @IsOptional()
    denialReason?: string;

    @ApiPropertyOptional()
    @IsOptional()
    denialCode?: string;
}
