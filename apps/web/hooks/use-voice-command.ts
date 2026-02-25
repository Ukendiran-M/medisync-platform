'use client';

import { useEffect, useState, useRef, useCallback } from 'react';

/**
 * Hook to listen for specific voice commands during dictation.
 * It uses the Web Speech API (SpeechRecognition).
 */

export function useVoiceCommand(onCommand: (command: string) => void) {
    const [isListeningForCommands, setIsListeningForCommands] = useState(false);
    const recognitionRef = useRef<any>(null);

    const startCommandListener = useCallback(() => {
        if (typeof window === 'undefined') return;

        // Use SpeechRecognition API if available
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn('SpeechRecognition API not supported in this browser.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false; // Need final phrases
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                    const transcript = event.results[i][0].transcript.trim().toLowerCase();

                    // Check for trigger phrases
                    if (transcript.includes('medisync stop listening')) {
                        onCommand('STOP_LISTENING');
                    } else if (transcript.includes('medisync create new note') || transcript.includes('medisync clear note')) {
                        onCommand('CLEAR_NOTE');
                    } else if (transcript.includes('medisync pause')) {
                        onCommand('PAUSE');
                    } else if (transcript.includes('medisync save note')) {
                        onCommand('SAVE_NOTE');
                    }
                }
            }
        };

        recognition.onerror = (event: any) => {
            console.error('Speech recognition error in command listener:', event.error);
        };

        try {
            recognition.start();
            setIsListeningForCommands(true);
            recognitionRef.current = recognition;
        } catch (e) {
            console.error('Failed to start command listener', e);
        }
    }, [onCommand]);

    const stopCommandListener = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            setIsListeningForCommands(false);
        }
    }, []);

    useEffect(() => {
        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, []);

    return { isListeningForCommands, startCommandListener, stopCommandListener };
}
