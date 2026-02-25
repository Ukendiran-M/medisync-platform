'use client';

import { useState, useEffect } from 'react';
import { X, ChevronRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TourStep {
    targetId: string;
    title: string;
    content: string;
    position?: 'top' | 'bottom' | 'left' | 'right';
}

const TOUR_STEPS: TourStep[] = [
    {
        targetId: 'nav-dashboard',
        title: 'Welcome to MediSync',
        content: 'This is your central dashboard where you can see a high-level overview of revenue and operations.',
        position: 'right'
    },
    {
        targetId: 'nav-prior-auth',
        title: 'Prior Authorizations',
        content: 'Manage and automate your Prior Authorization requests using our AI engine here.',
        position: 'right'
    },
    {
        targetId: 'nav-scribe',
        title: 'AI Medical Scribe',
        content: 'Record patient encounters and instantly generate structured clinical notes.',
        position: 'right'
    }
];

export function OnboardingTour() {
    const [currentStep, setCurrentStep] = useState(0);
    const [isVisible, setIsVisible] = useState(false);
    const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

    useEffect(() => {
        // Only show tour once per user (in a real app, check localStorage or DB)
        const hasSeenTour = localStorage.getItem('medisync_tour_completed');
        if (!hasSeenTour) {
            setTimeout(() => setIsVisible(true), 1000);
        }
    }, []);

    useEffect(() => {
        if (!isVisible) return;

        const findTarget = () => {
            const step = TOUR_STEPS[currentStep];
            const el = document.getElementById(step.targetId);
            if (el) {
                setTargetRect(el.getBoundingClientRect());
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                setTargetRect(null); // Fallback to center if element not found
            }
        };

        findTarget();
        window.addEventListener('resize', findTarget);
        return () => window.removeEventListener('resize', findTarget);
    }, [currentStep, isVisible]);

    if (!isVisible) return null;

    const step = TOUR_STEPS[currentStep];

    const handleNext = () => {
        if (currentStep < TOUR_STEPS.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            handleClose();
        }
    };

    const handleClose = () => {
        setIsVisible(false);
        localStorage.setItem('medisync_tour_completed', 'true');
    };

    return (
        <>
            <div className="fixed inset-0 bg-background/50 backdrop-blur-sm z-[9998]" />

            {targetRect && (
                <div
                    className="fixed z-[9998] border-2 border-primary rounded-xl transition-all duration-300 pointer-events-none"
                    style={{
                        top: targetRect.top - 8,
                        left: targetRect.left - 8,
                        width: targetRect.width + 16,
                        height: targetRect.height + 16,
                        boxShadow: '0 0 0 9999px rgba(0,0,0,0.5)'
                    }}
                />
            )}

            <div
                className="fixed z-[9999] bg-card border border-border shadow-2xl rounded-2xl w-80 p-5 transition-all duration-300"
                style={targetRect ? {
                    top: Math.max(20, targetRect.bottom + 20),
                    left: Math.max(20, targetRect.left)
                } : {
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)' // Fallback to center
                }}
            >
                <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg">{step.title}</h3>
                    <button onClick={handleClose} className="text-muted-foreground hover:text-foreground">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                    {step.content}
                </p>

                <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                        Step {currentStep + 1} of {TOUR_STEPS.length}
                    </span>
                    <Button onClick={handleNext} className="gap-1.5" size="sm">
                        {currentStep === TOUR_STEPS.length - 1 ? (
                            <>Finish <Check className="w-4 h-4" /></>
                        ) : (
                            <>Next <ChevronRight className="w-4 h-4" /></>
                        )}
                    </Button>
                </div>
            </div>
        </>
    );
}
