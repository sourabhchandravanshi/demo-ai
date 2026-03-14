'use client';

export default function Hero() {
  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Gradient orbs */}
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-float-delayed" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
          style={{
            backgroundImage: 'linear-gradient(rgba(108,92,231,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(108,92,231,0.3) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        {/* Floating shapes */}
        <div className="absolute top-32 right-[15%] w-16 h-16 border-2 border-primary/20 rounded-2xl animate-float-slow rotate-12" />
        <div className="absolute bottom-32 left-[10%] w-12 h-12 border-2 border-accent/20 rounded-full animate-float-delayed" />
        <div className="absolute top-[60%] right-[8%] w-8 h-8 bg-accent/10 rounded-lg animate-float rotate-45" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8 animate-fade-in-up">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-sm font-medium text-primary dark:text-primary-light">Now in Early Access</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          Replace{' '}
          <span className="relative inline-block">
            <span className="relative z-10 line-through decoration-red-400/50 text-gray-400 dark:text-gray-500">&quot;Book a Demo&quot;</span>
          </span>
          <br />
          with an{' '}
          <span className="gradient-text">Instant AI Demo</span>
        </h1>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          Your AI video sales agent delivers personalized product demos to every visitor, 24/7.
          Convert more leads while your sales team focuses on closing deals.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <a
            id="hero-cta"
            href="#waitlist"
            className="group relative px-8 py-4 rounded-2xl text-lg font-bold text-white bg-gradient-to-r from-primary via-primary-dark to-accent bg-300% animate-gradient-x cta-glow transition-all duration-300 hover:scale-105"
          >
            <span className="relative z-10 flex items-center gap-2">
              Get AI Demo Now
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </span>
          </a>
          <a
            href="#how-it-works"
            className="px-8 py-4 rounded-2xl text-lg font-semibold text-gray-700 dark:text-gray-300 border-2 border-gray-200 dark:border-gray-700 hover:border-primary/50 dark:hover:border-primary/50 transition-all duration-300 hover:scale-105"
          >
            See How It Works
          </a>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          {[
            { value: '10x', label: 'More Demos' },
            { value: '24/7', label: 'Availability' },
            { value: '95%', label: 'Satisfaction' },
          ].map(stat => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold gradient-text">{stat.value}</div>
              <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
