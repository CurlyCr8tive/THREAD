/**
 * Landing Page Component
 * Public-facing page for unauthenticated users
 * Shows THREAD's value proposition and features
 */

import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-cream text-charcoal">
      {/* Navigation */}
      <nav className={`fixed w-full z-50 transition-all duration-300 ${
        scrolled ? 'bg-cream shadow-sm' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="text-2xl font-semibold text-plum-600">Thread</div>
          <button
            onClick={onGetStarted}
            className="bg-plum-600 text-cream px-6 py-2 rounded-lg hover:bg-plum-700 transition-colors"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 max-w-7xl mx-auto text-center">
        <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
          Understand Your <span className="text-plum-600">Patterns</span>
        </h1>
        <p className="text-xl text-charcoal-soft mb-8 max-w-2xl mx-auto">
          A reflective journaling platform that helps you recognize recurring themes,
          document experiences, and understand yourself better.
        </p>
        <button
          onClick={onGetStarted}
          className="bg-plum-600 text-cream px-8 py-3 rounded-lg text-lg hover:bg-plum-700 transition-colors mb-12 inline-block"
        >
          Start Journaling Free
        </button>

        {/* Scroll indicator */}
        <div className="flex justify-center animate-bounce">
          <ChevronDown className="w-6 h-6 text-plum-600" />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-plum-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">
            Powerful Features for <span className="text-plum-600">Self-Discovery</span>
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-cream rounded-lg p-8 shadow-sm">
              <div className="w-12 h-12 bg-plum-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">📔</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Reflective Journaling</h3>
              <p className="text-charcoal-soft">
                Write freely and reflect on your experiences. THREAD captures your insights
                and helps you revisit important moments.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-cream rounded-lg p-8 shadow-sm">
              <div className="w-12 h-12 bg-plum-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🔍</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Pattern Recognition</h3>
              <p className="text-charcoal-soft">
                Identify recurring themes and patterns in your life. See connections between
                experiences you might have missed.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-cream rounded-lg p-8 shadow-sm">
              <div className="w-12 h-12 bg-plum-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">📊</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Longitudinal Insights</h3>
              <p className="text-charcoal-soft">
                Track how you evolve over time. Build a comprehensive understanding of your
                patterns and growth.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-cream rounded-lg p-8 shadow-sm">
              <div className="w-12 h-12 bg-plum-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🛡️</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Privacy First</h3>
              <p className="text-charcoal-soft">
                Your thoughts are yours alone. All data is encrypted and stored securely.
                We never sell your information.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="bg-cream rounded-lg p-8 shadow-sm">
              <div className="w-12 h-12 bg-plum-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🧠</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">AI-Powered Insights</h3>
              <p className="text-charcoal-soft">
                Get intelligent suggestions based on your writing. Discover patterns you might
                not notice on your own.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="bg-cream rounded-lg p-8 shadow-sm">
              <div className="w-12 h-12 bg-plum-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">📱</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Sync Everywhere</h3>
              <p className="text-charcoal-soft">
                Access your journal from any device. Changes sync instantly across all your
                devices in real-time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">
            How <span className="text-plum-600">THREAD</span> Works
          </h2>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-plum-600 text-cream rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h3 className="text-lg font-semibold mb-2">Write</h3>
              <p className="text-charcoal-soft">
                Start by journaling about your day, feelings, and experiences.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-plum-600 text-cream rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h3 className="text-lg font-semibold mb-2">Reflect</h3>
              <p className="text-charcoal-soft">
                Review your entries and identify patterns in your thoughts and behaviors.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-plum-600 text-cream rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h3 className="text-lg font-semibold mb-2">Discover</h3>
              <p className="text-charcoal-soft">
                Uncover insights about recurring themes and patterns in your life.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-plum-600 text-cream rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                4
              </div>
              <h3 className="text-lg font-semibold mb-2">Grow</h3>
              <p className="text-charcoal-soft">
                Use these insights to understand yourself better and make positive changes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-plum-600 text-cream">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">
            Start Understanding Your Patterns Today
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Free to get started. No credit card required. Your privacy is our priority.
          </p>
          <button
            onClick={onGetStarted}
            className="bg-cream text-plum-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-opacity-90 transition-colors"
          >
            Get Started Free
          </button>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">
            Frequently Asked <span className="text-plum-600">Questions</span>
          </h2>

          <div className="space-y-6">
            <div className="bg-plum-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">Is my data safe?</h3>
              <p className="text-charcoal-soft">
                Yes. All data is encrypted and stored on secure servers. We use industry-standard
                security practices and never share your information.
              </p>
            </div>

            <div className="bg-plum-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">What happens to my data if I stop using THREAD?</h3>
              <p className="text-charcoal-soft">
                Your data remains yours. You can export your journals at any time or request
                deletion. We don't retain data after account closure.
              </p>
            </div>

            <div className="bg-plum-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">Can I use THREAD on mobile?</h3>
              <p className="text-charcoal-soft">
                Yes! THREAD works on all devices with a modern web browser. We also offer
                native mobile apps for iOS and Android (coming soon).
              </p>
            </div>

            <div className="bg-plum-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">Is there a cost?</h3>
              <p className="text-charcoal-soft">
                THREAD is free to use. We may offer premium features in the future, but
                basic journaling will always be free.
              </p>
            </div>

            <div className="bg-plum-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">Can I import existing journals?</h3>
              <p className="text-charcoal-soft">
                Yes! You can import entries from other platforms. Contact support for details
                on supported formats.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-charcoal text-cream py-12 px-4">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">THREAD</h3>
            <p className="text-cream-soft">
              Understand your patterns. Reflect deeply. Grow continuously.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-cream-soft">
              <li><a href="#" className="hover:text-cream transition">Features</a></li>
              <li><a href="#" className="hover:text-cream transition">Pricing</a></li>
              <li><a href="#" className="hover:text-cream transition">Security</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-cream-soft">
              <li><a href="#" className="hover:text-cream transition">About</a></li>
              <li><a href="#" className="hover:text-cream transition">Blog</a></li>
              <li><a href="#" className="hover:text-cream transition">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-cream-soft">
              <li><a href="#" className="hover:text-cream transition">Privacy</a></li>
              <li><a href="#" className="hover:text-cream transition">Terms</a></li>
              <li><a href="#" className="hover:text-cream transition">Cookies</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-charcoal-soft pt-8 text-center text-cream-soft">
          <p>&copy; 2024 THREAD. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
