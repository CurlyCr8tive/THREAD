/**
 * Introduction/Tutorial Component
 * Shown to new users after signup
 * Explains THREAD features with motion graphics and glowing button guides
 */

import { useState } from 'react';
import { ChevronRight } from 'lucide-react';

interface IntroductionProps {
  onComplete: () => void;
}

const TutorialStep = ({
  number,
  title,
  description,
  action,
  isActive,
}: {
  number: number;
  title: string;
  description: string;
  action: string;
  isActive: boolean;
}) => {
  return (
    <div
      className={`p-6 rounded-2xl transition-all duration-300 ${
        isActive
          ? 'bg-plum-100 border-2 border-plum-600 shadow-lg scale-105'
          : 'bg-plum-50 border-2 border-plum-100'
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
            isActive
              ? 'bg-plum-600 text-cream scale-110'
              : 'bg-plum-300 text-charcoal'
          }`}
        >
          {number}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-charcoal mb-1">{title}</h3>
          <p className="text-sm text-charcoal-soft mb-3">{description}</p>
          {isActive && (
            <div className="inline-flex items-center gap-2 text-sm font-medium text-plum-600">
              {action}
              <ChevronRight className="w-4 h-4 animate-pulse" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function Introduction({ onComplete }: IntroductionProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: 'Write Your First Entry',
      description:
        'Start by journaling about your day, thoughts, or experiences. Write freely without worry—this is your safe space.',
      action: 'Click "New Entry" to begin',
    },
    {
      title: 'Explore Your Patterns',
      description:
        'As you write more, THREAD will help you discover recurring themes and patterns in your life.',
      action: 'Navigate to "Patterns" to see',
    },
    {
      title: 'Reflect on Your Journey',
      description:
        'View your entries in the "Threads" page to see connections across time and understand your growth.',
      action: 'Visit "Threads" to explore',
    },
    {
      title: 'Take Sanctuary',
      description:
        'Use the "Sanctuary" space for grounding exercises and self-care resources when you need support.',
      action: 'Find "Sanctuary" in the sidebar',
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-charcoal mb-3">
            Welcome to Your Journey
          </h1>
          <p className="text-charcoal-soft">
            Let's explore the key features of THREAD
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-4 mb-8">
          {steps.map((step, index) => (
            <TutorialStep
              key={index}
              number={index + 1}
              title={step.title}
              description={step.description}
              action={step.action}
              isActive={index === currentStep}
            />
          ))}
        </div>

        {/* Progress Indicator */}
        <div className="flex justify-center gap-2 mb-8">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`h-2 w-2 rounded-full transition-all duration-300 ${
                index === currentStep
                  ? 'bg-plum-600 w-8'
                  : index < currentStep
                    ? 'bg-plum-400'
                    : 'bg-plum-100'
              }`}
            />
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={handleSkip}
            className="px-6 py-3 text-charcoal-soft font-medium hover:text-charcoal transition-colors"
          >
            Skip Tutorial
          </button>
          <button
            onClick={handleNext}
            className="px-8 py-3 bg-plum-600 text-cream font-semibold rounded-full hover:bg-plum-700 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center gap-2"
          >
            {currentStep === steps.length - 1 ? 'Start Journaling' : 'Next'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
