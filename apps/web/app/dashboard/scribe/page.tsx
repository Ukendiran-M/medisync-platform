'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, MicOff, Square, Send, Brain, CheckCircle2, AlertCircle, Volume2, Ear } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useVoiceCommand } from '@/hooks/use-voice-command';

type Speaker = 'provider' | 'patient';
interface TranscriptLine { id: string; speaker: Speaker; text: string; time: string; }
interface StructuredNote { chiefComplaint?: string; historyOfPresentIllness?: string; reviewOfSystems?: string; physicalExamination?: string; assessment?: string; plan?: string; }
interface SuggestedCodes { icd10Primary?: string; icd10Secondary?: string[]; cpt?: string[]; emLevel?: string; }

const SPECIALTIES = [
    { value: 'primary_care', label: 'Primary Care' },
    { value: 'oncology', label: 'Oncology' },
    { value: 'mental_health', label: 'Mental Health' },
    { value: 'cardiology', label: 'Cardiology' },
    { value: 'orthopedics', label: 'Orthopedics' },
    { value: 'neurology', label: 'Neurology' },
];

// ── Waveform bars ────────────────────────────────────────────
function WaveformVisualizer({ active }: { active: boolean }) {
    return (
        <div className="flex items-center justify-center gap-0.5 h-8">
            {Array.from({ length: 24 }).map((_, i) => (
                <div
                    key={i}
                    className={cn(
                        'w-0.5 rounded-full transition-all',
                        active ? 'bg-blue-400 animate-waveform' : 'bg-border h-1',
                    )}
                    style={active ? {
                        animationDelay: `${i * 0.05}s`,
                        height: `${Math.random() * 24 + 8}px`,
                    } : undefined}
                />
            ))}
        </div>
    );
}

// ── Note section ─────────────────────────────────────────────
function NoteSection({ title, content, onEdit }: { title: string; content?: string; onEdit: (v: string) => void }) {
    if (!content) return null;
    return (
        <div className="space-y-1.5">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</p>
            <textarea
                value={content}
                onChange={(e) => onEdit(e.target.value)}
                className="w-full text-sm bg-accent/50 border border-border rounded-lg p-3 resize-none focus:outline-none focus:ring-1 focus:ring-primary text-foreground leading-relaxed min-h-[80px]"
            />
        </div>
    );
}

// ── ClinicaNote Scribe Interface ─────────────────────────────
export default function ScribePage() {
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [specialty, setSpecialty] = useState('primary_care');
    const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
    const [structuredNote, setStructuredNote] = useState<StructuredNote | null>(null);
    const [suggestedCodes, setSuggestedCodes] = useState<SuggestedCodes | null>(null);
    const [qualityScore, setQualityScore] = useState<number | null>(null);
    const [noteStatus, setNoteStatus] = useState<'idle' | 'draft' | 'approved'>('idle');

    const transcriptEndRef = useRef<HTMLDivElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const wsRef = useRef<WebSocket | null>(null);

    const { isListeningForCommands, startCommandListener, stopCommandListener } = useVoiceCommand((command) => {
        if (command === 'STOP_LISTENING' && isRecording) {
            stopRecording();
        } else if (command === 'SAVE_NOTE' && noteStatus === 'draft') {
            approveNote();
        }
    });

    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [transcript]);

    const startRecording = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
            mediaRecorderRef.current = mediaRecorder;

            // Connect WebSocket for real-time streaming
            const ws = new WebSocket(`${process.env.NEXT_PUBLIC_WS_URL}/clinica/stream`);
            wsRef.current = ws;

            ws.onmessage = (event) => {
                const data = JSON.parse(event.data);
                if (data.type === 'transcript') {
                    setTranscript((prev) => [
                        ...prev,
                        {
                            id: Date.now().toString(),
                            speaker: data.speaker as Speaker,
                            text: data.text,
                            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                        },
                    ]);
                } else if (data.type === 'structured_note') {
                    setStructuredNote(data.content.structuredNote);
                    setSuggestedCodes(data.content.suggestedCodes);
                    setQualityScore(data.content.qualityScore);
                    setNoteStatus('draft');
                    setIsProcessing(false);
                }
            };

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0 && ws.readyState === WebSocket.OPEN) {
                    ws.send(e.data);
                }
            };

            mediaRecorder.start(2000); // Send every 2 seconds
            setIsRecording(true);
            startCommandListener();
        } catch (err) {
            console.error('Microphone access denied:', err);
        }
    }, [startCommandListener]);

    const stopRecording = useCallback(() => {
        mediaRecorderRef.current?.stop();
        wsRef.current?.close();
        stopCommandListener();
        setIsRecording(false);
        setIsProcessing(true);

        // Simulate AI processing (remove when WS is live)
        setTimeout(() => {
            setStructuredNote({
                chiefComplaint: 'Patient presents with persistent cough for 3 weeks and mild dyspnea on exertion.',
                historyOfPresentIllness: 'A 54-year-old male with a history of hypertension and type 2 diabetes presents with a 3-week history of productive cough with yellow-green sputum. Reports mild dyspnea on exertion. Denies hemoptysis, chest pain, or fever. No recent sick contacts. Non-smoker.',
                reviewOfSystems: 'Positive for cough, dyspnea on exertion, fatigue. Negative for fever, chills, chest pain, hemoptysis, night sweats, weight loss.',
                physicalExamination: 'Vital signs: BP 138/82, HR 78, RR 18, O2 sat 97% on room air, Temp 98.6°F. Lungs: Bilateral coarse crackles at bases, no wheezing. No clubbing or cyanosis.',
                assessment: '1. Community-acquired pneumonia (J18.9)\n2. Hypertension, controlled (I10)\n3. Type 2 diabetes mellitus (E11.9)',
                plan: '1. Amoxicillin-clavulanate 875mg PO BID × 7 days\n2. Chest X-ray ordered\n3. Continue metformin 1000mg BID\n4. Follow-up in 7-10 days\n5. Return to ED for worsening symptoms, high fever, or O2 sat < 92%',
            });
            setSuggestedCodes({ icd10Primary: 'J18.9', icd10Secondary: ['I10', 'E11.9'], cpt: ['99214'], emLevel: '99214' });
            setQualityScore(0.94);
            setNoteStatus('draft');
            setIsProcessing(false);
        }, 3000);
    }, [stopCommandListener]);

    const approveNote = () => {
        setNoteStatus('approved');
        // TODO: call API to sign and sync to EHR
    };

    return (
        <div className="animate-fadeIn">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold font-syne flex items-center gap-2">
                        <Mic className="w-6 h-6 text-blue-400" />
                        AI Medical Scribe
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">Real-time ambient clinical documentation</p>
                </div>
                <select
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    className="text-sm bg-card border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
                >
                    {SPECIALTIES.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* LEFT: Recording & Transcript */}
                <div className="space-y-4">
                    {/* Recording control */}
                    <div className="glass rounded-2xl p-6 text-center space-y-4">
                        <WaveformVisualizer active={isRecording} />

                        <div className="flex items-center justify-center gap-3">
                            {!isRecording ? (
                                <button
                                    onClick={startRecording}
                                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40"
                                >
                                    <Mic className="w-4 h-4" />
                                    Start Recording
                                </button>
                            ) : (
                                <button
                                    onClick={stopRecording}
                                    className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-medium transition-all animate-pulse"
                                >
                                    <Square className="w-4 h-4" />
                                    Stop & Generate Note
                                </button>
                            )}
                        </div>

                        {isRecording && (
                            <div className="flex flex-col items-center gap-2 mt-4">
                                <div className="flex items-center justify-center gap-2 text-sm text-red-400">
                                    <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                                    Recording in progress
                                </div>
                                {isListeningForCommands && (
                                    <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground bg-accent/50 px-3 py-1.5 rounded-full mt-2">
                                        <Ear className="w-3.5 h-3.5 text-blue-400" />
                                        Listening for "MediSync..." commands
                                    </div>
                                )}
                            </div>
                        )}

                        {isProcessing && (
                            <div className="flex items-center justify-center gap-2 text-sm text-blue-400">
                                <Brain className="w-4 h-4 animate-pulse" />
                                AI generating structured note...
                            </div>
                        )}
                    </div>

                    {/* Live transcript */}
                    <div className="glass rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <Volume2 className="w-4 h-4 text-muted-foreground" />
                            <p className="text-sm font-semibold">Live Transcript</p>
                            <span className="text-xs text-muted-foreground ml-auto">{transcript.length} segments</span>
                        </div>
                        <div className="space-y-3 max-h-72 overflow-y-auto">
                            {transcript.length === 0 && (
                                <p className="text-sm text-muted-foreground text-center py-8">
                                    Transcript will appear here when recording starts...
                                </p>
                            )}
                            {transcript.map((line) => (
                                <div key={line.id} className={cn('flex gap-2.5', line.speaker === 'patient' && 'flex-row-reverse')}>
                                    <div className={cn('w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5',
                                        line.speaker === 'provider' ? 'bg-blue-500/20 text-blue-400' : 'bg-violet-500/20 text-violet-400',
                                    )}>
                                        {line.speaker === 'provider' ? 'DR' : 'PT'}
                                    </div>
                                    <div className={cn('flex-1 max-w-[80%]', line.speaker === 'patient' && 'items-end flex flex-col')}>
                                        <p className={cn('text-xs rounded-xl px-3 py-2 leading-relaxed',
                                            line.speaker === 'provider'
                                                ? 'bg-blue-500/10 text-foreground'
                                                : 'bg-violet-500/10 text-foreground',
                                        )}>
                                            {line.text}
                                        </p>
                                        <p className="text-[10px] text-muted-foreground mt-1 px-1">{line.time}</p>
                                    </div>
                                </div>
                            ))}
                            <div ref={transcriptEndRef} />
                        </div>
                    </div>
                </div>

                {/* RIGHT: Structured Note */}
                <div className="space-y-4">
                    {!structuredNote ? (
                        <div className="glass rounded-2xl p-8 text-center text-muted-foreground h-full flex flex-col items-center justify-center gap-3">
                            <Brain className="w-12 h-12 opacity-20" />
                            <p className="text-sm">Start recording to generate an AI-structured clinical note</p>
                        </div>
                    ) : (
                        <>
                            {/* Quality score + status */}
                            <div className="glass rounded-2xl p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {noteStatus === 'approved' ? (
                                            <CheckCircle2 className="w-5 h-5 text-green-400" />
                                        ) : (
                                            <AlertCircle className="w-5 h-5 text-yellow-400" />
                                        )}
                                        <span className="text-sm font-medium">
                                            {noteStatus === 'approved' ? 'Note Approved & Signed' : 'Review Required'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {qualityScore && (
                                            <div className="text-right">
                                                <p className="text-xs text-muted-foreground">Quality Score</p>
                                                <p className={cn('text-sm font-bold', qualityScore >= 0.9 ? 'text-green-400' : 'text-yellow-400')}>
                                                    {(qualityScore * 100).toFixed(0)}%
                                                </p>
                                            </div>
                                        )}
                                        {noteStatus !== 'approved' && (
                                            <button
                                                onClick={approveNote}
                                                className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white text-xs font-medium rounded-lg transition-colors"
                                            >
                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                Approve & Sign
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Suggested codes */}
                                {suggestedCodes && (
                                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                                        <span className="text-xs text-muted-foreground">Suggested:</span>
                                        {suggestedCodes.emLevel && (
                                            <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded text-xs font-mono">
                                                {suggestedCodes.emLevel}
                                            </span>
                                        )}
                                        {suggestedCodes.icd10Primary && (
                                            <span className="px-2 py-0.5 bg-violet-500/10 text-violet-400 border border-violet-500/20 rounded text-xs font-mono">
                                                {suggestedCodes.icd10Primary}
                                            </span>
                                        )}
                                        {suggestedCodes.icd10Secondary?.map((c) => (
                                            <span key={c} className="px-2 py-0.5 bg-muted text-muted-foreground border border-border rounded text-xs font-mono">
                                                {c}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Note sections */}
                            <div className="glass rounded-2xl p-5 space-y-4 max-h-[calc(100vh-20rem)] overflow-y-auto">
                                <NoteSection title="Chief Complaint" content={structuredNote.chiefComplaint}
                                    onEdit={(v) => setStructuredNote((n) => ({ ...n!, chiefComplaint: v }))} />
                                <NoteSection title="History of Present Illness" content={structuredNote.historyOfPresentIllness}
                                    onEdit={(v) => setStructuredNote((n) => ({ ...n!, historyOfPresentIllness: v }))} />
                                <NoteSection title="Review of Systems" content={structuredNote.reviewOfSystems}
                                    onEdit={(v) => setStructuredNote((n) => ({ ...n!, reviewOfSystems: v }))} />
                                <NoteSection title="Physical Examination" content={structuredNote.physicalExamination}
                                    onEdit={(v) => setStructuredNote((n) => ({ ...n!, physicalExamination: v }))} />
                                <NoteSection title="Assessment" content={structuredNote.assessment}
                                    onEdit={(v) => setStructuredNote((n) => ({ ...n!, assessment: v }))} />
                                <NoteSection title="Plan" content={structuredNote.plan}
                                    onEdit={(v) => setStructuredNote((n) => ({ ...n!, plan: v }))} />
                            </div>

                            {/* Send to EHR */}
                            <button
                                disabled={noteStatus !== 'approved'}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <Send className="w-4 h-4" />
                                Send to EHR
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
