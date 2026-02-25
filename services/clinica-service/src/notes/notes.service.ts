import { Injectable, NotFoundException } from '@nestjs/common';

// In production this service calls the AI service and persists via Prisma.
// Here we provide a well-typed service contract ready to wire up.

export type NoteStatus = 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'SIGNED';

export interface ClinicalNote {
    id: string;
    organizationId: string;
    patientId: string;
    noteType: string;
    specialty: string;
    status: NoteStatus;
    transcriptRaw?: string;
    structuredNote?: Record<string, string>;
    summary?: string;
    aiConfidenceScore?: number;
    qualityScore?: number;
    ehrSynced: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const MOCK_NOTES: ClinicalNote[] = [
    {
        id: 'note-001',
        organizationId: 'org-001',
        patientId: 'pat-001',
        noteType: 'PROGRESS',
        specialty: 'PRIMARY_CARE',
        status: 'APPROVED',
        transcriptRaw: 'Patient presents for hypertension follow-up...',
        structuredNote: {
            chiefComplaint: 'Hypertension follow-up',
            hpi: 'BP controlled on lisinopril 10mg daily.',
            assessment: 'Hypertension, controlled.',
            plan: 'Continue current medication. Follow up in 3 months.',
        },
        aiConfidenceScore: 0.94,
        qualityScore: 0.96,
        ehrSynced: true,
        createdAt: new Date(),
        updatedAt: new Date(),
    },
];

@Injectable()
export class NotesService {
    async findAll(organizationId: string, patientId?: string): Promise<ClinicalNote[]> {
        return MOCK_NOTES.filter(
            (n) =>
                n.organizationId === organizationId &&
                (!patientId || n.patientId === patientId),
        );
    }

    async findOne(id: string): Promise<ClinicalNote> {
        const note = MOCK_NOTES.find((n) => n.id === id);
        if (!note) throw new NotFoundException(`Note ${id} not found`);
        return note;
    }

    async approve(id: string, userId: string): Promise<ClinicalNote> {
        const note = await this.findOne(id);
        note.status = 'APPROVED';
        note.updatedAt = new Date();
        return note;
    }

    async syncToEhr(id: string): Promise<{ success: boolean; ehrNoteId: string }> {
        const note = await this.findOne(id);
        note.ehrSynced = true;
        return { success: true, ehrNoteId: `EHR-${id}` };
    }
}
