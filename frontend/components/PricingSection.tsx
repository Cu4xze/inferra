"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Check, Zap, ArrowRight } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: 0,
    description: "Perfect for exploring INFERRA's capabilities.",
    requests: "100",
    features: [
      "100 requests per month",
      "Basic prompt optimization",
      "Smart routing (2 models)",
      "Security scanning",
      "Community support",
    ],
    cta: "Get Started",
    popular: false,
    highlight: false,
  },
  {
    name: "Growth",
    price: 19,
    description: "For growing teams scaling their AI usage.",
    requests: "1,000",
    features: [
      "1,000 requests per month",
      "Advanced prompt optimization",
      "Smart routing (all models)",
      "Cost intelligence dashboard",
      "Team analytics (up to 5 seats)",
      "Email support",
    ],
    cta: "Start Growth",
    popular: true,
    highlight: false,
  },
  {
    name: "Scale",
    price: 79,
    description: "For organizations with high-volume AI operations.",
    requests: "5,000",
    features: [
      "5,000 requests per month",
      "Enterprise prompt optimization",
      "AI procurement advisor",
      "Governance engine & policies",
      "Cost forecasting & anomaly alerts",
      "Team analytics (up to 25 seats)",
      "Priority support",
    ],
    cta: "Go Scale",
    popular: false,
    highlight: false,
  },
  {
    name: "Enterprise",
    price: 999,
    description: "Custom solutions for large-scale AI deployments.",
    requests: "Unlimited",
    features: [
      "Unlimited requests",
      "Custom routing rules",
      "Enterprise audit logs",
      "Compliance reporting (SOC 2)",
      "SSO / SAML integration",
      "Custom contract & SLA",
      "Dedicated account manager",
      "99.99% uptime SLA",
    ],
    cta: "Contact Sales",
    popular: false,
    highlight: true,
  },
];

export default function PricingSection() {
  const [annual, setAnnual] = useState(true);

  return (
    <section id="pricing" className="py-20 lg:py-28 relative">
      <div className="absolute inset-0 section-grid opacity-30" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <Badge variant="premium" className="mb-4">
            <Zap className="w-3.5 h-3.5 mr-1.5" />
            Pricing
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Simple, Transparent{" "}
            <span className="gradient-text">Pricing</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Start free. Scale as you grow. No hidden fees, no surprise bills.
          </p>

          {/* Toggle */}
          <div className="flex items-center justify-center gap-3 mt-8">
            <span className={`text-sm ${!annual ? "text-foreground" : "text-muted-foreground"}`}>
              Monthly
            </span>
            <Switch
              checked={annual}
              onCheckedChange={setAnnual}
            />
            <span className={`text-sm ${annual ? "text-foreground" : "text-muted-foreground"}`}>
              Annual{" "}
              <span className="text-emerald-400 text-xs font-medium">Save 20%</span>
            </span>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan, index) => {
            const effectivePrice = annual ? plan.price * 0.8 : plan.price;
            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`relative rounded-xl p-6 ${
                  plan.highlight
                    ? "gradient-border bg-gradient-to-b from-purple-600/10 to-blue-600/5"
                    : plan.popular
                    ? "glass-card ring-1 ring-purple-500/30"
                    : "glass-card"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="premium">
                      Most Popular
                    </Badge>
                  </div>
                )}
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="default" className="bg-gradient-to-r from-purple-600 to-blue-600">
                      Enterprise
                    </Badge>
                  </div>
                )}

                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-1">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {plan.description}
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">
                      ${effectivePrice.toFixed(0)}
                    </span>
                    <span className="text-sm text-muted-foreground">/mo</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {plan.requests} requests/mo
                  </p>
                </div>

                <div className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                      <span className="text-sm text-muted-foreground">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>

                <Link href={plan.name === "Enterprise" ? "#contact" : "/login"}>
                  <Button
                    variant={plan.popular || plan.highlight ? "premium" : "glass"}
                    className="w-full group"
                  >
                    {plan.cta}
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
