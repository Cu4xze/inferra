"use client";

import React from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import {
  Plug,
  Cog,
  Route,
  BarChart3,
  Zap,
  Shield,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    step: 1,
    icon: Plug,
    title: "Connect Your API Keys",
    description:
      "Integrate your existing AI provider keys (OpenAI, Anthropic, Google, etc.) with a single API endpoint change. Takes 5 minutes.",
    color: "from-purple-500/20 to-violet-600/20",
    accent: "text-purple-400",
  },
  {
    step: 2,
    icon: Cog,
    title: "Configure Optimization Rules",
    description:
      "Set your preferences for prompt compression levels, routing criteria, model fallbacks, cost budgets, and security policies.",
    color: "from-blue-500/20 to-indigo-600/20",
    accent: "text-blue-400",
  },
  {
    step: 3,
    icon: Shield,
    title: "Security & Governance Activated",
    description:
      "Every request is automatically scanned for PII, prompt injection, and policy violations. Sensitive data is redacted before reaching the LLM.",
    color: "from-emerald-500/20 to-teal-600/20",
    accent: "text-emerald-400",
  },
  {
    step: 4,
    icon: Route,
    title: "Smart Routing Engine",
    description:
      "INFERRA analyzes each request in real-time — complexity, domain, latency needs — and routes to the optimal model at the best price.",
    color: "from-orange-500/20 to-amber-600/20",
    accent: "text-orange-400",
  },
  {
    step: 5,
    icon: BarChart3,
    title: "Real-Time Cost Analytics",
    description:
      "Monitor spend, token usage, and model performance across your entire organization. Get alerts on budget thresholds and anomalies.",
    color: "from-rose-500/20 to-pink-600/20",
    accent: "text-rose-400",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 lg:py-28 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-600/5 to-transparent" />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <Badge variant="premium" className="mb-4">
            <Zap className="w-3.5 h-3.5 mr-1.5" />
            How It Works
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Get Started in{" "}
            <span className="gradient-text">5 Minutes</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            One API change and you&apos;re live. No complex migrations, no downtime.
          </p>
        </motion.div>

        <div className="relative">
          {/* Vertical Timeline Line */}
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-500/50 via-blue-500/30 to-transparent hidden md:block" />

          <div className="space-y-12">
            {steps.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                  className="relative flex items-start gap-6 group"
                >
                  {/* Step Number */}
                  <div className="relative z-10 shrink-0">
                    <div
                      className={`w-16 h-16 rounded-xl bg-gradient-to-br ${item.color} border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform`}
                    >
                      <Icon className={`w-7 h-7 ${item.accent}`} />
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center">
                      {item.step}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="glass-card rounded-xl p-6 flex-1 group-hover:border-purple-500/20 transition-colors">
                    <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <div className="glass-card rounded-xl p-8 inline-flex flex-col items-center gap-4">
            <p className="text-lg font-semibold">
              Ready to transform your AI infrastructure?
            </p>
            <p className="text-sm text-muted-foreground">
              Join thousands of companies already saving on AI costs.
            </p>
            <a
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium hover:opacity-90 transition-opacity shadow-xl shadow-purple-500/20"
            >
              Start Free
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
