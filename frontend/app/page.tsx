"use client";

import { useState, useEffect } from "react";
type Application = {
  id: string;
  company: string;
  jobTitle: string;
  applicationDate: string;
  status: string;
  applicationUrl?: string | null;
};

import AuthForm from "./components/AuthForm";
import Analytics from "./components/Analytics";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function Home() {
  const [token, setToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const savedToken = sessionStorage.getItem("interntrack_token");
    setToken(savedToken);
    setAuthReady(true);
  }, []);

  function handleLogin(newToken: string) {
    sessionStorage.setItem("interntrack_token", newToken);
    setToken(newToken);
  }

  function handleLogout() {
    sessionStorage.removeItem("interntrack_token");
    setToken(null);
    setApplications([]);
    setError("");
    resetForm();
  }
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [applicationDate, setApplicationDate] = useState("");
  const [status, setStatus] = useState("Applied");
  const [applicationUrl, setApplicationUrl] = useState("");
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();

    async function fetchApplications() {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/applications`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) return;

        if (response.status === 401) {
          sessionStorage.removeItem("interntrack_token");
          setToken(null);
          setApplications([]);
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to fetch applications");
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setApplications(data);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Unable to retrieve applications.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchApplications();

    return () => controller.abort();
  }, [token]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("Newest");
  const stats = [
    {
      label: "Total Applications",
      value: applications.length,
    },
    {
      label: "Interviews",
      value: applications.filter(
        (app) => app.status === "Interview"
      ).length,
    },
    {
      label: "Offers",
      value: applications.filter(
        (app) => app.status === "Offer"
      ).length,
    },
    {
      label: "Rejections",
      value: applications.filter(
        (app) => app.status === "Rejected"
      ).length,
    },
  ];

  const filteredApplications = applications
    .filter((app) => {
      const query = searchQuery.toLowerCase().trim();

      const matchesSearch =
        app.company.toLowerCase().includes(query) ||
        app.jobTitle.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || app.status === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortOrder === "Newest") {
        return b.applicationDate.localeCompare(a.applicationDate);
      }

      if (sortOrder === "Oldest") {
        return a.applicationDate.localeCompare(b.applicationDate);
      }

      return a.company.localeCompare(b.company);
    });

  async function handleDelete(id: string) {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/applications/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to delete application");
      }

      setApplications((prev) =>
        prev.filter((app) => app.id !== id)
      );
    } catch {
      setError("Failed to delete application. Please try again.");
    }
  }

  function handleEdit(application: Application) {
    setEditingId(application.id);
    setCompany(application.company);
    setJobTitle(application.jobTitle);
    setApplicationDate(application.applicationDate);
    setStatus(application.status);
    setApplicationUrl(application.applicationUrl ?? "");
    setIsFormOpen(true);
  }

  function resetForm() {
    setCompany("");
    setJobTitle("");
    setApplicationDate("");
    setStatus("Applied");
    setApplicationUrl("");
    setEditingId(null);
    setIsFormOpen(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!company.trim() || !jobTitle.trim() || !applicationDate) {
      return;
    }

    const applicationData = {
      company: company.trim(),
      jobTitle: jobTitle.trim(),
      applicationDate,
      status,
      applicationUrl: applicationUrl.trim() || null,
    };

    try {
      setError("");

      const response = await fetch(
        editingId
          ? `${API_URL}/applications/${editingId}`
          : `${API_URL}/applications`,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(applicationData),
        }
      );

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to save application");
      }

      const savedApplication = await response.json();

      if (editingId) {
        setApplications((prev) =>
          prev.map((app) =>
            app.id === editingId ? savedApplication : app
          )
        );
      } else {
        setApplications((prev) => [...prev, savedApplication]);
      }

      resetForm();
    } catch {
      setError("Failed to save application. Please try again.");
    }
  }

  if (!authReady) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading InternTrack...
      </main>
    );
  }

  if (!token) {
    return <AuthForm onLogin={handleLogin} />;
  }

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

        <Analytics applications={applications} />

        <section className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              Recent Applications
            </h2>


            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setIsFormOpen(true)}
                className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500"
              >
                + Add Application
              </button>

              <button
                onClick={handleLogout}
                className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 font-medium text-white hover:bg-slate-700"
              >
                Logout
              </button>
            </div>

          </div>

          <div className="mb-6 flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Search companies or job titles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-w-[200px] flex-1 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white"
            >
              <option value="All">All Statuses</option>
              <option>Applied</option>
              <option>Online Assessment</option>
              <option>Interview</option>
              <option>Offer</option>
              <option>Rejected</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white"
            >
              <option value="Newest">Newest First</option>
              <option value="Oldest">Oldest First</option>
              <option value="Alphabetical">Company A-Z</option>
            </select>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400"
            >
              {error}
            </div>
          )}

          {isLoading ? (
            <p className="py-8 text-center text-slate-400">
              Loading applications...
            </p>
          ) : filteredApplications.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-700 py-12 text-center">
              <p className="text-slate-400">
                {applications.length === 0
                  ? "No applications yet."
                  : "No matching applications found."}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Your internship applications will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredApplications.map((application) => (
                <div
                  key={application.id}
                  className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-800 p-4"
                >
                  <div>
                    <h3 className="font-semibold">
                      {application.company}
                    </h3>
                    <p className="text-sm text-slate-400">
                      {application.jobTitle}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Applied: {application.applicationDate}
                    </p>
                    {application.applicationUrl &&
                      /^https?:\/\//i.test(application.applicationUrl) && (
                        <a
                          href={application.applicationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-block text-sm text-indigo-400 hover:text-indigo-300 hover:underline"
                        >
                          View Application ↗
                        </a>
                      )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-sm text-indigo-300">
                      {application.status}
                    </span>

                    <button
                      onClick={() => handleEdit(application)}
                      className="rounded-lg bg-blue-500/10 px-3 py-2 text-sm text-blue-400 hover:bg-blue-500/20"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(application.id)}
                      className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400 hover:bg-red-500/20"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6">
            <h2 className="mb-6 text-xl font-semibold">
              {editingId ? "Edit Application" : "Add Application"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-slate-300">
                  Company Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Amazon"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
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
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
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
                  value={applicationDate}
                  onChange={(e) => setApplicationDate(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm text-slate-300">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white"
                >
                  <option>Applied</option>
                  <option>Online Assessment</option>
                  <option>Interview</option>
                  <option>Offer</option>
                  <option>Rejected</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="applicationUrl"
                  className="mb-1 block text-sm text-slate-300"
                >
                  Application Portal URL (Optional)
                </label>
                <input
                  id="applicationUrl"
                  type="url"
                  placeholder="https://company.com/careers"
                  value={applicationUrl}
                  onChange={(e) => setApplicationUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-medium text-white hover:bg-indigo-500"
              >
                {editingId ? "Save Changes" : "Submit Application"}
              </button>
            </form>

            <button
              onClick={resetForm}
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
