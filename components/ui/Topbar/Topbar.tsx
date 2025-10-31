"use client";

import Profile from "./TopbarComponents/Profile";

export default function Topbar() {
  return (
    <div className="h-[64px] w-full border-b border-r border-primary-border flex justify-between items-center px-6 bg-white">
      <h1 className="text-xl font-semibold text-gray-800">Admin Panel</h1>
      <div className="flex justify-end items-center gap-4">
        <Profile />
      </div>
    </div>
  );
}
