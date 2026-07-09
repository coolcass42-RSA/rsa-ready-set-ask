"use client";

import React, { useEffect, useState } from "react";

type CheckIn = {
  id: string;
  studentName: string;
  lastCheckIn: string;
  mood: string;
  status: string;
  trend: string;
  updatedAt: number;
};

export default function TeacherPage() {
  const [checkins, setCheckins] = useState<CheckIn[]>([]);
  const [filter, setFilter] = useState<
  "All" | "Needs Follow-Up" | "Requested Help" | "Working" | "Flagged" | "Check In Now"
>("All");

const [search, setSearch] = useState("");
const [sort, setSort] = useState<"Name" | "Recent Activity">("Name");

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/checkins", { cache: "no-store" });
      const data = await res.json();
      console.log("API response:", data);
      setCheckins(data);
    }

    load();
  }, []);

  async function updateCheckin(id: string, patch: any) {
  console.log("CLICKED:", id, patch);

  const r1 = await fetch("/api/checkins", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, patch }),
  });

  console.log("POST status:", r1.status);
  const postJson = await r1.json().catch(() => null);
  console.log("POST json:", postJson);

  const res = await fetch("/api/checkins", { cache: "no-store" });
  const data = await res.json();
  console.log("RELOAD:", data);

  setCheckins(data);
}
const counts = {
  total: checkins.length,
  needs: checkins.filter((c) => c.trend === "Needs Follow-Up").length,
  flagged: checkins.filter((c) => c.status === "Flagged").length,
};

const filtered = checkins
  .filter((c) => {
    if (filter === "All") return true;
    if (filter === "Needs Follow-Up") return c.trend === "Needs Follow-Up";
    return c.status === filter;
  })
  .filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.studentName.toLowerCase().includes(q) ||
      c.lastCheckIn.toLowerCase().includes(q)
    );
  })
  
  .sort((a, b) => {
  return a.studentName.localeCompare(b.studentName);
});
  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 36, fontWeight: 800, textAlign: "center" }}>
        RSA Teacher Dashboard
        <div className="mx-auto max-w-3xl px-4">
  {/* Top summary */}
  <div className="mt-6 rounded-xl border bg-white p-4 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="text-sm text-gray-600">
        <span className="font-semibold text-gray-900">{counts.total}</span> students •{" "}
        <span className="font-semibold text-gray-900">{counts.needs}</span> need follow-up •{" "}
        <span className="font-semibold text-gray-900">{counts.flagged}</span> flagged
      </div>

      <div className="flex items-center gap-2">
        <input
          className="w-56 rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gray-200"
          placeholder="Search student or check-in..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="rounded-lg border px-3 py-2 text-sm"
          value={sort}
          onChange={(e) => setSort(e.target.value as any)}
        >
          <option>Newest</option>
          <option>Name</option>
        </select>
      </div>
    </div>

    {/* Filter pills */}
    <div className="mt-3 flex flex-wrap gap-2">
      {[
        "All",
        "Needs Follow-Up",
        "Requested Help",
        "Check In Now",
        "Working",
        "Flagged",
      ].map((label) => (
        <button
          key={label}
          onClick={() => setFilter(label as any)}
          className={[
            "rounded-full border px-3 py-1.5 text-sm",
            filter === label
              ? "bg-gray-900 text-white"
              : "bg-white text-gray-700 hover:bg-gray-50",
          ].join(" ")}
        >
          {label}
        </button>
      ))}
    </div>
  </div>
</div>
      </h1>

      
<div style={{ marginTop: 40 }}>
  {checkins.length === 0 ? (
    <div>No checkins yet.</div>
  ) : (
    filtered.map((c) => (
      <div
        key={c.id}
        style={{
          border: "1px solid rgba (0,0,0,0.1)",
          borderRadius: 12,
          padding: 16,
          marginBottom: 16,
        }}
      >
        <div style={{ fontWeight: 700 }}>{c.studentName}</div>
        <div>{c.lastCheckIn}</div>

        <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
          <StatusBadge status={c.status} />
          <TrendBadge trend={c.trend} />
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button
            type="button"
            style={{
              padding: "6px 12px",
              borderRadius: 8,
              border: "1px solid #d1d5db",
              backgroundColor: "#111827",
              color: "white",
              fontSize: 13,
              cursor: "pointer",
            }}
            onClick={() =>
              updateCheckin(c.id, {
                status: "Check In Now",
                trend: "Needs Follow-Up",
              })
            }
          >
            Check In Now
          </button>

          <button
            type="button"
            style={{
              padding: "6px 12px",
              borderRadius: 8,
              border: "1px solid #d1d5db",
              backgroundColor: "#f9fafb",
              fontSize: 13,
              cursor: "pointer",
            }}
            onClick={() =>
              updateCheckin(c.id, {
                status: "Working",
                trend: "Stable",
              })
            }
          >
            Give 10 Min
          </button>

          <button
            type="button"
            style={{
              padding: "6px 12px",
              borderRadius: 8,
              border: "1px solid #fecaca",
              backgroundColor: "#fee2e2",
              color: "#b91c1c",
              fontSize: 13,
              cursor: "pointer",
            }}
            onClick={() =>
              updateCheckin(c.id, {
                status: "Flagged",
                trend: "Needs Follow-Up",
              })
            }
          >
            Flag
          </button>
        </div>
      </div>
    ))
  )}
</div>
</main>
);
}
function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, React.CSSProperties> = {
    "Check In Now": {
      backgroundColor: "#dbeafe",
      color: "#1d4ed8",
      border: "1px solid #93c5fd",
    },
    "Requested Help": {
      backgroundColor: "#fef3c7",
      color: "#b45309",
      border: "1px solid #fcd34d",
    },
    "Working": {
      backgroundColor: "#e5e7eb",
      color: "#374151",
      border: "1px solid #d1d5db",
    },
    "Flagged": {
      backgroundColor: "#fee2e2",
      color: "#b91c1c",
      border: "1px solid #fca5a5",
    },
  };

  return (
    <span
      style={{
        display: "inline-block",
        padding: "4px 10px",
        borderRadius: "999px",
        fontSize: "13px",
        fontWeight: 600,
        ...styles[status],
      }}
    >
      {status}
    </span>
  );
}

function TrendBadge({ trend }: { trend: string }) {
  const styles: Record<string, React.CSSProperties> = {
    "Improving": {
      backgroundColor: "#dcfce7",
      color: "#166534",
      border: "1px solid #86efac",
    },
    "Stable": {
      backgroundColor: "#f3f4f6",
      color: "#374151",
      border: "1px solid #d1d5db",
    },
    "Needs Follow-Up": {
      backgroundColor: "#fef3c7",
      color: "#b45309",
      border: "1px solid #fcd34d",
    },
  };

  return (
    <span
      style={{
        display: "inline-block",
        padding: "4px 10px",
        borderRadius: "999px",
        fontSize: "13px",
        fontWeight: 600,
        ...styles[trend],
      }}
    >
      {trend}
    </span>
  );
}