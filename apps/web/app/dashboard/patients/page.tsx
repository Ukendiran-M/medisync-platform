'use client';

import { useState } from 'react';
import { Users, Search, Plus, ChevronRight, Phone, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

const MOCK_PATIENTS = [
    { id: '1', name: 'Jane Smith', dob: '1968-04-12', phone: '555-0198', gender: 'Female', activePAs: 2, openClaims: 1, lastVisit: 'Feb 20, 2026' },
    { id: '2', name: 'Robert Chen', dob: '1975-08-23', phone: '555-0234', gender: 'Male', activePAs: 0, openClaims: 3, lastVisit: 'Feb 20, 2026' },
    { id: '3', name: 'Maria Lopez', dob: '1982-11-02', phone: '555-0312', gender: 'Female', activePAs: 1, openClaims: 0, lastVisit: 'Feb 19, 2026' },
    { id: '4', name: 'Ahmed Hassan', dob: '1990-01-14', phone: '555-0441', gender: 'Male', activePAs: 0, openClaims: 0, lastVisit: 'Feb 19, 2026' },
    { id: '5', name: 'Susan Park', dob: '1957-07-30', phone: '555-0519', gender: 'Female', activePAs: 3, openClaims: 2, lastVisit: 'Feb 18, 2026' },
];

export default function PatientsPage() {
    const [search, setSearch] = useState('');

    const filtered = MOCK_PATIENTS.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.phone.includes(search),
    );

    return (
        <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold font-syne flex items-center gap-2">
                        <Users className="w-6 h-6 text-blue-400" />
                        Patients
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">Manage your patient registry and records</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-sm font-medium transition-all">
                    <Plus className="w-4 h-4" />
                    Add Patient
                </button>
            </div>

            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search patients by name or phone..."
                    className="w-full pl-9 pr-4 py-2.5 text-sm bg-card border border-border rounded-xl focus:outline-none focus:ring-1 focus:ring-primary"
                />
            </div>

            <div className="glass rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-border bg-accent/50">
                            <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Patient</th>
                            <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Contact</th>
                            <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Last Visit</th>
                            <th className="text-center px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active PAs</th>
                            <th className="text-center px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Open Claims</th>
                            <th className="px-5 py-3" />
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((p, i) => (
                            <tr key={p.id} className={cn('border-b border-border last:border-0 hover:bg-accent/30 transition-colors cursor-pointer', i % 2 === 0 ? '' : 'bg-accent/10')}>
                                <td className="px-5 py-4">
                                    <div>
                                        <p className="font-medium text-foreground">{p.name}</p>
                                        <p className="text-xs text-muted-foreground">{p.gender} · DOB: {p.dob}</p>
                                    </div>
                                </td>
                                <td className="px-5 py-4 hidden md:table-cell">
                                    <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
                                        <Phone className="w-3 h-3" />
                                        {p.phone}
                                    </div>
                                </td>
                                <td className="px-5 py-4 hidden lg:table-cell">
                                    <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
                                        <Calendar className="w-3 h-3" />
                                        {p.lastVisit}
                                    </div>
                                </td>
                                <td className="px-5 py-4 text-center">
                                    <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium', p.activePAs > 0 ? 'bg-blue-500/10 text-blue-400' : 'text-muted-foreground')}>
                                        {p.activePAs}
                                    </span>
                                </td>
                                <td className="px-5 py-4 text-center">
                                    <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium', p.openClaims > 0 ? 'bg-violet-500/10 text-violet-400' : 'text-muted-foreground')}>
                                        {p.openClaims}
                                    </span>
                                </td>
                                <td className="px-5 py-4">
                                    <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
