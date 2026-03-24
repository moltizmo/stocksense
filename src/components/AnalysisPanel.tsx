"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface AnalysisPanelProps {
  analysis: {
    correlation: string;
    patterns: string;
    outlook: string;
  } | null;
  loading: boolean;
}

const sections = [
  { key: "correlation" as const, title: "Correlation Analysis", icon: "🔗" },
  { key: "patterns" as const, title: "Patterns & Trends", icon: "📊" },
  { key: "outlook" as const, title: "Forward Outlook", icon: "🔭" },
];

export default function AnalysisPanel({
  analysis,
  loading,
}: AnalysisPanelProps) {
  if (!loading && !analysis) return null;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-white">
        AI Analysis
      </h2>
      <div className="grid grid-cols-1 gap-4">
        {sections.map((section) => (
          <Card
            key={section.key}
            className="bg-[#1e293b] border-slate-700 text-white"
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <span>{section.icon}</span>
                {section.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full bg-slate-600" />
                  <Skeleton className="h-4 w-5/6 bg-slate-600" />
                  <Skeleton className="h-4 w-4/6 bg-slate-600" />
                </div>
              ) : (
                <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {analysis?.[section.key] || "No data available"}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
