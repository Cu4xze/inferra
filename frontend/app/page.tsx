import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-surface-950">
      {/* Hero Section */}
      <header className="border-b border-white/5">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">I</span>
            </div>
            <span className="text-lg font-semibold text-white">INFERRA</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="text-sm px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium hover:from-indigo-400 hover:to-purple-500 transition-all duration-200"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/40 via-surface-950 to-surface-950" />
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 rounded-full blur-3xl" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-glass-light border border-white/10 text-xs text-slate-300 mb-6">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Now available in Early Access
              </div>
              <h1 className="text-4xl sm:text-6xl font-bold tracking-tight mb-6">
                The{' '}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                  intelligent gateway
                </span>{' '}
                for your AI operations
              </h1>
              <p className="text-lg sm:text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
                Analyze, secure, govern, optimize, and route every AI API request
                before a single token is spent. Reduce costs by 30–70% while
                improving quality and privacy.
              </p>
              <div className="flex items-center justify-center gap-4">
                <Link
                  href="/signup"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold hover:from-indigo-400 hover:to-purple-500 transition-all duration-200 glow"
                >
                  Start Free Trial
                </Link>
                <Link
                  href="#features"
                  className="px-6 py-3 rounded-xl border border-white/10 text-slate-300 font-semibold hover:bg-glass-light transition-all duration-200"
                >
                  Learn More
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { value: '30–70%', label: 'Cost Reduction' },
              { value: '<50ms', label: 'Gateway Latency' },
              { value: '15+', label: 'Supported Models' },
              { value: '4', label: 'AI Providers' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="glass-card p-6 text-center"
              >
                <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
                  {stat.value}
                </div>
                <div className="text-sm text-slate-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">
              Everything you need to{' '}
              <span className="gradient-text">manage AI at scale</span>
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              A complete platform for controlling, optimizing, and monitoring your AI API usage
              across all major providers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                title: 'Smart Routing',
                desc: 'Automatically route requests to the cheapest, fastest, or most accurate model based on task complexity.',
                gradient: 'from-indigo-500 to-blue-500',
              },
              {
                title: 'Prompt Optimization',
                desc: 'Compress prompts up to 60% without quality loss using intelligent compression algorithms.',
                gradient: 'from-purple-500 to-pink-500',
              },
              {
                title: 'Governance Engine',
                desc: 'Detect PII, secrets, and prompt injections. Enforce compliance policies before requests are sent.',
                gradient: 'from-rose-500 to-red-500',
              },
              {
                title: 'Cost Analytics',
                desc: 'Real-time cost tracking by model, team, and user. Forecast spending and identify savings opportunities.',
                gradient: 'from-amber-500 to-orange-500',
              },
              {
                title: 'Security Scanning',
                desc: 'Multi-layer security checks including prompt injection detection and content policy enforcement.',
                gradient: 'from-emerald-500 to-teal-500',
              },
              {
                title: 'Audit Logging',
                desc: 'Complete request/response trails for SOC 2 compliance and debugging.',
                gradient: 'from-cyan-500 to-blue-500',
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="glass-card-hover p-6 group cursor-default"
              >
                <div
                  className={`w-10 h-10 rounded-lg bg-gradient-to-br ${feature.gradient} mb-4 flex items-center justify-center`}
                >
                  <span className="text-white text-lg">✦</span>
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">
              Simple,{' '}
              <span className="gradient-text">transparent pricing</span>
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Start for free. Scale as you grow. No hidden fees.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                name: 'Free',
                price: '$0',
                requests: '100',
                features: ['Basic prompt optimization', 'Smart routing', 'Community support'],
              },
              {
                name: 'Growth',
                price: '$19',
                requests: '1,000',
                features: ['Cost intelligence', 'Team analytics', 'Email support'],
                popular: false,
              },
              {
                name: 'Scale',
                price: '$79',
                requests: '5,000',
                features: ['AI procurement advisor', 'Governance engine', 'Priority support'],
                popular: true,
              },
              {
                name: 'Enterprise',
                price: '$999',
                requests: 'Unlimited',
                features: ['Custom routing rules', 'Audit logs & compliance', 'SLA guarantee'],
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`glass-card p-6 flex flex-col ${
                  'popular' in plan && plan.popular
                    ? 'border-indigo-500/30 ring-1 ring-indigo-500/20'
                    : ''
                }`}
              >
                {'popular' in plan && plan.popular && (
                  <div className="text-xs font-medium text-indigo-400 mb-2">
                    Most Popular
                  </div>
                )}
                <div className="text-xl font-bold text-white">{plan.name}</div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-white">{plan.price}</span>
                  <span className="text-sm text-slate-400">/mo</span>
                </div>
                <div className="mt-1 text-sm text-slate-400">
                  {plan.requests} requests / month
                </div>
                <ul className="mt-6 space-y-3 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-slate-300">
                      <span className="text-emerald-400">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className={`mt-6 px-4 py-2.5 rounded-xl text-sm font-semibold text-center transition-all duration-200 ${
                    'popular' in plan && plan.popular
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-400 hover:to-purple-500'
                      : 'border border-white/10 text-slate-300 hover:bg-glass-light'
                  }`}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <span className="text-white font-bold text-xs">I</span>
              </div>
              <span className="text-sm text-slate-400">INFERRA Inc.</span>
            </div>
            <div className="text-sm text-slate-500">
              © {new Date().getFullYear()} INFERRA. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}