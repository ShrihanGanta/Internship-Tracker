"use client";

import {
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

type Application = {
    id: string;
    company: string;
    jobTitle: string;
    applicationDate: string;
    status: string;
};

const COLORS = [
    "#6366f1",
    "#38bdf8",
    "#22c55e",
    "#ef4444",
    "#f59e0b",
];

export default function Analytics({
    applications,
}: {
    applications: Application[];
}) {
    const total = applications.length;

    const statusCounts = applications.reduce<Record<string, number>>(
        (acc, app) => {
            acc[app.status] = (acc[app.status] || 0) + 1;
            return acc;
        },
        {}
    );

    const statusData = Object.entries(statusCounts).map(
        ([name, value]) => ({ name, value })
    );

    const monthlyCounts = applications.reduce<Record<string, number>>(
        (acc, app) => {
            const month = app.applicationDate.slice(0, 7);
            acc[month] = (acc[month] || 0) + 1;
            return acc;
        },
        {}
    );

    const monthlyData = Object.entries(monthlyCounts)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, count]) => ({ month, count }));

    const interviewRate = total
        ? (((statusCounts["Interview"] || 0) +
            (statusCounts["Offer"] || 0)) / total) * 100
        : 0;

    const offerRate = total
        ? ((statusCounts["Offer"] || 0) / total) * 100
        : 0;

    return (
        <section className="my-8 space-y-4">
            <h2 className="text-xl font-bold text-white">
                Application Analytics
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-sm text-slate-400">
                        Interview / Offer Share
                    </p>
                    <p className="mt-2 text-3xl font-bold text-indigo-400">
                        {interviewRate.toFixed(1)}%
                    </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-sm text-slate-400">
                        Offer Rate
                    </p>
                    <p className="mt-2 text-3xl font-bold text-green-400">
                        {offerRate.toFixed(1)}%
                    </p>
                </div>
            </div>

            {total === 0 ? (
                <p className="text-slate-400">
                    Add applications to view your analytics.
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-5">
                        <h3 className="mb-4 font-semibold text-white">
                            Status Distribution
                        </h3>

                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={55}
                                    outerRadius={85}
                                    paddingAngle={4}
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell
                                            key={entry.name}
                                            fill={COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>

                        <div className="flex flex-wrap justify-center gap-4">
                            {statusData.map((entry, index) => (
                                <div
                                    key={entry.name}
                                    className="flex items-center gap-2 text-sm text-slate-300"
                                >
                                    <span
                                        className="h-3 w-3 rounded-full"
                                        style={{
                                            backgroundColor:
                                                COLORS[index % COLORS.length],
                                        }}
                                    />
                                    {entry.name}: {entry.value}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-5">
                        <h3 className="mb-4 font-semibold text-white">
                            Monthly Applications
                        </h3>

                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={monthlyData}>
                                <XAxis dataKey="month" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" allowDecimals={false} />
                                <Tooltip />
                                <Bar
                                    dataKey="count"
                                    name="Applications"
                                    fill="#6366f1"
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}
        </section>
    );
}