/**
 * Database Seed Script - Indian Healthcare Data
 * Seeds: Indian insurance companies, TPAs, specialty hospitals, payer rules
 * 
 * Run: cd services/medisync-service && npx ts-node prisma/seed.ts
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ── Indian Health Insurance Companies ───────────────────────────────────────
const INDIAN_INSURERS = [
    // Government
    {
        name: 'New India Assurance Company',
        payerId: 'NIA-001',
        type: 'COMMERCIAL',
        phone: '1800-209-1415',
        website: 'https://www.newindia.co.in',
        portalUrl: 'https://portal.newindia.co.in',
        apiEnabled: false,
        turnaroundDays: 21,
        active: true,
    },
    {
        name: 'National Insurance Company',
        payerId: 'NIC-001',
        type: 'COMMERCIAL',
        phone: '1800-345-0330',
        website: 'https://www.nationalinsurance.nic.co.in',
        portalUrl: null,
        apiEnabled: false,
        turnaroundDays: 21,
        active: true,
    },
    {
        name: 'United India Insurance Company',
        payerId: 'UIIC-001',
        type: 'COMMERCIAL',
        phone: '1800-425-33333',
        website: 'https://www.uiic.co.in',
        portalUrl: 'https://www.uiic.co.in/E-portal',
        apiEnabled: false,
        turnaroundDays: 21,
        active: true,
    },
    {
        name: 'Oriental Insurance Company',
        payerId: 'OIC-001',
        type: 'COMMERCIAL',
        phone: '1800-118-485',
        website: 'https://www.orientalinsurance.org.in',
        portalUrl: null,
        apiEnabled: false,
        turnaroundDays: 21,
        active: true,
    },
    // Private Insurers
    {
        name: 'Star Health and Allied Insurance',
        payerId: 'STAR-001',
        type: 'COMMERCIAL',
        phone: '044-28288800',
        website: 'https://www.starhealth.in',
        portalUrl: 'https://www.starhealth.in/hospital-login',
        apiEnabled: true,
        turnaroundDays: 15,
        active: true,
    },
    {
        name: 'HDFC ERGO Health Insurance',
        payerId: 'HDFC-001',
        type: 'COMMERCIAL',
        phone: '1800-2700-700',
        website: 'https://www.hdfcergo.com',
        portalUrl: 'https://provider.hdfcergo.com',
        apiEnabled: true,
        turnaroundDays: 14,
        active: true,
    },
    {
        name: 'ICICI Lombard General Insurance',
        payerId: 'ICICI-001',
        type: 'COMMERCIAL',
        phone: '1800-2588-899',
        website: 'https://www.icicilombard.com',
        portalUrl: 'https://hospital.icicilombard.com',
        apiEnabled: true,
        turnaroundDays: 14,
        active: true,
    },
    {
        name: 'Bajaj Allianz General Insurance',
        payerId: 'BAJAJ-001',
        type: 'COMMERCIAL',
        phone: '1800-209-0144',
        website: 'https://www.bajajallianz.com',
        portalUrl: 'https://bajajallianz.com/hospital-login',
        apiEnabled: false,
        turnaroundDays: 16,
        active: true,
    },
    {
        name: 'Niva Bupa Health Insurance (Max Bupa)',
        payerId: 'NIVA-001',
        type: 'COMMERCIAL',
        phone: '1860-500-8888',
        website: 'https://www.nivabupa.com',
        portalUrl: 'https://provider.nivabupa.com',
        apiEnabled: true,
        turnaroundDays: 15,
        active: true,
    },
    {
        name: 'Care Health Insurance (Religare)',
        payerId: 'CARE-001',
        type: 'COMMERCIAL',
        phone: '1800-102-4488',
        website: 'https://www.careinsurance.com',
        portalUrl: 'https://provider.careinsurance.com',
        apiEnabled: false,
        turnaroundDays: 16,
        active: true,
    },
    {
        name: 'ManipalCigna Health Insurance',
        payerId: 'MCIGNA-001',
        type: 'COMMERCIAL',
        phone: '1800-102-4462',
        website: 'https://www.manipalcigna.com',
        portalUrl: null,
        apiEnabled: false,
        turnaroundDays: 18,
        active: true,
    },
    {
        name: 'Aditya Birla Health Insurance',
        payerId: 'ABHI-001',
        type: 'COMMERCIAL',
        phone: '1800-270-7000',
        website: 'https://www.adityabirlacapital.com/healthinsurance',
        portalUrl: 'https://portal.adityabirlahealthinsurance.com',
        apiEnabled: true,
        turnaroundDays: 15,
        active: true,
    },
    {
        name: 'Tata AIG General Insurance',
        payerId: 'TATA-001',
        type: 'COMMERCIAL',
        phone: '1800-229-9966',
        website: 'https://www.tataaig.com',
        portalUrl: 'https://hospital.tataaig.com',
        apiEnabled: false,
        turnaroundDays: 17,
        active: true,
    },
    {
        name: 'SBI General Insurance',
        payerId: 'SBI-001',
        type: 'COMMERCIAL',
        phone: '1800-22-1111',
        website: 'https://www.sbigeneral.in',
        portalUrl: null,
        apiEnabled: false,
        turnaroundDays: 21,
        active: true,
    },
    {
        name: 'Future Generali India Insurance',
        payerId: 'FG-001',
        type: 'COMMERCIAL',
        phone: '1800-220-233',
        website: 'https://www.futuregenerali.in',
        portalUrl: null,
        apiEnabled: false,
        turnaroundDays: 21,
        active: true,
    },
    // Government Schemes
    {
        name: 'Ayushman Bharat - PMJAY',
        payerId: 'PMJAY-001',
        type: 'MEDICAID', // Mapped to government scheme
        phone: '14555',
        website: 'https://pmjay.gov.in',
        portalUrl: 'https://hospitals.pmjay.gov.in',
        apiEnabled: true,
        turnaroundDays: 7,
        active: true,
    },
    {
        name: 'Central Government Health Scheme (CGHS)',
        payerId: 'CGHS-001',
        type: 'MEDICARE', // Central govt employees
        phone: '1800-11-5577',
        website: 'https://cghs.gov.in',
        portalUrl: 'https://cghs.gov.in/hospital',
        apiEnabled: true,
        turnaroundDays: 14,
        active: true,
    },
    {
        name: 'Employee State Insurance Corporation (ESIC)',
        payerId: 'ESIC-001',
        type: 'MEDICAID',
        phone: '1800-11-2526',
        website: 'https://esic.in',
        portalUrl: 'https://esic.in/hospital-portal',
        apiEnabled: false,
        turnaroundDays: 21,
        active: true,
    },
    {
        name: 'Defence Services Medical Scheme (ECHS)',
        payerId: 'ECHS-001',
        type: 'TRICARE', // Military
        phone: '011-25682006',
        website: 'https://echs.gov.in',
        portalUrl: null,
        apiEnabled: false,
        turnaroundDays: 21,
        active: true,
    },
];

// ── Indian Third-Party Administrators (TPAs) ─────────────────────────────────
const INDIA_TPAS = [
    {
        name: 'Medi Assist India TPA',
        payerId: 'TPA-MEDI-001',
        type: 'COMMERCIAL',
        phone: '1800-425-9449',
        website: 'https://www.mediassist.in',
        portalUrl: 'https://hospital.mediassist.in',
        apiEnabled: true,
        turnaroundDays: 12,
        active: true,
    },
    {
        name: 'Paramount Health Services & Insurance TPA',
        payerId: 'TPA-PARAM-001',
        type: 'COMMERCIAL',
        phone: '022-50299898',
        website: 'https://www.paramounttpa.com',
        portalUrl: 'https://www.paramounttpa.com/hospital',
        apiEnabled: false,
        turnaroundDays: 14,
        active: true,
    },
    {
        name: 'Family Health Plan Insurance TPA',
        payerId: 'TPA-FHP-001',
        type: 'COMMERCIAL',
        phone: '040-23541066',
        website: 'https://www.fhpl.net',
        portalUrl: 'https://www.fhpl.net/hospital',
        apiEnabled: true,
        turnaroundDays: 10,
        active: true,
    },
    {
        name: 'Vidal Health TPA',
        payerId: 'TPA-VIDAL-001',
        type: 'COMMERCIAL',
        phone: '080-42462323',
        website: 'https://www.vidalhealth.com',
        portalUrl: 'https://hospital.vidalhealth.com',
        apiEnabled: true,
        turnaroundDays: 10,
        active: true,
    },
    {
        name: 'MD India Health Insurance TPA',
        payerId: 'TPA-MDI-001',
        type: 'COMMERCIAL',
        phone: '020-48606060',
        website: 'https://www.mdindia.com',
        portalUrl: 'https://hospital.mdindia.com',
        apiEnabled: true,
        turnaroundDays: 12,
        active: true,
    },
    {
        name: 'Health India TPA Services',
        payerId: 'TPA-HI-001',
        type: 'COMMERCIAL',
        phone: '022-25401100',
        website: 'https://www.healthindia.com',
        portalUrl: null,
        apiEnabled: false,
        turnaroundDays: 15,
        active: true,
    },
    {
        name: 'Raksha Health Insurance TPA',
        payerId: 'TPA-RAKSHA-001',
        type: 'COMMERCIAL',
        phone: '1800-103-6262',
        website: 'https://www.rakshatpa.com',
        portalUrl: null,
        apiEnabled: false,
        turnaroundDays: 15,
        active: true,
    },
];

// ── Payer Rules (ICD-10 + Indian clinical procedure codes) ───────────────────
const PAYER_RULES_STAR_HEALTH = [
    { procedureCode: '85.41', diagnosisCodes: ['C50.9'], requiresPA: true, turnaroundDays: 10 }, // Mastectomy for cancer
    { procedureCode: '81.54', diagnosisCodes: ['M16.11'], requiresPA: true, turnaroundDays: 14 }, // Hip replacement
    { procedureCode: '81.44', diagnosisCodes: ['M17.11'], requiresPA: true, turnaroundDays: 14 }, // Knee replacement
    { procedureCode: '36.09', diagnosisCodes: ['I25.10'], requiresPA: true, turnaroundDays: 7 },  // Coronary bypass
    { procedureCode: '17.43', diagnosisCodes: ['N18.6'], requiresPA: true, turnaroundDays: 3 },   // Kidney dialysis
    { procedureCode: '99.25', diagnosisCodes: ['C80.1'], requiresPA: true, turnaroundDays: 5 },   // Chemotherapy
    { procedureCode: '03.09', diagnosisCodes: ['G35'], requiresPA: false, turnaroundDays: 21 },   // Lumbar puncture
];

// ── Specialties India ─────────────────────────────────────────────────────────
const INDIA_SPECIALTIES = [
    'Cardiology', 'Oncology', 'Orthopedics', 'Nephrology', 'Neurology',
    'Gastroenterology', 'Pulmonology', 'Endocrinology', 'Rheumatology',
    'Dermatology', 'Ophthalmology', 'ENT', 'Urology', 'Psychiatry',
    'Pediatrics', 'Obstetrics & Gynaecology', 'General Surgery',
    'Plastic Surgery', 'Dental', 'Ayurveda', 'Yoga & Naturopathy',
    'Unani', 'Siddha', 'Homeopathy', // AYUSH specialties (unique to India)
];

// ── Demo Organization (Indian hospital) ──────────────────────────────────────
const DEMO_ORGANIZATION = {
    name: 'Apollo Multispeciality Hospital',
    slug: 'apollo-demo',
    type: 'HOSPITAL' as const,
    npi: null,
    taxId: '27AABCA1234C1Z5', // GSTIN format
    settings: {
        timezone: 'Asia/Kolkata',
        dateFormat: 'DD/MM/YYYY',
        currency: 'INR',
        language: 'en',
        state: 'MH', // Maharashtra
        city: 'Mumbai',
        pinCode: '400001',
        abdmFacilityId: 'IN0410700762', // ABDM facility ID
        rohiniCode: '110001001', // Rohini code for cashless
        autoSubmitPA: false,
        requireNoteApproval: true,
        ayushmanEmpanelled: true,
        cghsEmpanelled: true,
        nabledAccreditation: true,
        jciAccreditation: false,
        notificationPreferences: {
            emailEnabled: true,
            smsEnabled: true,
            whatsappEnabled: true, // WhatsApp is critical in India
            pushEnabled: true,
            paApprovals: true,
            paDenials: true,
            claimPayments: true,
            claimDenials: true,
        },
    },
    subscriptionTier: 'PROFESSIONAL' as const,
    subscriptionStatus: 'ACTIVE' as const,
};

async function main() {
    console.log('🌱 Seeding Indian healthcare data...\n');

    // Seed Organizations
    const org = await prisma.organization.upsert({
        where: { slug: DEMO_ORGANIZATION.slug },
        update: {},
        create: DEMO_ORGANIZATION,
    });
    console.log(`✅ Demo organization: ${org.name}`);

    // Seed Indian Insurers
    let insurerCount = 0;
    for (const insurer of INDIAN_INSURERS) {
        await prisma.payer.upsert({
            where: { payerId: insurer.payerId },
            update: insurer,
            create: insurer,
        });
        insurerCount++;
    }
    console.log(`✅ Seeded ${insurerCount} Indian insurance companies`);

    // Seed TPAs
    let tpaCount = 0;
    for (const tpa of INDIA_TPAS) {
        await prisma.payer.upsert({
            where: { payerId: tpa.payerId },
            update: tpa,
            create: tpa,
        });
        tpaCount++;
    }
    console.log(`✅ Seeded ${tpaCount} Third-Party Administrators (TPAs)`);

    // Seed Payer Rules for Star Health
    const starHealth = await prisma.payer.findUnique({ where: { payerId: 'STAR-001' } });
    if (starHealth) {
        for (const rule of PAYER_RULES_STAR_HEALTH) {
            await prisma.payerRule.upsert({
                where: {
                    // Composite unique key would be defined in schema, using findFirst+create here
                    id: `${starHealth.id}-${rule.procedureCode}`, // Placeholder
                },
                update: { ...rule, payerId: starHealth.id },
                create: { ...rule, payerId: starHealth.id },
            }).catch(() => { }); // Ignore duplicate errors
        }
        console.log(`✅ Seeded payer rules for Star Health`);
    }

    // Create demo admin user
    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@apollo-demo.medisync.in' },
        update: {},
        create: {
            organizationId: org.id,
            email: 'admin@apollo-demo.medisync.in',
            firstName: 'Dr. Arun',
            lastName: 'Kumar',
            phone: '+919876543210',
            role: 'ORG_ADMIN',
            permissions: ['*'],
            status: 'ACTIVE',
            emailVerified: true,
        },
    });
    console.log(`✅ Demo admin: ${adminUser.email}`);

    // Create demo provider
    const provider = await prisma.user.upsert({
        where: { email: 'oncologist@apollo-demo.medisync.in' },
        update: {},
        create: {
            organizationId: org.id,
            email: 'oncologist@apollo-demo.medisync.in',
            firstName: 'Dr. Priya',
            lastName: 'Sharma',
            phone: '+919876543211',
            role: 'PROVIDER',
            permissions: ['notes:create', 'notes:sign', 'pa:create', 'pa:submit'],
            status: 'ACTIVE',
            emailVerified: true,
        },
    });
    console.log(`✅ Demo provider: ${provider.email}`);

    // Create demo patient with Indian details
    const patient = await prisma.patient.upsert({
        where: {
            // Composite unique not defined, so use email
            id: 'demo-patient-001',
        },
        update: {},
        create: {
            id: 'demo-patient-001',
            organizationId: org.id,
            firstName: 'Rajesh',
            lastName: 'Gupta',
            dateOfBirth: new Date('1975-06-15'),
            gender: 'male',
            phone: '+919845123456',
            email: 'rajesh.gupta@gmail.com',
            address: {
                street1: '42, Linking Road',
                city: 'Mumbai',
                state: 'MH',
                zipCode: '400050',
                country: 'IN',
            },
            primaryInsurance: {
                payerId: 'STAR-001',
                payerName: 'Star Health and Allied Insurance',
                memberId: 'SH2024567890',
                groupNumber: 'CORP2024',
                planName: 'Star Comprehensive',
                sumInsured: 500000, // ₹5 Lakh sum insured
            },
            mrn: 'AH-2025-00142',
        },
    }).catch(() => prisma.patient.findFirst({ where: { mrn: 'AH-2025-00142' } }));
    console.log(`✅ Demo patient: Rajesh Gupta`);

    console.log('\n🎉 Seed complete!');
    console.log(`\n🏥 Total insurers: ${insurerCount}`);
    console.log(`📋 Total TPAs: ${tpaCount}`);
    console.log(`\n📌 Demo credentials:`);
    console.log(`   Admin: admin@apollo-demo.medisync.in`);
    console.log(`   Provider: oncologist@apollo-demo.medisync.in`);
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
