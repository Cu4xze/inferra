"use client";

import React from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Shield, Lock, FileCheck, Globe, Server, KeyRound } from "lucide-react";

const benefits = [
  {
    icon: Lock,
    title: "End-to-End Encryption",
    description: "All prompts encrypted in transit and at rest. Your data never touches our servers unencrypted.",
  },
  {
    icon: FileCheck,
    title: "SOC 2 Type II Certified",
    description: "Enterprise-grade security controls audited annually. Compliance reports available on request.",
  },
  {
    icon: Globe,
    title: "Global Edge Network",
    description: "Deployed across 30+ regions. <50ms latency overhead ensures no perceptible delay.",
  },
  {
    icon: Server,
    title: "99.99% Uptime SLA",
    description: "Multi-region active-active deployment with automatic failover and zero-downtime updates.",
  },
  {
    icon: KeyRound,
    title: "Bring Your Own Key",
    description: "Use your existing provider keys. We never proxy through our own accounts — full transparency.",
  },
  {
    icon: Shield,
    title: "Zero Data Retention",
    description: "Prompts are analyzed in-memory and discarded immediately. No training on your data. Ever.",
  },
];

export default function EnterpriseBenefits() {
  return (
    <section id="enterprise" className="py-20 lg:py-28 relative">
      <div className="absolute inset-0 section-grid opacity-20" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <Badge variant="premium" className="mb-4">
            <Shield className="w-3.5 h-3.5 mr-1.5" />
            Enterprise-Grade
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Built for <span className="gradient-text">Security-Critical</span>{" "}
            Organizations
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            INFERRA meets the strictest security and compliance requirements of
            financial services, healthcare, and government.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card glass-card-hover rounded-xl p-6"
              >
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-purple-400" />
                </div>
                <h3 className="text-base font-semibold mb-2">{benefit.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {benefit.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function SecuritySection() {
  return (
    <section className="py-16 relative">
      <div className="max-w-5xl mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-2xl p-8 lg:p-12"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center mx-auto mb-6">
            <Shield className="w-8 h-8 text-purple-400" />
          </div>
          <h3 className="text-2xl font-bold mb-4">
            Security-First Architecture
          </h3>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
            Every request is analyzed in an isolated sandbox. PII is detected and
            redacted before reaching any LLM. Prompt injection attempts are
            blocked at the gateway. All logs are immutable and auditable.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "PII Redaction", value: "99.97%" },
              { label: "Injection Block Rate", value: "99.9%" },
              { label: "False Positive Rate", value: "<0.01%" },
              { label: "Audit Trail", value: "Immutable" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-xl font-bold gradient-text">
                  {stat.value}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
