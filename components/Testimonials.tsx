'use client';

import { useEffect, useRef } from 'react';

const testimonials = [
  {
    quote:
      "demo exp completely transformed our sales pipeline. We went from 5 demos/week to over 50 — without hiring a single new SDR. The AI handles everything brilliantly.",
    name: 'Sarah Chen',
    role: 'VP of Sales',
    company: 'CloudSync',
    avatar: 'SC',
    gradient: 'from-primary to-purple-400',
  },
  {
    quote:
      "We integrated demo exp in under an hour and saw our lead-to-meeting conversion rate jump 3x in the first month. It's like having a tireless sales engineer who never sleeps.",
    name: 'Marcus Johnson',
    role: 'CTO',
    company: 'DataPulse',
    avatar: 'MJ',
    gradient: 'from-accent to-emerald-400',
  },
];

export default function Testimonials() {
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

    const items = sectionRef.current?.querySelectorAll('.testimonial-card');
    items?.forEach(item => observer.observe(item));

    return () => observer.disconnect();
  }, []);

  return (
    <section id="testimonials" className="relative py-24 sm:py-32" ref={sectionRef}>
      {/* Background glow */}
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-primary/10 text-primary dark:text-primary-light border border-primary/20 mb-4">
            Testimonials
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white mb-4">
            Loved by{' '}
            <span className="gradient-text">sales teams</span>
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            See why leading B2B SaaS companies trust demo exp to power their demos.
          </p>
        </div>

        {/* Testimonial cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {testimonials.map((t, i) => (
            <div
              key={t.name}
              className="testimonial-card section-animate relative rounded-2xl p-8 bg-white dark:bg-gray-900/60 border border-gray-200 dark:border-gray-800 hover:border-primary/20 transition-all duration-500 group"
              style={{ transitionDelay: `${i * 150}ms` }}
            >
              {/* Quote mark */}
              <svg
                className="absolute top-6 right-6 w-12 h-12 text-primary/10 dark:text-primary/5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10H14.017zM0 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151C7.546 6.068 5.983 8.789 5.983 11h4v10H0z" />
              </svg>

              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6 italic relative z-10">
                &ldquo;{t.quote}&rdquo;
              </p>

              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${t.gradient} flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                  {t.avatar}
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">{t.name}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {t.role}, {t.company}
                  </div>
                </div>
              </div>

              {/* Star rating */}
              <div className="flex gap-1 mt-4">
                {[...Array(5)].map((_, j) => (
                  <svg key={j} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
