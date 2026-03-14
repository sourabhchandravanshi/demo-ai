'use client';

import { useState, useRef, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function Waitlist() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1 }
    );

    const el = sectionRef.current?.querySelector('.waitlist-form');
    if (el) observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes('@')) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');

    try {
      const { error } = await supabase
        .from('waitlist')
        .insert([{ email }]);

      if (error) {
        if (error.code === '23505') {
          setStatus('error');
          setMessage('This email is already on the waitlist!');
        } else {
          throw error;
        }
      } else {
        setStatus('success');
        setMessage('You\'re on the list! We\'ll be in touch soon.');
        setEmail('');
      }
    } catch {
      setStatus('error');
      setMessage('Something went wrong. Please try again.');
    }

    setTimeout(() => {
      setStatus('idle');
      setMessage('');
    }, 5000);
  };

  return (
    <section id="waitlist" className="relative py-24 sm:py-32 bg-gray-50/50 dark:bg-gray-900/30" ref={sectionRef}>
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
        {/* Section header */}
        <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-accent/10 text-accent-dark dark:text-accent border border-accent/20 mb-4">
          Early Access
        </span>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white mb-4">
          Ready to{' '}
          <span className="gradient-text">10x your demos</span>?
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-xl mx-auto mb-10">
          Join the waitlist and be among the first to transform your sales process with AI-powered demos.
        </p>

        {/* Form */}
        <div className="waitlist-form section-animate">
          <form
            id="waitlist-form"
            onSubmit={handleSubmit}
            className="relative max-w-md mx-auto"
          >
            <div className="gradient-border">
              <div className="relative flex items-center bg-white dark:bg-gray-900 rounded-2xl p-2">
                <input
                  id="waitlist-email"
                  type="email"
                  placeholder="Enter your work email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="flex-1 px-4 py-3 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none text-sm sm:text-base"
                  disabled={status === 'loading'}
                />
                <button
                  id="waitlist-submit"
                  type="submit"
                  disabled={status === 'loading'}
                  className="px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shadow-lg shadow-primary/25"
                >
                  {status === 'loading' ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Joining...
                    </span>
                  ) : (
                    'Join Waitlist'
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Feedback */}
          {message && (
            <div
              className={`mt-4 px-4 py-3 rounded-xl text-sm font-medium animate-fade-in-up ${
                status === 'success'
                  ? 'bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20'
                  : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
              }`}
            >
              {message}
            </div>
          )}

          {/* Trust note */}
          <p className="mt-6 text-xs text-gray-400 dark:text-gray-500">
            🔒 No spam, ever. We respect your privacy.
          </p>
        </div>
      </div>
    </section>
  );
}
