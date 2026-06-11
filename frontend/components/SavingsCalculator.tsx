"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Calculator, ArrowRight, Percent, TrendingDown } from "lucide-react";

const MODELS = [
  {
    name: "GPT-4o",
    inputCost: 0.01,
    outputCost: 0.03,
    color: "from-green-500/20 to-emerald-600/20",
    text: "text-green-400",
  },
  {
    name: "Claude 3.5 Sonnet",
    inputCost: 0.003,
    outputCost: 0.015,
    color: "from-orange-500/20 to-amber-600/20",
    text: "text-orange-400",
  },
  {
    name: "Gemini 1.5 Pro",
    inputCost: 0.0035,
    outputCost: 0.0105,
    color: "from-blue-500/20 to-indigo-600/20",
    text: "text-blue-400",
  },
  {
    name: "DeepSeek (Optimized)",
    inputCost: 0.0005,
    outputCost: 0.0015,
    color: "from-purple-500/20 to-violet-600/20",
    text: "text-purple-400",
  },
];

export default function SavingsCalculator() {
  const [dailyRequests, setDailyRequests] = useState(50000);
  const [avgTokens, setAvgTokens] = useState(1500);
  const [useOptimization, setUseOptimization] = useState(true);

  const originalCostPerDay =
    MODELS[0].inputCost * (dailyRequests * avgTokens) / 1000 +
    MODELS[0].outputCost * (dailyRequests * avgTokens * 0.5) / 1000;
  
  const optimizedModel = MODELS[3];
  const optimizedCostPerDay = useOptimization
    ? optimizedModel.inputCost * (dailyRequests * avgTokens * 0.4) / 1000 +
      optimizedModel.outputCost * (dailyRequests * avgTokens * 0.5 * 0.4) / 1000
    : originalCostPerDay;

  const savings = originalCostPerDay - optimizedCostPerDay;
  const savingsPercent = (savings / originalCostPerDay) * 100;
  const monthlySavings = savings * 30;
  const yearlySavings = savings * 365;

  return (
    <section id="calculator" className="py-20 lg:py-28 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-600/5 to-transparent" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <Badge variant="premium" className="mb-4">
            <Calculator className="w-3.5 h-3.5 mr-1.5" />
            AI Savings Calculator
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Calculate Your <span className="gradient-text">AI Cost Savings</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            See how much you can save by routing through INFERRA&apos;s optimization layer.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-8 items-start">
          {/* Controls */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-2 glass-card rounded-xl p-6 space-y-8"
          >
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium">Daily API Requests</label>
                <span className="text-sm font-bold gradient-text">
                  {dailyRequests.toLocaleString()}
                </span>
              </div>
              <Slider
                value={[dailyRequests]}
                onValueChange={([v]) => setDailyRequests(v)}
                min={1000}
                max={500000}
                step={1000}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>1K</span>
                <span>500K</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium">Avg. Prompt Size</label>
                <span className="text-sm font-bold gradient-text">
                  {avgTokens.toLocaleString()} tokens
                </span>
              </div>
              <Slider
                value={[avgTokens]}
                onValueChange={([v]) => setAvgTokens(v)}
                min={100}
                max={8000}
                step={100}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>100</span>
                <span>8K</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
              <div>
                <span className="text-sm font-medium">INFERRA Optimization</span>
                <p className="text-xs text-muted-foreground mt-0.5">
                  60% fewer tokens via prompt compression
                </p>
              </div>
              <Switch
                checked={useOptimization}
                onCheckedChange={setUseOptimization}
              />
            </div>

            <Button variant="glass" className="w-full" onClick={() => {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}>
              <TrendingDown className="w-4 h-4 mr-2" />
              Start Saving Now
            </Button>
          </motion.div>

          {/* Results */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-3 space-y-4"
          >
            {/* Model Comparison */}
            <div className="glass-card rounded-xl p-6">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                Model Cost Comparison (Daily)
              </h3>
              <div className="space-y-2">
                {[MODELS[0], MODELS[3]].map((model, i) => {
                  const cost = i === 1 && useOptimization 
                    ? optimizedCostPerDay 
                    : originalCostPerDay;
                  return (
                    <div
                      key={model.name}
                      className={`rounded-lg p-3 bg-gradient-to-r ${model.color} border border-white/5 flex justify-between items-center`}
                    >
                      <div>
                        <span className="text-sm font-medium">{model.name}</span>
                        <p className="text-xs text-muted-foreground">
                          ${model.inputCost}/1K in · ${model.outputCost}/1K out
                        </p>
                      </div>
                      <span className={`font-bold text-lg ${model.text}`}>
                        ${cost.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Big Savings Card */}
            <div className="glass-card rounded-xl p-6 gradient-border">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Potential Savings</p>
                  <p className="text-4xl font-bold gradient-text mt-1">
                    {savingsPercent.toFixed(0)}%
                  </p>
                </div>
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center">
                  <Percent className="w-6 h-6 text-purple-400" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Daily", value: savings },
                  { label: "Monthly", value: monthlySavings },
                  { label: "Yearly", value: yearlySavings },
                ].map((period) => (
                  <div key={period.label} className="text-center">
                    <p className="text-xs text-muted-foreground">{period.label}</p>
                    <p className="text-lg font-bold">
                      ${period.value.toFixed(0)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Optimized Prompt Stats */}
            {useOptimization && (
              <div className="glass-card rounded-xl p-4 flex items-center gap-3">
                <ArrowRight className="w-5 h-5 text-purple-400 shrink-0" />
                <p className="text-sm text-muted-foreground">
                  INFERRA reduces your prompt from{" "}
                  <span className="text-foreground font-medium">
                    {avgTokens.toLocaleString()}
                  </span>{" "}
                  to{" "}
                  <span className="text-foreground font-medium">
                    {Math.round(avgTokens * 0.4).toLocaleString()}
                  </span>{" "}
                  tokens — a{" "}
                  <span className="text-emerald-400 font-medium">60%</span>{" "}
                  reduction without quality loss.
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
