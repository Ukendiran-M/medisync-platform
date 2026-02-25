'use client';

import { useState } from 'react';
import {
    Search, Smartphone, CheckCircle2, AlertCircle, User, Shield,
    Heart, FileText, Building2, QrCode, ExternalLink, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ABHAPatient {
    abhaId: string;
    abhaAddress: string;
    name: string;
    dateOfBirth: string;
    gender: string;
    mobile: string;
    email?: string;
    address: { line: string; district: string; state: string; pinCode: string; };
    kycVerified: boolean;
    pmjayId?: string;
    healthRecordCount: number;
    linkedFacilities: string[];
}

type LookupMode = 'mobile' | 'abha_id' | 'qr';

export default function ABDMPage() {
    const [mode, setMode] = useState<LookupMode>('mobile');
    const [mobile, setMobile] = useState('');
    const [abhaId, setAbhaId] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState<'lookup' | 'otp' | 'verified'>('lookup');
    const [loading, setLoading] = useState(false);
    const [patient, setPatient] = useState<ABHAPatient | null>(null);
    const [txnId, setTxnId] = useState('');
    const [error, setError] = useState('');

    const handleLookup = async () => {
        setLoading(true); setError('');
        try {
            const query = mode === 'mobile'
                ? `/api/ai/abdm/abha/lookup` // via AI service proxy
                : `/api/ai/abdm/abha/${abhaId}`;

            const res = await fetch(`http://localhost:8000${query}`, {
                method: mode === 'mobile' ? 'POST' : 'GET',
                headers: { 'Content-Type': 'application/json' },
                body: mode === 'mobile' ? JSON.stringify({ mobile }) : undefined,
            });
            const data = await res.json();

            if (mode === 'abha_id' && data.abhaId) {
                setPatient(data);
                setStep('otp');
                // Generate OTP
                await fetch('http://localhost:8000/api/ai/abdm/abha/generate-otp', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ abhaId: data.abhaId }),
                });
            } else if (data.found) {
                setAbhaId(data.abhaId);
                setPatient(data as any);
                // Generate OTP
                const otpRes = await fetch('http://localhost:8000/api/ai/abdm/abha/generate-otp', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ abhaId: data.abhaId }),
                });
                const otpData = await otpRes.json();
                setTxnId(otpData.txnId);
                setStep('otp');
            } else {
                setError('No ABHA record found. Ask the patient to register at abdm.gov.in');
            }
        } catch (err) {
            setError('Connection failed. Ensure AI service is running.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async () => {
        setLoading(true); setError('');
        try {
            const res = await fetch('http://localhost:8000/api/ai/abdm/abha/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ abhaId, otp }),
            });
            const data = await res.json();
            if (data.verified) {
                setPatient(data.profile);
                setStep('verified');
            } else {
                setError('Invalid OTP. Please try again.');
            }
        } catch {
            setError('OTP verification failed');
        } finally {
            setLoading(false);
        }
    };

    const genderLabel = (g: string) => ({ M: 'Male', F: 'Female', O: 'Other' }[g] ?? g);

    return (
        <div className="animate-fadeIn max-w-4xl space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold font-syne flex items-center gap-2">
                    <Shield className="w-6 h-6 text-blue-400" />
                    ABDM Patient Lookup
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Ayushman Bharat Digital Mission — Verify ABHA ID, check PMJAY eligibility
                </p>
            </div>

            {/* Mode selector */}
            <div className="glass rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                    {([
                        { key: 'mobile', label: 'Mobile Number', icon: Smartphone },
                        { key: 'abha_id', label: 'ABHA ID', icon: User },
                        { key: 'qr', label: 'QR Scan', icon: QrCode },
                    ] as const).map((m) => (
                        <button
                            key={m.key}
                            onClick={() => { setMode(m.key); setStep('lookup'); setError(''); setPatient(null); }}
                            className={cn(
                                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                                mode === m.key ? 'bg-primary text-primary-foreground' : 'bg-accent text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <m.icon className="w-4 h-4" />
                            {m.label}
                        </button>
                    ))}
                </div>

                {step === 'lookup' && (
                    <div className="space-y-3">
                        {mode === 'qr' ? (
                            <div className="border-2 border-dashed border-border rounded-xl p-8 text-center text-muted-foreground">
                                <QrCode className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                <p className="text-sm">QR scanner requires camera access</p>
                                <p className="text-xs mt-1">Coming soon — will scan patient's ABHA card QR code</p>
                            </div>
                        ) : (
                            <>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">
                                        {mode === 'mobile' ? 'Patient Mobile Number' : 'ABHA ID (14-digit or @abdm handle)'}
                                    </label>
                                    <input
                                        placeholder={mode === 'mobile' ? '9845123456 (without +91)' : '91-1234-5678-9012 or name@abdm'}
                                        value={mode === 'mobile' ? mobile : abhaId}
                                        onChange={(e) => mode === 'mobile' ? setMobile(e.target.value) : setAbhaId(e.target.value)}
                                        className="mt-1 w-full px-3 py-2 text-sm bg-accent border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary"
                                    />
                                </div>
                                {error && (
                                    <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                                        <AlertCircle className="w-4 h-4 shrink-0" />
                                        {error}
                                    </div>
                                )}
                                <button
                                    onClick={handleLookup}
                                    disabled={loading || !(mode === 'mobile' ? mobile : abhaId)}
                                    className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                                    {loading ? 'Searching ABDM...' : 'Find Patient'}
                                </button>
                            </>
                        )}
                    </div>
                )}

                {step === 'otp' && (
                    <div className="space-y-3">
                        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg px-4 py-3">
                            <p className="text-sm text-blue-400">
                                OTP sent to patient's registered mobile. Ask the patient to share the OTP.
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">Demo: use OTP <strong>123456</strong></p>
                        </div>
                        <div>
                            <label className="text-xs font-medium text-muted-foreground">Enter OTP (6 digits)</label>
                            <input
                                placeholder="123456"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                maxLength={6}
                                className="mt-1 w-48 px-3 py-2 text-sm bg-accent border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary text-center tracking-widest font-mono"
                            />
                        </div>
                        {error && (
                            <p className="text-sm text-red-400">{error}</p>
                        )}
                        <div className="flex gap-3">
                            <button onClick={() => setStep('lookup')} className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground">
                                Back
                            </button>
                            <button
                                onClick={handleVerifyOTP}
                                disabled={loading || otp.length !== 6}
                                className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                                Verify OTP
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Verified Patient Profile */}
            {step === 'verified' && patient && (
                <div className="space-y-4 animate-fadeIn">
                    {/* Banner */}
                    <div className="bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                        <p className="text-sm text-green-400 font-medium">Patient identity verified via ABDM</p>
                        {patient.kycVerified && (
                            <span className="ml-auto px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full font-medium">
                                KYC Verified
                            </span>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Patient Info */}
                        <div className="glass rounded-2xl p-5 space-y-3">
                            <div className="flex items-center gap-3 pb-3 border-b border-border">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white font-bold text-lg">
                                    {patient.name[0]}
                                </div>
                                <div>
                                    <h2 className="font-syne font-bold text-foreground">{patient.name}</h2>
                                    <p className="text-xs text-muted-foreground font-mono">{patient.abhaAddress}</p>
                                </div>
                            </div>
                            {[
                                { label: 'ABHA ID', value: patient.abhaId, mono: true },
                                { label: 'Date of Birth', value: patient.dateOfBirth },
                                { label: 'Gender', value: genderLabel(patient.gender) },
                                { label: 'Mobile', value: patient.mobile },
                                { label: 'Email', value: patient.email || '—' },
                                { label: 'Address', value: `${patient.address.line}, ${patient.address.district}, ${patient.address.state} - ${patient.address.pinCode}` },
                            ].map((row) => (
                                <div key={row.label} className="flex justify-between gap-4">
                                    <span className="text-xs text-muted-foreground shrink-0">{row.label}</span>
                                    <span className={cn('text-xs text-foreground text-right', row.mono && 'font-mono')}>{row.value}</span>
                                </div>
                            ))}
                        </div>

                        {/* Coverage & Records */}
                        <div className="space-y-3">
                            {/* PMJAY */}
                            <div className={cn('glass rounded-xl p-4', patient.pmjayId ? 'border-green-500/20' : 'border-border')}>
                                <div className="flex items-center gap-2 mb-2">
                                    <Shield className={cn('w-4 h-4', patient.pmjayId ? 'text-green-400' : 'text-muted-foreground')} />
                                    <p className="text-sm font-medium">Ayushman Bharat (PMJAY)</p>
                                    {patient.pmjayId
                                        ? <span className="ml-auto text-xs text-green-400 font-medium">Eligible ✓</span>
                                        : <span className="ml-auto text-xs text-muted-foreground">Not enrolled</span>
                                    }
                                </div>
                                {patient.pmjayId && (
                                    <>
                                        <p className="text-xs text-muted-foreground">Beneficiary ID: <span className="text-foreground font-mono">{patient.pmjayId}</span></p>
                                        <p className="text-xs text-green-400 mt-1">Coverage: ₹5,00,000 per family/year</p>
                                    </>
                                )}
                            </div>

                            {/* Health Records */}
                            <div className="glass rounded-xl p-4">
                                <div className="flex items-center gap-2 mb-3">
                                    <FileText className="w-4 h-4 text-blue-400" />
                                    <p className="text-sm font-medium">Health Records</p>
                                    <span className="ml-auto text-xs text-blue-400">{patient.healthRecordCount} records</span>
                                </div>
                                {patient.linkedFacilities.length > 0 ? (
                                    <div className="space-y-1.5">
                                        {patient.linkedFacilities.map((f) => (
                                            <div key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <Building2 className="w-3 h-3" />
                                                {f}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-muted-foreground">No linked facilities</p>
                                )}
                                <button className="mt-3 flex items-center gap-1 text-xs text-primary hover:underline">
                                    Request Health Records <ExternalLink className="w-3 h-3" />
                                </button>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                                <button className="flex-1 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors">
                                    Create New PA
                                </button>
                                <button className="flex-1 py-2 border border-border rounded-lg text-xs text-muted-foreground hover:text-foreground transition-colors">
                                    Add to Patients
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Info boxes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    { title: 'ABHA ID', desc: 'Unique 14-digit Ayushman Bharat Health Account number for every Indian', color: 'text-blue-400' },
                    { title: 'PMJAY Coverage', desc: 'Ayushman Bharat covers ₹5L/year for 55 crore + beneficiaries across India', color: 'text-green-400' },
                    { title: 'ABDM Health Records', desc: 'With patient consent, access past prescriptions, lab reports, and discharge summaries', color: 'text-violet-400' },
                ].map((item) => (
                    <div key={item.title} className="glass rounded-xl p-4">
                        <p className={cn('text-sm font-semibold mb-1', item.color)}>{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
