"use client";

import { useState, useEffect } from "react";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");

export default function ConnectionStatus() {
  const [status, setStatus] = useState("Testing...");
  const [apiBase, setApiBase] = useState("");

  useEffect(() => {
    testConnection();
  }, []);

  const testConnection = async () => {
    try {
      setApiBase(API_BASE);
      
      setStatus("Testing health endpoint...");
      
      const response = await fetch(`${API_BASE}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        mode: 'cors'
      });
      
      if (response.ok) {
        const data = await response.json();
        setStatus(`✅ Connected! Status: ${data.status}`);
      } else {
        setStatus(`❌ Failed: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      setStatus(`❌ Error: ${error}`);
    }
  };

  return (
    <div className="p-4 bg-green-50 border border-green-200 rounded-lg max-w-md mx-auto mt-4">
      <h3 className="text-lg font-semibold mb-2">🔌 API Connection Status</h3>
      
      <div className="mb-3">
        <p className="text-sm text-gray-600">API Base: <code className="bg-gray-100 px-2 py-1 rounded">{apiBase}</code></p>
      </div>
      
      <div className="mb-3">
        <p className="text-sm font-medium">Status: <span className={`font-bold ${status.includes('✅') ? 'text-green-600' : 'text-red-600'}`}>{status}</span></p>
      </div>

      <button
        onClick={testConnection}
        className="px-3 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700"
      >
        Test Again
      </button>
    </div>
  );
}
