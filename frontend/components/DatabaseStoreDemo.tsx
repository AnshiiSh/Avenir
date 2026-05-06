"use client";

import { useState, useEffect } from "react";
import { getSkillDemands, getJobs, getUpgradeImpacts } from "@/lib/api";
import { useToast } from "@/components/Toast";

export default function DatabaseStoreDemo() {
  const toast = useToast();
  const [skillDemands, setSkillDemands] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [upgradeImpacts, setUpgradeImpacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load all data from database
      const [demands, jobList, impacts] = await Promise.all([
        getSkillDemands(),
        getJobs(),
        getUpgradeImpacts()
      ]);

      setSkillDemands(demands);
      setJobs(jobList);
      setUpgradeImpacts(impacts);
      
      toast.success(
        "Successfully loaded data from database!",
        "Data Store Connected"
      );
    } catch (error) {
      console.error("Failed to load data:", error);
      toast.error(
        "Failed to load data from database. Using fallback data.",
        "Database Error"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Database Store Demo</h1>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <p className="mt-4 text-gray-600">Loading data from database...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Database-Backed Data Store</h1>
          <p className="text-gray-600">Real-time data from Avenir database</p>
        </div>

        {/* Skill Demands Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Skill Demands</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Skill</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Startups</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Companies</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">MNCs</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {skillDemands.map((skill) => (
                  <tr key={skill.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{skill.skill}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{skill.startups}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{skill.companies}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{skill.mncs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Jobs Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Available Jobs</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {jobs.map((job) => (
              <div key={job.id} className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900">{job.title}</h3>
                <p className="text-sm text-gray-600 mb-2">{job.company_type}</p>
                {job.description && <p className="text-sm text-gray-500 mb-2">{job.description}</p>}
                <div className="flex flex-wrap gap-2">
                  {job.required_skills && JSON.parse(job.required_skills).map((skill: string, index: number) => (
                    <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upgrade Impacts Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Upgrade Impacts</h2>
          <div className="space-y-4">
            {upgradeImpacts.map((impact) => (
              <div key={impact.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">{impact.item}</h3>
                  {impact.description && <p className="text-sm text-gray-500">{impact.description}</p>}
                  {impact.category && (
                    <span className="inline-block px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded mt-2">
                      {impact.category}
                    </span>
                  )}
                </div>
                <div className="text-2xl font-bold text-indigo-600">{impact.impact}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-blue-800">Database Status</h3>
              <p className="text-sm text-blue-600">All data loaded successfully from database</p>
            </div>
            <button
              onClick={loadData}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Refresh Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
