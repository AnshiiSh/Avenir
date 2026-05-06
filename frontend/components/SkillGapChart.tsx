"use client";

import { SkillGapAnalysis } from "@/lib/types";

interface SkillGapChartProps {
  analysis: SkillGapAnalysis;
}

export default function SkillGapChart({ analysis }: SkillGapChartProps) {
  const getGapWidth = (gapLevel: number) => {
    return `${gapLevel * 25}%`; // 0%, 25%, 50%, 75%
  };

  const getGapColor = (gapLevel: number) => {
    if (gapLevel >= 3) return "bg-red-500";
    if (gapLevel >= 2) return "bg-amber-500";
    return "bg-green-500";
  };

  const highPriorityGaps = analysis.skill_gaps.filter(gap => gap.priority === "high");
  const mediumPriorityGaps = analysis.skill_gaps.filter(gap => gap.priority === "medium");
  const lowPriorityGaps = analysis.skill_gaps.filter(gap => gap.priority === "low");

  return (
    <div className="space-y-6">
      {/* Overall Readiness */}
      <div className="text-center">
        <div className="text-3xl font-bold text-slate-900 mb-2">
          {analysis.overall_readiness_score}% Ready
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
          <div 
            className="bg-gradient-to-r from-red-500 via-amber-500 to-green-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${analysis.overall_readiness_score}%` }}
          />
        </div>
        <p className="text-sm text-slate-600">
          for {analysis.target_role} role
        </p>
      </div>

      {/* Priority Breakdown */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="text-center p-4 bg-red-50 rounded-lg">
          <div className="text-2xl font-bold text-red-600">{highPriorityGaps.length}</div>
          <div className="text-sm text-red-700">High Priority</div>
        </div>
        <div className="text-center p-4 bg-amber-50 rounded-lg">
          <div className="text-2xl font-bold text-amber-600">{mediumPriorityGaps.length}</div>
          <div className="text-sm text-amber-700">Medium Priority</div>
        </div>
        <div className="text-center p-4 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{lowPriorityGaps.length}</div>
          <div className="text-sm text-green-700">Low Priority</div>
        </div>
      </div>

      {/* Top Skill Gaps */}
      <div>
        <h4 className="text-sm font-semibold text-slate-700 mb-3">Top Skill Gaps</h4>
        <div className="space-y-2">
          {analysis.skill_gaps.slice(0, 5).map((gap, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="w-20 text-sm text-slate-600 truncate">
                {gap.skill_name}
              </div>
              <div className="flex-1">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${getGapColor(gap.gap_level)}`}
                    style={{ width: getGapWidth(gap.gap_level) }}
                  />
                </div>
              </div>
              <div className="text-xs text-slate-500 w-12 text-right">
                {gap.gap_level}/3
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="text-sm font-semibold text-blue-900 mb-2">Quick Start</h4>
        <p className="text-sm text-blue-700 mb-3">
          Focus on high-priority skills first for maximum impact
        </p>
        {highPriorityGaps.length > 0 && (
          <div className="text-sm text-blue-800">
            <strong>Start with:</strong> {highPriorityGaps[0].skill_name}
            {highPriorityGaps[0].learning_resources.length > 0 && (
              <span className="block text-xs mt-1">
                📚 {highPriorityGaps[0].learning_resources[0]}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
