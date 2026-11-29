"use client";

import { useState } from "react";

const stats = [
  { label: "Total Applications", value: 0 },
  { label: "Interviews", value: 0 },
  { label: "Offers", value: 0 },
  { label: "Rejections", value: 0 },
];

export default function Home() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-4xl font-bold">
          InternTrack
        </h1>

        <p className="mt-4 text-slate-400">
          Your personal internship application tracker.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <p className="text-sm text-slate-400">
                {stat.label}
              </p>
              <h2 className="mt-3 text-3xl font-bold">
                {stat.value}
              </h2>
            </div>
          ))}
        </div>
         
<section className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-6">
  <div className="mb-6 flex items-center justify-between">
    <h2 className="text-xl font-semibold">
      Recent Applications
    </h2>

    
<button
  onClick={() => setIsFormOpen(true)}
  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
>
  + Add Application
</button>

  </div>

  <div className="rounded-lg border border-dashed border-slate-700 py-12 text-center">
    <p className="text-slate-400">
      No applications yet.
    </p>
    <p className="mt-2 text-sm text-slate-500">
      Your internship applications will appear here.
    </p>
  </div>
</section>
      </div>
    {isFormOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
    <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6">
      <h2 className="mb-6 text-xl font-semibold">
        Add Application
      </h2>

      <form className="space-y-4">
  <div>
    <label className="mb-1 block text-sm text-slate-300">
      Company Name
    </label>
    <input
      type="text"
      placeholder="e.g. Amazon"
      required
      className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white"
    />
  </div>

  <div>
    <label className="mb-1 block text-sm text-slate-300">
      Job Title
    </label>
    <input
      type="text"
      placeholder="e.g. Software Engineer Intern"
      required
      className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white"
    />
  </div>

  <div>
    <label className="mb-1 block text-sm text-slate-300">
      Application Date
    </label>
    <input
      type="date"
      required
      className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white"
    />
  </div>

  <div>
    <label className="mb-1 block text-sm text-slate-300">
      Status
    </label>
    <select className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white">
      <option>Applied</option>
      <option>Online Assessment</option>
      <option>Interview</option>
      <option>Offer</option>
      <option>Rejected</option>
    </select>
  </div>
</form>

      <button
        onClick={() => setIsFormOpen(false)}
        className="mt-6 rounded-lg bg-slate-700 px-4 py-2 text-white hover:bg-slate-600"
      >
        Cancel
      </button>
    </div>
  </div>
)}
    </main>
  );
}
