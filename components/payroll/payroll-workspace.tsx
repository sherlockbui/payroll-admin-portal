"use client";

import {
  Banknote,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  FileClock,
  FileSpreadsheet,
  Inbox,
  LockKeyhole,
  MessageSquareText,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useToast, useUserRole } from "@/components/providers";
import { getPayrollStatuses, getWorkflowStage, statusConfig } from "@/components/payroll/payroll-config";
import { Badge, Button, Modal, MonthPicker, ProjectSelect, StatusBadge, TablePaginationFooter } from "@/components/ui";
import { formatCurrency, formatDate, formatMonthYear } from "@/lib/utils";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { UnassignedGroupsWarningModal } from "@/components/payroll/unassigned-groups-warning-modal";
import { usePayrollPeriods, useSyncTimesheet, useCheckUnassignedGroups, useCalculatePayroll, useApprovedTimesheets, usePayrollProjects } from "@/lib/hooks/use-payroll";
import { PayrollApiError } from "@/lib/payroll-api";
import type { UnassignedGroupEmployee } from "@/lib/payroll-types";

const generationSteps = [
  "Kiểm tra trạng thái bảng công",
  "Đối chiếu Master Data nhân sự",
  "Tổng hợp chế độ lương và bảo hiểm",
  "Khởi tạo bảng lương dự thảo",
  "Hoàn tất quy trình tính toán",
];

export function PayrollWorkspacePage() {
  const [query, setQuery] = useState("");
  const [filterProject, setFilterProject] = useState("");
  const [selectedProjectItem, setSelectedProjectItem] = useState<any>(null);
  const [monthFilter, setMonthFilter] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [createOpen, setCreateOpen] = useState(false);
  const [createSheetId, setCreateSheetId] = useState<number | null>(null);

  const [generating, setGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStep, setGenerationStep] = useState(0);
  const [unassignedWarning, setUnassignedWarning] = useState<{
    open: boolean;
    periodId: number | null;
    count: number;
    employees: UnassignedGroupEmployee[];
  }>({ open: false, periodId: null, count: 0, employees: [] });

  const { notify } = useToast();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [year, month] = monthFilter ? monthFilter.split("-").map(Number) : [new Date().getFullYear(), new Date().getMonth() + 1];

  // Load Payroll Periods with backend search
  const { data: periodsData, isLoading: isLoadingPeriods } = usePayrollPeriods({
    month,
    year,
    projectId: filterProject ? Number(filterProject) : undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
    search: query.trim() || undefined,
    page,
    pageSize,
  });

  // Fetch project list to resolve project code & name for readonly display in modal
  const { data: allProjects } = usePayrollProjects();
  const selectedProject = useMemo(() => {
    if (!filterProject) return null;
    if (
      selectedProjectItem &&
      (String(selectedProjectItem.projectId) === String(filterProject) ||
        String(selectedProjectItem.id) === String(filterProject))
    ) {
      return selectedProjectItem;
    }
    const fromAll = allProjects?.find(
      (p) =>
        p.projectId === Number(filterProject) ||
        String(p.projectId) === String(filterProject) ||
        p.id === Number(filterProject) ||
        String(p.id) === String(filterProject)
    );
    if (fromAll) return fromAll;

    const fromPeriods = periodsData?.data?.find(
      (p) =>
        p.projectId === Number(filterProject) ||
        String(p.projectId) === String(filterProject)
    );
    if (fromPeriods) {
      return {
        id: fromPeriods.projectId,
        projectId: fromPeriods.projectId,
        projectCode: fromPeriods.projectCode,
        projectName: fromPeriods.projectName,
      };
    }
    return null;
  }, [allProjects, filterProject, selectedProjectItem, periodsData]);

  // Approved timesheets for Create Modal - lấy dự án + tháng ở ngoài bảng lương
  const { data: approvedTimesheets, isLoading: isLoadingApproved } = useApprovedTimesheets(
    {
      projectId: filterProject ? Number(filterProject) : undefined,
      month,
      year,
    },
    createOpen && !!filterProject
  );

  const payrolls = periodsData?.data || [];
  const totalPayrolls = periodsData?.total || 0;

  const syncMutation = useSyncTimesheet();
  const checkUnassignedMutation = useCheckUnassignedGroups();
  const calculateMutation = useCalculatePayroll();

  const handleOpenCreateModal = () => {
    if (!filterProject || filterProject === "all") {
      notify("Vui lòng chọn dự án để tạo bảng lương", "warning");
      return;
    }
    setCreateSheetId(null);
    setCreateOpen(true);
  };

  const handleGenerate = async () => {
    if (!createSheetId) return;
    setGenerating(true);
    setGenerationProgress(10);
    setGenerationStep(0);
    let syncedPeriodId: number | null = null;
    try {
      // Step 1: Kiểm tra trạng thái bảng công
      setGenerationStep(0);
      setGenerationProgress(15);
      await new Promise((resolve) => window.setTimeout(resolve, 200));

      // Step 2: Đối chiếu Master Data nhân sự
      setGenerationStep(1);
      setGenerationProgress(30);
      await new Promise((resolve) => window.setTimeout(resolve, 200));

      // Step 3: Tổng hợp chế độ lương và bảo hiểm
      setGenerationStep(2);
      setGenerationProgress(45);
      await new Promise((resolve) => window.setTimeout(resolve, 200));

      // Step 4: Khởi tạo bảng lương dự thảo (Sync Timesheet)
      setGenerationStep(3);
      setGenerationProgress(65);
      const res = await syncMutation.mutateAsync({
        projectTimesheetId: createSheetId,
      });

      const periodId = res?.payrollPeriodId ?? res?.id ?? res?.data?.payrollPeriodId ?? res?.data?.id;
      syncedPeriodId = periodId ? Number(periodId) : null;

      // Step 5: Kiểm tra nhân viên chưa phân nhóm & chạy tính toán bảng lương
      setGenerationStep(4);
      setGenerationProgress(90);
      if (syncedPeriodId) {
        let hasUnassigned = false;
        try {
          const checkRes = await checkUnassignedMutation.mutateAsync({ id: syncedPeriodId });
          if (checkRes?.hasUnassignedEmployees) {
            hasUnassigned = true;
            setCreateOpen(false);
            queryClient.invalidateQueries({ queryKey: ["payroll-periods"] });
            setUnassignedWarning({
              open: true,
              periodId: syncedPeriodId,
              count: checkRes.unassignedCount ?? checkRes.unassignedEmployees?.length ?? 0,
              employees: checkRes.unassignedEmployees || [],
            });
          }
        } catch {
          // Fallback to calculatePayroll check
        }

        if (hasUnassigned) {
          return;
        }

        await calculateMutation.mutateAsync({
          id: syncedPeriodId,
          confirmUnassignedEmployees: false,
        });
      }

      setGenerationProgress(100);
      await new Promise((resolve) => window.setTimeout(resolve, 350));
      setCreateOpen(false);
      notify("Đã tạo và tính toán bảng lương thành công");
      if (syncedPeriodId) {
        router.push(`/payroll/${syncedPeriodId}`);
      }
    } catch (error: any) {
      if (
        syncedPeriodId &&
        error instanceof PayrollApiError &&
        error.status === 400 &&
        (error.details?.hasUnassignedEmployees || Array.isArray(error.details?.unassignedEmployees))
      ) {
        const list = Array.isArray(error.details?.unassignedEmployees)
          ? error.details.unassignedEmployees
          : [];
        setCreateOpen(false);
        queryClient.invalidateQueries({ queryKey: ["payroll-periods"] });
        setUnassignedWarning({
          open: true,
          periodId: syncedPeriodId,
          count: error.details?.unassignedCount ?? list.length,
          employees: list,
        });
        return;
      }
      notify(error.message || "Không thể tạo và tính toán bảng lương.", "error");
    } finally {
      setGenerating(false);
      setGenerationProgress(0);
      setGenerationStep(0);
    }
  };

  const handleConfirmUnassignedGenerate = async () => {
    if (!unassignedWarning.periodId) return;
    const targetPeriodId = unassignedWarning.periodId;
    try {
      await calculateMutation.mutateAsync({
        id: targetPeriodId,
        confirmUnassignedEmployees: true,
      });
      setUnassignedWarning({ open: false, periodId: null, count: 0, employees: [] });
      notify("Đã tạo và tính toán bảng lương thành công (NV chưa phân nhóm có lương = 0)");
      router.push(`/payroll/${targetPeriodId}`);
    } catch (error: any) {
      notify(error?.message || "Không thể tính toán bảng lương.", "error");
    }
  };

  return (
    <>
      <div className="payroll-page-title-simple">
        <h1>Bảng lương</h1>
      </div>

      <div className="payroll-header-controls">
        <div className="payroll-header-filters">
          <div className="payroll-filter-control">
            <span className="payroll-control-label">CHỌN DỰ ÁN</span>
            <ProjectSelect
              value={filterProject}
              onChange={(val, project) => {
                setFilterProject(val ? String(val) : "");
                setSelectedProjectItem(project || null);
                setPage(1);
              }}
              variant="filter"
              placeholder="-- Tất cả dự án --"
              allLabel="-- Tất cả dự án --"
            />
          </div>

          <div className="payroll-filter-control">
            <span className="payroll-control-label">THÁNG</span>
            <MonthPicker
              value={monthFilter}
              onChange={setMonthFilter}
              className="payroll-control-month"
              placeholder="Chọn tháng..."
            />
          </div>
        </div>

        <div className="payroll-header-actions">
          <Button
            variant="primary"
            className="payroll-action-btn"
            onClick={handleOpenCreateModal}
          >
            <FileSpreadsheet />
            Tạo bảng lương
          </Button>
        </div>
      </div>

      <section className="content-card payroll-list-card">
        {payrolls.length > 0 && (
          <div className="payroll-filter-bar table-card-toolbar">
            <div className="filter-panel-top">
              <div className="filter-panel-inputs">
                <label className="search-field payroll-search">
                  <Search />
                  <input
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setPage(1);
                    }}
                    placeholder="Tìm theo mã bảng lương, mã hoặc tên dự án..."
                    aria-label="Tìm bảng lương"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {isLoadingPeriods ? (
          <div className="payroll-loading"><RefreshCw className="spin" /> Đang tải dữ liệu bảng lương…</div>
        ) : payrolls.length === 0 ? (
          <div className="payroll-empty-sync">
            <div className="payroll-empty-icon-box">
              <Inbox />
            </div>
            <h3>Dữ liệu bảng lương trống</h3>
            <p>Vui lòng chọn dự án và tháng để xem bảng lương.</p>
            <Button variant="primary" onClick={handleOpenCreateModal}>
              <Plus />Tạo bảng lương
            </Button>
          </div>
        ) : (
          <>
            <div className="payroll-table-wrap">
              <table className="payroll-table">
                <thead>
                  <tr>
                    <th>Bảng lương</th>
                    <th>Kỳ lương</th>
                    <th>Thực nhận</th>
                    <th>Dữ liệu bảng lương</th>
                    <th>Tiến trình phê duyệt</th>
                    <th>Phản hồi</th>
                    <th>Cập nhật</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {payrolls.map((run) => {
                    const { periodStatus, workflowStatus, currentStepOrder, isStarted } = getPayrollStatuses(run);
                    const stage = getWorkflowStage(run);
                    const progressPercent = run.status === "locked"
                      ? 100
                      : Math.min(100, Math.max(12, Math.round(((stage - 1) / 8) * 100)));
                    const feedbackCount = run.disputeCount ?? (run as any).feedbackCount ?? 0;

                    return (
                      <tr key={run.id} onClick={() => router.push(`/payroll/${run.id}`)}>
                        <td>
                          <div className="payroll-code-cell">
                            <span className={run.status === "locked" ? "locked" : ""}>
                              {run.status === "locked" ? <LockKeyhole /> : <FileSpreadsheet />}
                            </span>
                            <div>
                              <strong>{run.periodCode}</strong>
                              <small>{run.projectCode} · {run.projectName}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <strong>{run.month}/{run.year}</strong>
                          <small>{run.totalEmployees} NLĐ</small>
                        </td>
                        <td>
                          <strong className="money-value">{formatCurrency(run.totalNet)}</strong>
                        </td>
                        <td>
                          <StatusBadge tone={periodStatus.tone}>
                            {periodStatus.label}
                          </StatusBadge>
                        </td>
                        <td>
                          <div className="payroll-progress-cell">
                            <div>
                              <span style={{ width: `${progressPercent}%` }} />
                            </div>
                            <StatusBadge tone={workflowStatus.tone}>
                              {workflowStatus.label}
                              {currentStepOrder && isStarted && workflowStatus.label !== "Chưa duyệt" && workflowStatus.label !== "Đã duyệt"
                                ? ` (B.${currentStepOrder})`
                                : ""}
                            </StatusBadge>
                            {run.wfCurrentStepName && (
                              <small className="block mt-0.5 text-xs text-muted-foreground">
                                {run.wfCurrentStepName}
                              </small>
                            )}
                          </div>
                        </td>
                        <td>
                          {feedbackCount > 0 ? (
                            <button
                              type="button"
                              className="payroll-feedback-trigger warning"
                              aria-label={`Mở chi tiết phản hồi của ${run.periodCode}`}
                              onClick={(event) => {
                                event.stopPropagation();
                                router.push(`/payroll/${run.id}?tab=workflow&dialog=confirmations`);
                              }}
                            >
                              <MessageSquareText />
                              <span>{feedbackCount}</span>
                            </button>
                          ) : (
                            <span className="muted-dash">—</span>
                          )}
                        </td>
                        <td>
                          <span>{formatDate(run.createdAt)}</span>
                          <small>{run.createdByName || "System"}</small>
                        </td>
                        <td>
                          <button
                            className="row-chevron"
                            type="button"
                            aria-label={`Mở ${run.periodCode}`}
                            onClick={(event) => {
                              event.stopPropagation();
                              router.push(`/payroll/${run.id}`);
                            }}
                          >
                            <ChevronRight />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <TablePaginationFooter
              totalItems={totalPayrolls}
              currentPage={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setPage(1);
              }}
            />
          </>
        )}
      </section>

      <Modal
        open={createOpen}
        onOpenChange={(open) => {
          if (!generating) setCreateOpen(open);
        }}
        title={generating ? "Đang tạo & tính toán bảng lương" : "Tạo & Tính bảng lương mới"}
        description={
          generating
            ? "Hệ thống đang đồng bộ dữ liệu và thực thi công thức tính toán."
            : "Chọn bảng công đã duyệt để đồng bộ dữ liệu và tự động tính toán kỳ lương mới."
        }
        size="lg"
        footer={
          generating ? undefined : (
            <>
              <Button onClick={() => setCreateOpen(false)}>Hủy</Button>
              <Button variant="primary" disabled={!createSheetId} onClick={handleGenerate}>
                Tạo & Tính bảng lương
              </Button>
            </>
          )
        }
      >
        {generating ? (
          <div className="generation-panel">
            <div className="generation-orbit"><CircleDollarSign /><span>{generationProgress}%</span></div>
            <div className="generation-copy"><strong>{generationSteps[generationStep]}</strong><p>Vui lòng giữ cửa sổ này mở trong khi hệ thống xử lý.</p></div>
            <div className="generation-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={generationProgress}><span style={{ width: `${generationProgress}%` }} /></div>
            <div className="generation-steps">{generationSteps.map((step, index) => <div className={index < generationStep ? "done" : index === generationStep ? "active" : ""} key={step}>{index < generationStep ? <CheckCircle2 /> : <span>{index + 1}</span>}<small>{step}</small></div>)}</div>
          </div>
        ) : (
          <div className="create-payroll-form">
            <div className="form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <div className="form-field">
                <span>Dự án</span>
                <div className="payroll-readonly-box flex items-center gap-2 px-3 py-2 bg-slate-100/70 dark:bg-slate-800/60 border border-border rounded-md text-sm select-none">
                  {selectedProject ? (
                    <>
                      <span className="font-mono font-bold text-xs px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-700 dark:text-teal-300 shrink-0">
                        {selectedProject.projectCode}
                      </span>
                      <span className="font-medium text-foreground truncate">{selectedProject.projectName}</span>
                    </>
                  ) : (
                    <span className="font-mono font-bold text-xs px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-700 dark:text-teal-300 shrink-0">
                      {filterProject}
                    </span>
                  )}
                </div>
              </div>
              <div className="form-field">
                <span>Tháng chốt công</span>
                <div className="payroll-readonly-box flex items-center gap-2 px-3 py-2 bg-slate-100/70 dark:bg-slate-800/60 border border-border rounded-md text-sm font-medium select-none">
                  <CalendarDays className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="text-foreground">{monthFilter ? `Tháng ${month}/${year}` : "Chưa chọn tháng"}</span>
                </div>
              </div>
            </div>

            <div className="attendance-picker-section mt-2">
              <div className="attendance-picker-heading mb-2">
                <div>
                  <span>DANH SÁCH BẢNG CÔNG ĐÃ CHỐT</span>
                  <small>Chọn một bảng công chưa tạo bảng lương để đồng bộ dữ liệu tính toán.</small>
                </div>
              </div>

              {isLoadingApproved ? (
                <div className="payroll-loading py-6">
                  <RefreshCw className="spin" /> Đang tải danh sách bảng công đã chốt…
                </div>
              ) : (!approvedTimesheets || (Array.isArray(approvedTimesheets) ? approvedTimesheets.length === 0 : true)) ? (
                <div className="attendance-empty">
                  <Inbox />
                  <div>
                    <strong>Không tìm thấy bảng công đã chốt</strong>
                    <p>Dự án này chưa có bảng công nào được phê duyệt trong tháng {month}/{year}.</p>
                  </div>
                </div>
              ) : (
                <div className="attendance-picker">
                  {(Array.isArray(approvedTimesheets) ? approvedTimesheets : []).map((ts) => {
                    const isCreated = ts.isCreatedPayroll;
                    const isSelected = createSheetId === ts.projectTimesheetId;

                    return (
                      <label
                        key={ts.projectTimesheetId}
                        className={`${isCreated ? "disabled" : ""} ${isSelected ? "selected" : ""}`}
                        onClick={() => {
                          if (!isCreated) setCreateSheetId(ts.projectTimesheetId);
                        }}
                      >
                        <input
                          type="radio"
                          name="approvedTimesheet"
                          checked={isSelected}
                          disabled={isCreated}
                          onChange={() => {
                            if (!isCreated) setCreateSheetId(ts.projectTimesheetId);
                          }}
                        />
                        <span className="attendance-icon">
                          <CalendarCheck2 />
                        </span>
                        <div>
                          <strong>{ts.timesheetCode} — {ts.timesheetName}</strong>
                          <small>{ts.timesheetTypeName || "Bảng công"} · {ts.totalEmployees} NLĐ</small>
                          <em>
                            {ts.approvedByName ? `Duyệt bởi: ${ts.approvedByName}` : ""}
                            {ts.approvedAt ? ` · ${formatDate(ts.approvedAt)}` : ""}
                          </em>
                        </div>
                        <StatusBadge tone={isCreated ? "neutral" : "success"}>
                          {isCreated ? "Đã tạo bảng lương" : "Đã duyệt"}
                        </StatusBadge>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <UnassignedGroupsWarningModal
        open={unassignedWarning.open}
        onOpenChange={(open) => setUnassignedWarning((prev) => ({ ...prev, open }))}
        unassignedCount={unassignedWarning.count}
        unassignedEmployees={unassignedWarning.employees}
        isCalculating={calculateMutation.isPending}
        onConfirmCalculate={() => void handleConfirmUnassignedGenerate()}
      />
    </>
  );
}

export const PayrollWorkspace = PayrollWorkspacePage;
