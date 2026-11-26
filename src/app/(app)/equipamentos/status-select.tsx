"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";

export default function StatusSelect({ id, value, options, action }: { id: number; value: string; options: [string, string][]; action: (id: number, s: string) => Promise<void> }) {
  const [busy, start] = useTransition();
  const router = useRouter();
  return (
    <select disabled={busy} defaultValue={value} onChange={(e) => { const v = e.target.value; start(async () => { await action(id, v); router.refresh(); }); }} className="inp !py-1 !w-40 text-sm">
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
}
