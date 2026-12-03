import type {
  ActivityLogItem,
  ActivityLogModule,
  ApiResponse,
  AttendanceConfig,
  DataMapping,
  Dependent,
  Employee,
  FormulaVariable,
  InsuranceChangeRecord,
  InsuranceRecord,
  LeaveHistoryItem,
  LeaveRecord,
  OvertimeType,
  PaginationMeta,
  PolicyDefinition,
  Project,
  ProjectCustomVariable,
  ProjectOvertimeConfig,
  ProjectPolicy,
  SalaryFormula,
  StandardWorkdayRecord,
  TaxConfigRecord,
  TestEmployee,
  TestRunResult,
  UnionFeeRecord,
  EmployeePolicyItem,
  EmployeePolicyRecord,
  ProjectEmployeeGroup,
  ProjectEmployeeOption,
  ProjectPoliciesResponseData,
  ProjectPolicyColumn,
  ProjectPolicyOption,
  ProjectPolicyRow,
  OtherDeductionRecord,
  OtherIncomeRecord,
  SalaryStructure,
  SalaryStructurePayload,
  SalaryComponentMaster,
  SalaryStructureLine,
  SalaryStructureLineItemRequest,
  ProjectVariableItemRequest,
  BackendVariable,
  ProjectVariableResponse,
  AuditLogListResponseV3,
  AuditLogV3,
  CreateDependentRequestV3,
  DependentDetailV3,
  DependentDocument,
  DependentListResponseV3,
  DependentSummaryResponseV3,
  DocumentTypeCode,
  DocumentTypeItem,
  ImportDependentResponseV3,
  RelationshipItem,
  RelationshipCode,
  DependentStatusV3,
  UpdateDependentRequestV3,
  AnnualLeaveEmployee,
  AnnualLeaveHistoryItemV3,
  AnnualLeaveHistoryResponse,
  AnnualLeaveListResponse,
  AnnualLeaveSummaryResponse,
  AnnualLeaveViewFilter,
  EmploymentType,
  UnionMemberItemV3,
  UnionDuesMemberV3,
  UnionHistoryItemV3,
  UnionAuditLogItemV3,
  UnionListResponseV3,
  UnionHistoryResponseV3,
  UnionDuesHistoryResponse,
  UnionDuesListResponse,
  UnionDuesSummaryResponse,
  UnionParticipationStatus,
  UnionDuesParticipationStatus,
  RegisterUnionRequest,
  UpdateUnionContributionRequest,
  DeactivateUnionRequest,
  UpdateUnionDuesRequestV3,
  StandardWorkdayEmployeeV3,
  StandardWorkdayMode,
  UpdateStandardWorkdayRequestV3,
  StandardWorkdaySummaryResponse,
  StandardWorkdayListResponse,
  InsuranceAdjustmentItem,
  InsuranceAdjustmentType,
  InsuranceAdjustmentStatus,
  InsuranceAdjustmentDocumentItem,
  CreateInsuranceAdjustmentRequest,
  UpdateInsuranceAdjustmentRequest,
  ConfirmInsuranceAdjustmentRequest,
  RejectInsuranceAdjustmentRequest,
  InsuranceAdjustmentListResponse,
  InsuranceImportPeriodsResponse,
  InsuranceImportErrorItem,
  InsuranceParticipantItemV3,
  InsuranceChangeItemV3,
  CreateInsuranceChangeRequest,
  CreateInsurancePeriodRequest,
  ConfirmInsuranceChangeRequest,
  InsuranceContributionPreview,
  InsuranceEmployeeSearchItem,
  InsuranceParticipantListResponseV3,
  InsuranceChangeListResponseV3,
  InsuranceSummaryResponseV3,
  InsurancePeriodHistoryItem,
  InsurancePeriodHistoryResponse,
  InsurancePeriodStatus,
  InsuranceParticipationStatus,
  InsuranceChangeType,
  InsuranceChangeStatus,
  SocialInsuranceMemberV3,
  SocialInsuranceChangeV3,
  SocialInsuranceChangeType,
  SocialInsuranceChangeStatus,
  SocialInsuranceParticipationStatus,
  SocialInsuranceSummaryResponse,
  SocialInsuranceMemberListResponse,
  SocialInsuranceChangeListResponse,
  BenefitsAllowanceEmployeeV3,
  BenefitsAllowanceMode,
  UpdateBenefitsAllowanceRequestV3,
  BenefitsAllowanceSummaryResponse,
  BenefitsAllowanceListResponse,
  EmployeeAllowanceItemV3,
  OtherDeductionTypeItem,
  OtherDeductionItemV3,
  OtherDeductionV3,
  OtherDeductionType,
  CreateOtherDeductionRequest,
  CreateOtherDeductionRequestV3,
  UpdateOtherDeductionRequest,
  SaveOtherDeductionDocumentRequest,
  OtherDeductionsSummaryResponse,
  OtherIncomeTypeItem,
  OtherIncomeItemV3,
  OtherIncomeV3,
  OtherIncomeType,
  CreateOtherIncomeRequest,
  CreateOtherIncomeRequestV3,
  UpdateOtherIncomeRequest,
  SaveOtherIncomeDocumentRequest,
  OtherIncomesSummaryResponse,
  OtherIncomesListResponseV3,
  OtherIncomesListResponse,
  EmployeePolicyListItemDto,
  EmployeePolicyListResponseData,
  EmployeePolicyDetailDto,
  SaveEmployeePolicyRequest,
  ImportEmployeePolicyResponse,
  EvaluationPagedResponseData,
  EvaluationImportResultDto,
  EmployeeBankAccountItemDto,
  BankAccountPagedResponseData,
  SaveBankAccountRequest,
  ImportBankAccountResultDto,
  ImportBankAccountErrorDto,
  BankAccountFilterParams,
  ImportEmployeeGroupResultDto,
  ImportEmployeeGroupErrorDto,
  EkkoDeductionListItemDto,
  CreateEkkoDeductionRequest,
  UpdateEkkoDeductionRequest,
  ImportEkkoDeductionResultDto,
  ImportEkkoDeductionErrorDto,
  EkkoDeductionFilterParams,
} from "@/lib/types";

import { handlers } from "@/mocks/handlers";
import { formatDate } from "@/lib/utils";
import { seedDatabase } from "@/lib/mock-data";

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number,
    public fields?: Record<string, string>,
    public details?: any,
  ) {
    super(message);
  }
}

export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    // 1. Ưu tiên số 1: Thuộc tính trên Web Component (Host ASP.NET WebForms truyền vào)
    const widget = document.querySelector("payroll-projects, payroll-widget, payroll-employees, payroll-runs, payroll-dependents, payroll-insurance");
    const attrUrl = widget?.getAttribute("api-base-url");
    if (attrUrl && attrUrl.trim()) return attrUrl.trim();

    // 2. Biến toàn cục từ trang Host ASP.NET
    if ((window as any).API_BASE_URL) return (window as any).API_BASE_URL;

    // 3. Cho phép override nhanh qua localStorage của trình duyệt khi test cục bộ
    const lsUrl = window.localStorage.getItem("payroll-api-base-url");
    if (lsUrl && lsUrl.trim()) return lsUrl.trim();
  }

  // 4. Biến môi trường Next.js khi chạy standalone (npm run dev)
  if (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_API_BASE_URL) {
    return process.env.NEXT_PUBLIC_API_BASE_URL;
  }

  return "https://localhost:5001/api/";
}

export function getAuthToken(): string {
  if (typeof window !== "undefined") {
    // 1. Ưu tiên số 1: Thuộc tính trên Web Component từ Host ASP.NET
    const widget = document.querySelector("payroll-projects, payroll-widget, payroll-employees, payroll-runs, payroll-dependents, payroll-insurance");
    const attrToken = widget?.getAttribute("auth-token");
    if (attrToken && attrToken.trim()) return attrToken.trim();

    // 2. Token từ Server Host
    if ((window as any).__SERVER_TOKEN) return (window as any).__SERVER_TOKEN;

    // 3. Token trong localStorage khi test cục bộ
    const lsToken = window.localStorage.getItem("payroll-auth-token");
    if (lsToken && lsToken.trim()) return lsToken.trim();
  }

  // 4. Biến môi trường Next.js
  if (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_AUTH_TOKEN) {
    return process.env.NEXT_PUBLIC_AUTH_TOKEN;
  }

  return "";
}

async function runInMemoryMock<T>(url: string, init?: RequestInit): Promise<{ data: T; meta?: PaginationMeta }> {
  const baseOrigin =
    typeof window !== "undefined" && window.location && window.location.origin && window.location.origin !== "null"
      ? window.location.origin
      : "http://localhost";
  const fullUrl = url.startsWith("http") ? url : new URL(url, baseOrigin).href;
  const req = new Request(fullUrl, init);
  for (const handler of handlers) {
    const result = await (handler as any).run({ request: req });
    if (result && result.response) {
      const payload = (await result.response.json()) as ApiResponse<T>;
      if (!result.response.ok || payload.error) {
        throw new ApiRequestError(
          payload.error?.message ?? "Yêu cầu thất bại",
          payload.error?.code ?? "UNKNOWN_ERROR",
          result.response.status,
          payload.error?.fields,
          (payload.error as any)?.details ?? (payload as any).details
        );
      }
      return { data: payload.data, meta: payload.meta };
    }
  }
  throw new ApiRequestError("Không tìm thấy handler mock phù hợp", "NOT_FOUND", 404);
}

async function request<T>(url: string, init?: RequestInit): Promise<{ data: T; meta?: PaginationMeta }> {
  const isVitest = typeof process !== "undefined" && (process.env.VITEST === "true" || process.env.NODE_ENV === "test");
  const isExplicitMock = typeof window !== "undefined" && ((window as any).__USE_MOCK__ === true || (window as any).USE_MOCK === true);

  // 1. Chạy in-memory MSW khi ở môi trường test tự động (Vitest) hoặc khi chủ động bật mock
  if (isVitest || isExplicitMock) {
    return runInMemoryMock<T>(url, init);
  }

  // 2. Môi trường Browser: Luôn gửi HTTP fetch thật ra ngoài network để DevTools ghi nhận
  try {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();

    let targetUrl = url;
    if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://")) {
      const cleanPath = targetUrl.startsWith("/") ? targetUrl : "/" + targetUrl;
      targetUrl = `${baseUrl}${cleanPath}`;
    }

    const isFormData = typeof FormData !== "undefined" && init?.body instanceof FormData;
    const headers: Record<string, string> = {
      Accept: "*/*",
      ...(!isFormData ? { "Content-Type": "application/json" } : {}),
      ...(init?.headers as Record<string, string> || {}),
    };
    if (token && !headers["Authorization"]) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(targetUrl, {
      ...init,
      headers,
    });
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new ApiRequestError(
        `Máy chủ phản hồi không đúng định dạng (${response.status} ${response.statusText})`,
        "INVALID_RESPONSE",
        response.status
      );
    }
    const payload = (await response.json()) as any;
    if (!response.ok || payload.error || payload.success === false) {
      throw new ApiRequestError(
        payload.error?.message || payload.message || "Yêu cầu thất bại",
        payload.error?.code || payload.errorCode || "API_ERROR",
        response.status,
        payload.error?.fields,
        payload.error?.details ?? payload.data ?? payload.details
      );
    }
    return { data: payload.data !== undefined ? payload.data : payload, meta: payload.meta };
  } catch (err) {
    if (err instanceof ApiRequestError) throw err;
    throw new ApiRequestError(
      err instanceof Error ? err.message : "Lỗi kết nối máy chủ",
      "NETWORK_ERROR",
      500
    );
  }
}

const cachedProjectsMap = new Map<string, Project>();


export const api = {
  getLookupProjects: async (): Promise<Array<{ id: string; code: string; name: string }>> => {
    // 1. Kiểm tra cache window.__SERVER_PROJECTS (nếu có từ môi trường host)
    if (typeof window !== "undefined") {
      const serverProjects = (window as any).__SERVER_PROJECTS;
      if (Array.isArray(serverProjects) && serverProjects.length > 0) {
        return serverProjects.map((p: any) => ({
          id: String(p.id ?? p.ProjectId ?? p.Id ?? ""),
          code: String(p.code ?? p.ProjectCode ?? "").trim(),
          name: String(p.name ?? p.ProjectName ?? p.code ?? `Dự án #${p.id}`).trim(),
        }));
      }
    }

    // 2. Tải trực tiếp từ WebPayroll Projects API
    try {
      const rawBaseUrl = getApiBaseUrl();
      const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
      const token = getAuthToken();
      const headers: Record<string, string> = { Accept: "*/*" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`${baseUrl}/api/web/payroll/projects?pageSize=100`, { headers });
      if (res.ok) {
        const json: any = await res.json();
        const dataObj = json.data || {};
        const rawItems: any[] = Array.isArray(dataObj.items) ? dataObj.items : Array.isArray(dataObj) ? dataObj : [];
        if (rawItems.length > 0) {
          return rawItems.map((p) => ({
            id: String(p.projectId ?? p.id ?? ""),
            code: String(p.projectCode ?? "").trim(),
            name: String(p.projectName ?? p.projectCode ?? `Dự án #${p.projectId}`).trim(),
          }));
        }
      }
    } catch {
      // Fallback
    }

    return [
      { id: "1049", code: "PRJ-1049", name: "Dự án #1049" },
      { id: "1115", code: "ABB-MT", name: "Khu vực Abbott" },
      { id: "1104", code: "AJN-LT", name: "Khu vực Ajinomoto Long Thành" },
      { id: "1038", code: "BCS-BH", name: "Khu vực BCS Biên Hòa" },
    ];
  },
  getProjects: async (params: { q?: string; status?: string; page?: number; pageSize?: number }) => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const search = params.q ?? "";
    const pageIndex = params.page ?? 1;
    const pageSize = params.pageSize ?? 12;

    const query = new URLSearchParams();
    if (search) query.set("search", search);
    query.set("pageIndex", String(pageIndex));
    query.set("pageSize", String(pageSize));

    const url = `${baseUrl}/api/web/payroll/projects?${query.toString()}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể tải danh sách dự án (Status: ${response.status})`,
        "FETCH_PROJECTS_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lấy dữ liệu danh sách dự án",
        "API_ERROR",
        response.status
      );
    }

    const dataObj = resJson.data || {};
    const rawItems: any[] = Array.isArray(dataObj.items) ? dataObj.items : Array.isArray(dataObj) ? dataObj : [];
    const totalRow: number = typeof dataObj.totalRow === "number" ? dataObj.totalRow : rawItems.length;
    const currentPage: number = typeof dataObj.pageIndex === "number" ? dataObj.pageIndex : pageIndex;
    const currentPageSize: number = typeof dataObj.pageSize === "number" ? dataObj.pageSize : pageSize;
    const totalPages = Math.max(1, Math.ceil(totalRow / (currentPageSize || 1)));

    const items: Project[] = rawItems.map((item: any) => {
      const startCycle = item.payrollCycleStartDate;
      const endCycle = item.payrollCycleEndDate;
      let cycle = "Hàng tháng";
      if (startCycle && endCycle) {
        cycle = `${formatDate(startCycle)} - ${formatDate(endCycle)}`;
      } else if (startCycle) {
        cycle = `Từ ${formatDate(startCycle)}`;
      }

      return {
        id: String(item.projectId ?? item.id ?? ""),
        code: item.projectCode || "",
        name: item.projectName || "",
        client: item.projectName || "",
        location: "",
        manager: item.ownerName || "Chưa phân công",
        managerEmail: item.ownerEmail || undefined,
        managerPhone: item.ownerPhone || undefined,
        employeeCount: typeof item.totalActiveEmployees === "number" ? item.totalActiveEmployees : 0,
        status: "active",
        payrollCycle: cycle,
        payrollCycleStartDate: startCycle || undefined,
        payrollCycleEndDate: endCycle || undefined,
        effectiveFrom: "2026-01-01",
        templateName: "Quy chuẩn",
        updatedAt: new Date().toISOString(),
        tabStates: {
          overview: "complete",
          policies: "complete",
          attendance: "complete",
          formulas: "complete",
        },
      };
    });

    // Cache tất cả dự án để sử dụng trực tiếp trong detail mà không cần gọi API riêng
    for (const p of items) {
      cachedProjectsMap.set(p.id, p);
      if (p.code) cachedProjectsMap.set(p.code, p);
    }

    return {
      data: items,
      meta: {
        page: currentPage,
        pageSize: currentPageSize,
        total: totalRow,
        totalPages: totalPages,
      },
    };
  },
  createProject: (payload: Partial<Project>) => request<Project>("/api/projects", { method: "POST", body: JSON.stringify(payload) }).then((item) => item.data),
  getProject: async (id: string): Promise<Project> => {
    // 1. Lấy trực tiếp từ cache danh sách dự án
    const cached = cachedProjectsMap.get(String(id));
    if (cached) return cached;

    // 2. Nếu chưa có trong cache (F5 trực tiếp trang detail), lấy từ danh sách dự án
    try {
      const listRes = await api.getProjects({ pageSize: 100 });
      const found = listRes.data.find((p) => String(p.id) === String(id) || String(p.code) === String(id));
      if (found) return found;
    } catch {
      // Fallback
    }

    return {
      id: String(id),
      code: `PRJ-${id}`,
      name: `Dự án #${id}`,
      client: `Dự án #${id}`,
      location: "",
      manager: "Chưa phân công",
      employeeCount: 0,
      status: "active",
      payrollCycle: "Hàng tháng",
      effectiveFrom: "2026-01-01",
      templateName: "Quy chuẩn",
      updatedAt: new Date().toISOString(),
      tabStates: {
        overview: "complete",
        policies: "complete",
        attendance: "complete",
        formulas: "complete",
      },
    };
  },
  updateProject: (id: string, payload: Partial<Project>) => request<Project>(`/api/projects/${id}`, { method: "PATCH", body: JSON.stringify(payload) }).then((item) => item.data),
  cloneProject: (id: string) => request<Project>(`/api/projects/${id}/clone`, { method: "POST" }).then((item) => item.data),
  getPolicyDefinitions: async (
    params?:
      | {
        projectId?: string | number;
        search?: string;
        pageIndex?: number;
        pageSize?: number;
      }
      | string
      | number
  ): Promise<{
    items: PolicyDefinition[];
    totalRow: number;
    pageIndex: number;
    pageSize: number;
  }> => {
    let projectId: string | number | undefined;
    let search: string | undefined;
    let pageIndex = 1;
    let pageSize = 20;

    if (typeof params === "object" && params !== null) {
      projectId = params.projectId;
      search = params.search;
      pageIndex = params.pageIndex ?? 1;
      pageSize = params.pageSize ?? 20;
    } else if (params !== undefined) {
      projectId = params;
    }

    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const query = new URLSearchParams();
    if (projectId !== undefined && projectId !== null && String(projectId).trim() !== "") {
      query.set("projectId", String(projectId).trim());
    }
    if (search && search.trim()) {
      query.set("search", search.trim());
    }
    query.set("pageIndex", String(pageIndex));
    query.set("pageSize", String(pageSize));

    const queryString = query.toString();
    const url = `${baseUrl}/api/web/payroll/policies${queryString ? `?${queryString}` : ""}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể tải danh mục chế độ (Status: ${response.status})`,
        "FETCH_POLICIES_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lấy danh mục chế độ",
        "API_ERROR",
        response.status
      );
    }

    const dataObj = resJson.data || {};
    const rawItems: any[] = Array.isArray(dataObj.items)
      ? dataObj.items
      : Array.isArray(dataObj.rows)
        ? dataObj.rows
        : Array.isArray(dataObj)
          ? dataObj
          : Array.isArray(resJson.data)
            ? resJson.data
            : [];
    const totalRow: number = typeof dataObj.totalRow === "number" ? dataObj.totalRow : rawItems.length;
    const currentPageIndex: number = typeof dataObj.pageIndex === "number" ? dataObj.pageIndex : pageIndex;
    const currentPageSize: number = typeof dataObj.pageSize === "number" ? dataObj.pageSize : pageSize;

    const items: PolicyDefinition[] = rawItems.map((item: any) => {
      const isPercentage = item.dataType === "percentage" || String(item.typeName).toLowerCase().includes("phần trăm");
      return {
        id: String(item.id),
        code: item.policyCode || "",
        name: item.policyName || "",
        category: (isPercentage ? "bonus" : "allowance") as "allowance" | "bonus" | "deduction",
        description: item.description || item.typeName || "",
        fields: [
          {
            key: isPercentage ? "multiplier" : "amount",
            label: item.policyName || "",
            type: (isPercentage ? "percentage" : "money") as "percentage" | "money",
            unit: isPercentage ? "%" : "VNĐ/tháng",
            defaultValue: 0,
          },
        ],
        targetValues: {},
      };
    });

    return {
      items,
      totalRow,
      pageIndex: currentPageIndex,
      pageSize: currentPageSize,
      totalAllEmployees: typeof dataObj.totalAllEmployees === "number" ? dataObj.totalAllEmployees : undefined,
      totalAssignedEmployees: typeof dataObj.totalAssignedEmployees === "number" ? dataObj.totalAssignedEmployees : undefined,
      totalUnassignedEmployees: typeof dataObj.totalUnassignedEmployees === "number" ? dataObj.totalUnassignedEmployees : undefined,
      totalActiveEmployees: typeof dataObj.totalActiveEmployees === "number" ? dataObj.totalActiveEmployees : undefined,
      totalResignedEmployees: typeof dataObj.totalResignedEmployees === "number" ? dataObj.totalResignedEmployees : undefined,
      totalTransferredEmployees: typeof dataObj.totalTransferredEmployees === "number" ? dataObj.totalTransferredEmployees : undefined,
    };
  },
  addPoliciesToProject: async (
    projectId: string,
    payload: {
      PolicyItemIds: number[];
      EffectiveFrom: string;
      EffectiveTo?: string | null;
    }
  ) => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/policies`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        PolicyItemIds: payload.PolicyItemIds,
        EffectiveFrom: payload.EffectiveFrom,
        EffectiveTo: payload.EffectiveTo ? payload.EffectiveTo : null,
      }),
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể thêm chế độ vào dự án (Status: ${response.status})`,
        "ADD_POLICIES_FAILED",
        response.status
      );
    }

    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi thêm chế độ vào dự án",
        "API_ERROR",
        response.status
      );
    }

    return resJson.data;
  },
  getProjectPolicies: async (
    id: string,
    params?: { pageIndex?: number; pageSize?: number; search?: string }
  ): Promise<ProjectPoliciesResponseData> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const pageIndex = params?.pageIndex ?? 1;
    const pageSize = params?.pageSize ?? 20;
    const search = params?.search ?? "";

    const query = new URLSearchParams();
    query.set("pageIndex", String(pageIndex));
    query.set("pageSize", String(pageSize));
    if (search) query.set("search", search);

    const url = `${baseUrl}/api/web/payroll/projects/${id}/policies?${query.toString()}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể tải danh sách chế độ dự án (Status: ${response.status})`,
        "FETCH_PROJECT_POLICIES_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lấy danh sách chế độ dự án",
        "API_ERROR",
        response.status
      );
    }

    const data = resJson.data || {};
    const rawColumns = Array.isArray(data.columns) ? data.columns : (Array.isArray(data.Columns) ? data.Columns : []);
    const rawRows = Array.isArray(data.rows) ? data.rows : (Array.isArray(data.Rows) ? data.Rows : []);

    const columns: ProjectPolicyColumn[] = rawColumns.map((c: any) => ({
      id: c.id ?? c.Id,
      name: c.name ?? c.Name ?? "",
    }));

    const rows: ProjectPolicyRow[] = rawRows.map((r: any) => {
      const rawOptions = r.options ?? r.Options;
      const options: ProjectPolicyOption[] | undefined = Array.isArray(rawOptions)
        ? rawOptions.map((opt: any) => ({
            group: opt.group ?? opt.Group,
            value: String(opt.value ?? opt.Value ?? ""),
            label: opt.label ?? opt.Label ?? "",
          }))
        : undefined;

      return {
        policyId: r.policyId ?? r.PolicyId,
        policyName: r.policyName ?? r.PolicyName ?? "",
        policyCode: r.policyCode ?? r.PolicyCode ?? "",
        dataType: r.dataType ?? r.DataType ?? "string",
        controlType: r.controlType ?? r.ControlType,
        options,
        effectiveFrom: r.effectiveFrom ?? r.EffectiveFrom ?? null,
        effectiveTo: r.effectiveTo ?? r.EffectiveTo ?? null,
        values: r.values ?? r.Values ?? {},
      };
    });

    return {
      columns,
      rows,
      pageIndex: typeof data.pageIndex === "number" ? data.pageIndex : (typeof data.PageIndex === "number" ? data.PageIndex : pageIndex),
      pageSize: typeof data.pageSize === "number" ? data.pageSize : (typeof data.PageSize === "number" ? data.PageSize : pageSize),
      totalRow: typeof data.totalRow === "number" ? data.totalRow : (typeof data.TotalRow === "number" ? data.TotalRow : rows.length),
    };
  },
  updateProjectPolicyValues: async (
    projectId: string,
    payload: Array<{
      PolicyId: number | string;
      EffectiveFrom: string;
      EffectiveTo?: string | null;
      Note?: string;
      Values: Array<{
        TargetGroupId: number | string;
        PolicyValue: string;
      }>;
    }>
  ) => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/policies`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const bodyData = payload.map((item) => ({
      PolicyId: Number(item.PolicyId),
      EffectiveFrom: item.EffectiveFrom,
      EffectiveTo: item.EffectiveTo ? String(item.EffectiveTo).slice(0, 10) : null,
      Note: item.Note ?? "",
      Values: item.Values.map((v) => ({
        TargetGroupId: Number(v.TargetGroupId),
        PolicyValue: String(v.PolicyValue ?? ""),
      })),
    }));

    const response = await fetch(url, {
      method: "PUT",
      headers,
      body: JSON.stringify(bodyData),
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể cập nhật chế độ (Status: ${response.status})`,
        "UPDATE_POLICY_FAILED",
        response.status
      );
    }

    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi cập nhật chế độ",
        "API_ERROR",
        response.status
      );
    }

    return resJson;
  },
  deleteProjectPolicy: async (projectId: string, policyId: string | number) => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/policies/${policyId}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "DELETE",
      headers,
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể bỏ chế độ khỏi dự án (Status: ${response.status})`,
        "DELETE_POLICY_FAILED",
        response.status
      );
    }

    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi xóa chế độ khỏi dự án",
        "API_ERROR",
        response.status
      );
    }

    return resJson;
  },
  getAttendanceConfig: (id: string) => request<AttendanceConfig>(`/api/projects/${id}/attendance-config`).then((item) => item.data),
  saveAttendanceConfig: (id: string, payload: AttendanceConfig) => request<AttendanceConfig>(`/api/projects/${id}/attendance-config`, { method: "PUT", body: JSON.stringify(payload) }).then((item) => item.data),
  getOvertimeTypes: () => request<OvertimeType[]>("/api/overtime-types").then((item) => item.data),
  getOvertimeConfigs: (id: string) => request<ProjectOvertimeConfig[]>(`/api/projects/${id}/overtime-configs`).then((item) => item.data),
  saveOvertimeConfigs: (id: string, payload: ProjectOvertimeConfig[]) => request<ProjectOvertimeConfig[]>(`/api/projects/${id}/overtime-configs`, { method: "PUT", body: JSON.stringify(payload) }).then((item) => item.data),
  getFormulaVariables: async () => {
    try {
      const all = await api.getAllVariables();
      return all.map((v) => ({
        code: v.code,
        name: v.name,
        group: (v.group as FormulaVariable["group"]) || "employee",
        unit: v.unit || "đ",
        description: v.description || undefined,
        defaultValue: v.defaultValue !== null && v.defaultValue !== undefined ? Number(v.defaultValue) : undefined,
        sampleValue: v.defaultValue !== null && v.defaultValue !== undefined ? Number(v.defaultValue) : 0,
        isCustom: !v.isSystem,
      }));
    } catch {
      return [];
    }
  },
  getProjectCustomVariables: async (id: string) => {
    try {
      const prj = await api.getProjectVariables(id);
      return prj.map((pv) => ({
        id: String(pv.id || pv.variableId),
        projectId: id,
        variableId: pv.variableId,
        code: pv.code || `VAR_${pv.variableId}`,
        name: pv.name || pv.code,
        description: pv.description || undefined,
        unit: pv.unit || "đ",
        value: pv.value !== null && pv.value !== undefined && pv.value !== "" ? Number(pv.value) : null,
        defaultValue: pv.defaultValue !== null && pv.defaultValue !== undefined ? Number(pv.defaultValue) : undefined,
        updatedAt: pv.effectiveFrom || undefined,
      }));
    } catch {
      return [];
    }
  },
  saveProjectCustomVariables: (id: string, payload: Array<{ code: string; value: number | null }>) => request<ProjectCustomVariable[]>(`/api/projects/${id}/custom-variables`, { method: "PUT", body: JSON.stringify(payload) }).then((item) => item.data),
  getFormulas: (id: string) => request<SalaryFormula[]>(`/api/projects/${id}/formulas`).then((item) => item.data),
  saveFormulas: (id: string, payload: SalaryFormula[]) => request<SalaryFormula[]>(`/api/projects/${id}/formulas`, { method: "PUT", body: JSON.stringify(payload) }).then((item) => item.data),
  validateFormulas: (id: string, payload: SalaryFormula[]) => request<{ valid: boolean; errors: string[] }>(`/api/projects/${id}/formulas/validate`, { method: "POST", body: JSON.stringify(payload) }).then((item) => item.data),
  getDataMappings: (id: string) => request<DataMapping[]>(`/api/projects/${id}/data-mappings`).then((item) => item.data),
  saveDataMappings: (id: string, payload: DataMapping[]) => request<DataMapping[]>(`/api/projects/${id}/data-mappings`, { method: "PUT", body: JSON.stringify(payload) }).then((item) => item.data),
  validateDataMappings: (id: string) => request<{ valid: boolean; issues: string[]; checkedAt: string }>(`/api/projects/${id}/data-mappings/validate`, { method: "POST" }).then((item) => item.data),
  getTestEmployees: () => request<TestEmployee[]>("/api/test-employees").then((item) => item.data),
  runTest: (id: string, payload: { employeeId: string; period: string }) => request<TestRunResult>(`/api/projects/${id}/test-runs`, { method: "POST", body: JSON.stringify(payload) }).then((item) => item.data),

  getProjectEmployees: async (
    projectId: string,
    params?: {
      pageIndex?: number;
      pageSize?: number;
      search?: string;
      isAssigned?: boolean;
      groupId?: number | string;
      workingStatus?: string;
    }
  ): Promise<{
    items: Employee[];
    totalRow: number;
    pageIndex: number;
    pageSize: number;
    totalAllEmployees?: number;
    totalAssignedEmployees?: number;
    totalUnassignedEmployees?: number;
    totalActiveEmployees?: number;
    totalResignedEmployees?: number;
    totalTransferredEmployees?: number;
  }> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const pageIndex = params?.pageIndex ?? 1;
    const pageSize = params?.pageSize ?? 20;
    const search = (params?.search || "").trim();

    const query = new URLSearchParams();
    query.set("pageIndex", String(pageIndex));
    query.set("pageSize", String(pageSize));
    if (search) query.set("search", search);
    if (params?.isAssigned !== undefined) query.set("isAssigned", String(params.isAssigned));
    if (
      params?.groupId !== undefined &&
      params?.groupId !== null &&
      String(params.groupId) !== "" &&
      String(params.groupId) !== "all" &&
      String(params.groupId) !== "unassigned"
    ) {
      query.set("groupId", String(params.groupId));
    }
    if (params?.workingStatus && params.workingStatus !== "all") {
      query.set("workingStatus", params.workingStatus);
    }

    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/employees?${query.toString()}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể tải danh sách nhân viên dự án (Status: ${response.status})`,
        "FETCH_PROJECT_EMPLOYEES_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lấy danh sách nhân sự",
        "API_ERROR",
        response.status
      );
    }

    const dataObj = resJson.data || {};
    const rawItems: any[] = Array.isArray(dataObj.items)
      ? dataObj.items
      : Array.isArray(dataObj.rows)
        ? dataObj.rows
        : Array.isArray(dataObj)
          ? dataObj
          : Array.isArray(resJson.data)
            ? resJson.data
            : [];
    const totalRow: number = typeof dataObj.totalRow === "number" ? dataObj.totalRow : rawItems.length;
    const currentPageIndex: number = typeof dataObj.pageIndex === "number" ? dataObj.pageIndex : pageIndex;
    const currentPageSize: number = typeof dataObj.pageSize === "number" ? dataObj.pageSize : pageSize;

    const items: Employee[] = rawItems.map((item: any) => {
      const code = item.employeeCode || item.code || "";
      const rawGroupId = item.currentGroupId ?? item.groupId ?? item.targetGroupId ?? item.employeeGroupId;
      const rawGroupName = item.currentGroupName ?? item.groupName ?? item.targetGroupName ?? item.employeeGroupName;
      const parsedGroupId = (rawGroupId !== null && rawGroupId !== undefined && String(rawGroupId).trim() !== "" && String(rawGroupId) !== "0")
        ? String(rawGroupId)
        : undefined;
      const rawWorkingStatus = item.workingStatus ?? item.WorkingStatus;
      const normalizedWorkingStatus = rawWorkingStatus ? String(rawWorkingStatus).toUpperCase() : undefined;
      const isCurrentProj =
        item.isCurrentProject !== undefined
          ? Boolean(item.isCurrentProject)
          : item.IsCurrentProject !== undefined
            ? Boolean(item.IsCurrentProject)
            : undefined;
      const derivedStatus: Employee["status"] =
        normalizedWorkingStatus === "RESIGNED" || item.status === "TERMINATED" || item.status === "resigned"
          ? "resigned"
          : normalizedWorkingStatus === "ACTIVE" || normalizedWorkingStatus === "TRANSFERRED" || item.status === "ACTIVE" || item.status === "active"
            ? "active"
            : isCurrentProj !== undefined
              ? "active"
              : "probation";

      return {
        id: String(code || item.id || item.employeeId || ""),
        code: code,
        name: item.fullName || item.name || "",
        gender: item.gender || "",
        idCard: item.idNumber || item.idCard || "",
        phone: item.phoneNumber || item.phone || "",
        email: item.email || "",
        projectId: String(item.projectId ?? projectId),
        projectCode: item.projectCode || "",
        department: item.departmentName || item.department || "",
        position: item.positionName || item.position || "",
        joinDate: item.joinDate || "",
        resignationDate: item.resignationDate || undefined,
        status: derivedStatus,
        workingStatus: normalizedWorkingStatus,
        isCurrentProject: isCurrentProj,
        groupId: parsedGroupId,
        groupName: rawGroupName ? String(rawGroupName) : undefined,
      };
    });

    return {
      items,
      totalRow,
      pageIndex: currentPageIndex,
      pageSize: currentPageSize,
      totalAllEmployees: typeof dataObj.totalAllEmployees === "number" ? dataObj.totalAllEmployees : undefined,
      totalAssignedEmployees: typeof dataObj.totalAssignedEmployees === "number" ? dataObj.totalAssignedEmployees : undefined,
      totalUnassignedEmployees: typeof dataObj.totalUnassignedEmployees === "number" ? dataObj.totalUnassignedEmployees : undefined,
      totalActiveEmployees: typeof dataObj.totalActiveEmployees === "number" ? dataObj.totalActiveEmployees : undefined,
      totalResignedEmployees: typeof dataObj.totalResignedEmployees === "number" ? dataObj.totalResignedEmployees : undefined,
      totalTransferredEmployees: typeof dataObj.totalTransferredEmployees === "number" ? dataObj.totalTransferredEmployees : undefined,
    };
  },

  // ================= OpenAPI 3.0 (01-nguoi-phu-thuoc.yaml) Methods =================
  getPayrollCyclesV3: () =>
    request<Array<{ id: number; code: string; name: string; isCurrent: boolean; startDate?: string; endDate?: string }>>("/api/web/payroll/payroll-cycles").then((res) => res.data),

  getProjectsV3: async (): Promise<Array<{ projectId: number; projectCode: string; projectName: string; active?: boolean }>> => {
    try {
      const rawBaseUrl = getApiBaseUrl();
      const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
      const token = getAuthToken();
      const headers: Record<string, string> = { Accept: "*/*" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`${baseUrl}/api/web/payroll/projects?pageSize=100`, { headers });
      if (res.ok) {
        const json: any = await res.json();
        const dataObj = json.data || {};
        const rawItems: any[] = Array.isArray(dataObj.items) ? dataObj.items : Array.isArray(dataObj) ? dataObj : [];
        return rawItems.map((item: any) => ({
          projectId: Number(item.projectId ?? item.id ?? 0),
          projectCode: item.projectCode || "",
          projectName: item.projectName || "",
          active: true,
        }));
      }
      return [];
    } catch {
      return [];
    }
  },

  getProjectEmployeesV3: async (projectId?: number | string): Promise<ProjectEmployeeOption[]> => {
    try {
      const targetProjectId = projectId;
      const isAll = !targetProjectId || targetProjectId === "all";
      const endpoint = isAll
        ? "/api/web/payroll/employees?pageSize=200"
        : `/api/web/payroll/projects/${targetProjectId}/employees?pageSize=200`;

      // 1. First try standard request
      try {
        const res = await request<any>(endpoint);
        const rawData = res?.data;
        const rawItems: any[] = Array.isArray(rawData?.items)
          ? rawData.items
          : Array.isArray(rawData)
            ? rawData
            : Array.isArray(rawData?.data)
              ? rawData.data
              : [];

        if (rawItems.length > 0) {
          return rawItems.map((item: any) => ({
            employeeCode: item.employeeCode || item.code || item.EmployeeCode || "",
            fullName: item.fullName || item.name || item.FullName || item.EmployeeName || "",
            gender: item.gender || "Nam",
            projectId: Number(item.projectId ?? (isAll ? 1017 : targetProjectId)),
            projectCode: item.projectCode || "",
            projectName: item.projectName || "",
            positionName: item.positionName || item.position || item.PositionName || "Nhân viên",
            taxCode: item.taxCode || item.TaxCode || "",
            idNumber: item.idNumber || item.idCard || item.IdNumber || "",
          }));
        }
      } catch { }

      // 2. Direct fetch with auth headers
      const rawBaseUrl = getApiBaseUrl();
      const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
      const token = getAuthToken();
      const headers: Record<string, string> = { Accept: "*/*" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${baseUrl}${endpoint}`, { headers });
      if (res.ok) {
        const json: any = await res.json();
        const dataObj = json.data || {};
        const rawItems: any[] = Array.isArray(dataObj.items) ? dataObj.items : Array.isArray(dataObj) ? dataObj : [];
        if (rawItems.length > 0) {
          return rawItems.map((item: any) => ({
            employeeCode: item.employeeCode || item.code || item.EmployeeCode || "",
            fullName: item.fullName || item.name || item.FullName || item.EmployeeName || "",
            gender: item.gender || "Nam",
            projectId: Number(item.projectId ?? (isAll ? 1017 : targetProjectId)),
            projectCode: item.projectCode || "",
            projectName: item.projectName || "",
            positionName: item.positionName || item.position || "Nhân viên",
            taxCode: item.taxCode || "",
            idNumber: item.idNumber || "",
          }));
        }
      }

      // 3. Fallback: if isAll and nothing returned, try /api/employees
      if (isAll) {
        try {
          const res = await request<any>("/api/employees?pageSize=100");
          const rawItems: any[] = Array.isArray(res?.data) ? res.data : Array.isArray((res?.data as any)?.items) ? (res.data as any).items : [];
          if (rawItems.length > 0) {
            return rawItems.map((emp: any) => ({
              employeeCode: emp.employeeCode || emp.code || "",
              fullName: emp.fullName || emp.name || "",
              gender: emp.gender || "Nam",
              projectId: Number(emp.projectId || 1017),
              projectCode: emp.projectCode || "",
              projectName: emp.department || "",
              positionName: emp.position || "Nhân viên",
              taxCode: emp.taxCode || "",
              idNumber: emp.nationalId || emp.idNumber || "",
            }));
          }
        } catch { }
      }

      return [];
    } catch {
      return [];
    }
  },

  getDependentRelationshipsV3: async (): Promise<RelationshipItem[]> => [
    { code: "CON_RUOT_NUOI", name: "Con ruột / Con nuôi", requiresDocument: true },
    { code: "VO_CHONG", name: "Vợ / Chồng", requiresDocument: true },
    { code: "CHA_ME_DE", name: "Cha mẹ đẻ", requiresDocument: true },
    { code: "CHA_ME_VO_CHONG", name: "Cha mẹ vợ / Cha mẹ chồng", requiresDocument: true },
    { code: "NGUOI_NUOI_DUONG_HOP_PHAP", name: "Người nuôi dưỡng hợp pháp", requiresDocument: true },
    { code: "KHAC", name: "Khác", requiresDocument: false },
  ],

  getDependentDocumentTypesV3: (): Promise<DocumentTypeItem[]> =>
    request<any[]>("/api/web/payroll/dependent-document-types")
      .then((res) => {
        const raw = Array.isArray(res.data) ? res.data : [];
        return raw.map((item: any) => ({
          code: (item.documentTypeCode || item.code) as DocumentTypeCode,
          name: (item.documentTypeName || item.name) as string,
          id: item.id,
          isRequired: item.isRequired,
        }));
      })
      .catch(() => [
        { code: "GKS", name: "Giấy khai sinh" },
        { code: "CCCD", name: "Căn cước công dân" },
        { code: "GDKKH", name: "Giấy chứng nhận kết hôn" },
        { code: "SHK", name: "Sổ hộ khẩu" },
        { code: "GXN_KHUYETTAT", name: "Giấy xác nhận khuyết tật" },
        { code: "GXN_SINHVIEN", name: "Giấy xác nhận sinh viên" },
        { code: "BAN_CAM_KET", name: "Bản cam kết" },
      ] as DocumentTypeItem[]),

  getDependentsSummaryV3: async (projectId?: string | number): Promise<DependentSummaryResponseV3> => {
    try {
      const res = await api.getDependentsV3({
        projectId: projectId && projectId !== "all" ? String(projectId) : undefined,
        pageSize: 100,
      });
      const items = res.items || [];
      const total = res.total || items.length;
      const pendingCount = items.filter((d) => d.status === "PENDING").length;
      const approvedCount = items.filter((d) => d.status === "APPROVED").length;
      const rejectedCount = items.filter((d) => d.status === "REJECTED").length;
      const draftCount = items.filter((d) => d.status === "DRAFT").length;
      return {
        total,
        counts: [
          { status: "PENDING", count: pendingCount, label: "Chờ phê duyệt" },
          { status: "APPROVED", count: approvedCount, label: "Đã phê duyệt" },
          { status: "REJECTED", count: rejectedCount, label: "Bị từ chối" },
          { status: "DRAFT", count: draftCount, label: "Bản nháp" },
        ],
      };
    } catch {
      return {
        total: 0,
        counts: [
          { status: "PENDING", count: 0, label: "Chờ phê duyệt" },
          { status: "APPROVED", count: 0, label: "Đã phê duyệt" },
          { status: "REJECTED", count: 0, label: "Bị từ chối" },
          { status: "DRAFT", count: 0, label: "Bản nháp" },
        ],
      };
    }
  },

  getDependentsV3: (params?: { projectId?: string | number; search?: string; keyword?: string; relationship?: string; status?: string; employeeCode?: string; page?: number; pageIndex?: number; pageSize?: number }) => {
    const queryParams: Record<string, string> = {};
    if (params?.projectId && params.projectId !== "all") queryParams.projectId = String(params.projectId);
    if (params?.keyword || params?.search) queryParams.keyword = String(params.keyword || params.search);
    if (params?.relationship && params.relationship !== "all") queryParams.relationship = String(params.relationship);
    if (params?.status && params.status !== "all") queryParams.status = String(params.status);
    if (params?.employeeCode) queryParams.employeeCode = String(params.employeeCode);
    queryParams.pageIndex = String(params?.pageIndex || params?.page || 1);
    queryParams.pageSize = String(params?.pageSize || 10);
    const query = new URLSearchParams(queryParams);
    return request<any>(`/api/web/payroll/dependents?${query}`).then((res) => {
      const d = res.data || {};
      const total = Number(d.totalRow ?? d.total ?? d.totalCount ?? (Array.isArray(d.items) ? d.items.length : 0));
      const pageSize = Number(d.pageSize || params?.pageSize || 10);
      const page = Number(d.pageIndex || d.page || params?.pageIndex || params?.page || 1);
      const totalPages = Math.max(1, Math.ceil(total / (pageSize || 10)));
      const rawList = Array.isArray(d.items) ? d.items : Array.isArray(d) ? d : [];
      const items: DependentDetailV3[] = rawList.map((item: any) => {
        const emp = item.employee || {};
        const rawStatus = String(item.status || item.Status || "PENDING").trim().toUpperCase();
        const validStatus: DependentStatusV3 = (["PENDING", "APPROVED", "REJECTED", "DRAFT"].includes(rawStatus)
          ? rawStatus
          : "PENDING") as DependentStatusV3;

        return {
          id: Number(item.id ?? item.dependentId ?? item.DependentId ?? item.Id ?? 0),
          employee: {
            employeeCode: emp.employeeCode || item.employeeCode || item.EmployeeCode || "",
            fullName: emp.fullName || item.employeeName || item.EmployeeName || emp.name || "",
            project: emp.project || {
              projectId: Number(item.projectId ?? 0),
              projectCode: item.projectCode || "",
              projectName: item.projectName || "",
            },
          },
          fullName: item.fullName || item.dependentName || item.DependentName || "",
          dateOfBirth: item.dateOfBirth || item.DateOfBirth || "",
          identityNumber:
            item.dependentIdNumber ||
            item.DependentIdNumber ||
            item.identityNumber ||
            item.IdentityNumber ||
            item.idNumber ||
            item.IdNumber ||
            "",
          taxCode:
            item.dependentTaxCode ||
            item.DependentTaxCode ||
            item.taxCode ||
            item.TaxCode ||
            "",
          relationship: typeof item.relationship === "object" && item.relationship !== null
            ? item.relationship
            : {
              code: (item.relationship || item.Relationship || "CON_RUOT_NUOI") as RelationshipCode,
              name: (item.relationshipName || item.relationship || item.Relationship || "Người phụ thuộc") as string,
            },
          effectiveFrom: item.effectiveFrom || item.EffectiveFrom || "",
          effectiveTo: item.effectiveTo || item.EffectiveTo || "",
          status: validStatus,
          canApprove: validStatus === "PENDING",
          canReject: validStatus === "PENDING",
          canEdit: true,
          documentsCount: Number(item.documentsCount ?? item.DocumentsCount ?? (Array.isArray(item.documents) ? item.documents.length : 0)),
          documents: Array.isArray(item.documents) ? item.documents : [],
          approvedBy: item.approvedBy,
          approvedAt: item.approvedAt,
          rejectionReason: item.rejectionReason,
        };
      });

      return {
        items,
        total,
        page,
        pageSize,
        totalPages,
        totalRow: total,
      } as DependentListResponseV3;
    });
  },

  getDependentDetailV3: (dependentId: number | string) =>
    request<any>(`/api/web/payroll/dependents/${dependentId}`).then((res) => {
      const item = res.data || {};
      const emp = item.employee || {};
      const rawStatus = String(item.status || item.Status || "PENDING").trim().toUpperCase();
      const validStatus: DependentStatusV3 = (["PENDING", "APPROVED", "REJECTED", "DRAFT"].includes(rawStatus)
        ? rawStatus
        : "PENDING") as DependentStatusV3;

      return {
        id: Number(item.id ?? item.dependentId ?? item.DependentId ?? item.Id ?? dependentId),
        employee: {
          employeeCode: emp.employeeCode || item.employeeCode || item.EmployeeCode || "",
          fullName: emp.fullName || item.employeeName || item.EmployeeName || emp.name || "",
          project: emp.project || {
            projectId: Number(item.projectId ?? 0),
            projectCode: item.projectCode || "",
            projectName: item.projectName || "",
          },
        },
        fullName: item.fullName || item.dependentName || item.DependentName || "",
        dateOfBirth: item.dateOfBirth || item.DateOfBirth || "",
        identityNumber:
          item.dependentIdNumber ||
          item.DependentIdNumber ||
          item.identityNumber ||
          item.IdentityNumber ||
          item.idNumber ||
          item.IdNumber ||
          "",
        taxCode:
          item.dependentTaxCode ||
          item.DependentTaxCode ||
          item.taxCode ||
          item.TaxCode ||
          "",
        relationship: typeof item.relationship === "object" && item.relationship !== null
          ? item.relationship
          : {
            code: (item.relationship || item.Relationship || "CON_RUOT_NUOI") as RelationshipCode,
            name: (item.relationshipName || item.relationship || item.Relationship || "Người phụ thuộc") as string,
          },
        effectiveFrom: item.effectiveFrom || item.EffectiveFrom || "",
        effectiveTo: item.effectiveTo || item.EffectiveTo || "",
        status: validStatus,
        canApprove: validStatus === "PENDING",
        canReject: validStatus === "PENDING",
        canEdit: true,
        documentsCount: Number(item.documentsCount ?? item.DocumentsCount ?? (Array.isArray(item.documents) ? item.documents.length : 0)),
        documents: Array.isArray(item.documents) ? item.documents : [],
        approvedBy: item.approvedBy,
        approvedAt: item.approvedAt,
        rejectionReason: item.rejectionReason,
      } as DependentDetailV3;
    }),

  createDependentV3: (payload: CreateDependentRequestV3 | any) => {
    const body = {
      EmployeeCode: (payload as any).EmployeeCode || (payload as any).employeeCode,
      DependentName: (payload as any).DependentName || (payload as any).fullName,
      Relationship: (payload as any).Relationship || (payload as any).relationshipCode || (payload as any).relationship,
      DateOfBirth: (payload as any).DateOfBirth || (payload as any).dateOfBirth,
      IdNumber: (payload as any).IdNumber || (payload as any).identityNumber,
      TaxCode: (payload as any).TaxCode || (payload as any).taxCode,
      EffectiveFrom: (payload as any).EffectiveFrom || (payload as any).effectiveFrom,
      EffectiveTo: (payload as any).EffectiveTo || (payload as any).effectiveTo,
    };
    return request<DependentDetailV3>("/api/web/payroll/dependents", {
      method: "POST",
      body: JSON.stringify(body),
    }).then((res) => res.data);
  },

  updateDependentV3: (dependentId: number | string, payload: UpdateDependentRequestV3 | any) => {
    const body = {
      DependentName: (payload as any).DependentName || (payload as any).fullName,
      Relationship: (payload as any).Relationship || (payload as any).relationshipCode || (payload as any).relationship,
      DateOfBirth: (payload as any).DateOfBirth || (payload as any).dateOfBirth,
      IdNumber: (payload as any).IdNumber || (payload as any).identityNumber,
      TaxCode: (payload as any).TaxCode || (payload as any).taxCode,
      EffectiveFrom: (payload as any).EffectiveFrom || (payload as any).effectiveFrom,
      EffectiveTo: (payload as any).EffectiveTo || (payload as any).effectiveTo,
    };
    return request<DependentDetailV3>(`/api/web/payroll/dependents/${dependentId}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }).then((res) => res.data);
  },

  approveDependentV3: (dependentId: number | string) =>
    request<DependentDetailV3>(`/api/web/payroll/dependents/${dependentId}/approve`, {
      method: "POST",
    }).then((res) => res.data),

  rejectDependentV3: (dependentId: number | string, reason: string) =>
    request<DependentDetailV3>(`/api/web/payroll/dependents/${dependentId}/reject`, {
      method: "POST",
      body: JSON.stringify({ RejectionReason: reason }),
    }).then((res) => res.data),

  approveBulkDependentsV3: (dependentIds: number[]) =>
    request<{ approvedCount?: number }>("/api/web/payroll/dependents/approve-bulk", {
      method: "POST",
      body: JSON.stringify({ DependentIds: dependentIds }),
    }).then((res) => res.data),

  getDependentDocumentsV3: (dependentId: number | string) =>
    request<DependentDocument[]>(`/api/web/payroll/dependents/${dependentId}/documents`).then((res) => res.data),

  saveDependentDocumentV3: (payload: any) =>
    request<DependentDocument>("/api/web/payroll/dependents/documents", {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((res) => res.data),

  uploadDependentDocumentV3: (dependentId: number | string, formData: FormData) =>
    request<DependentDocument>(`/api/web/payroll/dependents/${dependentId}/documents`, {
      method: "POST",
      body: formData,
    }).then((res) => res.data),

  downloadDependentImportTemplateV3: async (): Promise<void> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const headers: Record<string, string> = { Accept: "*/*" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${baseUrl}/api/web/payroll/dependents/download-import-template`, {
      headers,
    });
    if (!res.ok) {
      throw new Error(`Tải template thất bại: ${res.status} ${res.statusText}`);
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Template_Import_NguoiPhuThuoc.xlsx";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  importDependentsExcelV3: async (file: File): Promise<ImportDependentResponseV3> => {
    const formData = new FormData();
    formData.append("file", file);
    return request<ImportDependentResponseV3>("/api/web/payroll/dependents/import", {
      method: "POST",
      body: formData,
    }).then((res) => res.data);
  },

  getDependentAuditLogsV3: (params?: { keyword?: string; action?: string; fromDate?: string; toDate?: string; dependentId?: number | string; page?: number; pageIndex?: number; pageSize?: number }) => {
    const queryParams: Record<string, string> = {};
    if (params?.keyword) queryParams.keyword = String(params.keyword);
    if (params?.action && params.action !== "all") queryParams.action = String(params.action);
    if (params?.fromDate) queryParams.fromDate = String(params.fromDate);
    if (params?.toDate) queryParams.toDate = String(params.toDate);
    queryParams.pageIndex = String(params?.pageIndex || params?.page || 1);
    queryParams.pageSize = String(params?.pageSize || 20);
    const query = new URLSearchParams(queryParams);
    return request<any>(`/api/web/payroll/dependents/audit-logs?${query}`).then((res) => {
      const rawData = res.data || res || {};
      const rawList = Array.isArray(rawData)
        ? rawData
        : (rawData.items || rawData.Items || rawData.data || rawData.rows || []);
      const items: AuditLogV3[] = rawList.map((item: any, idx: number) => {
        const actorObj = item.actor || item.Actor || {};
        const actorName =
          (typeof actorObj === "string" ? actorObj : actorObj.fullName || actorObj.FullName || actorObj.name || actorObj.Name) ||
          item.actorName ||
          item.ActorName ||
          item.createdByName ||
          item.CreatedByName ||
          item.createdBy ||
          item.CreatedBy ||
          item.userName ||
          item.UserName ||
          item.user ||
          "Hệ thống";
        const actorRole =
          (typeof actorObj === "object" ? actorObj.roleName || actorObj.RoleName || actorObj.role || actorObj.Role : "") ||
          item.actorRole ||
          item.ActorRole ||
          item.roleName ||
          item.RoleName ||
          "Quản trị viên";

        const depObj = item.dependent || item.Dependent;
        const depName =
          (typeof depObj === "object" && depObj !== null
            ? depObj.fullName || depObj.FullName || depObj.dependentName || depObj.DependentName || depObj.name
            : typeof depObj === "string"
              ? depObj
              : "") ||
          item.dependentName ||
          item.DependentName ||
          item.fullName ||
          item.FullName ||
          "";

        return {
          id: Number(item.id ?? item.Id ?? item.logId ?? item.LogId ?? idx + 1),
          eventType: (item.eventType || item.EventType || item.action || item.Action || "UPDATE") as any,
          occurredAt: item.occurredAt || item.OccurredAt || item.createdAt || item.CreatedAt || item.time || new Date().toISOString(),
          actor: {
            id: actorObj.id || actorObj.Id || item.actorId || item.ActorId,
            fullName: actorName,
            roleName: actorRole,
          },
          employee: item.employee || item.Employee,
          dependent: depName
            ? {
              id: Number(depObj?.id || depObj?.Id || item.dependentId || item.DependentId || 0),
              fullName: depName,
            }
            : null,
          description:
            item.description ||
            item.Description ||
            item.message ||
            item.Message ||
            item.actionLabel ||
            item.ActionLabel ||
            item.details ||
            item.Details ||
            "Thao tác hồ sơ người phụ thuộc",
          metadata: item.metadata || item.Metadata,
        };
      });

      return {
        items,
        total: Number(rawData.total ?? rawData.Total ?? rawData.totalRow ?? items.length),
        page: Number(rawData.page ?? rawData.Page ?? rawData.pageIndex ?? 1),
        pageSize: Number(rawData.pageSize ?? rawData.PageSize ?? 20),
      } as AuditLogListResponseV3;
    });
  },

  // ================= 02. Phép năm (Leaves - OpenAPI: WebPayroll - Leave) =================
  getLeavesV3: (params?: {
    projectId?: string | number;
    year?: number | string;
    keyword?: string;
    search?: string;
    filter?: AnnualLeaveViewFilter | string;
    pageIndex?: number;
    page?: number;
    pageSize?: number;
  }) => {
    const queryParams: Record<string, string> = {};
    if (params?.projectId && params.projectId !== "all") queryParams.projectId = String(params.projectId);
    if (params?.year && params.year !== "all") queryParams.year = String(params.year);
    const searchVal = params?.keyword || params?.search;
    if (searchVal) queryParams.keyword = String(searchVal);

    // Map frontend filter name to backend valid enum values: all, official, probation, resigned, available, expired
    const mapFilter = (f?: string): string | undefined => {
      if (!f) return undefined;
      const upper = String(f).toUpperCase();
      if (upper === "ALL") return undefined;
      if (upper === "OFFICIAL_ELIGIBLE" || upper === "OFFICIAL") return "official";
      if (upper === "PROBATION_OR_NO_CONTRACT" || upper === "PROBATION") return "probation";
      if (upper === "TERMINATED" || upper === "RESIGNED") return "resigned";
      if (upper === "HAS_AVAILABLE_LEAVE" || upper === "AVAILABLE") return "available";
      if (upper === "EXHAUSTED" || upper === "EXPIRED") return "expired";
      return f.toLowerCase();
    };

    const backendFilter = mapFilter(params?.filter);
    if (backendFilter) queryParams.filter = backendFilter;

    queryParams.pageIndex = String(params?.pageIndex || params?.page || 1);
    queryParams.pageSize = String(params?.pageSize || 10);

    const query = new URLSearchParams(queryParams);
    return request<any>(`/api/web/payroll/leaves?${query}`).then((res) => {
      const rawData = res.data || res || {};
      const rawList = Array.isArray(rawData)
        ? rawData
        : (rawData.items || rawData.Items || rawData.data || rawData.rows || []);

      const items: AnnualLeaveEmployee[] = rawList.map((item: any) => {
        const emp = item.employee || item.Employee || {};
        const rawStatus = String(item.status || item.Status || emp.status || "").toUpperCase();
        const rawContract = String(item.contractType || item.ContractType || "").toUpperCase();
        const isTerminated = Boolean(
          item.offDate ||
          item.OffDate ||
          item.terminationDate ||
          item.TerminationDate ||
          rawStatus === "RESIGNED" ||
          rawStatus === "TERMINATED"
        );

        let employmentType: EmploymentType = "OFFICIAL_CONTRACT";
        if (rawStatus === "PROBATION" || rawContract === "PROBATION") {
          employmentType = "PROBATION";
        } else if (rawStatus === "RESIGNED" || rawStatus === "TERMINATED" || isTerminated) {
          employmentType = "NONE";
        } else if (rawStatus === "SEASONAL" || rawContract === "SEASONAL") {
          employmentType = "SEASONAL";
        } else if (rawStatus === "INTERN" || rawContract === "INTERN") {
          employmentType = "INTERN";
        }

        const standardDays = Number(
          item.totalAnnualLeave ??
          item.annualEntitlementDays ??
          item.AnnualEntitlementDays ??
          item.standardDays ??
          (employmentType === "OFFICIAL_CONTRACT" ? 12 : 0)
        );
        const used = Number(item.usedDays ?? item.UsedDays ?? item.takenDays ?? 0);
        const carryOver = Number(item.carryOverDays ?? item.CarryOverDays ?? item.transferredDays ?? 0);
        const avail = Number(item.availableDays ?? item.AvailableDays ?? (standardDays + carryOver - used));

        return {
          employee: {
            employeeCode: emp.employeeCode || item.employeeCode || item.EmployeeCode || "",
            fullName: emp.fullName || item.employeeName || item.EmployeeName || emp.name || item.fullName || "",
            project: emp.project || {
              projectId: Number(item.projectId ?? 0),
              projectCode: item.projectCode || item.ProjectCode || "",
              projectName: item.projectName || item.ProjectName || "",
            },
            department: emp.department || item.department || item.Department || "",
            position: emp.position || item.position || item.positionName || item.PositionName || "",
            status: isTerminated ? "TERMINATED" : (emp.status || item.status || "ACTIVE"),
          },
          employmentType,
          joinDate: item.joiningDate || item.JoiningDate || item.joinDate || item.JoinDate || "",
          terminationDate: item.offDate || item.OffDate || item.terminationDate || item.TerminationDate || null,
          entitlementStartDate: item.entitlementFrom || item.EntitlementFrom || item.entitlementStartDate || item.EntitlementStartDate || item.joiningDate || item.joinDate || null,
          entitlementStatus: item.entitlementStatus || item.EntitlementStatus || (isTerminated ? "Đã thôi việc" : employmentType === "OFFICIAL_CONTRACT" ? "Đang hưởng phép" : "Chờ ký HĐLĐ"),
          annualEntitlementDays: standardDays,
          carryOverDays: carryOver,
          usedDays: used,
          availableDays: avail,
        };
      });

      const total = Number(rawData.totalRow ?? rawData.total ?? rawData.Total ?? items.length);
      const page = Number(rawData.pageIndex ?? rawData.page ?? rawData.Page ?? Number(queryParams.pageIndex));
      const pageSize = Number(rawData.pageSize ?? rawData.PageSize ?? Number(queryParams.pageSize));
      const totalPages = Number(rawData.totalPages ?? (Math.ceil(total / (pageSize || 10)) || 1));

      return {
        items,
        total,
        page,
        pageSize,
        totalPages,
      } as AnnualLeaveListResponse;
    });
  },

  // Alias for backward compatibility
  getAnnualLeaveEmployeesV3: (params?: any) => api.getLeavesV3(params),

  getLeaveHistoryV3: (params: {
    employeeCode: string;
    year?: number | string;
    page?: number;
    pageSize?: number;
  }) => {
    const queryParams: Record<string, string> = {
      employeeCode: String(params.employeeCode),
    };
    if (params.year && params.year !== "all") queryParams.year = String(params.year);

    const query = new URLSearchParams(queryParams);
    return request<any>(`/api/web/payroll/leaves/history?${query}`).then((res) => {
      const rawData = res.data || res || {};
      const rawList = Array.isArray(rawData)
        ? rawData
        : (rawData.items || rawData.Items || rawData.data || rawData.rows || []);

      const items: AnnualLeaveHistoryItemV3[] = rawList.map((item: any, idx: number) => ({
        id: Number(item.id ?? item.Id ?? item.leaveId ?? idx + 1),
        fromDate: item.fromDate || item.FromDate || item.startDate || "",
        toDate: item.toDate || item.ToDate || item.endDate || "",
        days: Number(item.days ?? item.Days ?? item.duration ?? 1),
        leaveType: item.leaveType || item.LeaveType || item.typeName || "Nghỉ phép năm",
        reason: item.reason || item.Reason || item.note || "Nghỉ phép",
        approvedBy: {
          id: item.approvedBy?.id || item.approvedById,
          fullName: item.approvedBy?.fullName || item.approvedBy?.name || item.approvedByName || item.approverName || "Quản lý",
          roleName: item.approvedBy?.roleName || item.approverRole || "Phê duyệt",
        },
        approvedAt: item.approvedAt || item.ApprovedAt || item.createdAt || new Date().toISOString(),
      }));

      return {
        items,
        total: Number(rawData.total ?? rawData.Total ?? items.length),
        page: Number(params.page || 1),
        pageSize: Number(params.pageSize || 20),
        year: params.year ? Number(params.year) : undefined,
      } as AnnualLeaveHistoryResponse;
    });
  },

  getAnnualLeaveHistoryV3: (employeeCode: string, params?: { year?: number | string; page?: number; pageSize?: number }) =>
    api.getLeaveHistoryV3({ employeeCode, ...params }),

  downloadLeaveImportTemplateV3: async (): Promise<void> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const res = await fetch(`${baseUrl}/api/web/payroll/leave-balance/import-template`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      throw new Error(`Không thể tải biểu mẫu import phép năm (Status: ${res.status})`);
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Template_Import_PhepNam.xlsx";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  importLeaveExcelV3: async (file: File): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);
    return request<any>("/api/web/payroll/leave-balance/import", {
      method: "POST",
      body: formData,
    }).then((res) => res.data || res);
  },

  // ================= 03. Công đoàn phí (WebPayroll - Union) Swagger Methods =================
  getUnionsV3: (params?: {
    projectId?: string | number;
    keyword?: string;
    status?: UnionParticipationStatus | string;
    pageIndex?: number;
    pageSize?: number;
  }) => {
    const pageIndex = Number(params?.pageIndex ?? 1);
    const pageSize = Number(params?.pageSize ?? 20);

    const queryObj: Record<string, string> = {
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    };

    if (params?.projectId && String(params.projectId) !== "all") {
      queryObj.projectId = String(params.projectId);
    }
    if (params?.keyword && params.keyword.trim()) {
      queryObj.keyword = params.keyword.trim();
    }
    if (params?.status) {
      const rawStatus = String(params.status).trim();
      if (rawStatus === "PARTICIPATING" || rawStatus === "participating") {
        queryObj.status = "participating";
      } else if (
        rawStatus === "NOT_PARTICIPATING" ||
        rawStatus === "notParticipating" ||
        rawStatus === "not_participating"
      ) {
        queryObj.status = "notParticipating";
      } else if (rawStatus === "ALL" || rawStatus === "all") {
        queryObj.status = "all";
      }
    }

    const query = new URLSearchParams(queryObj).toString();
    return request<any>(`/api/web/payroll/unions?${query}`).then((res) => {
      const rawData = res.data || res || {};
      const rawList = Array.isArray(rawData)
        ? rawData
        : rawData.items || rawData.Items || rawData.data || rawData.rows || [];

      const items: UnionMemberItemV3[] = rawList.map((item: any) => {
        const empCode = item.employeeCode || item.EmployeeCode || item.code || "";
        const empName = item.employeeName || item.EmployeeName || item.fullName || item.name || "";
        const joinDate = item.unionJoinDate || item.UnionJoinDate || null;
        const joiningDate = item.joiningDate || item.JoiningDate || null;
        const offDate = item.offDate || item.OffDate || null;
        const amount = item.contributionAmount ?? item.ContributionAmount ?? null;
        const isActive = item.isActive ?? item.IsActive ?? (joinDate !== null || (amount && amount > 0));

        return {
          employee: {
            employeeCode: empCode,
            fullName: empName,
            department: item.departmentName || item.department || "",
            position: item.positionName || item.position || "",
            joinDate: joiningDate,
            terminationDate: offDate,
            isTerminated: Boolean(offDate),
            project: item.projectId
              ? {
                projectId: Number(item.projectId),
                projectCode: item.projectCode || String(item.projectId),
                projectName: item.projectName || "",
              }
              : undefined,
          },
          participating: Boolean(isActive),
          joinDate,
          leaveDate: offDate,
          contributionAmount: amount !== null ? Number(amount) : (isActive ? 23400 : 0),
          contributionFormula: item.contributionFormula || (isActive ? "1% Lương tối thiểu vùng" : "—"),
          note: item.note || item.Note || "",
          updatedAt: item.updatedAt || item.UpdatedAt || null,
        };
      });

      const total = Number(rawData.totalRow ?? rawData.total ?? rawData.Total ?? items.length);

      return {
        items,
        total,
        pageIndex,
        pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      };
    });
  },

  getUnionHistoryV3: (employeeCode: string) => {
    const query = new URLSearchParams({ employeeCode }).toString();
    return request<any>(`/api/web/payroll/unions/history?${query}`).then((res) => {
      const rawData = res.data || res || [];
      const rawList = Array.isArray(rawData)
        ? rawData
        : rawData.items || rawData.Items || rawData.data || [];

      const items: UnionHistoryItemV3[] = rawList.map((item: any, idx: number) => ({
        id: item.id ?? item.Id ?? idx + 1,
        employeeCode: item.employeeCode || item.EmployeeCode || employeeCode,
        occurredAt: item.occurredAt || item.OccurredAt || item.createdAt || new Date().toISOString(),
        action: item.action || item.Action || item.eventType || "",
        eventType: item.eventType || item.EventType || (item.action?.includes("Dừng") ? "LEFT" : "JOINED"),
        contributionAmount: item.contributionAmount ?? item.ContributionAmount ?? null,
        performedBy: {
          id: item.performedBy?.id || item.createdById || 0,
          fullName: item.performedBy?.fullName || item.createdByName || item.actor?.fullName || "Hệ thống",
          roleName: item.performedBy?.roleName || item.actor?.roleName || "Quản trị viên",
        },
        note: item.note || item.Note || item.reason || "",
      }));

      return {
        items,
        total: items.length,
      };
    });
  },

  registerUnionV3: (payload: RegisterUnionRequest) =>
    request<any>("/api/web/payroll/unions/register", {
      method: "POST",
      body: JSON.stringify({
        EmployeeCode: payload.employeeCode,
        UnionJoinDate: payload.unionJoinDate,
        ContributionAmount: payload.contributionAmount,
        Note: payload.note,
      }),
    }).then((res) => res.data),

  updateUnionContributionV3: (payload: UpdateUnionContributionRequest) =>
    request<any>("/api/web/payroll/unions/contribution", {
      method: "PUT",
      body: JSON.stringify({
        EmployeeCode: payload.employeeCode,
        ContributionAmount: payload.contributionAmount,
        Note: payload.note,
      }),
    }).then((res) => res.data),

  deactivateUnionV3: (payload: DeactivateUnionRequest) =>
    request<any>("/api/web/payroll/unions/deactivate", {
      method: "POST",
      body: JSON.stringify({
        EmployeeCode: payload.employeeCode,
        Note: payload.note,
      }),
    }).then((res) => res.data),

  importUnionExcelV3: async (file: File): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);
    return request<any>("/api/web/payroll/unions/import", {
      method: "POST",
      body: formData,
    }).then((res) => res.data);
  },

  downloadUnionImportTemplateV3: async (): Promise<void> => {
    const baseUrl = getApiBaseUrl().replace(/\/+$/, "");
    const token = getAuthToken();
    try {
      const res = await fetch(`${baseUrl}/api/web/payroll/unions/import-template`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "Mau_Import_Cong_Doan_Phi.xlsx";
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        return;
      }
    } catch {
      // fallback
    }
  },

  getUnionAuditLogsV3: (params?: {
    keyword?: string;
    action?: string;
    fromDate?: string;
    toDate?: string;
    pageIndex?: number;
    pageSize?: number;
  }) => {
    const pageIndex = Number(params?.pageIndex ?? 1);
    const pageSize = Number(params?.pageSize ?? 20);

    const queryObj: Record<string, string> = {
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    };
    if (params?.keyword && params.keyword.trim()) queryObj.keyword = params.keyword.trim();
    if (params?.action && params.action.trim()) queryObj.action = params.action.trim();
    if (params?.fromDate) queryObj.fromDate = params.fromDate;
    if (params?.toDate) queryObj.toDate = params.toDate;

    const query = new URLSearchParams(queryObj).toString();
    return request<any>(`/api/web/payroll/unions/audit-logs?${query}`).then((res) => {
      const rawData = res.data || res || {};
      const rawList = Array.isArray(rawData)
        ? rawData
        : rawData.items || rawData.Items || rawData.data || [];

      const items: UnionAuditLogItemV3[] = rawList.map((item: any, idx: number) => ({
        id: item.id ?? item.Id ?? idx + 1,
        occurredAt: item.occurredAt || item.OccurredAt || item.createdAt || new Date().toISOString(),
        action: item.action || item.Action || "Thay đổi",
        description: item.description || item.Description || item.note || "",
        actor: {
          id: item.actor?.id || item.createdById || 0,
          fullName: item.actor?.fullName || item.createdByName || "Hệ thống",
          roleName: item.actor?.roleName || "Quản trị viên",
        },
        employee: {
          id: item.employee?.id || item.employeeId || 0,
          employeeCode: item.employeeCode || item.EmployeeCode || item.employee?.employeeCode || "",
          fullName: item.employeeName || item.EmployeeName || item.employee?.fullName || "",
        },
      }));

      const total = Number(rawData.totalRow ?? rawData.total ?? items.length);
      return {
        items,
        total,
        pageIndex,
        pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      };
    });
  },

  // Backward-compatible aliases for legacy callers
  getUnionDuesMembersV3: (params?: {
    projectId?: string | number;
    participationStatus?: UnionDuesParticipationStatus | string;
    search?: string;
    page?: number;
    pageSize?: number;
  }) =>
    api.getUnionsV3({
      projectId: params?.projectId,
      keyword: params?.search,
      status: params?.participationStatus,
      pageIndex: params?.page,
      pageSize: params?.pageSize,
    }),

  getUnionDuesHistoryV3: (employeeCode: string) => api.getUnionHistoryV3(employeeCode),
  getUnionDuesAuditLogsV3: (params?: { page?: number; pageSize?: number }) =>
    api.getUnionAuditLogsV3({ pageIndex: params?.page, pageSize: params?.pageSize }),

  // ================= 04. Ngày công chuẩn (Standard Workdays) OpenAPI 3.0 Methods =================
  getStandardWorkdaysSummaryV3: (projectId?: string | number) => {
    const query = projectId && projectId !== "all" ? `?projectId=${projectId}` : "";
    return request<StandardWorkdaySummaryResponse>(`/api/web/payroll/standard-workdays/summary${query}`).then((res) => res.data);
  },

  getStandardWorkdayProjectDefaultV3: (projectId?: string | number) => {
    const query = projectId && projectId !== "all" ? `?projectId=${projectId}` : "";
    return request<{ projectId: number; defaultStandardDays: number; note: string }>(
      `/api/web/payroll/standard-workdays/project-default${query}`
    ).then((res) => res.data);
  },

  getStandardWorkdaysEmployeesV3: (params?: {
    projectId?: string | number;
    mode?: StandardWorkdayMode | string;
    search?: string;
    page?: number;
    pageSize?: number;
  }) => {
    const query = new URLSearchParams(
      Object.entries(params ?? {})
        .filter(([, v]) => v !== undefined && String(v) !== "" && v !== "all")
        .map(([k, v]) => [k, String(v)])
    );
    return request<StandardWorkdayListResponse>(`/api/web/payroll/standard-workdays/employees?${query}`).then((res) => res.data);
  },

  getStandardWorkdayDetailV3: (employeeCode: string) =>
    request<StandardWorkdayEmployeeV3>(`/api/web/payroll/standard-workdays/employees/${encodeURIComponent(employeeCode)}`).then((res) => res.data),

  updateStandardWorkdayV3: (employeeCode: string, payload: UpdateStandardWorkdayRequestV3) =>
    request<StandardWorkdayEmployeeV3>(`/api/web/payroll/standard-workdays/employees/${encodeURIComponent(employeeCode)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }).then((res) => res.data),

  restoreStandardWorkdayDefaultV3: (employeeCode: string) =>
    request<StandardWorkdayEmployeeV3>(
      `/api/web/payroll/standard-workdays/employees/${encodeURIComponent(employeeCode)}/restore-project-default`,
      { method: "POST" }
    ).then((res) => res.data),

  getStandardWorkdayHistoryV3: (employeeCode: string) =>
    request<{ employeeCode: string; history: any[] }>(
      `/api/web/payroll/standard-workdays/employees/${encodeURIComponent(employeeCode)}/history`
    ).then((res) => res.data),

  exportStandardWorkdaysExcelV3: async (params?: {
    projectId?: string | number;
    mode?: string;
    search?: string;
  }): Promise<{ fileName: string; fileUrl: string; totalRecords: number }> => {
    const query = new URLSearchParams(
      Object.entries(params ?? {})
        .filter(([, v]) => v !== undefined && String(v) !== "" && v !== "all")
        .map(([k, v]) => [k, String(v)])
    );
    return request<{ fileName: string; fileUrl: string; totalRecords: number }>(
      `/api/web/payroll/standard-workdays/export?${query}`
    ).then((res) => res.data);
  },

  downloadStandardWorkdaysImportTemplateV3: async (): Promise<void> => {
    const res = await fetch("/api/web/payroll/standard-workdays/import/template");
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Mau_Import_Ngay_Cong_Chuan.xlsx";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  importStandardWorkdaysExcelV3: async (file: File, projectId?: number | string): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);
    if (projectId) formData.append("projectId", String(projectId));
    return request<any>("/api/web/payroll/standard-workdays/import", {
      method: "POST",
      body: formData,
    }).then((res) => res.data);
  },

  getStandardWorkdaysAuditLogsV3: (params?: { page?: number; pageSize?: number }) => {
    const query = new URLSearchParams(
      Object.entries(params ?? {})
        .filter(([, v]) => v !== undefined && String(v) !== "")
        .map(([k, v]) => [k, String(v)])
    );
    return request<{ items: any[]; total: number }>(`/api/web/payroll/standard-workdays/audit-logs?${query}`).then((res) => res.data);
  },

  // ================= 05. Bảo hiểm xã hội (WebPayroll - Insurance) Swagger Methods =================
  getInsuranceParticipantsV3: (params?: {
    projectId?: string | number;
    month?: number;
    year?: number;
    status?: InsuranceParticipationStatus | InsurancePeriodStatus | string;
    type?: InsuranceChangeType | string;
    keyword?: string;
    search?: string;
    pageIndex?: number;
    page?: number;
    pageSize?: number;
  }) => {
    const pageIndex = Number(params?.pageIndex ?? params?.page ?? 1);
    const pageSize = Number(params?.pageSize ?? 20);
    const queryObj: Record<string, string> = {
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    };

    if (params?.projectId && String(params.projectId) !== "all") {
      queryObj.projectId = String(params.projectId);
    }
    if (params?.year) {
      queryObj.year = String(params.year);
    }
    if (params?.month) {
      queryObj.month = String(params.month);
    }
    if (params?.type && String(params.type) !== "ALL" && String(params.type) !== "all") {
      queryObj.type = String(params.type);
    }
    if (params?.status && String(params.status) !== "ALL" && String(params.status) !== "all") {
      const st = String(params.status).toUpperCase();
      if (["ACTIVE", "SUSPENDED", "STOPPED", "NEW_HIRE", "MATERNITY", "UNPAID_LEAVE", "TERMINATED"].includes(st)) {
        queryObj.type = st;
      } else {
        queryObj.status = String(params.status);
      }
    }
    const kw = params?.keyword || params?.search;
    if (kw && kw.trim()) {
      queryObj.keyword = kw.trim();
    }

    const query = new URLSearchParams(queryObj).toString();
    return request<any>(`/api/web/payroll/insurance/participants?${query}`).then((res) => {
      const rawData = res.data || res || {};
      const rawList = Array.isArray(rawData)
        ? rawData
        : rawData.items || rawData.Items || rawData.data || rawData.rows || [];

      let totalSalary = 0;
      let activeCount = 0;
      let suspendedCount = 0;
      let stoppedCount = 0;

      const items: InsuranceParticipantItemV3[] = rawList.map((item: any, idx: number) => {
        const empCode = item.employeeCode || item.EmployeeCode || item.code || "";
        const empName = item.fullName || item.FullName || item.employeeName || item.EmployeeName || item.name || "";
        const bookNumber = item.insuranceBookNumber || item.InsuranceBookNumber || item.socialInsuranceNumber || "";
        const sal = Number(item.insuranceSalary ?? item.InsuranceSalary ?? item.baseSalary ?? item.BaseSalary ?? item.contributionSalary ?? 0);
        const typeRaw = String(item.type || item.changeType || item.participationStatus || item.ParticipationStatus || "").toUpperCase();
        
        let status: InsuranceParticipationStatus = "ACTIVE";
        if (typeRaw === "SUSPENDED" || typeRaw === "MATERNITY" || typeRaw === "UNPAID_LEAVE" || typeRaw === "OM_DAU" || typeRaw === "THAI_SAN") {
          status = "SUSPENDED";
        } else if (typeRaw === "STOPPED" || typeRaw === "TERMINATED" || typeRaw === "GIAM_HAN" || typeRaw === "DECREASE") {
          status = "STOPPED";
        } else if (item.is_paticipant === false || item.isParticipant === false || item.isParticipating === false || item.is_participant === false) {
          status = "STOPPED";
        } else {
          status = "ACTIVE";
        }

        totalSalary += sal;
        if (status === "ACTIVE") activeCount++;
        else if (status === "SUSPENDED") suspendedCount++;
        else if (status === "STOPPED") stoppedCount++;

        const empRate = Number(item.employeeRate ?? item.employeeContributionRate ?? 10.5);
        const compRate = Number(item.companyRate ?? item.employerContributionRate ?? 21.5);
        const empAmount = Number(item.employeeAmount ?? item.employeeContribution ?? Math.round(sal * (empRate / 100)));
        const compAmount = Number(item.companyAmount ?? item.employerContribution ?? Math.round(sal * (compRate / 100)));
        const totAmount = Number(item.totalAmount ?? item.totalContribution ?? (empAmount + compAmount));

        return {
          id: Number(item.id ?? item.Id ?? idx + 1),
          employeeCode: empCode,
          employeeName: empName,
          employee: {
            employeeCode: empCode,
            fullName: empName,
            department: item.departmentName || item.department || "",
            position: item.position || item.title || "",
            project: item.projectId
              ? {
                projectId: Number(item.projectId),
                projectCode: item.projectCode || String(item.projectId),
                projectName: item.projectName || "",
              }
              : undefined,
          },
          projectId: item.projectId ? Number(item.projectId) : undefined,
          projectName: item.projectName || "",
          insuranceBookNumber: bookNumber,
          insuranceSalary: sal,
          baseSalary: sal,
          contributionSalary: sal,
          participationDate: item.participationDate || item.effectiveFrom || null,
          medicalFacility: item.medicalFacility || item.medicalFacilityName || item.medicalRegistrationPlace || null,
          year: item.year ? Number(item.year) : undefined,
          month: item.month ? Number(item.month) : undefined,
          type: item.type || item.changeType || undefined,
          changeType: item.type || item.changeType || undefined,
          isParticipating: item.isParticipating ?? item.is_paticipant ?? item.is_participant ?? item.isParticipant ?? (status === "ACTIVE"),
          is_paticipant: item.is_paticipant ?? item.is_participant ?? item.isParticipant ?? item.isParticipating ?? (status === "ACTIVE"),
          is_participant: item.is_paticipant ?? item.is_participant ?? item.isParticipant ?? item.isParticipating ?? (status === "ACTIVE"),
          isParticipant: item.is_paticipant ?? item.is_participant ?? item.isParticipant ?? item.isParticipating ?? (status === "ACTIVE"),
          isEligible: item.isEligible ?? item.is_paticipant ?? item.is_participant ?? item.isParticipant ?? (status === "ACTIVE"),
          participationStatus: status,
          status,
          employeeRate: empRate,
          companyRate: compRate,
          employeeAmount: empAmount,
          companyAmount: compAmount,
          totalAmount: totAmount,
          medicalFacilityId: item.medicalFacilityId ?? item.MedicalFacilityId ?? null,
          medicalFacilityCode: item.medicalFacilityCode || item.MedicalFacilityCode || null,
          medicalFacilityName: item.medicalFacility || item.medicalFacilityName || item.MedicalFacilityName || item.medicalRegistrationPlace || null,
          medicalRegistrationPlace: item.medicalFacility || item.medicalRegistrationPlace || null,
          effectiveFrom: item.effectiveFrom || item.EffectiveFrom || item.effectiveMonth || null,
          effectiveMonth: item.effectiveMonth || (item.effectiveFrom ? String(item.effectiveFrom).slice(0, 7) : null),
          employeeContributionRate: empRate,
          employeeContribution: empAmount,
          employerContributionRate: compRate,
          employerContribution: compAmount,
          totalContributionRate: empRate + compRate,
          totalContribution: totAmount,
          note: item.note || item.Note || null,
          confirmedBy: item.confirmedBy || (item.confirmedByName ? { fullName: item.confirmedByName } : undefined),
          confirmedAt: item.confirmedAt || item.ConfirmedAt || null,
        };
      });

      const total = Number(rawData.totalRow ?? rawData.total ?? rawData.Total ?? items.length);
      const page = Number(rawData.pageIndex ?? rawData.page ?? rawData.Page ?? pageIndex);
      const pSize = Number(rawData.pageSize ?? rawData.PageSize ?? pageSize);

      return {
        items,
        total,
        page,
        pageSize: pSize,
        totalPages: Math.ceil(total / pSize) || 1,
        summary: {
          total,
          activeCount: rawData.activeCount ?? activeCount,
          suspendedCount: rawData.suspendedCount ?? suspendedCount,
          stoppedCount: rawData.stoppedCount ?? stoppedCount,
          totalMonthlyContribution: rawData.totalMonthlyContribution ?? Math.round(totalSalary * 0.32),
          totalInsuranceSalary: rawData.totalInsuranceSalary ?? totalSalary,
          pendingChangesCount: rawData.pendingChangesCount ?? 0,
        },
      } as InsuranceParticipantListResponseV3;
    });
  },

  searchInsuranceEmployeesV3: (params?: { projectId?: string | number; keyword?: string; limit?: number }) => {
    const queryObj: Record<string, string> = {};
    if (params?.projectId && String(params.projectId) !== "all") queryObj.projectId = String(params.projectId);
    if (params?.keyword) queryObj.keyword = params.keyword.trim();
    if (params?.limit) queryObj.limit = String(params.limit);
    const query = new URLSearchParams(queryObj).toString();
    return request<any>(`/api/web/payroll/insurance/employees/search?${query}`).then((res) => {
      const raw = res.data || res || [];
      const list = Array.isArray(raw) ? raw : raw.items || raw.data || [];
      return list.map((item: any) => ({
        employeeCode: item.employeeCode || item.code || "",
        employeeName: item.employeeName || item.fullName || item.name || "",
        projectId: item.projectId ? Number(item.projectId) : null,
        projectName: item.projectName || "",
        hasInsurance: Boolean(item.hasInsurance ?? item.isParticipating ?? false),
        insuranceBookNumber: item.insuranceBookNumber || item.socialInsuranceNumber || null,
        baseSalary: item.baseSalary ? Number(item.baseSalary) : null,
        medicalFacility: item.medicalFacility || item.medicalFacilityName || null,
        year: item.year ? Number(item.year) : null,
        month: item.month ? Number(item.month) : null,
      })) as InsuranceEmployeeSearchItem[];
    });
  },

  previewInsuranceContributionV3: (params: { baseSalary: number; month?: number; year?: number }) => {
    const now = new Date();
    const queryObj: Record<string, string> = {
      baseSalary: String(params.baseSalary || 0),
      month: String(params.month ?? (now.getMonth() + 1)),
      year: String(params.year ?? now.getFullYear()),
    };
    const query = new URLSearchParams(queryObj).toString();

    return request<any>(`/api/web/payroll/insurance/contribution-preview?${query}`)
      .then((res) => {
        const d = res.data || res || {};
        const base = Number(d.baseSalary ?? d.BaseSalary ?? params.baseSalary);
        const empRateTotal = Number(d.employeeRateTotal ?? 10.5);
        const compRateTotal = Number(d.companyRateTotal ?? 21.5);
        const empAmountTotal = Number(d.employeeAmountTotal ?? Math.round(base * (empRateTotal / 100)));
        const compAmountTotal = Number(d.companyAmountTotal ?? Math.round(base * (compRateTotal / 100)));
        const totalAmount = Number(d.totalAmount ?? (empAmountTotal + compAmountTotal));

        const items = Array.isArray(d.items)
          ? d.items.map((it: any) => ({
            insuranceTypeId: Number(it.insuranceTypeId || 0),
            typeCode: it.typeCode || "",
            typeName: it.typeName || "",
            employeeRate: Number(it.employeeRate || 0),
            companyRate: Number(it.companyRate || 0),
            maxBaseAmount: it.maxBaseAmount ? Number(it.maxBaseAmount) : null,
            appliedBaseAmount: Number(it.appliedBaseAmount || base),
            employeeAmount: Number(it.employeeAmount || 0),
            companyAmount: Number(it.companyAmount || 0),
          }))
          : undefined;

        return {
          baseSalary: base,
          effectiveFrom: d.effectiveFrom || null,
          employeeRateTotal: empRateTotal,
          companyRateTotal: compRateTotal,
          employeeAmountTotal: empAmountTotal,
          companyAmountTotal: compAmountTotal,
          totalAmount: totalAmount,
          items,
          // Legacy fields for backward compatibility
          socialInsuranceEmployee: Number(d.socialInsuranceEmployee ?? Math.round(base * 0.08)),
          healthInsuranceEmployee: Number(d.healthInsuranceEmployee ?? Math.round(base * 0.015)),
          unemploymentInsuranceEmployee: Number(d.unemploymentInsuranceEmployee ?? Math.round(base * 0.01)),
          totalEmployeeContribution: empAmountTotal,
          socialInsuranceEmployer: Number(d.socialInsuranceEmployer ?? Math.round(base * 0.175)),
          healthInsuranceEmployer: Number(d.healthInsuranceEmployer ?? Math.round(base * 0.03)),
          unemploymentInsuranceEmployer: Number(d.unemploymentInsuranceEmployer ?? Math.round(base * 0.01)),
          totalEmployerContribution: compAmountTotal,
          totalContribution: totalAmount,
        } as InsuranceContributionPreview;
      })
      .catch(() => {
        // Safe fallback calculation
        const base = Number(params.baseSalary || 0);
        return {
          baseSalary: base,
          employeeRateTotal: 10.5,
          companyRateTotal: 21.5,
          employeeAmountTotal: Math.round(base * 0.105),
          companyAmountTotal: Math.round(base * 0.215),
          totalAmount: Math.round(base * 0.32),
          socialInsuranceEmployee: Math.round(base * 0.08),
          healthInsuranceEmployee: Math.round(base * 0.015),
          unemploymentInsuranceEmployee: Math.round(base * 0.01),
          totalEmployeeContribution: Math.round(base * 0.105),
          socialInsuranceEmployer: Math.round(base * 0.175),
          healthInsuranceEmployer: Math.round(base * 0.03),
          unemploymentInsuranceEmployer: Math.round(base * 0.01),
          totalEmployerContribution: Math.round(base * 0.215),
          totalContribution: Math.round(base * 0.32),
        } as InsuranceContributionPreview;
      });
  },

  createInsuranceChangeV3: (payload: CreateInsurancePeriodRequest) => {
    // Standardize changeType enum
    let normalizedChangeType = payload.type || payload.changeType || "NEW_HIRE";
    if (normalizedChangeType === "TANG_MOI") normalizedChangeType = "NEW_HIRE";
    else if (normalizedChangeType === "DIEU_CHINH_LUONG") normalizedChangeType = "SALARY_ADJUSTMENT";
    else if (normalizedChangeType === "GIAM_HAN") normalizedChangeType = "TERMINATED";
    else if (normalizedChangeType === "NGHI_THAI_SAN") normalizedChangeType = "MATERNITY";
    else if (normalizedChangeType === "NGHI_OM_DAU") normalizedChangeType = "UNPAID_LEAVE";

    const effDate = payload.effectiveFrom ? new Date(payload.effectiveFrom) : new Date();
    const year = payload.year ?? (!isNaN(effDate.getFullYear()) ? effDate.getFullYear() : new Date().getFullYear());
    const month = payload.month ?? (!isNaN(effDate.getMonth()) ? effDate.getMonth() + 1 : new Date().getMonth() + 1);

    const body: Record<string, any> = {
      employeeCode: payload.employeeCode,
      insuranceBookNumber: payload.insuranceBookNumber || payload.newInsuranceBookNumber || null,
      projectId: payload.projectId ? Number(payload.projectId) : null,
      year: Number(year),
      month: Number(month),
      baseSalary: payload.baseSalary ?? payload.newBaseSalary ?? null,
      type: normalizedChangeType,
      isParticipating: payload.isParticipating ?? (normalizedChangeType !== "TERMINATED" && payload.newParticipationStatus !== "STOPPED"),
      note: payload.note || payload.reason || null,
    };

    return request<any>("/api/web/payroll/insurance/changes", {
      method: "POST",
      body: JSON.stringify(body),
    }).then((res) => res.data || res);
  },

  getInsuranceChangesV3: (params?: {
    projectId?: string | number;
    year?: number;
    month?: number;
    status?: string;
    keyword?: string;
    search?: string;
    type?: string;
    changeType?: string;
    pageIndex?: number;
    page?: number;
    pageSize?: number;
  }) => {
    const pageIndex = Number(params?.pageIndex ?? params?.page ?? 1);
    const pageSize = Number(params?.pageSize ?? 20);
    const queryObj: Record<string, string> = {
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    };

    if (params?.projectId && String(params.projectId) !== "all") {
      queryObj.projectId = String(params.projectId);
    }
    if (params?.year) {
      queryObj.year = String(params.year);
    }
    if (params?.month) {
      queryObj.month = String(params.month);
    }
    if (params?.status && String(params.status) !== "ALL" && String(params.status) !== "all") {
      queryObj.status = String(params.status).toLowerCase();
    }
    const t = params?.type || params?.changeType;
    if (t && String(t) !== "ALL" && String(t) !== "all") {
      queryObj.type = String(t);
    }
    const kw = params?.keyword || params?.search;
    if (kw && kw.trim()) {
      queryObj.keyword = kw.trim();
    }

    const query = new URLSearchParams(queryObj).toString();
    return request<any>(`/api/web/payroll/insurance/changes?${query}`).then((res) => {
      const rawData = res.data || res || {};
      const rawList = Array.isArray(rawData)
        ? rawData
        : rawData.items || rawData.Items || rawData.data || rawData.rows || [];

      const items: InsuranceChangeItemV3[] = rawList.map((item: any, idx: number) => {
        const empCode = item.employeeCode || item.EmployeeCode || item.code || "";
        const empName = item.fullName || item.FullName || item.employeeName || item.EmployeeName || item.name || "";
        const chType = item.type || item.changeType || item.ChangeType || "NEW_HIRE";
        const st = String(item.status || item.Status || "PENDING").toUpperCase();

        return {
          id: Number(item.id ?? item.Id ?? idx + 1),
          employeeCode: empCode,
          employeeName: empName,
          employee: {
            employeeCode: empCode,
            fullName: empName,
            department: item.departmentName || item.department || "",
            position: item.position || item.title || "",
          },
          projectId: item.projectId ? Number(item.projectId) : null,
          projectName: item.projectName || "",
          year: item.year ? Number(item.year) : undefined,
          month: item.month ? Number(item.month) : undefined,
          baseSalary: item.baseSalary ? Number(item.baseSalary) : (item.newBaseSalary ? Number(item.newBaseSalary) : undefined),
          isParticipating: item.isParticipating ?? true,
          type: chType,
          changeType: chType,
          changeTypeName: item.changeTypeName || item.ChangeTypeName || chType,
          effectiveFrom: item.effectiveFrom || (item.year && item.month ? `${item.year}-${String(item.month).padStart(2, "0")}-01` : ""),
          effectiveMonth: item.effectiveMonth || (item.year && item.month ? `${item.year}-${String(item.month).padStart(2, "0")}` : ""),
          oldBaseSalary: item.oldBaseSalary ?? item.OldBaseSalary ?? item.oldSalary ?? null,
          newBaseSalary: item.newBaseSalary ?? item.NewBaseSalary ?? item.baseSalary ?? null,
          oldSalary: item.oldBaseSalary ?? item.oldSalary ?? null,
          newSalary: item.newBaseSalary ?? item.baseSalary ?? null,
          oldInsuranceBookNumber: item.oldInsuranceBookNumber || item.OldInsuranceBookNumber || null,
          newInsuranceBookNumber: item.newInsuranceBookNumber || item.NewInsuranceBookNumber || item.insuranceBookNumber || null,
          oldParticipationStatus: item.oldParticipationStatus || item.OldParticipationStatus || null,
          newParticipationStatus: item.newParticipationStatus || item.NewParticipationStatus || null,
          medicalFacilityId: item.medicalFacilityId ?? item.MedicalFacilityId ?? null,
          medicalFacility: item.medicalFacility || null,
          medicalFacilityName: item.medicalFacilityName || item.MedicalFacilityName || item.medicalFacility || null,
          reason: item.reason || item.Reason || item.note || "",
          reasonCode: item.reasonCode || item.ReasonCode || null,
          status: st,
          statusName: st === "CONFIRMED" ? "Đã xác nhận" : st === "REJECTED" ? "Từ chối" : "Chờ xác nhận",
          note: item.note || item.reason || null,
          statusNote: item.statusNote || null,
          externalDossierCode: item.externalDossierCode || item.ExternalDossierCode || item.reconciliationCode || null,
          reconciliationCode: item.externalDossierCode || item.reconciliationCode || null,
          fileName: item.fileName || item.FileName || null,
          filePath: item.filePath || item.FilePath || null,
          documents: item.documents || [],
          createdAt: item.createdAt || item.CreatedAt || "",
          confirmedAt: item.confirmedAt || item.ConfirmedAt || null,
          confirmedByName: item.confirmedByName || item.ConfirmedByName || null,
          approvedAt: item.approvedAt || item.ApprovedAt || null,
        };
      });

      const total = Number(rawData.totalRow ?? rawData.total ?? rawData.Total ?? items.length);
      const page = Number(rawData.pageIndex ?? rawData.page ?? rawData.Page ?? pageIndex);
      const pSize = Number(rawData.pageSize ?? rawData.PageSize ?? pageSize);

      return {
        items,
        total,
        page,
        pageSize: pSize,
        totalPages: Math.ceil(total / pSize) || 1,
      } as InsuranceChangeListResponseV3;
    });
  },

  getInsuranceChangeDetailV3: (id: number | string) =>
    request<any>(`/api/web/payroll/insurance/changes/${id}`).then((res) => res.data || res),

  confirmInsuranceChangeV3: (id: number | string, payload?: ConfirmInsuranceChangeRequest) =>
    request<any>(`/api/web/payroll/insurance/changes/${id}/confirm`, {
      method: "POST",
      body: JSON.stringify({
        note: payload?.note || payload?.externalDossierCode || undefined,
      }),
    }).then((res) => res.data || res),

  rejectInsuranceChangeV3: (id: number | string, payload?: { note?: string }) =>
    request<any>(`/api/web/payroll/insurance/changes/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({
        note: payload?.note || undefined,
      }),
    }).then((res) => res.data || res),

  uploadInsuranceChangeDocumentV3: async (id: number | string, file: File, documentType?: string): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);
    if (documentType) formData.append("documentType", documentType);
    return request<any>(`/api/web/payroll/insurance/changes/${id}/documents`, {
      method: "POST",
      body: formData,
    }).then((res) => res.data || res);
  },

  downloadInsuranceImportTemplateV3: async (): Promise<void> => {
    const baseUrl = getApiBaseUrl().replace(/\/+$/, "");
    const token = getAuthToken();
    const res = await fetch(`${baseUrl}/api/web/payroll/insurance/import-template`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Template_Import_DongBHXH.xlsx";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  getInsuranceHistoryV3: (
    id: number | string,
    params?: {
      year?: number;
      month?: number;
      pageIndex?: number;
      page?: number;
      pageSize?: number;
    }
  ): Promise<InsurancePeriodHistoryResponse> => {
    const pageIndex = Number(params?.pageIndex ?? params?.page ?? 1);
    const pageSize = Number(params?.pageSize ?? 20);
    const queryObj: Record<string, string> = {
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    };
    if (params?.year) queryObj.year = String(params.year);
    if (params?.month) queryObj.month = String(params.month);
    const query = new URLSearchParams(queryObj).toString();

    return request<any>(`/api/web/payroll/insurance/${id}/history?${query}`).then((res) => {
      const rawData = res.data || res || {};
      const rawList = Array.isArray(rawData)
        ? rawData
        : rawData.items || rawData.Items || rawData.data || rawData.rows || [];

      const items: InsurancePeriodHistoryItem[] = rawList.map((item: any, idx: number) => ({
        id: Number(item.id ?? item.Id ?? idx + 1),
        year: Number(item.year ?? item.Year ?? new Date().getFullYear()),
        month: Number(item.month ?? item.Month ?? 1),
        employeeCode: item.employeeCode || item.EmployeeCode || "",
        employeeName: item.employeeName || item.EmployeeName || item.fullName || "",
        projectName: item.projectName || item.ProjectName || null,
        baseSalary: Number(item.baseSalary ?? item.BaseSalary ?? item.insuranceSalary ?? item.newBaseSalary ?? 0),
        type: item.type || item.Type || item.changeType || "ACTIVE",
        changeType: item.type || item.Type || item.changeType || "ACTIVE",
        isParticipating: Boolean(item.isParticipating ?? item.IsParticipating ?? true),
        status: item.status || item.Status || "confirmed",
        note: item.note || item.Note || item.reason || null,
        statusNote: item.statusNote || item.StatusNote || null,
        createdAt: item.createdAt || item.CreatedAt || null,
        effectiveFrom: item.effectiveFrom || item.EffectiveFrom || (item.year && item.month ? `${item.year}-${String(item.month).padStart(2, "0")}-01` : null),
        effectiveMonth: item.effectiveMonth || (item.year && item.month ? `${item.year}-${String(item.month).padStart(2, "0")}` : null),
        newBaseSalary: Number(item.baseSalary ?? item.BaseSalary ?? item.newBaseSalary ?? 0),
        newSalary: Number(item.baseSalary ?? item.BaseSalary ?? item.newSalary ?? 0),
        externalDossierCode: item.externalDossierCode || item.ExternalDossierCode || null,
      }));

      const total = Number(rawData.totalRow ?? rawData.total ?? rawData.Total ?? items.length);
      const page = Number(rawData.pageIndex ?? rawData.page ?? rawData.Page ?? pageIndex);
      const limit = Number(rawData.pageSize ?? rawData.limit ?? pageSize);
      const totalPages = Math.ceil(total / limit) || 1;

      return {
        items,
        total,
        page,
        pageSize: limit,
        totalPages,
      };
    });
  },

  importInsuranceExcelV3: async (file: File, projectId?: number | string): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);
    if (projectId && String(projectId) !== "all") {
      formData.append("projectId", String(projectId));
    }
    return request<any>("/api/web/payroll/insurance/import", {
      method: "POST",
      body: formData,
    }).then((res) => res.data || res);
  },

  // Backwards-compatible aliases for Insurance
  getSocialInsuranceMembersV3: (params?: any) => api.getInsuranceParticipantsV3(params),
  getSocialInsuranceChangesV3: (params?: any) => api.getInsuranceChangesV3(params),
  getSocialInsuranceSummaryV3: (projectId?: any) =>
    api.getInsuranceParticipantsV3({ projectId, pageSize: 1 }).then((res) => res.summary),
  getSocialInsuranceMemberDetailV3: (employeeCode: string) =>
    api.getInsuranceParticipantsV3({ keyword: employeeCode, pageSize: 1 }).then((res) => res.items[0]),
  getSocialInsuranceMemberHistoryV3: (employeeCode: string) =>
    api.getInsuranceChangesV3({ keyword: employeeCode }).then((res) => ({ employeeCode, history: res.items })),
  getSocialInsuranceChangeDetailV3: (changeId: number | string) => api.getInsuranceChangeDetailV3(changeId),
  createSocialInsuranceChangeV3: (payload: any) =>
    api.createInsuranceChangeV3({
      employeeCode: payload.employeeCode,
      changeType: payload.changeType,
      effectiveFrom: payload.effectiveFrom || (payload.effectiveMonth ? `${payload.effectiveMonth}-01` : new Date().toISOString().slice(0, 10)),
      newBaseSalary: payload.newSalary ?? payload.newBaseSalary,
      reason: payload.reason,
    }),
  confirmSocialInsuranceReconciliationV3: (changeId: number | string, payload: { reconciliationCode: string; note?: string }) =>
    api.confirmInsuranceChangeV3(changeId, { note: payload.reconciliationCode || payload.note }),
  downloadSocialInsuranceImportTemplateV3: () => api.downloadInsuranceImportTemplateV3(),
  importSocialInsuranceExcelV3: (file: File, projectId?: any) => api.importInsuranceExcelV3(file, projectId),

  // ================= 05.1 Điều chỉnh BHXH (WebPayroll - Insurance Adjustments) Methods =================
  getInsuranceAdjustments: (params?: {
    projectId?: string | number;
    year?: number;
    month?: number;
    adjustmentType?: InsuranceAdjustmentType | string;
    status?: InsuranceAdjustmentStatus | string;
    keyword?: string;
    pageIndex?: number;
    pageSize?: number;
  }): Promise<InsuranceAdjustmentListResponse> => {
    const pageIndex = Number(params?.pageIndex ?? 1);
    const pageSize = Number(params?.pageSize ?? 20);
    const queryObj: Record<string, string> = {
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    };

    if (params?.projectId && String(params.projectId) !== "all") {
      queryObj.projectId = String(params.projectId);
    }
    if (params?.year) {
      queryObj.year = String(params.year);
    }
    if (params?.month) {
      queryObj.month = String(params.month);
    }
    if (params?.adjustmentType && String(params.adjustmentType) !== "ALL" && String(params.adjustmentType) !== "all") {
      queryObj.adjustmentType = String(params.adjustmentType);
    }
    if (params?.status && String(params.status) !== "ALL" && String(params.status) !== "all") {
      queryObj.status = String(params.status).toLowerCase();
    }
    if (params?.keyword && params.keyword.trim()) {
      queryObj.keyword = params.keyword.trim();
    }

    const query = new URLSearchParams(queryObj).toString();
    return request<any>(`/api/web/payroll/insurance/adjustments?${query}`).then((res) => {
      const rawData = res.data || res || {};
      const rawList = Array.isArray(rawData)
        ? rawData
        : rawData.items || rawData.Items || rawData.data || rawData.rows || [];

      const items: InsuranceAdjustmentItem[] = rawList.map((item: any, idx: number) => {
        const empCode = item.employeeCode || item.EmployeeCode || item.code || "";
        const empName = item.employeeName || item.FullName || item.fullName || item.name || "";
        const type = (item.adjustmentType || item.AdjustmentType || "PREV_PERIOD_ADJ") as InsuranceAdjustmentType;
        const st = (item.status || item.Status || "pending").toLowerCase() as InsuranceAdjustmentStatus;

        let typeName = item.adjustmentTypeName || item.AdjustmentTypeName;
        if (!typeName) {
          if (type === "PREV_PERIOD_ADJ") typeName = "Điều chỉnh kỳ trước trừ chi phí NLĐ";
          else if (type === "HI_CARD_DEDUCTION") typeName = "Trừ thẻ BHYT";
          else if (type === "HI_CARD_REFUND") typeName = "Thối thu lại tiền thẻ cho NLĐ";
          else typeName = type;
        }

        let statusName = item.statusName;
        if (!statusName) {
          if (st === "confirmed") statusName = "Đã duyệt";
          else if (st === "rejected") statusName = "Từ chối";
          else statusName = "Chờ duyệt";
        }

        return {
          id: Number(item.id ?? item.Id ?? idx + 1),
          employeeCode: empCode,
          employeeName: empName,
          employee: {
            employeeCode: empCode,
            fullName: empName,
            department: item.departmentName || item.department || "",
            position: item.position || item.title || "",
          },
          projectId: item.projectId ? Number(item.projectId) : null,
          projectName: item.projectName || "",
          adjustmentType: type,
          adjustmentTypeName: typeName,
          applyYear: Number(item.applyYear ?? item.ApplyYear ?? new Date().getFullYear()),
          applyMonth: Number(item.applyMonth ?? item.ApplyMonth ?? 1),
          refYear: item.refYear ?? item.RefYear ?? null,
          refMonth: item.refMonth ?? item.RefMonth ?? null,
          amount: Number(item.amount ?? item.Amount ?? 0),
          status: st,
          statusName,
          note: item.note || item.Note || null,
          statusNote: item.statusNote || item.StatusNote || null,
          decisionNumber: item.decisionNumber || item.DecisionNumber || null,
          decisionDate: item.decisionDate || item.DecisionDate || null,
          importBatchId: item.importBatchId ?? item.ImportBatchId ?? null,
          documentCount: Number(item.documentCount ?? (item.documents?.length || 0)),
          documents: item.documents || [],
          createdAt: item.createdAt || item.CreatedAt || "",
          createdBy: item.createdBy ? Number(item.createdBy) : null,
          updatedAt: item.updatedAt || null,
          updatedBy: item.updatedBy ? Number(item.updatedBy) : null,
        };
      });

      const total = Number(rawData.totalCount ?? rawData.totalRow ?? rawData.total ?? rawData.Total ?? items.length);
      const page = Number(rawData.pageIndex ?? rawData.page ?? rawData.Page ?? pageIndex);
      const pSize = Number(rawData.pageSize ?? rawData.PageSize ?? pageSize);

      return {
        items,
        totalCount: total,
        total,
        pageIndex: page,
        pageSize: pSize,
        totalPages: Math.ceil(total / pSize) || 1,
      };
    });
  },

  getInsuranceAdjustmentDetail: (id: number | string): Promise<InsuranceAdjustmentItem> =>
    request<any>(`/api/web/payroll/insurance/adjustments/${id}`).then((res) => res.data || res),

  createInsuranceAdjustment: (payload: CreateInsuranceAdjustmentRequest) =>
    request<any>("/api/web/payroll/insurance/adjustments", {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((res) => res.data || res),

  updateInsuranceAdjustment: (id: number | string, payload: UpdateInsuranceAdjustmentRequest) =>
    request<any>(`/api/web/payroll/insurance/adjustments/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }).then((res) => res.data || res),

  deleteInsuranceAdjustment: (id: number | string) =>
    request<any>(`/api/web/payroll/insurance/adjustments/${id}`, {
      method: "DELETE",
    }).then((res) => res.data || res),

  confirmInsuranceAdjustment: (id: number | string, payload?: ConfirmInsuranceAdjustmentRequest) =>
    request<any>(`/api/web/payroll/insurance/adjustments/${id}/confirm`, {
      method: "POST",
      body: JSON.stringify(payload || {}),
    }).then((res) => res.data || res),

  rejectInsuranceAdjustment: (id: number | string, payload: RejectInsuranceAdjustmentRequest) =>
    request<any>(`/api/web/payroll/insurance/adjustments/${id}/reject`, {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((res) => res.data || res),

  uploadInsuranceAdjustmentDocument: async (
    id: number | string,
    file: File,
    documentType: string = "DECISION"
  ): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("documentType", documentType);
    return request<any>(`/api/web/payroll/insurance/adjustments/${id}/documents`, {
      method: "POST",
      body: formData,
    }).then((res) => res.data || res);
  },

  deleteInsuranceAdjustmentDocument: (documentId: number | string) =>
    request<any>(`/api/web/payroll/insurance/adjustments/documents/${documentId}`, {
      method: "DELETE",
    }).then((res) => res.data || res),

  importInsurancePeriodsV3: async (file: File, projectId?: number | string): Promise<InsuranceImportPeriodsResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    if (projectId && String(projectId) !== "all") {
      formData.append("projectId", String(projectId));
    }
    return request<any>("/api/web/payroll/insurance/import-periods", {
      method: "POST",
      body: formData,
    }).then((res) => res.data || res);
  },

  // ================= 06. Chế độ phụ cấp (Benefits & Allowances) OpenAPI 3.0 Methods =================
  getBenefitsAllowanceSummaryV3: (projectId?: string | number) => {
    const query = projectId && projectId !== "all" ? `?projectId=${projectId}` : "";
    return request<BenefitsAllowanceSummaryResponse>(`/api/web/payroll/benefits-allowances/summary${query}`).then((res) => res.data);
  },

  getMasterAllowanceTypesV3: () =>
    request<Array<{ code: string; name: string; defaultAmount: number; unit?: string }>>(
      "/api/web/payroll/master-data/allowance-types"
    ).then((res) => res.data),

  getBenefitsAllowanceProjectDefaultsV3: () =>
    request<EmployeeAllowanceItemV3[]>("/api/web/payroll/benefits-allowances/project-defaults").then((res) => res.data),

  getBenefitsAllowanceEmployeesV3: (params?: {
    projectId?: string | number;
    mode?: BenefitsAllowanceMode | string;
    search?: string;
    page?: number;
    pageSize?: number;
  }) => {
    const query = new URLSearchParams(
      Object.entries(params ?? {})
        .filter(([, v]) => v !== undefined && String(v) !== "" && v !== "all")
        .map(([k, v]) => [k, String(v)])
    );
    return request<BenefitsAllowanceListResponse>(`/api/web/payroll/benefits-allowances/employees?${query}`).then((res) => res.data);
  },

  getBenefitsAllowanceDetailV3: (employeeCode: string) =>
    request<BenefitsAllowanceEmployeeV3>(`/api/web/payroll/benefits-allowances/employees/${encodeURIComponent(employeeCode)}`).then((res) => res.data),

  updateBenefitsAllowanceV3: (employeeCode: string, payload: UpdateBenefitsAllowanceRequestV3) =>
    request<BenefitsAllowanceEmployeeV3>(`/api/web/payroll/benefits-allowances/employees/${encodeURIComponent(employeeCode)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }).then((res) => res.data),

  restoreBenefitsAllowanceDefaultV3: (employeeCode: string) =>
    request<BenefitsAllowanceEmployeeV3>(
      `/api/web/payroll/benefits-allowances/employees/${encodeURIComponent(employeeCode)}/restore-project-default`,
      { method: "POST" }
    ).then((res) => res.data),

  getBenefitsAllowanceHistoryV3: (employeeCode: string) =>
    request<{ employeeCode: string; history: any[] }>(
      `/api/web/payroll/benefits-allowances/employees/${encodeURIComponent(employeeCode)}/history`
    ).then((res) => res.data),

  exportBenefitsAllowancesExcelV3: async (params?: {
    projectId?: string | number;
    mode?: string;
    search?: string;
  }): Promise<{ fileName: string; fileUrl: string; totalRecords: number }> => {
    const query = new URLSearchParams(
      Object.entries(params ?? {})
        .filter(([, v]) => v !== undefined && String(v) !== "" && v !== "all")
        .map(([k, v]) => [k, String(v)])
    );
    return request<{ fileName: string; fileUrl: string; totalRecords: number }>(
      `/api/web/payroll/benefits-allowances/export?${query}`
    ).then((res) => res.data);
  },

  downloadBenefitsAllowancesImportTemplateV3: async (): Promise<void> => {
    const res = await fetch("/api/web/payroll/benefits-allowances/import/template");
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Mau_Import_Phu_Cap.xlsx";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  importBenefitsAllowancesExcelV3: async (file: File, projectId?: number | string): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);
    if (projectId) formData.append("projectId", String(projectId));
    return request<any>("/api/web/payroll/benefits-allowances/import", {
      method: "POST",
      body: formData,
    }).then((res) => res.data);
  },

  getBenefitsAllowancesAuditLogsV3: (params?: { page?: number; pageSize?: number }) => {
    const query = new URLSearchParams(
      Object.entries(params ?? {})
        .filter(([, v]) => v !== undefined && String(v) !== "")
        .map(([k, v]) => [k, String(v)])
    );
    return request<{ items: any[]; total: number }>(`/api/web/payroll/benefits-allowances/audit-logs?${query}`).then((res) => res.data);
  },

  // ================= 07. Khoản giảm trừ khác (WebPayroll - Other Deductions) Swagger Methods =================
  getOtherDeductionTypesV3: (projectId?: string | number) => {
    const query = projectId && String(projectId) !== "all" ? `?projectId=${encodeURIComponent(String(projectId))}` : "";
    return request<any>(`/api/web/payroll/other-deduction-types${query}`).then((res) => {
      const raw = res.data || res || [];
      const list = Array.isArray(raw) ? raw : raw.items || raw.data || [];
      return list.map((item: any) => ({
        id: Number(item.id ?? item.Id ?? 0),
        deductionCode: item.deductionCode || item.DeductionCode || item.code || "",
        deductionName: item.deductionName || item.DeductionName || item.name || "",
        projectId: item.projectId != null ? Number(item.projectId) : null,
        bucketCode: item.bucketCode || null,
        isTaxable: item.isTaxable,
        displayOrder: item.displayOrder,
        isActive: item.isActive,
      })) as OtherDeductionTypeItem[];
    });
  },

  getMasterOtherDeductionTypesV3: (projectId?: string | number) => api.getOtherDeductionTypesV3(projectId),

  getOtherDeductionsV3: (params?: {
    projectId?: string | number;
    month?: number | string;
    year?: number | string;
    deductionTypeId?: number | string;
    keyword?: string;
    pageIndex?: number;
    pageSize?: number;
  }) => {
    const pageIndex = Number(params?.pageIndex ?? 1);
    const pageSize = Number(params?.pageSize ?? 20);

    const queryObj: Record<string, string> = {
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    };

    if (params?.projectId && String(params.projectId) !== "all") {
      queryObj.projectId = String(params.projectId);
    }
    if (params?.month && String(params.month) !== "all") {
      queryObj.month = String(params.month);
    }
    if (params?.year && String(params.year) !== "all") {
      queryObj.year = String(params.year);
    }
    if (params?.deductionTypeId && String(params.deductionTypeId) !== "all") {
      queryObj.deductionTypeId = String(params.deductionTypeId);
    }
    if (params?.keyword && params.keyword.trim()) {
      queryObj.keyword = params.keyword.trim();
    }

    const query = new URLSearchParams(queryObj).toString();
    return request<any>(`/api/web/payroll/other-deductions?${query}`).then((res) => {
      const rawData = res.data || res || {};
      const rawList = Array.isArray(rawData)
        ? rawData
        : rawData.items || rawData.Items || rawData.data || rawData.rows || [];

      const items: OtherDeductionItemV3[] = rawList.map((item: any, idx: number) => {
        const empCode = item.employeeCode || item.EmployeeCode || item.code || "";
        const empName = item.employeeName || item.EmployeeName || item.fullName || item.name || "";
        const dTypeId = item.deductionTypeId ?? item.DeductionTypeId ?? item.otherDeductionTypeId ?? item.OtherDeductionTypeId ?? null;
        const dCode = item.deductionCode || item.DeductionCode || item.type || "";
        const dName = item.deductionTypeName || item.DeductionTypeName || item.deductionName || item.DeductionName || item.typeName || item.TypeName || "Khoản giảm trừ";

        return {
          id: Number(item.id ?? item.Id ?? item.deductionId ?? idx + 1),
          employee: {
            employeeCode: empCode,
            fullName: empName,
            department: item.departmentName || item.department || "",
            project: item.projectId
              ? {
                projectId: Number(item.projectId),
                projectCode: item.projectCode || String(item.projectId),
                projectName: item.projectName || "",
              }
              : undefined,
          },
          month: item.month ? String(item.month) : undefined,
          year: item.year ? Number(item.year) : undefined,
          payrollPeriodId: item.payrollPeriodId ?? item.PayrollPeriodId ?? null,
          deductionTypeId: dTypeId ? Number(dTypeId) : null,
          deductionCode: dCode,
          deductionName: dName,
          deductionTypeName: dName,
          type: dCode,
          typeName: dName,
          amount: Number(item.amount ?? item.Amount ?? 0),
          decisionNumber: item.decisionNumber || item.DecisionNumber || "",
          decisionDate: item.decisionDate || item.DecisionDate || "",
          note: item.note || item.Note || item.reason || "",
          reason: item.note || item.Note || item.reason || "",
          fileName: item.fileName || item.FileName || item.documentFileName || "",
          filePath: item.filePath || item.FilePath || item.documentFilePath || "",
          attachment: (item.fileName || item.FileName || item.filePath || item.FilePath)
            ? {
              fileName: item.fileName || item.FileName || "Chung_tu_dinh_kem.pdf",
              fileUrl: item.filePath || item.FilePath || "",
              fileSize: 1024,
            }
            : null,
          updatedBy: {
            id: item.updatedBy?.id || item.createdById || 0,
            fullName: item.updatedBy?.fullName || item.createdByName || "Hệ thống",
            roleName: item.updatedBy?.roleName || "Quản trị viên",
          },
          updatedAt: item.updatedAt || item.UpdatedAt || item.createdAt || "",
        };
      });

      const total = Number(rawData.totalRow ?? rawData.total ?? rawData.Total ?? items.length);

      return {
        items,
        total,
        pageIndex,
        pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      };
    });
  },

  getOtherDeductionsListV3: (params?: {
    projectId?: string | number;
    month?: string;
    type?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }) => {
    let parsedMonth: number | undefined;
    let parsedYear: number | undefined;
    if (params?.month && params.month.includes("-")) {
      const parts = params.month.split("-");
      parsedYear = Number(parts[0]);
      parsedMonth = Number(parts[1]);
    }
    return api.getOtherDeductionsV3({
      projectId: params?.projectId,
      month: parsedMonth,
      year: parsedYear,
      deductionTypeId: params?.type,
      keyword: params?.search,
      pageIndex: params?.page,
      pageSize: params?.pageSize,
    });
  },

  getOtherDeductionDetailV3: (id: number | string) =>
    request<any>(`/api/web/payroll/other-deductions/${id}`).then((res) => res.data),

  createOtherDeductionV3: (payload: CreateOtherDeductionRequest) =>
    request<any>("/api/web/payroll/other-deductions", {
      method: "POST",
      body: JSON.stringify({
        EmployeeCode: payload.employeeCode,
        ProjectId: payload.projectId != null ? Number(payload.projectId) : undefined,
        PayrollPeriodId: payload.payrollPeriodId,
        OtherDeductionTypeId: payload.otherDeductionTypeId,
        Amount: payload.amount,
        EffectiveDate: payload.effectiveDate,
        DecisionNumber: payload.decisionNumber,
        DecisionDate: payload.decisionDate,
        Note: payload.note || payload.reason,
        FileName: payload.fileName,
        FilePath: payload.filePath,
      }),
    }).then((res) => res.data),

  updateOtherDeductionV3: (id: number | string, payload: UpdateOtherDeductionRequest) =>
    request<any>(`/api/web/payroll/other-deductions/${id}`, {
      method: "PUT",
      body: JSON.stringify({
        EmployeeCode: payload.employeeCode,
        ProjectId: payload.projectId != null ? Number(payload.projectId) : undefined,
        PayrollPeriodId: payload.payrollPeriodId,
        OtherDeductionTypeId: payload.otherDeductionTypeId,
        Amount: payload.amount,
        EffectiveDate: payload.effectiveDate,
        DecisionNumber: payload.decisionNumber,
        DecisionDate: payload.decisionDate,
        Note: payload.note,
        FileName: payload.fileName,
        FilePath: payload.filePath,
      }),
    }).then((res) => res.data),

  deleteOtherDeductionV3: (id: number | string) =>
    request<any>(`/api/web/payroll/other-deductions/${id}`, {
      method: "DELETE",
    }).then((res) => res.data),

  getOtherDeductionDocumentV3: (id: number | string) =>
    request<any>(`/api/web/payroll/other-deductions/${id}/document`).then((res) => res.data),

  saveOtherDeductionDocumentV3: (id: number | string, payload: { fileName?: string; filePath?: string }) =>
    request<any>(`/api/web/payroll/other-deductions/${id}/document`, {
      method: "POST",
      body: JSON.stringify({
        DeductionId: Number(id),
        FileName: payload.fileName,
        FilePath: payload.filePath,
      }),
    }).then((res) => res.data),

  importOtherDeductionsExcelV3: async (file: File, projectId?: string | number): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);
    const isValidProject = projectId != null && String(projectId).trim() !== "" && String(projectId) !== "all";
    if (isValidProject) {
      formData.append("projectId", String(projectId));
      formData.append("ProjectId", String(projectId));
    }
    const query = isValidProject ? `?projectId=${encodeURIComponent(String(projectId))}` : "";
    return request<any>(`/api/web/payroll/other-deductions/import${query}`, {
      method: "POST",
      body: formData,
    }).then((res) => res.data);
  },

  downloadOtherDeductionsImportTemplateV3: async (projectId?: string | number): Promise<void> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const headers: Record<string, string> = { Accept: "*/*" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const query = projectId && String(projectId) !== "all" ? `?projectId=${encodeURIComponent(String(projectId))}` : "";
    const res = await fetch(`${baseUrl}/api/web/payroll/other-deductions/import-template${query}`, {
      method: "GET",
      headers,
    });
    if (!res.ok) {
      throw new ApiRequestError(
        `Không thể tải biểu mẫu import (Status: ${res.status})`,
        "DOWNLOAD_TEMPLATE_FAILED",
        res.status
      );
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Template_Import_KhoanTruKhac.xlsx";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  // ================= 08. Thu nhập khác (WebPayroll - Other Income) OpenAPI 3.0 Methods =================
  getOtherIncomeTypesV3: (projectId?: string | number) => {
    const query = projectId && String(projectId) !== "all" ? `?projectId=${encodeURIComponent(String(projectId))}` : "";
    return request<any>(`/api/web/payroll/other-income-types${query}`).then((res) => {
      const raw = res.data || res || [];
      const list = Array.isArray(raw) ? raw : raw.items || raw.data || [];
      return list.map((item: any) => ({
        id: Number(item.id ?? item.Id ?? 0),
        incomeCode: item.incomeCode || item.IncomeCode || item.code || "",
        incomeName: item.incomeName || item.IncomeName || item.name || "",
        projectId: item.projectId != null ? Number(item.projectId) : null,
        bucketCode: item.bucketCode || null,
        isTaxable: item.isTaxable,
        isInsuranceBase: item.isInsuranceBase,
        displayOrder: item.displayOrder,
        isActive: item.isActive,
      })) as OtherIncomeTypeItem[];
    });
  },

  getOtherIncomesV3: async (params?: {
    projectId?: string | number;
    month?: number | string;
    year?: number | string;
    incomeTypeId?: number | string;
    keyword?: string;
    pageIndex?: number;
    pageSize?: number;
  }): Promise<OtherIncomesListResponseV3> => {
    const query = new URLSearchParams(
      Object.entries(params ?? {})
        .filter(([, v]) => v !== undefined && String(v) !== "" && v !== "all")
        .map(([k, v]) => [k, String(v)])
    );

    const pageIndex = Number(params?.pageIndex || 1);
    const pageSize = Number(params?.pageSize || 20);

    return request<any>(`/api/web/payroll/other-incomes?${query}`).then((res) => {
      const rawData = res.data;
      if (!rawData) {
        return {
          items: [],
          total: 0,
          pageIndex,
          pageSize,
          totalPages: 1,
        };
      }

      const rawItems = Array.isArray(rawData) ? rawData : (rawData.items || rawData.data || []);
      const items: OtherIncomeItemV3[] = rawItems.map((item: any) => {
        const empCode = item.employeeCode || item.EmployeeCode || item.employee?.employeeCode || item.code || "";
        const empName = item.employeeName || item.EmployeeName || item.employee?.fullName || item.name || "Nhân viên";

        return {
          id: Number(item.id || item.Id || item.incomeId || Date.now()),
          employeeCode: empCode,
          employeeName: empName,
          employee: {
            employeeCode: empCode,
            fullName: empName,
            department: item.employee?.department || item.department || "",
            position: item.employee?.position || item.position || "",
            projectCode: item.employee?.projectCode || item.projectCode || "",
          },
          incomeTypeId: item.incomeTypeId || item.IncomeTypeId || item.otherIncomeTypeId || item.OtherIncomeTypeId,
          incomeCode: item.incomeCode || item.IncomeCode || item.typeCode || "",
          incomeName: item.incomeTypeName || item.IncomeTypeName || item.incomeName || item.IncomeName || item.typeName || item.TypeName || "Thu nhập khác",
          incomeTypeName: item.incomeTypeName || item.IncomeTypeName || item.incomeName || item.IncomeName || item.typeName || item.TypeName || "Thu nhập khác",
          otherIncomeTypeId: item.otherIncomeTypeId || item.OtherIncomeTypeId || item.incomeTypeId || item.IncomeTypeId,
          amount: Number(item.amount ?? item.Amount ?? 0),
          decisionNumber: item.decisionNumber || item.DecisionNumber || null,
          decisionDate: item.decisionDate || item.DecisionDate || null,
          note: item.note || item.Note || item.reason || item.Reason || "",
          reason: item.reason || item.Reason || item.note || item.Note || "",
          fileName: item.fileName || item.FileName || item.documentFileName || "",
          filePath: item.filePath || item.FilePath || item.documentFilePath || "",
          attachment: (item.fileName || item.FileName || item.filePath || item.FilePath)
            ? {
              id: Number(item.attachmentId || item.id || 1),
              fileName: item.fileName || item.FileName || "Chung_tu_thu_nhap.pdf",
              fileUrl: item.filePath || item.FilePath || "",
              fileSize: 1024,
            }
            : null,
          updatedBy: {
            id: item.updatedBy?.id || item.createdById || 0,
            fullName: item.updatedBy?.fullName || item.createdByName || "Hệ thống",
            roleName: item.updatedBy?.roleName || "Quản trị viên",
          },
          updatedAt: item.updatedAt || item.UpdatedAt || item.createdAt || "",
        };
      });

      const total = Number(rawData.totalRow ?? rawData.total ?? rawData.Total ?? items.length);

      return {
        items,
        total,
        pageIndex,
        pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      };
    });
  },

  getOtherIncomesListV3: (params?: {
    projectId?: string | number;
    month?: string;
    type?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }) => {
    let parsedMonth: number | undefined;
    let parsedYear: number | undefined;
    if (params?.month && params.month.includes("-")) {
      const parts = params.month.split("-");
      parsedYear = Number(parts[0]);
      parsedMonth = Number(parts[1]);
    }
    return api.getOtherIncomesV3({
      projectId: params?.projectId,
      month: parsedMonth,
      year: parsedYear,
      incomeTypeId: params?.type,
      keyword: params?.search,
      pageIndex: params?.page,
      pageSize: params?.pageSize,
    });
  },

  getOtherIncomeDetailV3: (id: number | string) =>
    request<any>(`/api/web/payroll/other-incomes/${id}`).then((res) => res.data),

  createOtherIncomeV3: (payload: CreateOtherIncomeRequest) =>
    request<any>("/api/web/payroll/other-incomes", {
      method: "POST",
      body: JSON.stringify({
        EmployeeCode: payload.employeeCode,
        ProjectId: payload.projectId != null ? Number(payload.projectId) : undefined,
        PayrollPeriodId: payload.payrollPeriodId,
        OtherIncomeTypeId: payload.otherIncomeTypeId,
        Amount: payload.amount,
        EffectiveDate: payload.effectiveDate,
        DecisionNumber: payload.decisionNumber,
        DecisionDate: payload.decisionDate,
        Note: payload.note || payload.reason,
        FileName: payload.fileName,
        FilePath: payload.filePath,
      }),
    }).then((res) => res.data),

  updateOtherIncomeV3: (id: number | string, payload: UpdateOtherIncomeRequest) =>
    request<any>(`/api/web/payroll/other-incomes/${id}`, {
      method: "PUT",
      body: JSON.stringify({
        EmployeeCode: payload.employeeCode,
        ProjectId: payload.projectId != null ? Number(payload.projectId) : undefined,
        PayrollPeriodId: payload.payrollPeriodId,
        OtherIncomeTypeId: payload.otherIncomeTypeId,
        Amount: payload.amount,
        EffectiveDate: payload.effectiveDate,
        DecisionNumber: payload.decisionNumber,
        DecisionDate: payload.decisionDate,
        Note: payload.note,
        FileName: payload.fileName,
        FilePath: payload.filePath,
      }),
    }).then((res) => res.data),

  deleteOtherIncomeV3: (id: number | string) =>
    request<any>(`/api/web/payroll/other-incomes/${id}`, {
      method: "DELETE",
    }).then((res) => res.data),

  getOtherIncomeDocumentV3: (id: number | string) =>
    request<any>(`/api/web/payroll/other-incomes/${id}/document`).then((res) => res.data),

  saveOtherIncomeDocumentV3: (id: number | string, payload: { fileName?: string; filePath?: string }) =>
    request<any>(`/api/web/payroll/other-incomes/${id}/document`, {
      method: "POST",
      body: JSON.stringify({
        IncomeId: Number(id),
        FileName: payload.fileName,
        FilePath: payload.filePath,
      }),
    }).then((res) => res.data),

  importOtherIncomesExcelV3: async (file: File, projectId?: string | number): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);
    const isValidProject = projectId != null && String(projectId).trim() !== "" && String(projectId) !== "all";
    if (isValidProject) {
      formData.append("projectId", String(projectId));
      formData.append("ProjectId", String(projectId));
    }
    const query = isValidProject ? `?projectId=${encodeURIComponent(String(projectId))}` : "";
    return request<any>(`/api/web/payroll/other-incomes/import${query}`, {
      method: "POST",
      body: formData,
    }).then((res) => res.data);
  },

  downloadOtherIncomesImportTemplateV3: async (projectId?: string | number): Promise<void> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const headers: Record<string, string> = { Accept: "*/*" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const query = projectId && String(projectId) !== "all" ? `?projectId=${encodeURIComponent(String(projectId))}` : "";
    const res = await fetch(`${baseUrl}/api/web/payroll/other-incomes/import-template${query}`, {
      method: "GET",
      headers,
    });
    if (!res.ok) {
      throw new ApiRequestError(
        `Không thể tải biểu mẫu import thu nhập khác (Status: ${res.status})`,
        "DOWNLOAD_TEMPLATE_FAILED",
        res.status
      );
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Template_Import_ThuNhapKhac.xlsx";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },




  getProjectEmployeeGroups: async (projectId: string): Promise<ProjectEmployeeGroup[]> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/employee-groups`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể tải danh sách nhóm người lao động (Status: ${response.status})`,
        "FETCH_EMPLOYEE_GROUPS_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lấy danh sách nhóm người lao động",
        "API_ERROR",
        response.status
      );
    }
    const rawItems: any[] = Array.isArray(resJson.data)
      ? resJson.data
      : Array.isArray(resJson.data?.items)
        ? resJson.data.items
        : [];
    return rawItems.map((item: any, idx: number) => ({
      id: String(item.id ?? item.groupId ?? item.Id ?? idx + 1),
      projectId: String(projectId),
      name: item.groupName ?? item.name ?? item.GroupName ?? `Nhóm ${item.id}`,
      code: item.groupCode ?? item.code ?? `GRP_${item.id ?? idx + 1}`,
      description: item.description ?? item.Description ?? null,
      colorTone: (item.colorTone || "primary") as any,
      employeeCount: typeof item.employeeCount === "number" ? item.employeeCount : (item.totalEmployees ?? item.EmployeeCount ?? 0),
    }));
  },
  createProjectEmployeeGroup: async (
    projectId: string,
    payload: Partial<ProjectEmployeeGroup>
  ): Promise<ProjectEmployeeGroup> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/employee-groups`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        GroupName: payload.name || "Nhóm mới",
      }),
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể tạo nhóm người lao động (Status: ${response.status})`,
        "CREATE_EMPLOYEE_GROUP_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi tạo nhóm người lao động",
        "API_ERROR",
        response.status
      );
    }
    const item = resJson.data || {};
    return {
      id: String(item.id ?? item.groupId ?? item.Id ?? Date.now()),
      projectId: String(projectId),
      name: item.groupName ?? payload.name ?? "Nhóm mới",
      code: item.groupCode ?? payload.code ?? `GRP_${item.id ?? Date.now().toString().slice(-4)}`,
      description: item.description ?? payload.description ?? null,
      colorTone: "primary",
      employeeCount: 0,
    };
  },
  updateProjectEmployeeGroup: async (
    projectId: string,
    groupId: string | number,
    payload: Partial<ProjectEmployeeGroup>
  ): Promise<boolean> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/employee-groups/${groupId}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        GroupName: payload.name || "",
      }),
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể cập nhật nhóm người lao động (Status: ${response.status})`,
        "UPDATE_EMPLOYEE_GROUP_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi cập nhật nhóm người lao động",
        "API_ERROR",
        response.status
      );
    }
    return true;
  },
  deleteProjectEmployeeGroup: async (
    projectId: string,
    groupId: string | number
  ): Promise<boolean> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/employee-groups/${groupId}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "DELETE",
      headers,
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể xóa nhóm người lao động (Status: ${response.status})`,
        "DELETE_EMPLOYEE_GROUP_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi xóa nhóm người lao động",
        "API_ERROR",
        response.status
      );
    }
    return true;
  },
  assignEmployeesToGroup: async (
    projectId: string,
    groupId: string | number,
    payload: { employeeCodes?: string[]; employeeIds?: string[] }
  ): Promise<{ success: boolean; message?: string; updatedCount?: number }> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/employee-groups/${groupId}/employees`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const codes = payload.employeeCodes || payload.employeeIds || [];
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        EmployeeCodes: codes,
      }),
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể phân bổ nhân sự vào nhóm (Status: ${response.status})`,
        "ASSIGN_EMPLOYEES_GROUP_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi phân bổ nhân sự vào nhóm",
        "API_ERROR",
        response.status
      );
    }
    const serverCount =
      typeof resJson?.data?.updatedCount === "number"
        ? resJson.data.updatedCount
        : typeof resJson?.data === "number"
          ? resJson.data
          : codes.length;
    return {
      success: true,
      message: resJson?.message || `Đã phân bổ ${serverCount} nhân viên vào nhóm thành công`,
      updatedCount: serverCount,
    };
  },
  getActivityLogs: async (params?: { projectId?: string; module?: ActivityLogModule; q?: string }): Promise<ActivityLogItem[]> => {
    try {
      if (params?.module === "dependents") {
        const res = await api.getDependentAuditLogsV3();
        return (res?.items || []).map((item: any) => ({
          id: String(item.id),
          projectId: params.projectId || "",
          module: "dependents",
          actionType: (item.eventType === "APPROVE" ? "approve" : item.eventType === "REJECT" ? "reject" : "update") as any,
          actionLabel: item.eventType === "APPROVE" ? "Phê duyệt" : item.eventType === "REJECT" ? "Từ chối" : "Cập nhật",
          details: item.description || "Thao tác người phụ thuộc",
          changedBy: item.actor?.fullName || item.actorName || "Hệ thống",
          createdAt: item.occurredAt || new Date().toISOString(),
          employeeCode: item.employee?.employeeCode,
          employeeName: item.employee?.fullName,
        }));
      }
      if (params?.module === "union") {
        const res = await api.getUnionDuesAuditLogsV3();
        return (res?.items || []).map((item: any) => ({
          id: String(item.id),
          projectId: params.projectId || "",
          module: "union",
          actionType: (item.eventType === "JOINED" ? "join" : item.eventType === "LEFT" ? "leave" : "update") as any,
          actionLabel: item.eventType === "JOINED" ? "Gia nhập" : item.eventType === "LEFT" ? "Ngừng tham gia" : "Cập nhật",
          details: item.description || "Thao tác công đoàn phí",
          changedBy: item.actor?.fullName || item.actorName || "Hệ thống",
          createdAt: item.occurredAt || new Date().toISOString(),
          employeeCode: item.employee?.employeeCode,
          employeeName: item.employee?.fullName,
        }));
      }
      return [];
    } catch {
      return [];
    }
  },

  // Salary Structures (Quy chế lương) APIs
  getSalaryStructures: async (projectId: string): Promise<SalaryStructure[]> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/salary-structures`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể tải danh sách quy chế lương (Status: ${response.status})`,
        "FETCH_SALARY_STRUCTURES_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lấy danh sách quy chế lương",
        "API_ERROR",
        response.status
      );
    }
    const rawItems: any[] = Array.isArray(resJson.data) ? resJson.data : [];
    return rawItems.map((item: any) => ({
      id: Number(item.id),
      code: item.code ?? item.StructureCode ?? "",
      name: item.name ?? item.StructureName ?? "",
      isActive: Boolean(item.isActive ?? item.IsActive ?? true),
      description: item.description ?? item.Description ?? null,
    }));
  },

  createSalaryStructure: async (
    projectId: string,
    payload: SalaryStructurePayload
  ): Promise<SalaryStructure> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/salary-structures`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể tạo quy chế lương (Status: ${response.status})`,
        "CREATE_SALARY_STRUCTURE_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi tạo quy chế lương",
        "API_ERROR",
        response.status
      );
    }
    const item = resJson.data || {};
    return {
      id: Number(item.id),
      code: item.code ?? payload.StructureCode,
      name: item.name ?? payload.StructureName,
      isActive: Boolean(item.isActive ?? payload.IsActive),
      description: item.description ?? payload.Description ?? null,
    };
  },

  updateSalaryStructure: async (
    projectId: string,
    structureId: number | string,
    payload: SalaryStructurePayload
  ): Promise<boolean> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/salary-structures/${structureId}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "PUT",
      headers,
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể cập nhật quy chế lương (Status: ${response.status})`,
        "UPDATE_SALARY_STRUCTURE_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi cập nhật quy chế lương",
        "API_ERROR",
        response.status
      );
    }
    return true;
  },

  deleteSalaryStructure: async (
    projectId: string,
    structureId: number | string
  ): Promise<boolean> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/salary-structures/${structureId}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "DELETE",
      headers,
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể xóa quy chế lương (Status: ${response.status})`,
        "DELETE_SALARY_STRUCTURE_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi xóa quy chế lương",
        "API_ERROR",
        response.status
      );
    }
    return true;
  },

  // Salary Components (Danh mục thành phần lương Master)
  getSalaryComponents: async (params?: {
    search?: string;
    salaryStructureId?: number;
  }): Promise<SalaryComponentMaster[]> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.salaryStructureId !== undefined) query.set("salaryStructureId", String(params.salaryStructureId));

    const url = `${baseUrl}/api/web/payroll/salary-components${query.toString() ? `?${query.toString()}` : ""}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể tải danh mục thành phần lương (Status: ${response.status})`,
        "FETCH_SALARY_COMPONENTS_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lấy danh mục thành phần lương",
        "API_ERROR",
        response.status
      );
    }
    const rawGroups: any[] = Array.isArray(resJson.data) ? resJson.data : [];
    const allComponents: SalaryComponentMaster[] = [];

    for (const group of rawGroups) {
      const groupCategory: "income" | "deduction" =
        group.code === "deduction" || group.sign === -1 ? "deduction" : "income";

      if (Array.isArray(group.components) && group.components.length > 0) {
        for (const comp of group.components) {
          allComponents.push({
            id: Number(comp.id),
            code: comp.code || `COMP_${comp.id}`,
            name: comp.name || comp.code,
            category: groupCategory,
            description: comp.description || null,
            defaultFormulaText: comp.defaultFormula || comp.expression || `{${comp.code}}`,
            outputVariable: comp.code || `COMP_${comp.id}`,
            isActive: !comp.isDisabled,
          });
        }
      } else if (group.code && !group.components) {
        // Flat item fallback
        allComponents.push({
          id: Number(group.id ?? group.ComponentId),
          code: group.code ?? group.ComponentCode ?? "",
          name: group.name ?? group.ComponentName ?? "",
          category: (group.category ?? group.Category ?? "income").toLowerCase(),
          description: group.description ?? group.Description ?? null,
          defaultFormulaText: group.defaultFormulaText ?? group.DefaultFormulaText ?? null,
          outputVariable: group.outputVariable ?? group.OutputVariable ?? null,
          isActive: Boolean(group.isActive ?? group.IsActive ?? true),
        });
      }
    }

    return allComponents;
  },

  // Salary Structure Lines (Dòng công thức trong quy chế)
  getSalaryStructureLines: async (
    projectId: string,
    structureId: number | string
  ): Promise<SalaryStructureLine[]> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/salary-structures/${structureId}/lines`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể tải dòng công thức quy chế (Status: ${response.status})`,
        "FETCH_SALARY_STRUCTURE_LINES_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lấy danh sách dòng công thức quy chế",
        "API_ERROR",
        response.status
      );
    }
    const rawItems: any[] = Array.isArray(resJson.data) ? resJson.data : [];
    return rawItems.map((item: any) => ({
      id: item.id ?? item.LineId,
      structureId: Number(item.salaryStructureId ?? item.StructureId ?? structureId),
      componentId: Number(item.componentId ?? item.ComponentId),
      componentCode: item.componentCode ?? item.ComponentCode ?? "",
      componentName: item.componentName ?? item.ComponentName ?? "",
      targetGroupId: item.targetGroupId ?? item.TargetGroupId ?? null,
      targetGroupName: item.targetGroupName ?? item.TargetGroupName ?? null,
      formulaDefinitionId: item.formulaDefinitionId ?? item.FormulaDefinitionId ?? null,
      formulaType: item.formulaType ?? item.FormulaType ?? "EXPRESSION",
      expression: item.expression ?? item.Expression ?? "",
      executionOrder: Number(item.executionOrder ?? item.ExecutionOrder ?? 0),
      displayOrder: Number(item.displayOrder ?? item.DisplayOrder ?? 0),
      isVisibleOnPayslip: Boolean(item.isVisibleOnPayslip ?? item.IsVisibleOnPayslip ?? true),
      isVisibleOnReport: Boolean(item.isVisibleOnReport ?? item.IsVisibleOnReport ?? true),
      aggregationTarget: item.aggregationTarget ?? item.AggregationTarget ?? "INCOME",
      isEnabled: Boolean(item.isEnabled ?? item.IsEnabled ?? true),
      note: item.note ?? item.Note ?? null,
    }));
  },

  saveSalaryStructureLines: async (
    projectId: string,
    structureId: number | string,
    lines: SalaryStructureLineItemRequest[]
  ): Promise<boolean> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/salary-structures/${structureId}/lines`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(lines),
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể lưu các dòng công thức quy chế (Status: ${response.status})`,
        "SAVE_SALARY_STRUCTURE_LINES_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lưu các dòng công thức quy chế",
        "API_ERROR",
        response.status
      );
    }
    return true;
  },

  batchUpdateSalaryStructureLines: async (
    projectId: string,
    structureId: number | string,
    lines: SalaryStructureLineItemRequest[]
  ): Promise<boolean> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/salary-structures/${structureId}/lines`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "PUT",
      headers,
      body: JSON.stringify(lines),
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể cập nhật các dòng công thức quy chế (Status: ${response.status})`,
        "UPDATE_SALARY_STRUCTURE_LINES_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi cập nhật các dòng công thức quy chế",
        "API_ERROR",
        response.status
      );
    }
    return true;
  },

  updateSalaryStructureLine: async (
    projectId: string,
    structureId: number | string,
    lineId: number | string,
    payload: SalaryStructureLineItemRequest
  ): Promise<boolean> => {
    return api.batchUpdateSalaryStructureLines(projectId, structureId, [
      { ...payload, LineId: Number(lineId) },
    ]);
  },

  batchDeleteSalaryStructureLines: async (
    projectId: string,
    structureId: number | string,
    lineIds: number[]
  ): Promise<boolean> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/salary-structures/${structureId}/lines`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "DELETE",
      headers,
      body: JSON.stringify(lineIds),
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể xóa các dòng công thức quy chế (Status: ${response.status})`,
        "DELETE_SALARY_STRUCTURE_LINES_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi xóa các dòng công thức quy chế",
        "API_ERROR",
        response.status
      );
    }
    return true;
  },

  deleteSalaryStructureLine: async (
    projectId: string,
    structureId: number | string,
    lineId: number | string
  ): Promise<boolean> => {
    return api.batchDeleteSalaryStructureLines(projectId, structureId, [Number(lineId)]);
  },

  // Variables (Biến & Tham số tính toán)
  getAllVariables: async (search?: string): Promise<BackendVariable[]> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const query = new URLSearchParams();
    if (search) query.set("search", search);

    const url = `${baseUrl}/api/web/payroll/variables/all${query.toString() ? `?${query.toString()}` : ""}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể tải danh sách biến hệ thống (Status: ${response.status})`,
        "FETCH_VARIABLES_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lấy danh sách biến",
        "API_ERROR",
        response.status
      );
    }
    const rawItems: any[] = Array.isArray(resJson.data) ? resJson.data : [];
    return rawItems.map((item: any) => {
      const srcType = String(item.sourceType || item.SourceType || "").toLowerCase();
      let groupName = item.group ?? item.Group ?? "custom";
      if (!item.group && !item.Group) {
        if (srcType === "contract") groupName = "employee";
        else if (srcType === "timesheet") groupName = "attendance";
        else if (srcType === "policy") groupName = "policy";
      }

      return {
        id: Number(item.id ?? item.VariableId),
        code: item.code ?? item.VariableCode ?? "",
        name: item.name ?? item.VariableName ?? "",
        group: groupName,
        unit: item.unit ?? item.Unit ?? "",
        dataType: item.dataType ?? item.DataType ?? "decimal",
        defaultValue: item.defaultValue ?? item.DefaultValue ?? null,
        description: item.description ?? item.Description ?? null,
        isSystem: Boolean(item.isSystem ?? item.IsSystem ?? (srcType !== "custom" && srcType !== "")),
      };
    });
  },

  getProjectVariables: async (projectId: string): Promise<ProjectVariableResponse[]> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/variables`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể tải biến dự án (Status: ${response.status})`,
        "FETCH_PROJECT_VARIABLES_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lấy danh sách biến dự án",
        "API_ERROR",
        response.status
      );
    }
    const rawItems: any[] = Array.isArray(resJson.data) ? resJson.data : [];
    return rawItems.map((item: any) => ({
      id: Number(item.id ?? item.Id ?? 0),
      projectId: Number(item.projectId ?? item.ProjectId ?? projectId),
      variableId: Number(item.variableId ?? item.VariableId ?? 0),
      code: item.code ?? item.VariableCode ?? "",
      name: item.name ?? item.VariableName ?? "",
      group: item.group ?? item.Group ?? "custom",
      unit: item.unit ?? item.Unit ?? "",
      value: item.value ?? item.Value ?? null,
      defaultValue: item.defaultValue ?? item.DefaultValue ?? null,
      description: item.description ?? item.Description ?? null,
      effectiveFrom: item.effectiveFrom ?? item.EffectiveFrom ?? null,
      effectiveTo: item.effectiveTo ?? item.EffectiveTo ?? null,
    }));
  },

  saveProjectVariables: async (
    projectId: string,
    payload: ProjectVariableItemRequest[]
  ): Promise<boolean> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/variables`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    // Đảm bảo mặc định Value của tham số đầu vào là "0" nếu null/undefined/empty
    const sanitizedPayload = payload.map((item) => ({
      ...item,
      Value: item.Value !== null && item.Value !== undefined && item.Value !== "" ? String(item.Value) : "0",
    }));

    const response = await fetch(url, {
      method: "PUT",
      headers,
      body: JSON.stringify(sanitizedPayload),
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể lưu biến tham số dự án (Status: ${response.status})`,
        "SAVE_PROJECT_VARIABLES_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lưu biến tham số dự án",
        "API_ERROR",
        response.status
      );
    }
    return true;
  },

  deleteProjectVariable: async (
    projectId: string,
    variableId: number | string
  ): Promise<boolean> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/projects/${projectId}/variables/${variableId}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "DELETE",
      headers,
    });

    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể xóa biến dự án (Status: ${response.status})`,
        "DELETE_PROJECT_VARIABLE_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi xóa biến dự án",
        "API_ERROR",
        response.status
      );
    }
    return true;
  },

  // ================= WebPayroll - Employee Policies (Spec 3.3.0) =================
  getEmployeePolicies: async (params?: {
    projectId?: string | number;
    keyword?: string;
    policyGroupId?: string | number;
    hasCustomPolicy?: boolean;
    pageIndex?: number;
    pageSize?: number;
  }): Promise<EmployeePolicyListResponseData> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const query = new URLSearchParams();

    if (params?.projectId !== undefined && params?.projectId !== null && String(params.projectId).trim() !== "" && String(params.projectId) !== "all") {
      query.set("projectId", String(params.projectId));
    }
    if (params?.keyword && params.keyword.trim()) {
      query.set("keyword", params.keyword.trim());
    }
    if (params?.policyGroupId !== undefined && params?.policyGroupId !== null && String(params.policyGroupId).trim() !== "" && String(params.policyGroupId) !== "all") {
      query.set("policyGroupId", String(params.policyGroupId));
    }
    if (params?.hasCustomPolicy !== undefined && params?.hasCustomPolicy !== null) {
      query.set("hasCustomPolicy", String(params.hasCustomPolicy));
    }
    query.set("pageIndex", String(params?.pageIndex || 1));
    query.set("pageSize", String(params?.pageSize || 20));

    const url = `${baseUrl}/api/web/payroll/employees/policies?${query.toString()}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể tải danh sách chế độ nhân viên (Status: ${response.status})`,
        "FETCH_EMPLOYEE_POLICIES_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lấy danh sách chế độ nhân viên",
        "API_ERROR",
        response.status
      );
    }

    const dataObj = resJson.data || {};
    const rawItems: any[] = Array.isArray(dataObj.items)
      ? dataObj.items
      : Array.isArray(dataObj)
        ? dataObj
        : [];

    const items: EmployeePolicyListItemDto[] = rawItems.map((item: any) => ({
      employeeCode: item.employeeCode || "",
      employeeName: item.employeeName || "",
      workingStatus: item.workingStatus ? String(item.workingStatus).toUpperCase() : undefined,
      isCurrentProject: item.isCurrentProject !== undefined ? Boolean(item.isCurrentProject) : undefined,
      policyGroupId: item.policyGroupId !== null && item.policyGroupId !== undefined ? Number(item.policyGroupId) : null,
      policyGroupName: item.policyGroupName || null,
      basicSalary: item.basicSalary !== null && item.basicSalary !== undefined ? Number(item.basicSalary) : null,
      hasBasicSalaryOverride: Boolean(item.hasBasicSalaryOverride),
      hasCustomPolicy: Boolean(item.hasCustomPolicy ?? item.hasBasicSalaryOverride ?? (item.policies || []).some((p: any) => p.hasOverride)),
      appliedCount: typeof item.appliedCount === "number" ? item.appliedCount : 0,
      totalAllowance: typeof item.totalAllowance === "number" ? item.totalAllowance : 0,
      effectiveFrom: item.effectiveFrom || null,
      policies: Array.isArray(item.policies)
        ? item.policies.map((p: any) => ({
          policyItemId: Number(p.policyItemId || p.id || 0),
          policyCode: p.policyCode || "",
          policyName: p.policyName || "",
          policyTypeCode: p.policyTypeCode || "",
          dataType: p.dataType || "MONEY",
          value: p.value !== null && p.value !== undefined ? Number(p.value) : null,
          policyValue: p.policyValue ? String(p.policyValue) : null,
          hasOverride: Boolean(p.hasOverride),
        }))
        : [],
    }));

    const summary = dataObj.summary
      ? {
        totalEmployees: Number(dataObj.summary.totalEmployees ?? 0),
        customPolicyCount: Number(dataObj.summary.customPolicyCount ?? 0),
        projectPolicyCount: Number(dataObj.summary.projectPolicyCount ?? 0),
      }
      : undefined;

    return {
      summary,
      items,
      pageIndex: typeof dataObj.pageIndex === "number" ? dataObj.pageIndex : (params?.pageIndex || 1),
      pageSize: typeof dataObj.pageSize === "number" ? dataObj.pageSize : (params?.pageSize || 20),
      totalRow: typeof dataObj.totalRow === "number" ? dataObj.totalRow : (summary?.totalEmployees ?? items.length),
      totalPages: typeof dataObj.totalPages === "number" ? dataObj.totalPages : Math.max(1, Math.ceil((dataObj.totalRow || summary?.totalEmployees || items.length) / (params?.pageSize || 20))),
    };
  },

  getEmployeePolicyDetail: async (
    employeeCode: string,
    projectId: string | number
  ): Promise<EmployeePolicyDetailDto> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();

    const query = new URLSearchParams();
    if (projectId !== undefined && projectId !== null && String(projectId).trim() !== "" && String(projectId) !== "all") {
      query.set("projectId", String(projectId));
    }

    const url = `${baseUrl}/api/web/payroll/employees/policies/${encodeURIComponent(employeeCode)}?${query.toString()}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) {
      throw new ApiRequestError(
        `Không thể lấy chi tiết chế độ nhân sự (Status: ${response.status})`,
        "FETCH_EMPLOYEE_POLICY_DETAIL_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lấy chi tiết chế độ nhân sự",
        "API_ERROR",
        response.status
      );
    }

    const dataObj = resJson.data || {};
    return {
      employeeCode: dataObj.employeeCode || employeeCode,
      employeeName: dataObj.employeeName || "",
      policyGroupId: dataObj.policyGroupId !== null && dataObj.policyGroupId !== undefined ? Number(dataObj.policyGroupId) : null,
      policyGroupName: dataObj.policyGroupName || null,
      basicSalary: dataObj.basicSalary !== null && dataObj.basicSalary !== undefined ? Number(dataObj.basicSalary) : null,
      insuranceSalary: dataObj.insuranceSalary !== null && dataObj.insuranceSalary !== undefined ? Number(dataObj.insuranceSalary) : null,
      policies: Array.isArray(dataObj.policies)
        ? dataObj.policies.map((p: any) => ({
          policyItemId: Number(p.policyItemId || p.id || 0),
          policyCode: p.policyCode || "",
          policyName: p.policyName || "",
          dataType: p.dataType || "MONEY",
          groupValue: p.groupValue !== null && p.groupValue !== undefined ? String(p.groupValue) : null,
          employeeValue: p.employeeValue !== null && p.employeeValue !== undefined ? String(p.employeeValue) : null,
          effectiveValue: p.effectiveValue !== null && p.effectiveValue !== undefined ? String(p.effectiveValue) : null,
          hasOverride: Boolean(p.hasOverride),
          effectiveFrom: p.effectiveFrom || null,
          effectiveTo: p.effectiveTo || null,
          note: p.note || null,
        }))
        : [],
    };
  },

  saveEmployeePolicy: async (
    employeeCode: string,
    payload: SaveEmployeePolicyRequest
  ): Promise<any> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/employees/policies/${encodeURIComponent(employeeCode)}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const bodyData = {
      projectId: Number(payload.projectId),
      employeeCode: String(payload.employeeCode || employeeCode),
      effectiveFrom: payload.effectiveFrom || null,
      basicSalary: payload.basicSalary !== undefined ? payload.basicSalary : null,
      insuranceSalary: payload.insuranceSalary !== undefined ? payload.insuranceSalary : null,
      policies: Array.isArray(payload.policies)
        ? payload.policies.map((p) => ({
          policyItemId: Number(p.policyItemId),
          value: String(p.value ?? ""),
          effectiveTo: p.effectiveTo || null,
          note: p.note || null,
          status: p.status !== undefined ? Number(p.status) : 1,
        }))
        : [],
    };

    const response = await fetch(url, {
      method: "PUT",
      headers,
      body: JSON.stringify(bodyData),
    });

    if (!response.ok) {
      const errJson: any = await response.json().catch(() => null);
      throw new ApiRequestError(
        errJson?.message || `Không thể lưu thỏa thuận riêng cho nhân sự (Status: ${response.status})`,
        errJson?.error?.code || "SAVE_EMPLOYEE_POLICY_FAILED",
        response.status
      );
    }

    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi lưu thỏa thuận riêng cho nhân sự",
        "API_ERROR",
        response.status
      );
    }

    return resJson;
  },

  restoreEmployeePolicy: async (
    employeeCode: string,
    policyItemId: number | string,
    projectId: number | string
  ): Promise<any> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/employees/policies/${encodeURIComponent(employeeCode)}/${policyItemId}?projectId=${projectId}`;
    const headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "DELETE",
      headers,
    });

    if (!response.ok) {
      const errJson: any = await response.json().catch(() => null);
      throw new ApiRequestError(
        errJson?.message || `Không thể khôi phục chế độ về chuẩn dự án (Status: ${response.status})`,
        errJson?.error?.code || "RESTORE_EMPLOYEE_POLICY_FAILED",
        response.status
      );
    }

    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(
        resJson?.message || "Lỗi khi khôi phục chế độ về chuẩn dự án",
        "API_ERROR",
        response.status
      );
    }

    return resJson.data;
  },

  importEmployeePolicies: async (file: File): Promise<ImportEmployeePolicyResponse> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/employees/policies/import`;
    const formData = new FormData();
    formData.append("file", file);

    const headers: Record<string, string> = {
      Accept: "*/*",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: formData,
    });

    const resJson: any = await response.json().catch(() => null);
    if (!response.ok || !resJson || resJson.success === false) {
      const errData = resJson?.data || {};
      const errDetails = resJson?.error?.details || errData.errors || (Array.isArray(errData) ? errData : []);
      const errMessage = resJson?.message || "Import danh sách thỏa thuận riêng thất bại.";
      const customErr: any = new ApiRequestError(
        errMessage,
        resJson?.error?.code || resJson?.errorCode || "IMPORT_POLICIES_FAILED",
        response.status,
        errDetails
      );
      (customErr as any).errorData = errData;
      (customErr as any).details = errDetails;
      throw customErr;
    }

    return resJson.data;
  },

  downloadEmployeePolicyTemplate: async (): Promise<void> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const headers: Record<string, string> = { Accept: "*/*" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${baseUrl}/api/web/payroll/employees/policies/import-template`, {
      method: "GET",
      headers,
    });
    if (!res.ok) {
      throw new ApiRequestError(
        `Không thể tải biểu mẫu import chế độ nhân sự (Status: ${res.status})`,
        "DOWNLOAD_TEMPLATE_FAILED",
        res.status
      );
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Template_CheDo_PhuCap_NhanSu.xlsx";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  // =========================================================================
  // EVALUATIONS (ĐÁNH GIÁ KPI)
  // =========================================================================
  getEvaluations: async (params: {
    projectId: number | string;
    month?: number;
    year?: number;
    keyword?: string;
    pageIndex?: number;
    pageSize?: number;
  }): Promise<EvaluationPagedResponseData> => {
    const q = new URLSearchParams();
    q.set("projectId", String(params.projectId));
    if (params.month) q.set("month", String(params.month));
    if (params.year) q.set("year", String(params.year));
    if (params.keyword && params.keyword.trim()) q.set("keyword", params.keyword.trim());
    if (params.pageIndex) q.set("pageIndex", String(params.pageIndex));
    if (params.pageSize) q.set("pageSize", String(params.pageSize));

    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/evaluations?${q.toString()}`;
    const headers: Record<string, string> = { Accept: "*/*" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) {
      const errJson: any = await response.json().catch(() => null);
      throw new ApiRequestError(
        errJson?.message || `Không thể tải danh sách đánh giá KPI (Status: ${response.status})`,
        errJson?.error?.code || "GET_EVALUATIONS_FAILED",
        response.status
      );
    }
    const resJson: any = await response.json();
    if (!resJson || resJson.success === false) {
      throw new ApiRequestError(resJson?.message || "Lỗi khi lấy danh sách đánh giá KPI", "API_ERROR", response.status);
    }
    return resJson.data;
  },

  downloadEvaluationTemplate: async (projectId: number | string): Promise<void> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const headers: Record<string, string> = { Accept: "*/*" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${baseUrl}/api/web/payroll/evaluations/template?projectId=${projectId}`, {
      method: "GET",
      headers,
    });
    if (!res.ok) {
      throw new ApiRequestError(
        `Không thể tải biểu mẫu đánh giá KPI (Status: ${res.status})`,
        "DOWNLOAD_TEMPLATE_FAILED",
        res.status
      );
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Mau_Import_Danh_Gia_KPI.xlsx`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  importEvaluations: async (params: {
    file: File;
    projectId: number | string;
    month: number;
    year: number;
  }): Promise<EvaluationImportResultDto> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const url = `${baseUrl}/api/web/payroll/evaluations/import`;
    const formData = new FormData();
    formData.append("file", params.file);
    formData.append("projectId", String(params.projectId));
    formData.append("month", String(params.month));
    formData.append("year", String(params.year));

    const headers: Record<string, string> = { Accept: "*/*" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: formData,
    });

    const resJson: any = await response.json().catch(() => null);
    if (!response.ok || !resJson || resJson.success === false) {
      const errData = resJson?.data || {};
      const errMessage = resJson?.message || "Import file đánh giá KPI thất bại.";
      const customErr: any = new ApiRequestError(
        errMessage,
        resJson?.error?.code || "IMPORT_EVALUATIONS_FAILED",
        response.status
      );
      (customErr as any).errorData = errData;
      throw customErr;
    }

    return resJson.data;
  },

  // =========================================================================
  // BANK ACCOUNTS (QUẢN LÝ TÀI KHOẢN NGÂN HÀNG)
  // =========================================================================
  getBankAccounts: async (params?: BankAccountFilterParams): Promise<BankAccountPagedResponseData> => {
    const q = new URLSearchParams();
    if (params?.search && params.search.trim()) q.set("search", params.search.trim());
    if (params?.projectId && String(params.projectId).trim() !== "" && String(params.projectId) !== "all") {
      q.set("projectId", String(params.projectId));
    }
    if (params?.status !== undefined && params?.status !== null && String(params.status).trim() !== "") {
      q.set("status", String(params.status));
    }
    if (params?.pageIndex) q.set("pageIndex", String(params.pageIndex));
    if (params?.pageSize) q.set("pageSize", String(params.pageSize));

    const queryStr = q.toString() ? `?${q.toString()}` : "";
    return request<BankAccountPagedResponseData>(`/api/web/payroll/bank-accounts${queryStr}`).then((res) => res.data);
  },

  getBankAccountById: (id: number | string): Promise<EmployeeBankAccountItemDto> =>
    request<EmployeeBankAccountItemDto>(`/api/web/payroll/bank-accounts/${id}`).then((res) => res.data),

  getActiveBankAccountByEmployee: (employeeCode: string): Promise<EmployeeBankAccountItemDto> =>
    request<EmployeeBankAccountItemDto>(`/api/web/payroll/bank-accounts/by-employee/${encodeURIComponent(employeeCode)}`).then((res) => res.data),

  getBankAccountHistory: (employeeCode: string): Promise<EmployeeBankAccountItemDto[]> =>
    request<EmployeeBankAccountItemDto[]>(`/api/web/payroll/bank-accounts/history/${encodeURIComponent(employeeCode)}`).then((res) => res.data),

  saveBankAccount: (payload: SaveBankAccountRequest): Promise<{ id: number }> =>
    request<{ id: number }>("/api/web/payroll/bank-accounts", {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((res) => res.data),

  downloadBankAccountImportTemplate: async (): Promise<void> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const headers: Record<string, string> = { Accept: "*/*" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${baseUrl}/api/web/payroll/bank-accounts/download-import-template`, {
      method: "GET",
      headers,
    });
    if (!res.ok) {
      throw new ApiRequestError(
        `Không thể tải biểu mẫu import tài khoản ngân hàng (Status: ${res.status})`,
        "DOWNLOAD_TEMPLATE_FAILED",
        res.status
      );
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Template_Import_TaiKhoanNganHang.xlsx";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  importBankAccountsExcel: async (file: File): Promise<ImportBankAccountResultDto> => {
    const formData = new FormData();
    formData.append("file", file);
    return request<ImportBankAccountResultDto>("/api/web/payroll/bank-accounts/import", {
      method: "POST",
      body: formData,
    }).then((res) => res.data);
  },

  downloadEmployeeGroupTemplate: async (projectId: number | string): Promise<void> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const headers: Record<string, string> = { Accept: "*/*" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${baseUrl}/api/web/payroll/projects/${projectId}/employee-groups/download-import-template`, {
      method: "GET",
      headers,
    });
    if (!res.ok) {
      throw new ApiRequestError(
        `Không thể tải biểu mẫu phân nhóm nhân sự (Status: ${res.status})`,
        "DOWNLOAD_TEMPLATE_FAILED",
        res.status
      );
    }

    const disposition = res.headers.get("content-disposition");
    let filename = `Template_PhanNhom_DuAn_${projectId}.xlsx`;
    if (disposition && disposition.includes("filename=")) {
      const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
      if (match && match[1]) {
        filename = match[1].replace(/['"]/g, "").trim();
      }
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  importEmployeeGroupsExcel: async (
    projectId: number | string,
    file: File
  ): Promise<ImportEmployeeGroupResultDto> => {
    const formData = new FormData();
    formData.append("file", file);
    return request<ImportEmployeeGroupResultDto>(
      `/api/web/payroll/projects/${projectId}/employee-groups/import`,
      {
        method: "POST",
        body: formData,
      }
    ).then((res) => res.data);
  },

  getEkkoDeductions: async (
    params?: EkkoDeductionFilterParams
  ): Promise<{ items: EkkoDeductionListItemDto[]; totalRow: number; pageIndex: number; pageSize: number }> => {
    const query = new URLSearchParams();
    if (params?.projectId && String(params.projectId) !== "all" && String(params.projectId) !== "0") {
      query.set("projectId", String(params.projectId));
    }
    if (params?.month) query.set("month", String(params.month));
    if (params?.year) query.set("year", String(params.year));
    if (params?.keyword) query.set("keyword", params.keyword.trim());
    if (params?.pageIndex) query.set("pageIndex", String(params.pageIndex));
    if (params?.pageSize) query.set("pageSize", String(params.pageSize));

    const qs = query.toString();
    return request<{ items: EkkoDeductionListItemDto[]; totalRow: number; pageIndex: number; pageSize: number }>(
      `/api/web/payroll/ekko-deductions${qs ? `?${qs}` : ""}`
    ).then((res) => {
      const data: any = res.data || {};
      const items = Array.isArray(data.items) ? data.items : Array.isArray(data) ? data : [];
      return {
        items,
        totalRow: data.totalRow ?? items.length,
        pageIndex: data.pageIndex ?? params?.pageIndex ?? 1,
        pageSize: data.pageSize ?? params?.pageSize ?? 20,
      };
    });
  },

  getEkkoDeductionDetail: async (id: number | string): Promise<EkkoDeductionListItemDto> => {
    return request<EkkoDeductionListItemDto>(`/api/web/payroll/ekko-deductions/${id}`).then((res) => res.data);
  },

  createEkkoDeduction: async (payload: CreateEkkoDeductionRequest): Promise<{ id: number }> => {
    return request<{ id: number }>("/api/web/payroll/ekko-deductions", {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((res) => res.data);
  },

  updateEkkoDeduction: async (id: number | string, payload: UpdateEkkoDeductionRequest): Promise<boolean> => {
    return request<boolean>(`/api/web/payroll/ekko-deductions/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }).then((res) => res.data);
  },

  deleteEkkoDeduction: async (id: number | string): Promise<boolean> => {
    return request<boolean>(`/api/web/payroll/ekko-deductions/${id}`, {
      method: "DELETE",
    }).then((res) => res.data);
  },

  downloadEkkoTemplate: async (): Promise<void> => {
    const rawBaseUrl = getApiBaseUrl();
    const baseUrl = (rawBaseUrl && rawBaseUrl.trim().length > 0 ? rawBaseUrl : "https://bruh.thanhf.dev/api/").replace(/\/+$/, "").replace(/\/api\/?$/, "");
    const token = getAuthToken();
    const headers: Record<string, string> = { Accept: "*/*" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${baseUrl}/api/web/payroll/ekko-deductions/download-template`, {
      method: "GET",
      headers,
    });
    if (!res.ok) {
      throw new ApiRequestError(
        `Không thể tải biểu mẫu đối soát Ekko (Status: ${res.status})`,
        "DOWNLOAD_TEMPLATE_FAILED",
        res.status
      );
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Template_Import_DoiSoat_Ekko.xlsx";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  importEkkoDeductionsExcel: async (file: File): Promise<ImportEkkoDeductionResultDto> => {
    const formData = new FormData();
    formData.append("file", file);
    return request<ImportEkkoDeductionResultDto>("/api/web/payroll/ekko-deductions/import", {
      method: "POST",
      body: formData,
    }).then((res) => res.data);
  },
};
