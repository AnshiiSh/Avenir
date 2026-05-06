"use client";

import { useState, useEffect } from "react";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");

export default function DirectApiTest() {
  const [result, setResult] = useState<string>("Loading...");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    testDirectFetch();
  }, []);

  const testDirectFetch = async () => {
    try {
      console.log(`Testing direct fetch to ${API_BASE}/health`);
      
      const response = await fetch(`${API_BASE}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors',
      });

      console.log('Direct fetch response:', response);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Direct fetch data:', data);
      
      setResult(`Success: ${JSON.stringify(data)}`);
      setError(null);
    } catch (err) {
      console.error('Direct fetch failed:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setResult('Failed');
    }
  };

  return (
    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg max-w-2xl mx-auto mt-4">
      <h3 className="text-lg font-semibold mb-2">Direct API Test</h3>
      <p className="text-sm text-gray-600 mb-2">Testing direct fetch to backend</p>
      
      <div className="mb-2">
        <p className="text-sm"><strong>Result:</strong> {result}</p>
      </div>

      {error && (
        <div className="mb-2 p-2 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
          <strong>Error:</strong> {error}
        </div>
      )}

      <button
        onClick={testDirectFetch}
        className="px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700"
      >
        Test Again
      </button>
    </div>
  );
}
