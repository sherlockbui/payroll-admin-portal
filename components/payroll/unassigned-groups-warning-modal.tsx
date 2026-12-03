"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button, Modal } from "@/components/ui";
import { WorkingStatusBadge } from "@/components/policies/working-status-badge";
import type { UnassignedGroupEmployee } from "@/lib/payroll-types";

export function UnassignedGroupsWarningModal({
  open,
  onOpenChange,
  unassignedCount,
  unassignedEmployees,
  isCalculating = false,
  onConfirmCalculate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  unassignedCount: number;
  unassignedEmployees: UnassignedGroupEmployee[];
  isCalculating?: boolean;
  onConfirmCalculate: () => void;
}) {
  const count = unassignedCount || unassignedEmployees.length;

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!isCalculating) onOpenChange(next);
      }}
      title="Phát hiện nhân viên chưa phân nhóm lao động"
      description="Một số nhân viên trong bảng công chưa được gán vào nhóm lao động của dự án."
      size="md"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2 w-full">
          <Button
            variant="secondary"
            disabled={isCalculating}
            onClick={() => onOpenChange(false)}
          >
            Đóng
          </Button>
          <Button
            variant="primary"
            disabled={isCalculating}
            onClick={onConfirmCalculate}
            className="gap-1.5"
          >
            <RefreshCw className={isCalculating ? "spin w-4 h-4" : "w-4 h-4"} />
            {isCalculating ? "Đang tính lương..." : "Vẫn tính lương"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3 text-xs">
        <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1 leading-relaxed">
            <p className="font-semibold">
              Có <strong>{count}</strong> nhân viên chưa được phân nhóm lao động trong dự án.
            </p>
            <p className="text-[11.5px] opacity-90">
              Vui lòng phân nhóm trước khi tính lương để áp dụng đúng đơn giá. Nếu bạn chọn tiếp tục, hệ thống vẫn ghi nhận các nhân viên này lên bảng lương với bộ phận{" "}
              <strong className="font-mono">CHƯA PHÂN NHÓM</strong> và toàn bộ khoản lương = <strong>0</strong>.
            </p>
          </div>
        </div>

        {unassignedEmployees.length > 0 && (
          <div className="rounded-xl border border-border/80 bg-card overflow-hidden">
            <div className="px-3 py-2 bg-secondary/60 border-b border-border/60 flex items-center justify-between text-[11px] font-bold text-muted uppercase tracking-wider">
              <span>Danh sách nhân viên chưa phân nhóm</span>
              <span className="font-mono">{unassignedEmployees.length} NV</span>
            </div>
            <div className="max-h-56 overflow-y-auto divide-y divide-border/50">
              {unassignedEmployees.map((emp) => (
                <div
                  key={emp.employeeCode}
                  className="px-3 py-2 flex items-center justify-between gap-2 hover:bg-secondary/30"
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-secondary text-foreground shrink-0">
                      {emp.employeeCode}
                    </span>
                    <span className="font-medium text-foreground truncate">
                      {emp.fullName}
                    </span>
                  </div>
                  <WorkingStatusBadge workingStatus={emp.workingStatus} showActive />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
