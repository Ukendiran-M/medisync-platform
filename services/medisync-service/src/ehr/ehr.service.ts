import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EhrService {
    private readonly logger = new Logger(EhrService.name);

    constructor(private prisma: PrismaService) { }

    /**
     * Simulates a FHIR API request to an EHR system like Epic or Cerner.
     */
    async syncPatientFromEpic(organizationId: string, fhirPatientId: string) {
        this.logger.log(`Syncing patient ${fhirPatientId} from Epic FHIR for org ${organizationId}`);

        // Abstracting a real HTTP call to Epic FHIR endpoint:
        // GET https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4/Patient/{fhirPatientId}

        // Simulating response
        const mockFhirPatient = {
            resourceType: 'Patient',
            id: fhirPatientId,
            name: [{ use: 'official', family: 'Smith', given: ['Jane'] }],
            gender: 'female',
            birthDate: '1985-04-12',
            address: [{ line: ['123 Main St'], city: 'Healthcare City', state: 'NY', postalCode: '10001', country: 'USA' }],
            telecom: [{ system: 'phone', value: '555-0198' }]
        };

        // Upsert the patient in our DB
        const patient = await this.prisma.patient.findFirst({
            where: {
                organizationId,
                externalId: fhirPatientId,
            },
        });

        if (patient) {
            return this.prisma.patient.update({
                where: { id: patient.id },
                data: {
                    firstName: mockFhirPatient.name[0].given[0],
                    lastName: mockFhirPatient.name[0].family,
                    dateOfBirth: new Date(mockFhirPatient.birthDate),
                    address: mockFhirPatient.address as any,
                    phone: mockFhirPatient.telecom[0].value,
                },
            });
        } else {
            // Need a fake SSN to bypass schema requirement for uniqueness if not nullable?
            // Wait, SSN is String?, so we can omit it.
            return this.prisma.patient.create({
                data: {
                    organizationId,
                    firstName: mockFhirPatient.name[0].given[0],
                    lastName: mockFhirPatient.name[0].family,
                    dateOfBirth: new Date(mockFhirPatient.birthDate),
                    gender: mockFhirPatient.gender,
                    externalId: fhirPatientId,
                    address: mockFhirPatient.address as any,
                    phone: mockFhirPatient.telecom[0].value,
                },
            });
        }
    }

    /**
     * Syncs completed clinical notes back to EHR as DocumentReference
     */
    async pushNoteToEhr(noteId: string) {
        const note = await this.prisma.clinicalNote.findUnique({
            where: { id: noteId },
            include: { patient: true }
        });

        if (!note) throw new NotFoundException('Note not found');

        this.logger.log(`Pushing note ${noteId} to Epic as DocumentReference`);

        // Simulate FHIR POST to Epic
        // POST /DocumentReference

        await this.prisma.clinicalNote.update({
            where: { id: noteId },
            data: {
                syncedToEhr: true,
                syncedAt: new Date(),
                ehrSystem: 'Epic',
                ehrNoteId: `epic-doc-${Math.random().toString(36).substring(7)}`,
            }
        });

        return { success: true, message: 'Note pushed to EHR successfully' };
    }
}
