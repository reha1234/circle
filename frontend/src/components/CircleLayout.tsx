// src/components/CircleLayout.tsx
import React from "react";

type Props = {
  left?: React.ReactNode;
  center?: React.ReactNode;
  right?: React.ReactNode;
};

export default function CircleLayout({ left, center, right }: Props) {
  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white">
      <div className="max-w-7xl mx-auto grid grid-cols-12 gap-6 px-4 py-6">
        <aside className="col-span-12 sm:col-span-3 lg:col-span-3">
          {left}
        </aside>

        <main className="col-span-12 sm:col-span-6 lg:col-span-6">
          {center}
        </main>

        <aside className="hidden lg:block lg:col-span-3">{right}</aside>
      </div>
    </div>
  );
}
