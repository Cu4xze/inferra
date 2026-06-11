"use client";

import React from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import {
  Zap,
  Route,
  Shield,
  BarChart3,
  Users,
  Search,
  Sparkles,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "Prompt Optimization",
    description:
      "Automatically compress prompts by up to 60% while preserving semantic meaning. Reduce token usage without sacrificing quality.",
    color: "from-purple-500/20 to-violet-600/20",
    accent: "text-purple-400",
  },
  {
    icon: Route,
    title: "Smart Routing",
    description:
      "Intelligently route each request to the optimal model based on task complexity, latency requirements, and cost constraints.",
    color: "from-blue-500/20 to-indigo-600/20",
    accent: "text-blue-400",
  },
  {
    icon: Shield,
    title: "AI Governance",
    description:
      "Enforce enterprise security policies, PII redaction, prompt injection detection, and compliance guardrails on every request.",
    color: "from-emerald-500/20 to-teal-600/20",
    accent: "text-emerald-400",
  },
  {
    icon: BarChart3,
    title: "Cost Intelligence",
    description:
      "Real-time visibility into AI spend per model, team, and project. Identify savings opportunities and budget anomalies instantly.",
    color: "from-orange-500/20 to-amber-600/20",
    accent: "text-orange-400",
  },
  {
    icon: Users,
    title: "Team Analytics",
    description:
      "Track usage patterns across teams. Set budget caps, receive alerts, and optimize allocation of AI resources.",
    color: "from-rose-500/20 to-pink-600/20",
    accent: "text-rose-400",
  },
  {
    icon: Search,
    title: "AI Procurement Advisor",
    description:
      "Data-driven recommendations on which models to use for specific tasks. Maximize ROI on every API call.",
    color: "from-cyan-500/20 to-sky-600/20",
    accent: "text-cyan-400",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-20 lg:py-28 relative">
      <div className="absolute inset-0 section-grid opacity-30" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <Badge variant="premium" className="mb-4">
            <Zap className="w-3.5 h-3.5 mr-1.5" />
            Powerful Features
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Enterprise-Grade{" "}
            <span className="gradient-text">AI Infrastructure</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Everything you need to control, optimize, and monitor your AI spending
            — all in one platform.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card glass-card-hover rounded-xl p-6 group cursor-default"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} border border-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                >
                  <Icon className={`w-6 h-6 ${feature.accent}`} />
                </div>
                <h3 className="text-lg font-semibold mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-blue-400 transition-all">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
                <div className="flex items-center gap-1 mt-4 text-xs text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Learn more</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
