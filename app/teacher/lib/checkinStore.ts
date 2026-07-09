// lib/checkinStore.ts
export type CheckIn = {
  id: string;
  studentName: string;
  lastCheckIn: string;
  mood: string;
  status: "Working" | "Requested Help" | "Check In Later";
  trend: "Improving" | "Stable" | "Needs Follow-Up";
  updatedAt: number;
};

// In-memory store (demo). Resets when server restarts.
let checkins: CheckIn[] = [
  {
    id: "1",
    studentName: "Jordan M.",
    lastCheckIn: "Confused about solving systems of equations",
    mood: "Frustrated",
    status: "Working",
    trend: "Improving",
    updatedAt: Date.now(),
  },
  {
    id: "2",
    studentName: "Aaliyah R.",
    lastCheckIn: "Unsure how to start essay introduction",
    mood: "Stuck",
    status: "Requested Help",
    trend: "Needs Follow-Up",
    updatedAt: Date.now(),
  },
];

export function getCheckins() {
  // newest first
  return [...checkins].sort((a, b) => b.updatedAt - a.updatedAt);
}

export function addOrUpdateCheckin(newItem: CheckIn) {
  const idx = checkins.findIndex((c) => c.id === newItem.id);

  if (idx >= 0) checkins[idx] = newItem;
  else checkins.unshift(newItem);

  return newItem;
}
