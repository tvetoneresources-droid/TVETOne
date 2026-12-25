
"use client";

import { useEffect, useState } from "react";

export default function SupabaseTest() {
  const [status, setStatus] = useState("Testing connection...");

  useEffect(() => {
    async function testConnection() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/health`,
          {
            headers: {
              apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            },
          }
        );

        if (response.ok) {
          setStatus("Connected successfully to Supabase!");
        } else {
          setStatus(`Connection returned status: ${response.status}`);
        }
      } catch {
        setStatus("Connection failed. Check your settings.");
      }
    }

    testConnection();
  }, []);

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-lg p-8 text-center">
        <h1 className="text-2xl font-bold text-blue-950">
          TVETOne Supabase Test
        </h1>
        <p className="mt-4 text-slate-600">{status}</p>
      </div>
    </main>
  );
}
