"use client";

import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { getSkillDemands } from "@/lib/api";

export default function DemandChart() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const skillDemands = await getSkillDemands();
        setData(skillDemands);
      } catch (error) {
        console.error("Failed to load skill demands:", error);
        // Fallback to empty data
        setData([]);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="h-80 w-full flex items-center justify-center">
        <div className="text-gray-500">Loading skill demand data...</div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="h-80 w-full flex items-center justify-center">
        <div className="text-gray-500">No skill demand data available</div>
      </div>
    );
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer>
        <BarChart data={data}>
          <XAxis dataKey="skill" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="startups" fill="#1d4ed8" />
          <Bar dataKey="companies" fill="#06b6d4" />
          <Bar dataKey="mncs" fill="#0f766e" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}