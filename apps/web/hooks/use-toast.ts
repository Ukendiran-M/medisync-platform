import { useState, useCallback } from 'react';

export interface Toast {
    id: string;
    title?: string;
    description?: string;
    variant?: 'default' | 'destructive';
    duration?: number;
}

let listeners: ((toasts: Toast[]) => void)[] = [];
let toastList: Toast[] = [];

function notifyListeners() {
    listeners.forEach(l => l([...toastList]));
}

export function toast(input: Omit<Toast, 'id'>) {
    const id = Math.random().toString(36).slice(2);
    const newToast: Toast = { id, duration: 4000, ...input };
    toastList = [...toastList, newToast];
    notifyListeners();
    setTimeout(() => {
        toastList = toastList.filter(t => t.id !== id);
        notifyListeners();
    }, newToast.duration);
}

export function useToast() {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const subscribe = useCallback(() => {
        const listener = (updated: Toast[]) => setToasts(updated);
        listeners.push(listener);
        return () => { listeners = listeners.filter(l => l !== listener); };
    }, []);

    useState(() => { subscribe(); });

    return { toasts, toast };
}
