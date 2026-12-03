"use client";

import React from "react";

export function WorkingStatusBadge({
  workingStatus,
  isCurrentProject,
  showActive = false,
}: {
  workingStatus?: string | null;
  isCurrentProject?: boolean;
  showActive?: boolean;
}) {
  const normalized = workingStatus ? String(workingStatus).toUpperCase() : "";

  if (normalized === "RESIGNED") {
    return (
      <span
        className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20 shrink-0"
        title="Nhân sự đã nghỉ việc nhưng vẫn có lịch sử công tác tại dự án này"
      >
        Đã nghỉ việc
      </span>
    );
  }

  if (normalized === "TRANSFERRED" || isCurrentProject === false) {
    return (
      <span
        className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20 shrink-0"
        title="Nhân sự đã điều chuyển sang dự án khác nhưng vẫn có lịch sử công tác tại dự án này"
      >
        Đã chuyển dự án
      </span>
    );
  }

  if (showActive && normalized === "ACTIVE") {
    return (
      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 shrink-0">
        Đang làm việc
      </span>
    );
  }

  return null;
}
