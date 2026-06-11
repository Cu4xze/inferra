"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Shield,
  Brain,
  Sparkles,
  Route,
  DollarSign,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  Zap,
  ChevronRight,
} from "lucide-react";

interface PipelineStep {
  id: number;
  name: string;
  icon: React.ReactNode;
  status: "pending" | "processing" | "complete" | "warning";
  duration: number;
  description: string;
}

export default function InteractiveDemo() {
  const [prompt, setPrompt] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);

  const pipelineSteps: PipelineStep[] = [
    {
      id: 1,
      name: "Layer 1: Security Scan",
      icon: <Shield className="w-4 h-4" />,
      status: "complete",
      duration: 600,
      description: "Scanning for PII, prompt injection, and sensitive data...",
    },
    {
      id: 3,
      name: "Layer 3: Prompt Intelligence",
      icon: <Brain className="w-4 h-4" />,
      status: "complete",
      duration: 800,
      description: "Analyzing intent, complexity, and domain requirements...",
    },
    {
      id: 4,
      name: "Layer 4: Prompt Optimization",
      icon: <Sparkles className="w-4 h-4" />,
      status: "complete",
      duration: 700,
      description: "Compressing tokens while preserving semantic meaning...",
    },
    {
      id: 6,
      name: "Layer 6: Model-Aware Routing",
      icon: <Route className="w-4 h-4" />,
      status: "complete",
      duration: 500,
      description: "Routing to optimal model (GPT-4o, Claude, Gemini, DeepSeek)...",
    },
    {
      id: 7,
      name: "Layer 7: Cost Breakdown",
      icon: <DollarSign className="w-4 h-4" />,
      status: "complete",
      duration: 400,
      description: "Calculating token cost, latency budget, and savings...",
    },
    {
      id: 8,
      name: "Layer 8: Governance Check",
      icon: <CheckCircle2 className="w-4 h-4" />,
      status: "complete",
      duration: 300,
      description: "Verifying compliance, budget limits, and access policies...",
    },
  ];

  const resetDemo = () => {
    setIsRunning(false);
    setCurrentStep(-1);
    setCompletedSteps([]);
    setShowResult(false);
  };

  const runPipeline = () => {
    if (!prompt.trim() || isRunning) return;
    resetDemo();
    setIsRunning(true);
  };

  useEffect(() => {
    if (!isRunning) return;

    let stepIndex = 0;
    const runStep = () => {
      if (stepIndex >= pipelineSteps.length) {
        setShowResult(true);
        setIsRunning(false);
        return;
      }
      setCurrentStep(stepIndex);
      setCompletedSteps((prev) => [...prev, pipelineSteps[stepIndex].id]);

      stepIndex++;
      setTimeout(runStep, pipelineSteps[stepIndex - 1]?.duration || 500);
    };

    setTimeout(runStep, 300);
  }, [isRunning]);

  const optimizedPrompt = prompt
    ? `[OPTIMIZED] ${prompt
        .split(" ")
        .slice(0, Math.ceil(prompt.split(" ").length * 0.6))
        .join(" ")}`
    : "";

  return (
    <section id="demo" className="py-20 lg:py-28 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-purple-600/5 via-transparent to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <Badge variant="premium" className="mb-4">
            <Zap className="w-3.5 h-3.5 mr-1.5" />
            Live Demo
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            See the{" "}
            <span className="gradient-text">INFERRA Pipeline</span> in Action
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Watch as your prompt passes through 6 optimization layers before a single token is consumed.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Input Side */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-4"
          >
            <div className="glass-card rounded-xl p-6">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                Enter Your Prompt
              </h3>
              <div className="relative">
                <Input
                  placeholder='e.g., "Write a comprehensive business plan for a SaaS startup..."'
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="min-h-[120px] resize-none text-sm leading-relaxed bg-background/50"
                  disabled={isRunning}
                  as="textarea"
                />
              </div>
              <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-muted-foreground">
                  ~{prompt.split(/\s+/).filter(Boolean).length} words | ~
                  {prompt.length * 1.3} tokens
                </span>
                <Button
                  variant="premium"
                  size="sm"
                  onClick={runPipeline}
                  disabled={!prompt.trim() || isRunning}
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Run Pipeline
                      <ChevronRight className="ml-1 w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Cost Comparison */}
            <AnimatePresence>
              {showResult && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card rounded-xl p-6 space-y-4"
                >
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    Cost Breakdown
                  </h3>
                  <div className="space-y-3">
                    {[
                      {
                        label: "Original (GPT-4o)",
                        cost: ((prompt.length * 1.3 * 10000) / 1000) * 0.01,
                        tokens: Math.round(prompt.length * 1.3 * 10000),
                        color: "from-red-500/20 to-red-600/20",
                        text: "text-red-400",
                      },
                      {
                        label: "Optimized (DeepSeek)",
                        cost:
                          ((prompt.length * 1.3 * 10000) / 1000) * 0.0005,
                        tokens: Math.round(
                          prompt.length * 1.3 * 10000 * 0.4
                        ),
                        color: "from-emerald-500/20 to-emerald-600/20",
                        text: "text-emerald-400",
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className={`rounded-lg p-4 bg-gradient-to-r ${item.color} border border-white/5`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm">{item.label}</span>
                          <span className={`font-bold ${item.text}`}>
                            ${item.cost.toFixed(4)}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{item.tokens.toLocaleString()} tokens</span>
                          <span>
                            $
                            {(
                              (item.cost / (item.tokens || 1)) *
                              1000
                            ).toFixed(4)}{" "}
                            /1K tokens
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-border">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold">
                        Total Savings
                      </span>
                      <span className="text-lg font-bold gradient-text">
                        {Math.round(
                          (1 -
                            ((prompt.length * 1.3 * 10000) / 1000) * 0.0005 /
                              (((prompt.length * 1.3 * 10000) / 1000) *
                                0.01)) *
                            100
                        )}
                        %
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Pipeline Side */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-xl p-6"
          >
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-6">
              INFERRA Pipeline
            </h3>
            <div className="space-y-3">
              {pipelineSteps.map((step, index) => {
                const isActive = currentStep === index;
                const isDone = completedSteps.includes(step.id);
                return (
                  <div key={step.id} className="relative">
                    {index < pipelineSteps.length - 1 && (
                      <div
                        className={`absolute left-5 top-10 w-0.5 h-6 transition-colors duration-300 ${
                          isDone ? "bg-purple-500/50" : "bg-border"
                        }`}
                      />
                    )}
                    <motion.div
                      className={`flex items-start gap-3 p-3 rounded-lg transition-all duration-300 ${
                        isActive
                          ? "bg-purple-500/10 border border-purple-500/20"
                          : isDone
                          ? "bg-secondary/50 border border-transparent"
                          : "opacity-40"
                      }`}
                      animate={
                        isActive
                          ? { scale: [1, 1.02, 1] }
                          : { scale: 1 }
                      }
                      transition={{ duration: 0.3 }}
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          isDone
                            ? "bg-purple-500/20 text-purple-400"
                            : isActive
                            ? "bg-purple-500/30 text-purple-300"
                            : "bg-secondary text-muted-foreground"
                        }`}
                      >
                        {isActive ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : isDone ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          step.icon
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-sm font-medium ${
                              isDone ? "text-foreground" : "text-muted-foreground"
                            }`}
                          >
                            {step.name}
                          </span>
                          {isDone && (
                            <Badge
                              variant="success"
                              className="text-[10px] px-1.5 py-0"
                            >
                              Passed
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {step.description}
                        </p>
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </div>

            {/* Result */}
            <AnimatePresence>
              {showResult && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 pt-4 border-t border-border"
                >
                  <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-sm font-semibold text-emerald-400">
                        Pipeline Complete
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Prompt optimized and ready for dispatch. 60% fewer tokens,
                      routed to optimal model.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
