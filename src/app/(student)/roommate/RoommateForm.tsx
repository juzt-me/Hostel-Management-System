"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import toast from "react-hot-toast";

interface RoommateData {
  college?: string | null;
  department?: string | null;
  language?: string | null;
  foodPreference?: string | null;
  studySchedule?: string | null;
  sleepSchedule?: string | null;
}

export default function RoommateForm({ initialData }: { initialData: RoommateData | null }) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<RoommateData>(initialData ?? {});

  const set = (key: keyof RoommateData, val: string) => setData((d) => ({ ...d, [key]: val }));

  const save = async () => {
    setLoading(true);
    const res = await fetch("/api/roommate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setLoading(false);
    if (res.ok) toast.success("Preferences saved!");
    else toast.error("Failed to save");
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800 space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">College</label>
        <input value={data.college ?? ""} onChange={(e) => set("college", e.target.value)} placeholder="Your college" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700" />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Department</label>
        <input value={data.department ?? ""} onChange={(e) => set("department", e.target.value)} placeholder="e.g. Computer Science" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700" />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Food Preference</label>
        <select value={data.foodPreference ?? ""} onChange={(e) => set("foodPreference", e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700">
          <option value="">Select</option>
          <option value="VEG">Vegetarian</option>
          <option value="NON_VEG">Non-Vegetarian</option>
          <option value="BOTH">Both</option>
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Study Schedule</label>
        <select value={data.studySchedule ?? ""} onChange={(e) => set("studySchedule", e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700">
          <option value="">Select</option>
          <option value="EARLY_BIRD">Early Bird</option>
          <option value="NIGHT_OWL">Night Owl</option>
          <option value="FLEXIBLE">Flexible</option>
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Sleep Schedule</label>
        <select value={data.sleepSchedule ?? ""} onChange={(e) => set("sleepSchedule", e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700">
          <option value="">Select</option>
          <option value="EARLY">Sleep Early</option>
          <option value="LATE">Sleep Late</option>
          <option value="FLEXIBLE">Flexible</option>
        </select>
      </div>
      <Button onClick={save} loading={loading} className="w-full">Save Preferences</Button>
    </div>
  );
}
