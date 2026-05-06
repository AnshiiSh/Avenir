"use client";

import { useState, useEffect } from "react";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");

export default function SimpleApiTest() {
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    testConnection();
  }, []);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testConnection = async () => {
    addLog("Starting connection test...");
    
    // Test 1: Direct fetch to health endpoint
    try {
      addLog(`Testing direct fetch to ${API_BASE}/health...`);
      const response = await fetch(`${API_BASE}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        mode: 'cors'
      });
      
      addLog(`Health response status: ${response.status}`);
      
      if (response.ok) {
        const data = await response.json();
        addLog(`Health response data: ${JSON.stringify(data)}`);
      } else {
        addLog(`Health response error: ${response.statusText}`);
      }
    } catch (error) {
      addLog(`Health fetch failed: ${error}`);
    }

    // Test 2: Direct fetch to skill demands endpoint
    try {
      addLog(`Testing direct fetch to ${API_BASE}/data/skill-demands...`);
      const response = await fetch(`${API_BASE}/data/skill-demands`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        mode: 'cors'
      });
      
      addLog(`Skill demands response status: ${response.status}`);
      
      if (response.ok) {
        const data = await response.json();
        addLog(`Skill demands response data: ${JSON.stringify(data).slice(0, 100)}...`);
      } else {
        addLog(`Skill demands response error: ${response.statusText}`);
      }
    } catch (error) {
      addLog(`Skill demands fetch failed: ${error}`);
    }

    // Test 3: Check what window.location shows
    addLog(`Current page: ${window.location.href}`);
    addLog(`Current protocol: ${window.location.protocol}`);
  };

  return (
    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg max-w-2xl mx-auto mt-4">
      <h3 className="text-lg font-semibold mb-2">Simple API Connection Test</h3>
      
      <div className="bg-black text-green-400 p-3 rounded font-mono text-xs max-h-64 overflow-y-auto">
        {logs.map((log, index) => (
          <div key={index}>{log}</div>
        ))}
      </div>

      <button
        onClick={testConnection}
        className="mt-3 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
      >
        Test Again
      </button>
    </div>
  );
}
