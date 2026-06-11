"use client";

import React from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";

const faqs = [
  {
    question: "How does INFERRA reduce my AI costs?",
    answer:
      "INFERRA uses multiple optimization techniques: (1) Prompt compression reduces token count by up to 60% without losing semantic meaning. (2) Smart routing sends each request to the most cost-effective model that can handle the task. (3) Cache hits avoid redundant API calls. (4) Our procurement advisor recommends the best model mix for your specific use cases. Typical customers see 30-70% cost reduction.",
  },
  {
    question: "How long does integration take?",
    answer:
      "Integration takes approximately 5 minutes. Simply change your API endpoint from your current provider's URL to INFERRA's gateway URL, add your existing API keys, and you're live. No code changes required — it's a drop-in replacement.",
  },
  {
    question: "Is my data secure with INFERRA?",
    answer:
      "Absolutely. All data is encrypted in transit (TLS 1.3) and at rest (AES-256). Prompts are analyzed in-memory and never stored. We offer zero-data-retention policies for enterprises. INFERRA is SOC 2 Type II certified and supports HIPAA-compliant deployments. We never train on your data.",
  },
  {
    question: "Which AI models does INFERRA support?",
    answer:
      "INFERRA supports all major providers: OpenAI (GPT-4o, GPT-4, GPT-3.5), Anthropic (Claude 3.5 Sonnet, Claude 3 Opus), Google (Gemini 1.5 Pro, Gemini 1.5 Flash), Meta (Llama 3), Mistral AI, Cohere, DeepSeek, and more. We add new models within 48 hours of release.",
  },
  {
    question: "Can I try INFERRA for free?",
    answer:
      "Yes! Our Free plan includes 100 requests per month with basic prompt optimization and smart routing. No credit card required. When you're ready to scale, you can upgrade to Growth or Scale plans, or contact us for Enterprise pricing.",
  },
  {
    question: "What happens if INFERRA goes down?",
    answer:
      "INFERRA runs on a multi-region, active-active infrastructure with automatic failover. We guarantee 99.99% uptime for Enterprise customers. In the unlikely event of a disruption, you can instantly failover to direct provider endpoints — your API keys remain active with each provider.",
  },
  {
    question: "Do you offer custom pricing for large volumes?",
    answer:
      "Yes. Our Enterprise plan offers custom pricing, unlimited requests, dedicated support, and tailored SLAs. Contact our sales team for a personalized quote based on your specific needs and volume requirements.",
  },
  {
    question: "How does prompt optimization work without quality loss?",
    answer:
      "Our optimization engine uses techniques like token-efficient rephrasing, removal of redundant instructions, structured output formatting, and context window optimization. Each optimized prompt is validated against quality benchmarks to ensure output quality is maintained or improved.",
  },
];

export default function FAQSection() {
  return (
    <section className="py-20 lg:py-28 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-600/5 to-transparent" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <Badge variant="premium" className="mb-4">
            <HelpCircle className="w-3.5 h-3.5 mr-1.5" />
            FAQ
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Frequently Asked{" "}
            <span className="gradient-text">Questions</span>
          </h2>
          <p className="text-muted-foreground">
            Everything you need to know about INFERRA.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-xl p-2"
        >
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="px-4"
              >
                <AccordionTrigger className="text-left text-sm font-medium hover:text-purple-400">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}
