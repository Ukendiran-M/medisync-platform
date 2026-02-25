'use client';

import { useState } from 'react';
import { FileText, Search, Plus, Filter, CheckCircle2, Clock, AlertTriangle, Edit } from 'lucide-react';
import { cn } from '@/lib/utils';

type NoteStatus = 'draft' | 'approved' | 'pending';

const MOCK_NOTES = [
    { id: '1', patient: 'Jane Smith', provider: 'Dr. Patel', specialty: 'Primary Care', date: 'Feb 20, 2026', status: 'approved' as NoteStatus, quality: 0.96, snippet: 'Patient presents with well-controlled hypertension. BP 128/82...' },
    { id: '2', patient: 'Robert Chen', provider: 'Dr. Rodriguez', specialty: 'Cardiology', date: 'Feb 20, 2026', status: 'pending' as NoteStatus, quality: 0.88, snippet: 'Follow-up for atrial fibrillation. EKG reviewed, currently in NSR...' },
    { id: '3', patient: 'Maria Lopez', provider: 'Dr. Smith', specialty: 'Oncology', date: 'Feb 19, 2026', status: 'draft' as NoteStatus, quality: 0.72, snippet: 'Cycle 3 of FOLFOX chemotherapy. Patient tolerating well with...' },
    { id: '4', patient: 'Ahmed Hassan', provider: 'Dr. Patel', specialty: 'Primary Care', date: 'Feb 19, 2026', status: 'approved' as NoteStatus, quality: 0.93, snippet: 'Annual wellness exam. All screening labs within normal limits...' },
    { id: '5', patient: 'Susan Park', provider: 'Dr. Chen', specialty: 'Mental Health', date: 'Feb 18, 2026', status: 'approved' as NoteStatus, quality: 0.91, snippet: 'Therapy session. Patient reports improved mood with sertraline 50mg...' },
];

const statusConfig: Record<NoteStatus, { icon: any; color: string; label: string }> = {
    approved: { icon: CheckCircle2, color: 'text-green-400', label: 'Approved' },
    pending: { icon: Clock, color: 'text-yellow-400', label: 'Pending Review' },
    draft: { icon: AlertTriangle, color: 'text-orange-400', label: 'Draft' },
};

export default function NotesPage() {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<NoteStatus | 'all'>('all');

    const filtered = MOCK_NOTES.filter((n) => {
        const matchSearch = n.patient.toLowerCase().includes(search.toLowerCase()) || n.specialty.toLowerCase().includes(search.toLowerCase());
        const matchFilter = filter === 'all' || n.status === filter;
        return matchSearch && matchFilter;
    });

    return (
        <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold font-syne flex items-center gap-2">
                        <FileText className="w-6 h-6 text-violet-400" />
                        Clinical Notes
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">All AI-generated and physician-authored notes</p>
                </div>
                <a href="/dashboard/scribe" className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-sm font-medium transition-all">
                    <Plus className="w-4 h-4" />
                    New Note
                </a>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by patient or specialty..."
                        className="w-full pl-9 pr-4 py-2.5 text-sm bg-card border border-border rounded-xl focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-muted-foreground" />
                    {(['all', 'approved', 'pending', 'draft'] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={cn(
                                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize',
                                filter === f ? 'bg-primary text-primary-foreground' : 'bg-accent text-muted-foreground hover:text-foreground',
                            )}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* Notes List */}
            <div className="space-y-3">
                {filtered.map((note) => {
                    const sc = statusConfig[note.status];
                    const Icon = sc.icon;
                    return (
                        <div key={note.id} className="glass rounded-2xl p-5 hover:border-primary/30 transition-all cursor-pointer group">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Icon className={cn('w-4 h-4', sc.color)} />
                                        <span className={cn('text-xs font-medium', sc.color)}>{sc.label}</span>
                                        <span className="mx-1 text-muted-foreground/50">·</span>
                                        <span className="text-xs text-muted-foreground">{note.date}</span>
                                        <span className="mx-1 text-muted-foreground/50">·</span>
                                        <span className="text-xs px-2 py-0.5 rounded-full bg-accent text-muted-foreground">{note.specialty}</span>
                                    </div>
                                    <h3 className="font-semibold text-foreground">{note.patient}</h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">{note.provider}</p>
                                    <p className="text-sm text-muted-foreground mt-2 line-clamp-1">{note.snippet}</p>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                    <div className="text-right">
                                        <p className="text-xs text-muted-foreground">Quality</p>
                                        <p className={cn('text-sm font-bold', note.quality >= 0.9 ? 'text-green-400' : note.quality >= 0.8 ? 'text-yellow-400' : 'text-orange-400')}>
                                            {Math.round(note.quality * 100)}%
                                        </p>
                                    </div>
                                    <button className="opacity-0 group-hover:opacity-100 p-2 rounded-lg hover:bg-accent transition-all">
                                        <Edit className="w-4 h-4 text-muted-foreground" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
