'use client';

import { useState } from 'react';
import {
    Key,
    Plus,
    Trash2,
    Copy,
    CheckCircle2,
    Terminal,
    AlertCircle,
    Eye,
    EyeOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface ApiKey {
    id: string;
    name: string;
    keyPrefix: string;
    createdAt: string;
    lastUsed: string | null;
}

const mockKeys: ApiKey[] = [
    {
        id: 'key_1',
        name: 'Epic EHR Integration - Production',
        keyPrefix: 'ms_live_8f3a...',
        createdAt: '2024-03-15T10:00:00Z',
        lastUsed: '2024-03-21T14:30:00Z'
    },
    {
        id: 'key_2',
        name: 'Internal Testing Script',
        keyPrefix: 'ms_test_2b9c...',
        createdAt: '2024-03-10T09:15:00Z',
        lastUsed: null
    }
];

export default function ApiKeysPage() {
    const [keys, setKeys] = useState<ApiKey[]>(mockKeys);
    const [isCreating, setIsCreating] = useState(false);
    const [newKeyName, setNewKeyName] = useState('');
    const [generatedKey, setGeneratedKey] = useState<string | null>(null);
    const [copiedText, setCopiedText] = useState<string | null>(null);

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedText(text);
        setTimeout(() => setCopiedText(null), 2000);
    };

    const handleCreateKey = () => {
        if (!newKeyName.trim()) return;

        // In a real app, this would call the backend
        const newKeyStr = `ms_live_${Math.random().toString(36).substring(2, 15)}_${Math.random().toString(36).substring(2, 15)}`;

        const newKeyObj: ApiKey = {
            id: Math.random().toString(),
            name: newKeyName,
            keyPrefix: newKeyStr.substring(0, 12) + '...',
            createdAt: new Date().toISOString(),
            lastUsed: null
        };

        setKeys([newKeyObj, ...keys]);
        setGeneratedKey(newKeyStr);
        setIsCreating(false);
        setNewKeyName('');
    };

    const handleDelete = (id: string) => {
        // In a real app, this would call the backend to revoke the key
        setKeys(keys.filter(k => k.id !== id));
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">API Keys & Integrations</h2>
                    <p className="text-muted-foreground">
                        Manage your API keys for programmatic access to the MediSync and ClinicaNote APIs.
                    </p>
                </div>
                <Button onClick={() => setIsCreating(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    Generate New Key
                </Button>
            </div>

            {isCreating && (
                <Card className="border-primary/50 bg-primary/5">
                    <CardHeader>
                        <CardTitle className="text-lg">Create New API Key</CardTitle>
                        <CardDescription>
                            Give your new key a descriptive name so you can track its usage later.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex gap-3 max-w-md">
                            <Input
                                placeholder="e.g. Cerner Integration Prod"
                                value={newKeyName}
                                onChange={(e) => setNewKeyName(e.target.value)}
                                autoFocus
                            />
                            <Button onClick={handleCreateKey}>Generate</Button>
                            <Button variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {generatedKey && (
                <Card className="border-green-500/50 bg-green-500/10">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2 text-green-600 dark:text-green-400">
                            <CheckCircle2 className="w-5 h-5" />
                            API Key Generated Successfully
                        </CardTitle>
                        <CardDescription className="text-green-600/80 dark:text-green-400/80">
                            Please copy this key and save it somewhere safe. For security reasons, <strong>we cannot show it to you again</strong>.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2 bg-background border border-border rounded-lg p-3">
                            <code className="flex-1 font-mono text-sm">{generatedKey}</code>
                            <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleCopy(generatedKey)}
                                className="gap-2"
                            >
                                {copiedText === generatedKey ? (
                                    <>
                                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                                        Copied
                                    </>
                                ) : (
                                    <>
                                        <Copy className="w-4 h-4" />
                                        Copy
                                    </>
                                )}
                            </Button>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <Button variant="outline" onClick={() => setGeneratedKey(null)}>
                                I have saved it
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Active API Keys</CardTitle>
                    <CardDescription>Keys currently enabled for your organization.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="rounded-xl border border-border overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-muted text-muted-foreground uppercase text-xs">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Name</th>
                                    <th className="px-4 py-3 font-medium">Key Prefix</th>
                                    <th className="px-4 py-3 font-medium">Created</th>
                                    <th className="px-4 py-3 font-medium">Last Used</th>
                                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {keys.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                                            No API keys found. Generate one to get started.
                                        </td>
                                    </tr>
                                ) : (
                                    keys.map((key) => (
                                        <tr key={key.id} className="bg-card hover:bg-accent/50 transition-colors">
                                            <td className="px-4 py-3 font-medium flex items-center gap-2">
                                                <Key className="w-4 h-4 text-muted-foreground" />
                                                {key.name}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-xs">{key.keyPrefix}</td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {new Date(key.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {key.lastUsed ? new Date(key.lastUsed).toLocaleDateString() : 'Never'}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-red-500 hover:text-red-600 hover:bg-red-500/10"
                                                    onClick={() => handleDelete(key.id)}
                                                >
                                                    <Trash2 className="w-4 h-4 md:mr-2" />
                                                    <span className="hidden md:inline">Revoke</span>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-accent/50 border-none">
                <CardContent className="p-6 text-sm text-muted-foreground flex items-start gap-4">
                    <Terminal className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                    <div className="space-y-2">
                        <h4 className="text-foreground font-semibold">Integrations Guide</h4>
                        <p>
                            Use these keys to authenticate API requests via the <code>Authorization: Bearer &lt;key&gt;</code> header.
                            Our APIs allow full integration of the Prior Authorization Engine and ClinicaNote Scribe directly into your EHR (Epic, Cerner, eClinicalWorks, etc.).
                        </p>
                        <div className="pt-2">
                            <Button variant="link" className="p-0 h-auto text-primary">
                                View API Documentation →
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

        </div>
    );
}
