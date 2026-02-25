'use client';

import { useToast } from '@/hooks/use-toast';

export function Toaster() {
    const { toasts } = useToast();
    return (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
            {toasts.map(({ id, title, description, variant }) => (
                <div
                    key={id}
                    className={`rounded-lg px-4 py-3 shadow-lg text-sm max-w-sm transition-all
                        ${variant === 'destructive'
                            ? 'bg-red-600 text-white'
                            : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100'
                        }`}
                >
                    {title && <p className="font-semibold">{title}</p>}
                    {description && <p className="opacity-80">{description}</p>}
                </div>
            ))}
        </div>
    );
}
