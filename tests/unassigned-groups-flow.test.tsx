import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { server } from "./setup";
import { payrollApi, PayrollApiError } from "@/lib/payroll-api";
import { api } from "@/lib/api";
import { WorkingStatusBadge } from "@/components/policies/working-status-badge";
import { UnassignedGroupsWarningModal } from "@/components/payroll/unassigned-groups-warning-modal";
import { PayrollFullTable } from "@/components/payroll/payroll-full-table";

describe("Phân nhóm lao động & cảnh báo chưa phân nhóm khi tính lương", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("map workingStatus, isCurrentProject, query workingStatus và các số tổng cố định trong api.getProjectEmployees", async () => {
    let capturedUrl = "";
    server.use(
      http.get("*/api/web/payroll/projects/1017/employees", ({ request }) => {
        capturedUrl = request.url;
        return HttpResponse.json({
          success: true,
          data: {
            items: [
              {
                employeeCode: "NV001",
                fullName: "Nguyễn Văn A",
                gender: "Male",
                currentGroupId: 10,
                currentGroupName: "Khối trực tiếp",
                workingStatus: "TRANSFERRED",
                isCurrentProject: false,
              },
              {
                employeeCode: "NV002",
                fullName: "Trần Thị B",
                gender: "Female",
                currentGroupId: null,
                currentGroupName: null,
                workingStatus: "RESIGNED",
                isCurrentProject: true,
              },
            ],
            totalRow: 2,
            totalAllEmployees: 158,
            totalAssignedEmployees: 107,
            totalUnassignedEmployees: 51,
            totalActiveEmployees: 120,
            totalResignedEmployees: 30,
            totalTransferredEmployees: 8,
            pageIndex: 1,
            pageSize: 20,
          },
        });
      })
    );

    const res = await api.getProjectEmployees("1017", { workingStatus: "TRANSFERRED" });
    expect(capturedUrl).toContain("workingStatus=TRANSFERRED");
    expect(res.items).toHaveLength(2);
    expect(res.items[0].workingStatus).toBe("TRANSFERRED");
    expect(res.items[0].isCurrentProject).toBe(false);
    expect(res.items[0].groupId).toBe("10");
    expect(res.items[1].workingStatus).toBe("RESIGNED");
    expect(res.items[1].status).toBe("resigned");
    expect(res.totalAllEmployees).toBe(158);
    expect(res.totalAssignedEmployees).toBe(107);
    expect(res.totalUnassignedEmployees).toBe(51);
    expect(res.totalActiveEmployees).toBe(120);
    expect(res.totalResignedEmployees).toBe(30);
    expect(res.totalTransferredEmployees).toBe(8);
  });

  it("checkUnassignedGroups truyền query employeeCodes và trả về danh sách NV chưa phân nhóm", async () => {
    let capturedUrl = "";
    server.use(
      http.get("*/api/web/payroll/periods/45/check-unassigned-groups", ({ request }) => {
        capturedUrl = request.url;
        return HttpResponse.json({
          success: true,
          data: {
            payrollPeriodId: 45,
            projectId: 1017,
            hasUnassignedEmployees: true,
            unassignedCount: 1,
            unassignedEmployees: [
              { employeeCode: "NV002", fullName: "Trần Thị B", workingStatus: "TRANSFERRED" },
            ],
          },
        });
      })
    );

    const result = await payrollApi.checkUnassignedGroups(45, ["NV001", "NV002"]);
    expect(capturedUrl).toContain("employeeCodes=NV001");
    expect(capturedUrl).toContain("employeeCodes=NV002");
    expect(result.hasUnassignedEmployees).toBe(true);
    expect(result.unassignedEmployees[0].employeeCode).toBe("NV002");
  });

  it("calculatePayroll giữ lại error.details.unassignedEmployees khi backend trả HTTP 400", async () => {
    server.use(
      http.post("*/api/web/payroll/periods/45/calculate", async ({ request }) => {
        const body = (await request.json()) as { confirmUnassignedEmployees?: boolean };
        if (!body.confirmUnassignedEmployees) {
          return HttpResponse.json(
            {
              success: false,
              data: null,
              message: "Có 2 nhân viên chưa được phân nhóm lao động trong dự án.",
              error: {
                code: "BAD_REQUEST",
                details: {
                  payrollPeriodId: 45,
                  projectId: 1017,
                  hasUnassignedEmployees: true,
                  unassignedCount: 2,
                  unassignedEmployees: [
                    { employeeCode: "NV001", fullName: "Nguyễn Văn A", workingStatus: "ACTIVE" },
                    { employeeCode: "NV002", fullName: "Trần Thị B", workingStatus: "TRANSFERRED" },
                  ],
                },
              },
            },
            { status: 400 }
          );
        }

        return HttpResponse.json({
          success: true,
          data: {
            payrollPeriodId: 45,
            periodCode: "BL-45",
            totalCalculated: 2,
            totalGross: 0,
            totalNet: 0,
            totalDeduction: 0,
            executionTimeMs: 120,
            calculatedAt: "2026-12-03T10:00:00Z",
          },
        });
      })
    );

    await expect(payrollApi.calculatePayroll(45, null, false)).rejects.toMatchObject({
      name: "Error",
      status: 400,
      code: "BAD_REQUEST",
      details: {
        hasUnassignedEmployees: true,
        unassignedCount: 2,
      },
    });

    try {
      await payrollApi.calculatePayroll(45, null, false);
    } catch (err) {
      expect(err).toBeInstanceOf(PayrollApiError);
      expect((err as PayrollApiError).details?.unassignedEmployees).toHaveLength(2);
    }

    const confirmed = await payrollApi.calculatePayroll(45, null, true);
    expect(confirmed.totalCalculated).toBe(2);
  });

  it("WorkingStatusBadge hiển thị đúng nhãn Đã chuyển dự án và Đã nghỉ việc", () => {
    const { rerender } = render(<WorkingStatusBadge workingStatus="TRANSFERRED" isCurrentProject={false} />);
    expect(screen.getByText("Đã chuyển dự án")).toBeInTheDocument();

    rerender(<WorkingStatusBadge workingStatus="RESIGNED" />);
    expect(screen.getByText("Đã nghỉ việc")).toBeInTheDocument();
  });

  it("UnassignedGroupsWarningModal hiển thị danh sách NV và gọi đúng callback Vẫn tính lương", () => {
    const onConfirmCalculate = vi.fn();

    render(
      <UnassignedGroupsWarningModal
        open={true}
        onOpenChange={vi.fn()}
        unassignedCount={2}
        unassignedEmployees={[
          { employeeCode: "NV001", fullName: "Nguyễn Văn A", workingStatus: "ACTIVE" },
          { employeeCode: "NV002", fullName: "Trần Thị B", workingStatus: "TRANSFERRED" },
        ]}
        onConfirmCalculate={onConfirmCalculate}
      />
    );

    expect(screen.getByText("NV001")).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Văn A")).toBeInTheDocument();
    expect(screen.getByText("NV002")).toBeInTheDocument();
    expect(screen.getByText("Đã chuyển dự án")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Đi phân nhóm/i })).not.toBeInTheDocument();

    const confirmBtn = screen.getByRole("button", { name: "Vẫn tính lương" });
    fireEvent.click(confirmBtn);
    expect(onConfirmCalculate).toHaveBeenCalledTimes(1);
  });

  it("PayrollFullTable hiển thị chữ nghiêng mờ Chưa phân nhóm giống màn chế độ nhân viên", () => {
    render(
      <PayrollFullTable
        matrix={{
          payrollPeriodId: 45,
          periodCode: "BL-45",
          projectName: "Dự án A",
          month: 12,
          year: 2026,
          standardWorkdays: 26,
          columns: [
            { key: "employeeCode", title: "Mã NV", group: "INFO", dataType: "text", isFixed: true },
            { key: "fullName", title: "Họ tên", group: "INFO", dataType: "text", isFixed: true },
            { key: "targetGroupCode", title: "Nhóm đối tượng", group: "INFO", dataType: "text", isFixed: false },
          ],
          rows: [
            { employeeCode: "NV001", fullName: "Nguyễn Văn A", targetGroupCode: "CHƯA PHÂN NHÓM" },
          ],
          totalRecords: 1,
        }}
        query=""
        onQueryChange={vi.fn()}
        canViewSensitive={true}
      />
    );

    const textEl = screen.getByText("Chưa phân nhóm");
    expect(textEl).toBeInTheDocument();
    expect(textEl.className).toContain("italic");
    expect(textEl.className).toContain("text-muted-foreground");
  });

  it("getPayrollMatrix chuẩn hóa PeriodName / periodName từ payroll-sheet API", async () => {
    server.use(
      http.get("*/api/web/payroll/periods/54/payroll-sheet", () => {
        return HttpResponse.json({
          success: true,
          data: {
            payrollPeriodId: 54,
            periodCode: "PJKCV-CV_202610_M",
            PeriodName: "Bảng lương tháng 10/2026 - KCV Copacking",
            projectName: "Dự án KCV Copacking Vsip I",
            month: 10,
            year: 2026,
            standardWorkdays: 26,
            columns: [],
            rows: [],
            totalRecords: 0,
          },
        });
      })
    );

    const matrix = await payrollApi.getPayrollMatrix(54, { page: 1, pageSize: 50 });
    expect(matrix.periodName).toBe("Bảng lương tháng 10/2026 - KCV Copacking");
  });
});
