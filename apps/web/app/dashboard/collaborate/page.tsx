'use client';

import { useEffect, useState, useRef } from 'react';
import { Users, FileText, CheckCircle2, MessageSquare } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Cursor {
    id: string;
    name: string;
    color: string;
    position: { x: number; y: number };
}

interface InitData {
    content: string;
    users: Array<{ id: string; name: string }>;
}

export default function CollaborativeEditorPage() {
    const [content, setContent] = useState('Patient presents for follow-up regarding hypertension.\n\nVS: BP 142/88, HR 72, Weight 185 lbs.\n\nPatient reports taking lisinopril 10mg daily but admits to missing occasional doses. Denies chest pain or shortness of breath. Recommended continuing current dose and adding a daily walking routine.');
    const [cursors, setCursors] = useState<Record<string, Cursor>>({});
    const [activeUsers, setActiveUsers] = useState<Array<{ id: string; name: string }>>([]);
    const [isSaved, setIsSaved] = useState(true);

    const editorRef = useRef<HTMLTextAreaElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // MOCK: In a real app, this connects to the NestJS real-time gateway
    useEffect(() => {
        // Generate a random user name & color for demo
        const myName = `Dr. ${['Smith', 'Patel', 'Chen', 'Rodriguez'][Math.floor(Math.random() * 4)]}`;
        const myColors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
        const myColor = myColors[Math.floor(Math.random() * myColors.length)];

        // We simulate other users joining after a delay
        const timer = setTimeout(() => {
            setActiveUsers([
                { id: 'me', name: myName + ' (You)' },
                { id: 'user_2', name: 'Nurse Thompson' }
            ]);

            // Simulate external cursor movement
            const interval = setInterval(() => {
                setCursors(prev => ({
                    ...prev,
                    user_2: {
                        id: 'user_2',
                        name: 'Nurse Thompson',
                        color: '#3b82f6',
                        position: {
                            x: 100 + Math.random() * 200,
                            y: 50 + Math.random() * 100
                        }
                    }
                }));
            }, 2000);

            return () => clearInterval(interval);
        }, 1500);

        return () => clearTimeout(timer);
    }, []);

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // MOCK: Send cursor position to socket
        // socket.emit('cursor-move', { x, y });
    };

    const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setContent(e.target.value);
        setIsSaved(false);

        // Auto-save simulation
        setTimeout(() => setIsSaved(true), 1500);

        // MOCK: Emit changes to CRDT / Socket
        // socket.emit('document-change', { content: e.target.value });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                        <Users className="w-6 h-6 text-primary" />
                        Live Collaboration
                    </h2>
                    <p className="text-muted-foreground flex items-center gap-2">
                        Real-time multi-provider note editing and review
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex -space-x-2">
                        {activeUsers.map(u => (
                            <Avatar key={u.id} className="border-2 border-background w-8 h-8">
                                <AvatarFallback className="bg-primary/20 text-xs">{u.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                        ))}
                    </div>
                    <Button className="gap-2">
                        <MessageSquare className="w-4 h-4" />
                        Team Chat
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-3">
                    <div
                        ref={containerRef}
                        className="relative glass rounded-2xl border border-border p-6 min-h-[500px]"
                        onPointerMove={handlePointerMove}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                                <FileText className="w-5 h-5 text-muted-foreground" />
                                Progress Note - Pt. John Doe
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                {isSaved ? (
                                    <span className="flex items-center gap-1 text-green-500">
                                        <CheckCircle2 className="w-4 h-4" /> Saved to cloud
                                    </span>
                                ) : (
                                    <span className="animate-pulse">Saving changes...</span>
                                )}
                            </div>
                        </div>

                        <textarea
                            ref={editorRef}
                            value={content}
                            onChange={handleContentChange}
                            className="w-full h-[400px] p-4 bg-background/50 border border-border rounded-xl resize-none focus:outline-none focus:ring-1 focus:ring-primary text-foreground leading-relaxed"
                            placeholder="Start typing the progress note here..."
                        />

                        {/* MOCK: Render shared cursors */}
                        {Object.values(cursors).map(cursor => (
                            <div
                                key={cursor.id}
                                className="absolute pointer-events-none transition-all duration-200 ease-out z-50 flex flex-col"
                                style={{
                                    left: cursor.position.x,
                                    top: cursor.position.y,
                                    transform: 'translate(-50%, -50%)'
                                }}
                            >
                                <div
                                    className="w-3 h-3 rounded-full"
                                    style={{ backgroundColor: cursor.color }}
                                />
                                <div
                                    className="px-2 py-0.5 rounded text-[10px] text-white whitespace-nowrap -ml-2 mt-1 shadow-lg"
                                    style={{ backgroundColor: cursor.color }}
                                >
                                    {cursor.name}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="bg-card border border-border rounded-xl p-4">
                        <h4 className="font-semibold mb-3 text-sm">Active Collaborators</h4>
                        <div className="space-y-3">
                            {activeUsers.map(u => (
                                <div key={u.id} className="flex items-center gap-3">
                                    <div className="relative">
                                        <Avatar className="w-8 h-8">
                                            <AvatarFallback className="text-xs bg-muted">{u.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                                        </Avatar>
                                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-card rounded-full" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">{u.name}</p>
                                        <p className="text-[10px] text-muted-foreground">Editing section "Plan"</p>
                                    </div>
                                </div>
                            ))}
                            {activeUsers.length === 0 && (
                                <p className="text-xs text-muted-foreground">Waiting for others to join...</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
