/**
 * Landing Page Component
 * First screen users see - introduces THREAD with motion graphics
 * Features fade-in animations and two main CTAs
 */

import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import AmbientSoundManager, { type AmbientPreset } from '../lib/audio/AmbientSoundManager';

interface LandingPageProps {
  onBecomeWeaver: () => void;
  onContinueWeaving: () => void;
}

const presets: { id: AmbientPreset; label: string; description: string }[] = [
  { id: 'gentle', label: 'Gentle', description: 'Soft, drifting tones' },
  { id: 'forest', label: 'Forest', description: 'Nature-inspired sounds' },
  { id: 'ocean', label: 'Ocean', description: 'Wave-like, flowing' },
  { id: 'meditation', label: 'Meditation', description: 'Healing frequencies' },
];

export default function LandingPage({
  onBecomeWeaver,
  onContinueWeaving,
}: LandingPageProps) {
  const [fadeIn, setFadeIn] = useState<boolean[]>([false, false, false, false]);
  const [isMuted, setIsMuted] = useState(false);
  const [currentPreset, setCurrentPreset] = useState<AmbientPreset>('gentle');
  const [soundManager] = useState(() => new AmbientSoundManager());
  const [showPresets, setShowPresets] = useState(false);

  useEffect(() => {
    // Stagger fade-in animations
    const timings = [100, 400, 700, 1000];
    const timeouts = timings.map((delay, index) =>
      setTimeout(() => {
        setFadeIn((prev) => {
          const newState = [...prev];
          newState[index] = true;
          return newState;
        });
      }, delay)
    );

    return () => timeouts.forEach((t) => clearTimeout(t));
  }, []);

  // Auto-play audio on mount
  useEffect(() => {
    // Start playing gentle ambient music immediately
    soundManager.play('gentle');
  }, []); // Only run once on mount

  const toggleAudio = () => {
    if (isMuted) {
      soundManager.play(currentPreset);
      setIsMuted(false);
    } else {
      soundManager.stop();
      setIsMuted(true);
    }
  };

  const switchPreset = (preset: AmbientPreset) => {
    setCurrentPreset(preset);
    if (!isMuted) {
      soundManager.play(preset);
    }
    setShowPresets(false);
  };

  useEffect(() => {
    return () => {
      soundManager.stop();
    };
  }, [soundManager]);

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-6 relative">
      {/* Audio Controls - Top Right */}
      <div className="absolute top-8 right-8 flex items-center gap-3 z-40">
        {/* Preset Selector */}
        <div className="relative">
          <button
            onClick={() => setShowPresets(!showPresets)}
            className="px-4 py-2 rounded-full bg-plum-50 hover:bg-plum-100 border border-plum-200 transition-all duration-200 text-plum-600 text-sm font-medium shadow-sm hover:shadow-md"
            title="Select ambient sound"
          >
            {currentPreset.charAt(0).toUpperCase() + currentPreset.slice(1)}
          </button>
          {showPresets && (
            <div className="absolute top-full right-0 mt-3 bg-cream rounded-2xl shadow-lg border border-plum-100 overflow-hidden z-50 min-w-max">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => switchPreset(preset.id)}
                  className={`block w-full px-5 py-3 text-left hover:bg-plum-50 transition-all duration-200 ${
                    currentPreset === preset.id
                      ? 'bg-plum-50 border-l-4 border-plum-600'
                      : 'border-l-4 border-transparent'
                  }`}
                >
                  <div className={`font-medium ${currentPreset === preset.id ? 'text-plum-600' : 'text-charcoal'}`}>
                    {preset.label}
                  </div>
                  <div className="text-xs text-charcoal-soft">{preset.description}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Volume Toggle Button */}
        <button
          onClick={toggleAudio}
          className="p-3 rounded-full bg-plum-50 hover:bg-plum-100 border border-plum-200 transition-all duration-200 text-plum-600 shadow-sm hover:shadow-md"
          title={isMuted ? 'Unmute ambient music' : 'Mute ambient music'}
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5" />
          ) : (
            <Volume2 className="w-5 h-5" />
          )}
        </button>
      </div>

      <div className="max-w-2xl w-full text-center space-y-8">
        {/* THREAD Logo */}
        <div
          className={`transition-opacity duration-700 flex justify-center ${
            fadeIn[0] ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="w-40 h-40 flex items-center justify-center">
            <img
              src="/thread-logo.png"
              alt="THREAD Logo"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Welcome Heading */}
        <h1
          className={`font-serif text-6xl md:text-7xl font-bold text-charcoal mb-2 transition-opacity duration-700 ${
            fadeIn[1] ? 'opacity-100' : 'opacity-0'
          }`}
        >
          Welcome to <span className="text-plum-600">THREAD</span>
        </h1>

        {/* Tagline */}
        <p
          className={`text-lg text-charcoal-soft font-serif transition-opacity duration-700 ${
            fadeIn[2] ? 'opacity-100' : 'opacity-0'
          }`}
        >
          Understand your patterns. Reflect deeply. Grow continuously.
        </p>

        {/* Descriptive Copy */}
        <p
          className={`text-base text-charcoal-soft leading-relaxed max-w-lg mx-auto transition-opacity duration-700 ${
            fadeIn[3] ? 'opacity-100' : 'opacity-0'
          }`}
        >
          THREAD is an AI-powered journaling platform that helps you recognize
          recurring patterns in your life, document your experiences, and
          discover meaningful insights about yourself.
        </p>

        {/* CTA Buttons */}
        <div
          className={`flex flex-col sm:flex-row gap-4 justify-center pt-4 transition-opacity duration-700 ${
            fadeIn[3] ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <button
            onClick={onBecomeWeaver}
            className="px-8 py-3 bg-plum-600 text-cream font-semibold rounded-full hover:bg-plum-700 active:bg-plum-800 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg"
          >
            Become a Weaver
          </button>
          <button
            onClick={onContinueWeaving}
            className="px-8 py-3 border-2 border-plum-600 text-plum-600 font-semibold rounded-full hover:bg-plum-50 active:bg-plum-100 transition-all duration-200 transform hover:scale-105 shadow-sm hover:shadow-md"
          >
            Continue Weaving
          </button>
        </div>

        {/* Footer note */}
        <div
          className={`text-xs text-charcoal-soft pt-4 transition-opacity duration-700 ${
            fadeIn[3] ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <p>Your journal is private and encrypted. You're in control.</p>
        </div>
      </div>
    </div>
  );
}
