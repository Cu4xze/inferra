"use client";

import React from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Activity,
  DollarSign,
  Zap,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Users,
  Shield,
} from "lucide-react";

const stats = [
  {
    title: "Total Requests",
    value: "847,293",
    change: "+12.5%",
    trend: "up",
    icon: Activity,
    color: "from-blue-500/20 to-indigo-600/20",
    accent: "text-blue-400",
  },
  {
    title: "Total Spend",
    value: "$12,847",
    change: "-8.3%",
    trend: "down",
    icon: DollarSign,
    color: "from-emerald-500/20 to-teal-600/20",
    accent: "text-emerald-400",
  },
  {
    title: "Avg. Cost/Request",
    value: "$0.015",
    change: "-32.1%",
    trend: "down",
    icon: TrendingDown,
    color: "from-purple-500/20 to-violet-600/20",
    accent: "text-purple-400",
  },
  {
    title: "Tokens Saved",
    value: "84.2M",
    change: "+18.2%",
    trend: "up",
    icon: Zap,
    color: "from-orange-500/20 to-amber-600/20",
    accent: "text-orange-400",
  },
];

const recentActivity = [
  {
    action: "Prompt optimized",
    detail: "GPT-4o → DeepSeek (76% savings)",
    time: "2 min ago",
    status: "success",
  },
  {
    action: "Security alert",
    detail: "Prompt injection detected & blocked",
    time: "15 min ago",
    status: "warning",
  },
  {
    action: "Budget threshold",
    detail: "Engineering team at 85% monthly budget",
    time: "1 hour ago",
    status: "warning",
  },
  {
    action: "Model routed",
    detail: "Claude 3.5 Sonnet → Gemini 1.5 Flash",
    time: "2 hours ago",
    status: "success",
  },
  {
    action: "Governance policy",
    detail: "New PII redaction rule applied",
    time: "3 hours ago",
    status: "success",
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Command Center</h1>
        <p className="text-muted-foreground">
          Real-time overview of your AI operations and savings.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="glass-card border-0">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}
                    >
                      <Icon className={`w-5 h-5 ${stat.accent}`} />
                    </div>
                    <Badge
                      variant={
                        stat.trend === "up" ? "success" : "secondary"
                      }
                      className="flex items-center gap-0.5"
                    >
                      {stat.trend === "up" ? (
                        <ArrowUpRight className="w-3 h-3" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3" />
                      )}
                      {stat.change}
                    </Badge>
                  </div>
                  <p className="text-2xl font-bold mb-1">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.title}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Savings Overview */}
        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-purple-400" />
              Savings Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  label: "Prompt Optimization",
                  saved: "$4,230",
                  percent: 38,
                  color: "bg-purple-500",
                },
                {
                  label: "Smart Routing",
                  saved: "$3,870",
                  percent: 34,
                  color: "bg-blue-500",
                },
                {
                  label: "Cache Hits",
                  saved: "$1,940",
                  percent: 17,
                  color: "bg-emerald-500",
                },
                {
                  label: "Model Switching",
                  saved: "$1,250",
                  percent: 11,
                  color: "bg-orange-500",
                },
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{item.label}</span>
                    <span className="font-medium">{item.saved}</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all`}
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t border-border flex justify-between items-center">
                <span className="text-sm font-semibold">Total Saved</span>
                <span className="text-lg font-bold gradient-text">$11,290</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-400" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivity.map((activity, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-2 rounded-lg hover:bg-secondary/50 transition-colors"
                >
                  <div
                    className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                      activity.status === "success"
                        ? "bg-emerald-400"
                        : "bg-orange-400"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.detail}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {activity.time}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats Row */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          {
            icon: Sparkles,
            label: "Active Optimizations",
            value: "1,247",
            color: "text-purple-400",
          },
          {
            icon: Shield,
            label: "Threats Blocked",
            value: "342",
            color: "text-emerald-400",
          },
          {
            icon: Users,
            label: "Active Teams",
            value: "12",
            color: "text-blue-400",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="glass-card border-0">
              <CardContent className="p-4 flex items-center gap-4">
                <Icon className={`w-8 h-8 ${item.color}`} />
                <div>
                  <p className="text-xl font-bold">{item.value}</p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
