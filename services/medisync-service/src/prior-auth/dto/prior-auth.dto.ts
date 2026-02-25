import {
    IsArray, IsDateString, IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, ArrayMinSize
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PAUrgency } from '@medisync/types';

export class CreatePriorAuthDto {
    @ApiProperty({ description: 'Patient ID (UUID)' })
    @IsUUID()
    @IsNotEmpty()
    patientId: string;

    @ApiProperty({ description: 'Rendering provider user ID' })
    @IsUUID()
    @IsNotEmpty()
    providerId: string;

    @ApiProperty({ description: 'Insurance payer ID' })
    @IsUUID()
    @IsNotEmpty()
    payerId: string;

    @ApiProperty({ description: 'CPT/HCPCS procedure codes', type: [String], example: ['99213'] })
    @IsArray()
    @ArrayMinSize(1)
    @IsString({ each: true })
    procedureCodes: string[];

    @ApiProperty({ description: 'ICD-10 diagnosis codes', type: [String], example: ['I10'] })
    @IsArray()
    @ArrayMinSize(1)
    @IsString({ each: true })
    diagnosisCodes: string[];

    @ApiPropertyOptional({ description: 'Service start date (YYYY-MM-DD)' })
    @IsOptional()
    @IsDateString()
    serviceDate?: string;

    @ApiPropertyOptional({ description: 'Service end date (YYYY-MM-DD)' })
    @IsOptional()
    @IsDateString()
    serviceDateEnd?: string;

    @ApiPropertyOptional({ enum: ['routine', 'urgent', 'emergency'], default: 'routine' })
    @IsOptional()
    @IsEnum(['routine', 'urgent', 'emergency'])
    urgency?: PAUrgency;

    @ApiPropertyOptional({ description: 'Raw clinical notes text for AI analysis' })
    @IsOptional()
    @IsString()
    clinicalNotes?: string;

    @ApiPropertyOptional({ description: 'Additional clinical notes' })
    @IsOptional()
    @IsString()
    notes?: string;
}

export class UpdatePriorAuthDto {
    @ApiPropertyOptional({ type: [String] })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    procedureCodes?: string[];

    @ApiPropertyOptional({ type: [String] })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    diagnosisCodes?: string[];

    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    serviceDate?: string;

    @ApiPropertyOptional({ enum: ['routine', 'urgent', 'emergency'] })
    @IsOptional()
    @IsEnum(['routine', 'urgent', 'emergency'])
    urgency?: PAUrgency;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    notes?: string;
}

export class AppealPriorAuthDto {
    @ApiProperty({ description: 'Reason for appeal' })
    @IsNotEmpty()
    @IsString()
    appealReason: string;

    @ApiPropertyOptional({ description: 'Additional supporting information' })
    @IsOptional()
    @IsString()
    additionalInfo?: string;
}

export class PriorAuthFilterDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    status?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    patientId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    payerId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    startDate?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    endDate?: string;

    @ApiPropertyOptional({ default: 1 })
    @IsOptional()
    page?: number;

    @ApiPropertyOptional({ default: 20 })
    @IsOptional()
    limit?: number;
}
