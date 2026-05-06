"use client";

import { useState, useEffect } from "react";
import { getSkillDemands } from "@/lib/api";

export default function ApiTest() {
  const [status, setStatus] = useState("Loading...");
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    testApi();
  }, []);

  const testApi = async () => {
    try {
      setStatus("Testing API connection...");
      console.log("Starting API test...");
      
      const result = await getSkillDemands();
      console.log("API test result:", result);
      
      setData(result);
      setStatus("Success!");
      setError(null);
    } catch (err) {
      console.error("API test failed:", err);
      setStatus("Failed");
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  };

  return (
    <div className="p-8 bg-white rounded-lg shadow-md max-w-2xl mx-auto mt-8">
      <h2 className="text-2xl font-bold mb-4">API Connection Test</h2>
      
      <div className="mb-4">
        <p className="text-sm text-gray-600">Status: <span className={`font-semibold ${status === 'Success!' ? 'text-green-600' : status === 'Failed' ? 'text-red-600' : 'text-blue-600'}`}>{status}</span></p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          <p className="text-sm"><strong>Error:</strong> {error}</p>
        </div>
      )}

      {data && (
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">Data Received:</h3>
          <div className="bg-gray-100 p-3 rounded text-sm">
            <p>Found {data.length} skill demands</p>
            <ul className="mt-2 space-y-1">
              {data.slice(0, 3).map((item: any) => (
                <li key={item.id}>• {item.skill}: {item.startups}/{item.companies}/{item.mncs}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <button
        onClick={testApi}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
      >
        Test Again
      </button>
    </div>
  );
}
