"use client";

import React from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Sarah Chen",
    role: "CTO, DataForge AI",
    content:
      "INFERRA reduced our AI API costs by 64% in the first month. The smart routing alone saved us thousands on GPT-4 calls that could have been handled by smaller models. The governance layer gave our security team complete visibility.",
    rating: 5,
  },
  {
    name: "Marcus Johnson",
    role: "VP Engineering, NexusPay",
    content:
      "We were spending over $80K/month on AI APIs. After routing through INFERRA, we're down to $28K with better response quality. The prompt optimization is incredible — we're using 60% fewer tokens for the same outputs.",
    rating: 5,
  },
  {
    name: "Elena Rodriguez",
    role: "Head of AI, HealthBridge",
    content:
      "Security was our #1 concern with healthcare data. INFERRA's PII redaction and compliance guardrails gave us the confidence to deploy AI across our entire organization. SOC 2 certification was the final piece.",
    rating: 5,
  },
];

export default function Testimonials() {
  return (
    <section className="py-20 lg:py-28 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-600/5 to-transparent" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <Badge variant="premium" className="mb-4">
            <Star className="w-3.5 h-3.5 mr-1.5" />
            Customer Stories
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Trusted by <span className="gradient-text">Forward-Thinking</span>{" "}
            Teams
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              className="glass-card rounded-xl p-6 relative"
            >
              <Quote className="w-8 h-8 text-purple-500/20 absolute top-4 right-4" />
              <div className="flex gap-1 mb-4">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-purple-400 text-purple-400"
                  />
                ))}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                &ldquo;{testimonial.content}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white text-sm font-bold">
                  {testimonial.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <p className="text-sm font-medium">{testimonial.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
