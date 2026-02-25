import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

export interface AnalyzeClinicalNotesInput {
    notes: string;
    procedureCodes: string[];
    diagnosisCodes: string[];
    payerId: string;
}

export interface AnalyzeClinicalNotesResult {
    extractedData: Record<string, any>;
    denialRiskScore: number;
    confidenceScore: number;
    recommendations: string[];
}

export interface GenerateAppealLetterInput {
    denialReason: string;
    procedureCodes: string[];
    diagnosisCodes: string[];
    appealReason: string;
    additionalInfo?: string;
}

export interface StructureNoteInput {
    transcript: Array<{ speaker: string; text: string; timestamp: number }>;
    specialty: string;
    noteType: string;
    patientContext?: Record<string, any>;
}

export interface StructureNoteResult {
    structuredNote: {
        chiefComplaint?: string;
        historyOfPresentIllness?: string;
        reviewOfSystems?: string;
        physicalExamination?: string;
        assessment?: string;
        plan?: string;
        [key: string]: string | undefined;
    };
    suggestedCodes: {
        icd10Primary?: string;
        icd10Secondary: string[];
        cpt: string[];
        emLevel?: string;
    };
    clinicalEntities: Record<string, any>;
    qualityScore: number;
    qualityIssues: Array<{ section: string; severity: string; message: string }>;
}

@Injectable()
export class AiService {
    private readonly logger = new Logger(AiService.name);
    private readonly httpClient: AxiosInstance;

    constructor(private readonly config: ConfigService) {
        this.httpClient = axios.create({
            baseURL: config.get('AI_SERVICE_URL', 'http://localhost:8000'),
            timeout: 60000,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    async analyzeClinicalNotes(input: AnalyzeClinicalNotesInput): Promise<AnalyzeClinicalNotesResult> {
        try {
            const response = await this.httpClient.post<AnalyzeClinicalNotesResult>(
                '/api/ai/analyze-notes',
                input,
            );
            return response.data;
        } catch (err) {
            this.logger.error(`AI note analysis failed: ${err.message}`);
            // Return default values on failure
            return {
                extractedData: {},
                denialRiskScore: 0.5,
                confidenceScore: 0,
                recommendations: [],
            };
        }
    }

    async generateAppealLetter(input: GenerateAppealLetterInput): Promise<string> {
        const response = await this.httpClient.post<{ appealLetter: string }>(
            '/api/ai/appeal-letter',
            input,
        );
        return response.data.appealLetter;
    }

    async predictDenialRisk(input: {
        payerId: string;
        procedureCodes: string[];
        diagnosisCodes: string[];
        patientAge?: number;
        urgency?: string;
    }): Promise<{ riskScore: number; reasoning: string; recommendations: string[] }> {
        const response = await this.httpClient.post('/api/ai/denial-risk', input);
        return response.data;
    }

    async structureNote(input: StructureNoteInput): Promise<StructureNoteResult> {
        const response = await this.httpClient.post<StructureNoteResult>(
            '/api/ai/structure-note',
            input,
        );
        return response.data;
    }

    async transcribeAudio(audioBuffer: Buffer, specialty: string): Promise<{
        segments: Array<{ speaker: string; text: string; confidence: number; startTime: number; endTime: number }>;
    }> {
        const formData = new FormData();
        formData.append('audio', new Blob([audioBuffer]), 'audio.webm');
        formData.append('specialty', specialty);

        const response = await this.httpClient.post('/api/ai/transcribe', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 120000,
        });
        return response.data;
    }

    async extractMedicalCodes(text: string, specialty: string): Promise<{
        icd10: string[];
        cpt: string[];
        hcpcs: string[];
        emLevel: string;
        confidence: number;
    }> {
        const response = await this.httpClient.post('/api/ai/extract-codes', { text, specialty });
        return response.data;
    }
}
