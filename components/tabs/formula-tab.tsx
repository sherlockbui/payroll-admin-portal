"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Calculator,
  Check,
  CheckCircle2,
  ChevronUp,
  GripVertical,
  Layers,
  Minus,
  Pencil,
  Plus,
  Save,
  ScrollText,
  Search,
  SlidersHorizontal,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { useToast } from "@/components/providers";
import { Badge, Button, ErrorState, LoadingBlock, SaveBar } from "@/components/ui";
import { api } from "@/lib/api";
import { ProjectParametersModal } from "@/components/formula/project-parameters-modal";
import { SalaryStructuresModal } from "@/components/formula/salary-structures-modal";
import { SmartFormulaEditor } from "@/components/formula/smart-formula-editor";
import {
  collectVariables,
  expressionToFriendlyText,
  codeExpressionToFriendlyExpression,
  friendlyExpressionToCodeExpression,
  parseExpressionText,
  tokenizeFriendlyText,
  variableCodeToName,
} from "@/lib/formula-engine";
import {
  salaryComponentLibrary,
  type SalaryComponentDefinition,
} from "@/lib/payroll-component-library";
import type { ExpressionNode, ProjectCustomVariable, SalaryFormula, SalaryStructureLineItemRequest } from "@/lib/types";
import { cn, hideGsLoading, showGsLoading, uid } from "@/lib/utils";

const categoryLabels: Record<SalaryFormula["category"], string> = {
  income: "Thu nhập",
  deduction: "Khấu trừ",
  aggregate: "Tổng hợp",
  net: "Kết quả thực nhận",
  attendance: "Chấm công",
};

export function OperatorSymbol({
  op,
  className = "w-3.5 h-3.5",
}: {
  op: string;
  className?: string;
}) {
  if (op === "/" || op === "÷") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-label="Dấu chia"
      >
        <line x1="5" y1="12" x2="19" y2="12" strokeWidth="2.6" />
        <circle cx="12" cy="6" r="1.6" fill="currentColor" stroke="none" />
        <circle cx="12" cy="18" r="1.6" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (op === "*" || op === "×") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-label="Dấu nhân"
      >
        <line x1="6.5" y1="6.5" x2="17.5" y2="17.5" />
        <line x1="17.5" y1="6.5" x2="6.5" y2="17.5" />
      </svg>
    );
  }

  if (op === "+") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-label="Dấu cộng"
      >
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    );
  }

  if (op === "-" || op === "−") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-label="Dấu trừ"
      >
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    );
  }

  return <span className="font-bold text-sm leading-none">{op}</span>;
}

function renderVisualExpressionNode(
  node: ExpressionNode,
  variableNameMap?: Map<string, string>,
  parentOperator?: string,
  isRightChild = false
): React.ReactNode[] {
  if (node.type === "constant") {
    return [
      <span
        key={`const-${node.value}-${Math.random()}`}
        className="formula-const-pill"
        title="Hằng số"
      >
        {node.value}
      </span>,
    ];
  }

  if (node.type === "variable") {
    const label =
      variableNameMap?.get(node.variableCode) ??
      variableCodeToName[node.variableCode] ??
      node.variableCode;
    return [
      <span
        key={`var-${node.variableCode}-${Math.random()}`}
        className="formula-var-pill"
        title={label}
      >
        {label}
      </span>,
    ];
  }

  if (node.type === "if") {
    const condElements = renderVisualExpressionNode(node.condition, variableNameMap);
    const thenElements = renderVisualExpressionNode(node.thenBranch, variableNameMap);
    const elseElements = renderVisualExpressionNode(node.elseBranch, variableNameMap);
    return [
      <span key={`if-kw-${Math.random()}`} className="formula-op-pill font-bold" style={{ backgroundColor: "#038b8c", color: "#ffffff" }}>IF</span>,
      <span key={`if-open-${Math.random()}`} className="formula-paren-pill">(</span>,
      ...condElements,
      <span key={`if-c1-${Math.random()}`} className="formula-paren-pill font-bold">,</span>,
      ...thenElements,
      <span key={`if-c2-${Math.random()}`} className="formula-paren-pill font-bold">,</span>,
      ...elseElements,
      <span key={`if-close-${Math.random()}`} className="formula-paren-pill">)</span>,
    ];
  }

  if (node.type === "comparison") {
    const leftElements = renderVisualExpressionNode(node.left, variableNameMap);
    const rightElements = renderVisualExpressionNode(node.right, variableNameMap);
    return [
      ...leftElements,
      <span
        key={`cmp-${node.operator}-${Math.random()}`}
        className="formula-op-pill font-mono font-bold"
        title={`So sánh ${node.operator}`}
      >
        {node.operator}
      </span>,
      ...rightElements,
    ];
  }

  if (node.type === "binary") {
    const currentPrecedence = node.operator === "+" || node.operator === "-" ? 1 : 2;
    const parentPrecedence =
      parentOperator === "+" || parentOperator === "-" ? 1 : parentOperator ? 2 : 0;

    const isMulDiv = (op?: string) => op === "*" || op === "/";
    const isAddSub = (op?: string) => op === "+" || op === "-";

    let needsParentheses = false;
    if (parentOperator) {
      if (currentPrecedence < parentPrecedence) {
        needsParentheses = true;
      } else if (currentPrecedence === parentPrecedence) {
        if (isMulDiv(node.operator) && isMulDiv(parentOperator)) {
          // Bọc ngoặc khi toán tử nhân chia khác nhau: (A / B) * C, C * (A / B), (A * B) / C
          if (node.operator !== parentOperator) {
            needsParentheses = true;
          } else if (isRightChild && parentOperator === "/") {
            // A / (B / C)
            needsParentheses = true;
          }
        } else if (isAddSub(node.operator) && isAddSub(parentOperator)) {
          // A - (B + C) or A - (B - C)
          if (isRightChild && parentOperator === "-") {
            needsParentheses = true;
          }
        }
      }
    }

    const leftElements = renderVisualExpressionNode(
      node.left,
      variableNameMap,
      node.operator,
      false
    );
    const rightElements = renderVisualExpressionNode(
      node.right,
      variableNameMap,
      node.operator,
      true
    );

    const opElement = (
      <span
        key={`op-${node.operator}-${Math.random()}`}
        className="formula-op-pill"
        title={`Toán tử ${node.operator === "*" ? "nhân (×)" : node.operator === "/" ? "chia (÷)" : node.operator === "+" ? "cộng (+)" : "trừ (−)"}`}
      >
        <OperatorSymbol op={node.operator} />
      </span>
    );

    if (needsParentheses) {
      return [
        <span
          key={`open-${Math.random()}`}
          className="formula-paren-pill"
        >
          (
        </span>,
        ...leftElements,
        opElement,
        ...rightElements,
        <span
          key={`close-${Math.random()}`}
          className="formula-paren-pill"
        >
          )
        </span>,
      ];
    }

    return [...leftElements, opElement, ...rightElements];
  }

  return [];
}

export function FormulaVisualExpression({
  formula,
  rawText,
  variableNameMap,
}: {
  formula?: SalaryFormula;
  rawText?: string;
  variableNameMap?: Map<string, string>;
}) {
  const text = rawText !== undefined ? rawText : "";
  if (!text.trim() && !formula?.expression) {
    const isTax =
      formula?.code?.toUpperCase().includes("PIT") ||
      formula?.code?.toUpperCase().includes("TAX") ||
      formula?.name?.toLowerCase().includes("thuế");
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary/80 text-muted-foreground text-[11px] font-medium border border-border/50">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
        {isTax
          ? "Hệ thống tự động tính theo biểu thuế lũy tiến"
          : "Chưa cấu hình công thức"}
      </span>
    );
  }

  const elements = (() => {
    // 1. Ưu tiên tokenize trực tiếp từ rawText nếu có, để bảo toàn 100% mọi dấu ngoặc () do người dùng gõ
    if (text.trim()) {
      const customNames = variableNameMap ? Array.from(variableNameMap.values()) : undefined;
      const tokens = tokenizeFriendlyText(text, customNames);
      if (tokens.length > 0) {
        return tokens.map((tok, idx) => {
          if (tok.type === "function") {
            return (
              <span
                key={`fn-${idx}`}
                className="formula-op-pill font-bold"
                style={{ backgroundColor: "#038b8c", color: "#ffffff" }}
                title="Hàm IF"
              >
                {tok.text}
              </span>
            );
          }

          if (tok.text === "(" || tok.text === ")") {
            return (
              <span
                key={`paren-${idx}`}
                className="formula-paren-pill"
              >
                {tok.text}
              </span>
            );
          }

          if (tok.text === ",") {
            return (
              <span
                key={`comma-${idx}`}
                className="formula-paren-pill font-bold"
              >
                ,
              </span>
            );
          }

          if (tok.type === "operator") {
            return (
              <span
                key={`op-${idx}`}
                className="formula-op-pill"
                title={`Toán tử ${tok.text}`}
              >
                <OperatorSymbol op={tok.text} />
              </span>
            );
          }

          if (tok.type === "number") {
            return (
              <span
                key={`num-${idx}`}
                className="formula-const-pill"
                title="Hằng số"
              >
                {tok.text}
              </span>
            );
          }

          const label =
            variableNameMap?.get(tok.text) ??
            variableNameMap?.get(tok.text.toUpperCase()) ??
            variableCodeToName[tok.text] ??
            variableCodeToName[tok.text.toUpperCase()] ??
            tok.text;

          return (
            <span
              key={`var-${idx}`}
              className="formula-var-pill"
              title={label}
            >
              {label}
            </span>
          );
        });
      }
    }

    // 2. Fallback sang duyệt cây AST nếu không có rawText
    if (formula?.expression) {
      return renderVisualExpressionNode(formula.expression, variableNameMap);
    }
    return null;
  })();

  if (!elements || elements.length === 0) {
    return <span className="text-muted text-xs italic">Chưa thiết lập công thức</span>;
  }

  return <div className="flex flex-wrap items-center gap-1.5 inline-flex">{elements}</div>;
}

export function FormulaTab({ projectId }: { projectId: string; embedded?: boolean }) {
  const { notify } = useToast();
  const queryClient = useQueryClient();

  const isSpecificProject = Boolean(projectId && projectId !== "all");

  const ensureSpecificProject = (actionName: string = "thao tác này") => {
    if (!isSpecificProject) {
      notify(`Vui lòng chọn một dự án cụ thể để ${actionName}.`, "warning");
      return false;
    }
    return true;
  };

  // 1. Query Salary Structures from BE
  const salaryStructuresQuery = useQuery({
    queryKey: ["salary-structures", projectId],
    queryFn: () => (isSpecificProject ? api.getSalaryStructures(projectId) : Promise.resolve([])),
    enabled: isSpecificProject,
  });

  const salaryStructures = useMemo(
    () => salaryStructuresQuery.data ?? [],
    [salaryStructuresQuery.data]
  );

  const salaryStructuresCount = salaryStructures.length;
  const [selectedStructureId, setSelectedStructureId] = useState<number | null>(null);

  // Auto-select first active or first available salary structure
  useEffect(() => {
    if (salaryStructures.length > 0) {
      if (!selectedStructureId || !salaryStructures.some((s) => s.id === selectedStructureId)) {
        const activeOne = salaryStructures.find((s) => s.isActive) ?? salaryStructures[0];
        setSelectedStructureId(activeOne.id);
      }
    } else {
      setSelectedStructureId(null);
    }
  }, [salaryStructures, selectedStructureId]);

  const selectedStructure = useMemo(
    () => salaryStructures.find((s) => s.id === selectedStructureId) ?? null,
    [salaryStructures, selectedStructureId]
  );

  // 2. Query Master Salary Components from BE (with graceful fallback to catalog)
  const salaryComponentsQuery = useQuery({
    queryKey: ["salary-components", selectedStructureId],
    queryFn: async () => {
      try {
        const comps = await api.getSalaryComponents({
          salaryStructureId: selectedStructureId ?? undefined,
        });
        return comps ?? [];
      } catch (e) {
        console.warn("getSalaryComponents failed, using catalog", e);
        return [];
      }
    },
  });

  const componentsLibrary = useMemo<SalaryComponentDefinition[]>(() => {
    const beComps = salaryComponentsQuery.data ?? [];
    if (beComps.length > 0) {
      return beComps.map((comp) => {
        const isTaxOrAuto =
          comp.code?.toUpperCase().includes("PIT") ||
          comp.code?.toUpperCase().includes("TAX") ||
          comp.name?.toLowerCase().includes("thuế") ||
          comp.name?.toLowerCase().includes("thue");
        const isDed = comp.category === "deduction" || isTaxOrAuto;
        return {
          id: String(comp.id),
          code: comp.code,
          name: comp.name,
          category: isDed ? "deduction" : "income",
          description: comp.description || "",
          defaultFormulaText: isTaxOrAuto ? "" : comp.defaultFormulaText || `{${comp.name}}`,
          outputVariable: comp.outputVariable || comp.code,
          rounding: { mode: "nearest", precision: 1 },
          enabled: Boolean(comp.isActive),
        };
      });
    }
    return salaryComponentLibrary;
  }, [salaryComponentsQuery.data]);

  // 3. Query Lines of Selected Salary Structure from BE
  const linesQuery = useQuery({
    queryKey: ["salary-structure-lines", projectId, selectedStructureId],
    queryFn: async () => {
      if (!selectedStructureId) return [];
      try {
        const beLines = await api.getSalaryStructureLines(projectId, selectedStructureId);
        return beLines ?? [];
      } catch (e) {
        console.warn("Could not get lines for structure", selectedStructureId, e);
        return [];
      }
    },
    enabled: Boolean(isSpecificProject && selectedStructureId),
  });

  const variablesQuery = useQuery({ queryKey: ["formula-variables"], queryFn: api.getFormulaVariables });
  const customVariablesQuery = useQuery({
    queryKey: ["project-custom-variables", projectId],
    queryFn: () => (isSpecificProject ? api.getProjectCustomVariables(projectId) : Promise.resolve([])),
    enabled: isSpecificProject,
  });

  const customVariables = useMemo(() => customVariablesQuery.data ?? [], [customVariablesQuery.data]);
  const [isParamsModalOpen, setIsParamsModalOpen] = useState(false);
  const [isStructuresModalOpen, setIsStructuresModalOpen] = useState(false);

  const missingParamsCount = useMemo(() => {
    return customVariables.filter((v) => v.value === null || v.value === undefined).length;
  }, [customVariables]);

  const [formulas, setFormulas] = useState<SalaryFormula[]>([]);
  const [rawTexts, setRawTexts] = useState<Record<string, string>>({});
  const [editingFormulaIds, setEditingFormulaIds] = useState<Set<string>>(new Set());

  const toggleEditFormula = (id: string) => {
    setEditingFormulaIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };
  const [filterSearch, setFilterSearch] = useState("");
  const [dirty, setDirty] = useState(false);
  const [validation, setValidation] = useState<{ valid: boolean; errors: string[] } | null>(null);

  // Dragged component state (from left library)
  const [draggedItem, setDraggedItem] = useState<SalaryComponentDefinition | null>(null);
  // Dragged structure item state (for intra-column reordering)
  const [draggedStructureItem, setDraggedStructureItem] = useState<SalaryFormula | null>(null);
  // Visual drop position indicator state
  const [dragOverInfo, setDragOverInfo] = useState<{
    category: "income" | "deduction";
    targetId: string | null;
    position: "before" | "after";
  } | null>(null);

  // Auto-scroll the page smoothly when dragging near top or bottom edges
  useEffect(() => {
    if (!draggedItem && !draggedStructureItem) return;

    let animFrameId: number | null = null;
    let currentSpeed = 0;

    const onDragOver = (e: DragEvent) => {
      e.preventDefault();
      const threshold = 140; // Pixels from viewport top/bottom edge
      const maxSpeed = 26;
      const clientY = e.clientY;
      const innerHeight = window.innerHeight;

      if (clientY < threshold) {
        // Dragging near top: scroll UP
        const ratio = (threshold - Math.max(0, clientY)) / threshold;
        currentSpeed = -Math.round(ratio * maxSpeed);
      } else if (clientY > innerHeight - threshold) {
        // Dragging near bottom: scroll DOWN
        const ratio = (clientY - (innerHeight - threshold)) / threshold;
        currentSpeed = Math.round(ratio * maxSpeed);
      } else {
        currentSpeed = 0;
      }

      if (currentSpeed !== 0 && animFrameId === null) {
        const scrollStep = () => {
          if (currentSpeed !== 0) {
            window.scrollBy({ top: currentSpeed, behavior: "instant" as ScrollBehavior });
            animFrameId = requestAnimationFrame(scrollStep);
          } else {
            animFrameId = null;
          }
        };
        animFrameId = requestAnimationFrame(scrollStep);
      }
    };

    const stopAutoScroll = () => {
      currentSpeed = 0;
      if (animFrameId !== null) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
    };

    window.addEventListener("dragover", onDragOver, { passive: false });
    window.addEventListener("dragend", stopAutoScroll);
    window.addEventListener("drop", stopAutoScroll);

    return () => {
      stopAutoScroll();
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragend", stopAutoScroll);
      window.removeEventListener("drop", stopAutoScroll);
    };
  }, [draggedItem, draggedStructureItem]);

  const variables = useMemo(() => {
    const base = variablesQuery.data ?? [];
    const customMap = new Map(customVariables.map((c) => [c.code, c]));

    const result = base.map((v) => {
      const custom = customMap.get(v.code);
      if (custom) {
        return {
          ...v,
          value: custom.value,
          sampleValue: custom.value ?? custom.defaultValue ?? v.sampleValue ?? 0,
        };
      }
      return v;
    });

    const existingCodes = new Set(result.map((r) => r.code));
    customVariables.forEach((c) => {
      if (!existingCodes.has(c.code)) {
        result.push({
          code: c.code,
          name: c.name,
          group: "custom",
          unit: c.unit,
          description: c.description,
          defaultValue: c.defaultValue,
          sampleValue: c.value ?? c.defaultValue ?? 0,
          value: c.value,
          isCustom: true,
        });
      }
    });

    return result;
  }, [variablesQuery.data, customVariables]);

  const variableNameMap = useMemo(() => {
    const map = new Map<string, string>();
    // 1. Từ điển biến mặc định hệ thống
    Object.entries(variableCodeToName).forEach(([code, name]) => {
      map.set(code.trim().toUpperCase(), name);
    });
    // 2. Danh mục biến công thức & biến tuỳ chỉnh dự án
    variables.forEach((v) => {
      if (v.code && v.name) map.set(v.code.trim().toUpperCase(), v.name);
    });
    // 3. Danh mục thành phần lương chuẩn từ Backend (componentsLibrary)
    componentsLibrary.forEach((c) => {
      if (c.code && c.name) map.set(c.code.trim().toUpperCase(), c.name);
      if (c.outputVariable && c.name) map.set(c.outputVariable.trim().toUpperCase(), c.name);
    });
    // 4. Các dòng hiện có trong cấu trúc lương từ Backend (linesQuery)
    (linesQuery.data ?? []).forEach((l) => {
      if (l.componentCode && l.componentName) {
        map.set(l.componentCode.trim().toUpperCase(), l.componentName);
      }
    });
    return map;
  }, [variables, componentsLibrary, linesQuery.data]);

  const variableCodeMap = useMemo(() => {
    const map = new Map<string, string>();
    Object.entries(variableCodeToName).forEach(([code, name]) => {
      map.set(name.trim().toLowerCase(), code);
      map.set(code.trim().toUpperCase(), code);
      map.set(name.trim(), code);
    });
    variables.forEach((v) => {
      if (v.name) {
        map.set(v.name.trim().toLowerCase(), v.code);
        map.set(v.name.trim(), v.code);
      }
      if (v.code) map.set(v.code.trim().toUpperCase(), v.code);
    });
    componentsLibrary.forEach((c) => {
      if (c.name) {
        map.set(c.name.trim().toLowerCase(), c.code);
        map.set(c.name.trim(), c.code);
      }
      if (c.code) map.set(c.code.trim().toUpperCase(), c.code);
      if (c.outputVariable) map.set(c.outputVariable.trim().toUpperCase(), c.outputVariable);
    });
    (linesQuery.data ?? []).forEach((l) => {
      if (l.componentName) {
        map.set(l.componentName.trim().toLowerCase(), l.componentCode || "");
        map.set(l.componentName.trim(), l.componentCode || "");
      }
      if (l.componentCode) map.set(l.componentCode.trim().toUpperCase(), l.componentCode || "");
    });
    customVariables.forEach((cv) => {
      if (cv.name) {
        map.set(cv.name.trim().toLowerCase(), cv.code);
        map.set(cv.name.trim(), cv.code);
      }
      if (cv.code) map.set(cv.code.trim().toUpperCase(), cv.code);
    });
    return map;
  }, [variables, componentsLibrary, linesQuery.data, customVariables]);

  const getMissingCustomParams = (formula: SalaryFormula) => {
    if (!formula.expression) return [];
    const customMap = new Map(customVariables.map((c) => [c.code, c]));
    const usedCodes = Array.from(new Set(collectVariables(formula.expression)));
    const missing: ProjectCustomVariable[] = [];
    usedCodes.forEach((code) => {
      const c = customMap.get(code);
      if (c && (c.value === null || c.value === undefined)) {
        missing.push(c);
      }
    });
    return missing;
  };

  const [deletedLineIds, setDeletedLineIds] = useState<number[]>([]);

  // Convert lines from BE to local state
  useEffect(() => {
    if (linesQuery.data && linesQuery.data.length > 0) {
      const isDeductionCode = (code: string, name: string) => {
        const upper = (code + " " + name).toUpperCase();
        return (
          upper.includes("DEDUCTION") ||
          upper.includes("INSURANCE_EMP") ||
          upper.includes("UNION_FEE") ||
          upper.includes("KHẤU TRỪ") ||
          upper.includes("KHAU_TRU") ||
          upper.includes("ĐOÀN PHÍ") ||
          upper.includes("DOAN_PHI") ||
          upper.includes("TẠM ỨNG") ||
          upper.includes("TAM_UNG") ||
          upper.includes("ADVANCE") ||
          upper.includes("BH BẮT BUỘC") ||
          upper.includes("BH BAT BUOC") ||
          upper.includes("PIT") ||
          upper.includes("TAX") ||
          upper.includes("THUẾ") ||
          upper.includes("THUE") ||
          upper.includes("GIẢM TRỪ") ||
          upper.includes("GIAM_TRU") ||
          upper.includes("KHOẢN TRỪ") ||
          upper.includes("KHOAN_TRU")
        );
      };

      const convertedFormulas: SalaryFormula[] = linesQuery.data.map((line, idx) => {
        const comp = componentsLibrary.find(
          (c) => c.code === line.componentCode || c.outputVariable === line.componentCode
        );
        const isDed =
          line.aggregationTarget?.toLowerCase() === "deduction" ||
          comp?.category === "deduction" ||
          isDeductionCode(line.componentCode || "", line.componentName || "");

        const exprStr = (line.expression ?? "").trim();
        const parsedExpr = exprStr ? parseExpressionText(exprStr) : null;
        return {
          id: String(line.id || `line-${line.componentId || idx}`),
          projectId,
          code: line.componentCode || `COMP_${line.componentId}`,
          name: line.componentName || line.componentCode || `Mục ${idx + 1}`,
          outputVariable: line.componentCode || `COMP_${line.componentId}`,
          category: (isDed ? "deduction" : "income") as SalaryFormula["category"],
          order: line.executionOrder || line.displayOrder || idx + 1,
          expression: parsedExpr,
          rounding: { mode: "nearest", precision: 1 },
          enabled: Boolean(line.isEnabled),
        };
      });

      setFormulas(convertedFormulas);
      const initialRaw: Record<string, string> = {};
      linesQuery.data.forEach((line) => {
        const id = String(line.id || `line-${line.componentId}`);
        const exprStr = (line.expression ?? "").trim();
        initialRaw[id] = exprStr ? codeExpressionToFriendlyExpression(exprStr, variableNameMap) : "";
      });
      setRawTexts(initialRaw);
    } else {
      setFormulas([]);
      setRawTexts({});
    }
  }, [linesQuery.data, projectId, variableNameMap]);

  // Derived sections
  const grossComponents = useMemo(() => formulas.filter((f) => f.category === "income"), [formulas]);
  const deductionComponents = useMemo(
    () => formulas.filter((f) => f.category === "deduction" && f.code !== "TOTAL_DEDUCTION"),
    [formulas],
  );

  const filteredLibrary = useMemo(() => {
    const q = filterSearch.toLowerCase().trim();
    if (!q) return componentsLibrary;
    return componentsLibrary.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.outputVariable.toLowerCase().includes(q)
    );
  }, [filterSearch, componentsLibrary]);

  const earningsLibrary = useMemo(
    () => filteredLibrary.filter((item) => item.category === "income"),
    [filteredLibrary]
  );
  const deductionsLibrary = useMemo(
    () => filteredLibrary.filter((item) => item.category === "deduction"),
    [filteredLibrary]
  );

  const existingOutputCodes = useMemo(
    () => new Set(formulas.map((f) => f.outputVariable.toUpperCase())),
    [formulas]
  );

  // Track which formula items have unsaved changes compared to server data
  const modifiedFormulaIds = useMemo(() => {
    const originalList = linesQuery.data ?? [];
    const originalMap = new Map(
      originalList.map((l) => [String(l.id), (l.expression || "").trim()])
    );
    const modified = new Set<string>();

    for (const f of formulas) {
      const currentRaw = (rawTexts[f.id] ?? (f.expression ? expressionToFriendlyText(f.expression, variableNameMap) : "")).trim();
      const currentCodeExpr = friendlyExpressionToCodeExpression(currentRaw, variableCodeMap).trim();
      const originalText = (originalMap.get(f.id) ?? "").trim();
      if (!originalMap.has(f.id) || currentCodeExpr !== originalText) {
        modified.add(f.id);
      }
    }
    return modified;
  }, [formulas, rawTexts, linesQuery.data, variableNameMap, variableCodeMap]);

  // Reorder items within the same category column (intra-column reordering)
  const reorderStructureItems = (
    category: "income" | "deduction",
    sourceId: string,
    targetId: string,
    position: "before" | "after"
  ) => {
    if (sourceId === targetId) return;

    setFormulas((prev) => {
      const sameCatItems = prev.filter((f) => f.category === category);
      const otherCatItems = prev.filter((f) => f.category !== category);

      const sourceIndex = sameCatItems.findIndex((f) => f.id === sourceId);
      if (sourceIndex === -1) return prev;

      const itemToMove = sameCatItems[sourceIndex];
      const withoutSource = sameCatItems.filter((_, idx) => idx !== sourceIndex);

      const targetIdxInRemaining = withoutSource.findIndex((f) => f.id === targetId);
      if (targetIdxInRemaining === -1) return prev;

      const insertIndex = position === "before" ? targetIdxInRemaining : targetIdxInRemaining + 1;
      withoutSource.splice(insertIndex, 0, itemToMove);

      const combined =
        category === "income" ? [...withoutSource, ...otherCatItems] : [...otherCatItems, ...withoutSource];

      return combined.map((f, idx) => ({
        ...f,
        order: idx + 1,
      }));
    });

    setDirty(true);
    notify("Đã cập nhật thứ tự thành phần lương");
  };

  // Move an item up or down within its category column
  const moveStructureItem = (id: string, direction: "up" | "down") => {
    setFormulas((prev) => {
      const item = prev.find((f) => f.id === id);
      if (!item) return prev;
      const cat = item.category;
      const sameCatItems = prev.filter((f) => f.category === cat);
      const otherCatItems = prev.filter((f) => f.category !== cat);

      const index = sameCatItems.findIndex((f) => f.id === id);
      if (index === -1) return prev;

      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= sameCatItems.length) return prev;

      const updated = [...sameCatItems];
      const [moved] = updated.splice(index, 1);
      updated.splice(targetIndex, 0, moved);

      const combined =
        cat === "income" ? [...updated, ...otherCatItems] : [...otherCatItems, ...updated];

      return combined.map((f, idx) => ({
        ...f,
        order: idx + 1,
      }));
    });

    setDirty(true);
    notify("Đã cập nhật thứ tự thành phần lương");
  };

  // Insert component from library at specific position in category column
  const insertComponentAtPosition = (
    item: SalaryComponentDefinition,
    targetId: string | null = null,
    position: "before" | "after" = "after"
  ) => {
    if (existingOutputCodes.has(item.outputVariable.toUpperCase())) {
      notify(`Mục "${item.name}" đã có trong cấu trúc.`, "warning");
      return;
    }

    const formulaId = `new-line-${Date.now()}-${uid("item")}`;
    const isTaxOrAuto =
      item.code?.toUpperCase().includes("PIT") ||
      item.code?.toUpperCase().includes("TAX") ||
      item.name?.toLowerCase().includes("thuế") ||
      item.name?.toLowerCase().includes("thue");

    const targetCategory: SalaryFormula["category"] =
      isTaxOrAuto || item.category === "deduction" ? "deduction" : "income";

    const defaultText = isTaxOrAuto
      ? ""
      : item.defaultFormulaText
        ? codeExpressionToFriendlyExpression(item.defaultFormulaText, variableNameMap)
        : `{${item.name}}`;
    const parsedExpr = defaultText.trim() ? parseExpressionText(defaultText) : null;
    const newFormula: SalaryFormula = {
      id: formulaId,
      projectId,
      code: item.code,
      name: item.name,
      outputVariable: item.outputVariable,
      category: targetCategory,
      order: 1,
      expression: parsedExpr,
      rounding: { mode: "nearest", precision: 1 },
      enabled: true,
    };

    setFormulas((prev) => {
      const sameCatItems = prev.filter((f) => f.category === targetCategory);
      const otherCatItems = prev.filter((f) => f.category !== targetCategory);

      let insertIndex = sameCatItems.length;
      if (targetId) {
        const foundIdx = sameCatItems.findIndex((f) => f.id === targetId);
        if (foundIdx !== -1) {
          insertIndex = position === "before" ? foundIdx : foundIdx + 1;
        }
      }

      const updatedSameCat = [...sameCatItems];
      updatedSameCat.splice(insertIndex, 0, newFormula);

      const combined =
        targetCategory === "income" ? [...updatedSameCat, ...otherCatItems] : [...otherCatItems, ...updatedSameCat];

      return combined.map((f, idx) => ({
        ...f,
        order: idx + 1,
      }));
    });

    setRawTexts((prev) => ({ ...prev, [formulaId]: defaultText }));
    setEditingFormulaIds((prev) => new Set(prev).add(formulaId));
    setDirty(true);
    notify(`Đã đưa "${item.name}" vào cấu trúc lương (Chưa lưu)`);
  };

  // Add component to structure (append to end of category)
  const addComponentToStructure = (item: SalaryComponentDefinition) => {
    insertComponentAtPosition(item, null, "after");
  };

  const removeComponentFromStructure = (id: string) => {
    const numId = Number(id);
    if (!isNaN(numId) && !id.startsWith("new-line-") && !id.startsWith("def-")) {
      setDeletedLineIds((prev) => [...prev, numId]);
    }
    setFormulas((prev) => prev.filter((item) => item.id !== id));
    setRawTexts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setDirty(true);
    notify("Đã gỡ mục khỏi cấu trúc");
  };

  const getFormulaRawText = (formula: SalaryFormula) => {
    return rawTexts[formula.id] ?? (formula.expression ? expressionToFriendlyText(formula.expression, variableNameMap) : "");
  };

  const updateFormulaText = (id: string, text: string) => {
    setRawTexts((prev) => ({ ...prev, [id]: text }));
    const parsed = parseExpressionText(text);
    setFormulas((prev) => prev.map((f) => (f.id === id ? { ...f, expression: parsed } : f)));
    setDirty(true);
  };

  const cancel = () => {
    if (linesQuery.data && linesQuery.data.length > 0) {
      const initialRaw: Record<string, string> = {};
      linesQuery.data.forEach((line) => {
        const id = String(line.id || `line-${line.componentId}`);
        const exprStr = (line.expression ?? "").trim();
        initialRaw[id] = exprStr ? codeExpressionToFriendlyExpression(exprStr, variableNameMap) : "";
      });
      setRawTexts(initialRaw);
    } else {
      setFormulas([]);
      setRawTexts({});
    }
    setDeletedLineIds([]);
    setDirty(false);
    setValidation(null);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!selectedStructureId) return true;

      // 1. Delete removed lines via batch DELETE endpoint
      if (deletedLineIds.length > 0) {
        try {
          const numIds = deletedLineIds.map((id) => Number(id)).filter((id) => !isNaN(id) && id > 0);
          if (numIds.length > 0) {
            await api.batchDeleteSalaryStructureLines(projectId, selectedStructureId, numIds);
          }
        } catch (delErr) {
          console.warn("Could not delete lines", deletedLineIds, delErr);
        }
      }

      const beLinesMap = new Map((linesQuery.data ?? []).map((l) => [String(l.id), l]));
      const existingLinesToUpdate: SalaryStructureLineItemRequest[] = [];
      const newLinesToAdd: SalaryStructureLineItemRequest[] = [];

      // 2. Loop through current formulas
      for (let idx = 0; idx < formulas.length; idx++) {
        const f = formulas[idx];
        const rawText = getFormulaRawText(f);
        const codeExpression = rawText && rawText.trim()
          ? friendlyExpressionToCodeExpression(rawText, variableCodeMap)
          : "";
        const existingLine = beLinesMap.get(f.id);
        const comp = componentsLibrary.find(
          (c) => c.code === f.code || c.outputVariable === f.outputVariable
        );
        const compId = existingLine?.componentId ?? (comp?.id && !isNaN(Number(comp.id)) ? Number(comp.id) : idx + 1);

        const payload: SalaryStructureLineItemRequest = {
          LineId: existingLine?.id ? Number(existingLine.id) : undefined,
          ComponentId: compId,
          TargetGroupId: existingLine?.targetGroupId ?? null,
          FormulaDefinitionId: existingLine?.formulaDefinitionId ?? null,
          FormulaType: existingLine?.formulaType || "single_expression",
          Expression: codeExpression || null,
          ExecutionOrder: (idx + 1) * 10,
          DisplayOrder: idx + 1,
          IsVisibleOnPayslip: true,
          IsVisibleOnReport: true,
          AggregationTarget: f.category === "deduction" ? "DEDUCTION" : "INCOME",
          IsEnabled: f.enabled !== false,
          Note: f.name || existingLine?.componentName || null,
        };

        if (existingLine?.id) {
          existingLinesToUpdate.push(payload);
        } else {
          newLinesToAdd.push(payload);
        }
      }

      // 3. Batch update existing lines via PUT
      if (existingLinesToUpdate.length > 0) {
        await api.batchUpdateSalaryStructureLines(projectId, selectedStructureId, existingLinesToUpdate);
      }

      // 4. Save new lines via POST
      if (newLinesToAdd.length > 0) {
        await api.saveSalaryStructureLines(projectId, selectedStructureId, newLinesToAdd);
      }

      queryClient.invalidateQueries({ queryKey: ["salary-structure-lines", projectId, selectedStructureId] });
      setEditingFormulaIds(new Set());
      setDeletedLineIds([]);
      setDirty(false);
      notify("Đã lưu cấu hình công thức lương thành công!");
      return true;
    },
    onError: (error: Error) => notify(error.message, "error"),
  });

  useEffect(() => {
    if (saveMutation.isPending) {
      showGsLoading("Đang lưu cấu hình công thức lương...");
    } else if (linesQuery.isFetching && Boolean(linesQuery.data)) {
      showGsLoading("Đang tải danh mục công thức...");
    } else {
      hideGsLoading();
    }
    return () => hideGsLoading();
  }, [saveMutation.isPending, linesQuery.isFetching, Boolean(linesQuery.data)]);

  if (salaryStructuresQuery.isLoading || variablesQuery.isLoading) return <LoadingBlock rows={8} />;
  if (salaryStructuresQuery.isError || variablesQuery.isError) {
    return (
      <ErrorState
        message="Không thể tải cấu hình công thức."
        retry={() => {
          salaryStructuresQuery.refetch();
          variablesQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner - Standard Project Tab Heading */}
      <div className="tab-heading">
        <div>
          <h2>Cấu hình Công thức & Cấu trúc Lương</h2>
          <p className="text-xs text-muted mt-1">
            Thiết lập các thành phần lương trên sơ đồ trực quan, sau đó tùy chỉnh biểu thức công thức tính toán chi tiết phía dưới.
          </p>
        </div>

        <div className="heading-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              if (!ensureSpecificProject("quản lý quy chế lương")) return;
              setIsStructuresModalOpen(true);
            }}
            className="h-9 gap-1.5 shadow-2xs text-xs font-semibold"
          >
            <ScrollText className="w-4 h-4 text-primary" />
            Quy chế lương
            {salaryStructuresCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold border border-primary/20">
                {salaryStructuresCount}
              </span>
            )}
          </Button>

          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              if (!ensureSpecificProject("cấu hình tham số dự án")) return;
              setIsParamsModalOpen(true);
            }}
            className="h-9 gap-1.5 shadow-2xs text-xs font-semibold"
          >
            <SlidersHorizontal className="w-4 h-4 text-primary" />
            Tham số dự án
            {missingParamsCount > 0 ? (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-bold border border-amber-500/25 animate-pulse">
                Thiếu {missingParamsCount}
              </span>
            ) : customVariables.length > 0 ? (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold border border-emerald-500/25">
                {customVariables.length}
              </span>
            ) : null}
          </Button>
          <Button variant="secondary" onClick={cancel} disabled={!dirty}>
            Hủy bỏ
          </Button>
          <Button
            variant="primary"
            onClick={() => saveMutation.mutate()}
            disabled={!dirty || !selectedStructureId || saveMutation.isPending || salaryStructures.length === 0}
            className="gap-1.5 font-semibold"
          >
            <Save className="w-4 h-4" /> Lưu cấu hình
          </Button>
        </div>
      </div>

      {/* Validation Banner */}
      {validation && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between gap-3 shadow-sm ${validation.valid
            ? "bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
            : "bg-amber-50/80 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300"
            }`}
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <div>
              <strong className="text-xs font-bold block">
                {validation.valid ? "Tất cả công thức hợp lệ 100%" : `Có ${validation.errors.length} lỗi cần xử lý`}
              </strong>
              {validation.errors.length > 0 && (
                <span className="text-xs block opacity-90 mt-0.5">{validation.errors.join("; ")}</span>
              )}
            </div>
          </div>
          <button type="button" onClick={() => setValidation(null)} className="text-xs opacity-60 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Workspace Content */}
      {!isSpecificProject ? (
        <div className="content-card p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 mx-auto flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-foreground">Vui lòng chọn một dự án cụ thể</h3>
            <p className="text-xs text-muted max-w-md mx-auto">
              Quy chế và công thức tính lương được quản lý theo từng dự án riêng biệt. Vui lòng chọn một dự án trên thanh chọn dự án để tiếp tục.
            </p>
          </div>
        </div>
      ) : salaryStructuresQuery.isLoading ? (
        <LoadingBlock rows={6} />
      ) : salaryStructures.length === 0 ? (
        <div className="content-card p-12 text-center space-y-4 max-w-2xl mx-auto border-dashed">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center shadow-xs">
            <ScrollText className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-foreground">Dự án chưa có quy chế lương</h3>
            <p className="text-xs text-muted leading-relaxed max-w-lg mx-auto">
              Quy chế lương là nền tảng để định nghĩa các thành phần thu nhập, giảm trừ và công thức tính lương cho nhân viên trong dự án. Vui lòng thiết lập quy chế lương để bắt đầu cấu hình.
            </p>
          </div>
          <div className="pt-2">
            <Button
              type="button"
              variant="primary"
              onClick={() => setIsStructuresModalOpen(true)}
              className="gap-2 font-semibold h-9 px-4"
            >
              <Plus className="w-4 h-4" /> Thiết lập quy chế lương
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Salary Structure Selector Bar */}
          <div className="p-3 rounded-xl border border-border/80 bg-card/70 backdrop-blur-xs flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-2.5 flex-wrap min-w-0">
              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <ScrollText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10.5px] font-bold text-muted-foreground uppercase tracking-wider block">
                  Quy chế lương đang áp dụng:
                </span>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <select
                    value={selectedStructureId ?? ""}
                    onChange={(e) => {
                      const nextId = Number(e.target.value);
                      if (dirty) {
                        if (window.confirm("Bạn có thay đổi chưa lưu trên quy chế hiện tại. Chuyển quy chế sẽ hủy các thay đổi nháp. Tiếp tục?")) {
                          setSelectedStructureId(nextId);
                          setDirty(false);
                        }
                      } else {
                        setSelectedStructureId(nextId);
                      }
                    }}
                    className="h-8 px-2.5 rounded-lg border border-border bg-card text-xs font-bold text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none cursor-pointer"
                  >
                    {salaryStructures.map((struct) => (
                      <option key={struct.id} value={struct.id}>
                        {struct.code} - {struct.name} {struct.isActive ? " (Đang áp dụng)" : " (Tạm dừng)"}
                      </option>
                    ))}
                  </select>

                  {selectedStructure && (
                    <Badge tone={selectedStructure.isActive ? "success" : "neutral"}>
                      {selectedStructure.isActive ? "Đang áp dụng" : "Tạm dừng"}
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              {selectedStructure?.description && (
                <span className="text-muted-foreground text-xs hidden md:inline-block max-w-xs truncate" title={selectedStructure.description}>
                  {selectedStructure.description}
                </span>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsStructuresModalOpen(true)}
                className="text-primary hover:bg-primary-soft text-xs h-8 gap-1 font-semibold"
              >
                <Pencil className="w-3.5 h-3.5" /> Quản lý quy chế
              </Button>
            </div>
          </div>

          {/* Main Workspace Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Components Library Sidebar (Compact Width, Sticky & Matching Chip Size) */}
            <aside className="lg:col-span-4 content-card p-3.5 space-y-3.5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-32px)] lg:overflow-y-auto">
              <div className="flex items-center justify-between pb-2.5 border-b border-border">
                <strong className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-primary" /> Thư viện Thành phần Lương
                </strong>
              </div>

              {/* Search Filter */}
              <label className="search-field w-full !max-w-full shrink-0 h-8 min-h-[32px] gap-2 px-2.5">
                <Search className="w-3.5 h-3.5 text-muted shrink-0" />
                <input
                  placeholder="Tìm kiếm thành phần lương..."
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                  className="text-xs"
                />
                {filterSearch && (
                  <button
                    type="button"
                    onClick={() => setFilterSearch("")}
                    className="p-0.5 rounded text-muted hover:text-foreground shrink-0"
                    title="Xóa tìm kiếm"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </label>

              {/* Group 1: EARNINGS */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-extrabold tracking-wider text-muted uppercase pb-0.5">
                  <span>1. THU NHẬP ({earningsLibrary.length})</span>
                </div>

                <div className="space-y-1.5">
                  {earningsLibrary.map((item) => {
                    const isAdded = existingOutputCodes.has(item.outputVariable.toUpperCase());

                    return (
                      <div
                        key={item.id}
                        draggable={!isAdded}
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", item.id);
                          e.dataTransfer.effectAllowed = "copy";
                          requestAnimationFrame(() => setDraggedItem(item));
                        }}
                        onDragEnd={() => setDraggedItem(null)}
                        title={item.description}
                        className={`w-full min-h-[34px] px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2 transition-all group ${isAdded
                          ? "bg-secondary/40 border-border/30 text-muted-foreground opacity-50 cursor-not-allowed shadow-none"
                          : "bg-card border-border/50 hover:border-emerald-500/50 hover:bg-emerald-500/5 text-foreground shadow-2xs cursor-grab active:scale-[0.99]"
                          }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <GripVertical className="w-3.5 h-3.5 text-muted/60 shrink-0 cursor-grab" />
                          <span className="py-0.5 leading-snug break-words">{item.name}</span>
                        </div>

                        {isAdded ? (
                          <span className="h-6 text-[11px] font-medium text-muted shrink-0 flex items-center">
                            Đã thêm
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addComponentToStructure(item);
                            }}
                            title={`Thêm "${item.name}" vào cấu trúc`}
                            className="h-6 w-6 rounded-md text-primary hover:bg-primary-soft flex items-center justify-center transition-colors shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Group 2: DEDUCTIONS */}
              <div className="space-y-1.5 pt-2.5 border-t border-border">
                <div className="flex items-center justify-between text-[11px] font-extrabold tracking-wider text-muted uppercase pb-0.5">
                  <span>2. KHẤU TRỪ ({deductionsLibrary.length})</span>
                </div>

                <div className="space-y-1.5">
                  {deductionsLibrary.map((item) => {
                    const isAdded = existingOutputCodes.has(item.outputVariable.toUpperCase());

                    return (
                      <div
                        key={item.id}
                        draggable={!isAdded}
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", item.id);
                          e.dataTransfer.effectAllowed = "copy";
                          requestAnimationFrame(() => setDraggedItem(item));
                        }}
                        onDragEnd={() => setDraggedItem(null)}
                        title={item.description}
                        className={`w-full min-h-[34px] px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2 transition-all group ${isAdded
                          ? "bg-secondary/40 border-border/30 text-muted-foreground opacity-50 cursor-not-allowed shadow-none"
                          : "bg-card border-border/50 hover:border-rose-500/50 hover:bg-rose-500/5 text-foreground shadow-2xs cursor-grab active:scale-[0.99]"
                          }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <GripVertical className="w-3.5 h-3.5 text-muted/60 shrink-0 cursor-grab" />
                          <span className="py-0.5 leading-snug break-words">{item.name}</span>
                        </div>

                        {isAdded ? (
                          <span className="h-6 text-[11px] font-medium text-muted shrink-0 flex items-center">
                            Đã thêm
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addComponentToStructure(item);
                            }}
                            title={`Thêm "${item.name}" vào cấu trúc`}
                            className="h-6 w-6 rounded-md text-primary hover:bg-primary-soft flex items-center justify-center transition-colors shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Group 3: PROJECT CUSTOM PARAMETERS */}
              {customVariables.length > 0 && (
                <div className="space-y-1.5 pt-2.5 border-t border-border">
                  <div className="flex items-center justify-between text-[11px] font-extrabold tracking-wider text-muted uppercase pb-0.5">
                    <span>3. THAM SỐ DỰ ÁN ({customVariables.length})</span>
                    <button
                      type="button"
                      onClick={() => setIsParamsModalOpen(true)}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                      title="Cấu hình giá trị tham số dự án"
                    >
                      <SlidersHorizontal className="w-3 h-3" />
                      <span>Cài đặt</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {customVariables.map((param) => {
                      const hasValue = param.value !== null && param.value !== undefined;

                      return (
                        <button
                          type="button"
                          key={param.id || param.code}
                          onClick={() => setIsParamsModalOpen(true)}
                          className="w-full min-h-[34px] px-2.5 py-1.5 rounded-lg border border-border/70 bg-card text-left text-xs font-semibold flex items-center justify-between gap-2 shadow-2xs group hover:border-primary/40 cursor-pointer transition-all"
                          title={`${param.description || param.name} - Bấm để chỉnh sửa`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${hasValue ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
                                }`}
                            />
                            <span className="py-0.5 leading-snug break-words text-foreground group-hover:text-primary transition-colors">
                              {param.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {hasValue ? (
                              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded font-bold">
                                {typeof param.value === "number"
                                  ? param.value.toLocaleString("vi-VN")
                                  : param.value}{" "}
                                {param.unit}
                              </span>
                            ) : (
                              <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/15 border border-amber-500/25 px-1.5 py-0.5 rounded">
                                Chưa nhập
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </aside>

            {/* Right Column: Flow Canvas & Detailed Formula Cards */}
            <section className="lg:col-span-8 space-y-5">
              {/* 1. Unified Payroll Flow Architecture Pipeline (Balanced 2-Column Format) */}
              <div className="content-card overflow-hidden !p-0 border border-border shadow-xs">
                {/* Header with Title and Pipeline Equation Badge */}
                <div className="px-4 py-3 bg-secondary/30 border-b border-border flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <Calculator className="w-4 h-4" />
                    </div>
                    <div>
                      <strong className="text-sm font-bold text-foreground block">
                        Cấu trúc Dòng tiền Lương
                      </strong>
                      <span className="text-[11px] text-muted-foreground">
                        Kéo thả các thành phần từ thư viện bên trái vào từng nhóm tương ứng
                      </span>
                    </div>
                  </div>
                </div>

                {/* Interactive Workspace: Inputs (Earnings - Deductions) -> Result (Net Payable) */}
                <div className="p-4 space-y-3">
                  {/* Row 1: 2-Column Inputs (Thu Nhập - Khấu Trừ) */}
                  <div className="flex flex-col md:flex-row items-stretch gap-3">
                    {/* Left Box: Gross Earnings (Thu Nhập) */}
                    {(() => {
                      const isIncomeDragActive =
                        (draggedItem && (draggedItem.code?.toUpperCase().includes("PIT") || draggedItem.code?.toUpperCase().includes("TAX") || draggedItem.name?.toLowerCase().includes("thuế") || draggedItem.name?.toLowerCase().includes("thue") ? false : draggedItem.category === "income")) ||
                        (draggedStructureItem && draggedStructureItem.category === "income");
                      const isDeductionDragActive =
                        (draggedItem && (draggedItem.code?.toUpperCase().includes("PIT") || draggedItem.code?.toUpperCase().includes("TAX") || draggedItem.name?.toLowerCase().includes("thuế") || draggedItem.name?.toLowerCase().includes("thue") ? true : draggedItem.category === "deduction")) ||
                        (draggedStructureItem && draggedStructureItem.category === "deduction");

                      return (
                        <div
                          onDragOver={(e) => {
                            if (isDeductionDragActive) {
                              e.preventDefault();
                              e.dataTransfer.dropEffect = "none";
                              return;
                            }
                            if (isIncomeDragActive) {
                              e.preventDefault();
                              e.dataTransfer.dropEffect = "move";
                            }
                          }}
                          onDragLeave={(e) => {
                            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                              if (dragOverInfo?.category === "income") {
                                setDragOverInfo(null);
                              }
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (isDeductionDragActive) {
                              notify("Khoản khấu trừ không thể đưa sang nhóm Thu nhập.", "warning");
                              return;
                            }
                            if (draggedStructureItem && draggedStructureItem.category === "income") {
                              const last = grossComponents[grossComponents.length - 1];
                              if (last && last.id !== draggedStructureItem.id) {
                                reorderStructureItems("income", draggedStructureItem.id, last.id, "after");
                              }
                            } else if (draggedItem && draggedItem.category === "income") {
                              addComponentToStructure(draggedItem);
                            }
                            setDraggedStructureItem(null);
                            setDragOverInfo(null);
                          }}
                          className={cn(
                            "flex-1 rounded-xl border p-3.5 flex flex-col space-y-2.5 transition-all",
                            isIncomeDragActive
                              ? "border-emerald-500/70 bg-emerald-500/10 ring-2 ring-emerald-500/30 shadow-xs"
                              : isDeductionDragActive
                                ? "border-emerald-500/15 bg-secondary/30 opacity-40 cursor-not-allowed"
                                : "border-emerald-500/25 bg-emerald-500/5 dark:bg-emerald-500/10 hover:border-emerald-500/40"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <strong className="text-xs font-bold text-foreground uppercase tracking-wide">
                              Các khoản Thu nhập
                            </strong>
                            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                              {grossComponents.length} khoản
                            </span>
                          </div>

                          <div
                            className={cn(
                              "border border-dashed rounded-lg p-2.5 min-h-[76px] bg-card/60 flex flex-wrap items-center content-start gap-2 flex-1 transition-colors",
                              isIncomeDragActive ? "border-emerald-500/70 bg-emerald-500/10" : "border-emerald-500/30"
                            )}
                          >
                            {grossComponents.length === 0 ? (
                              <div className="w-full text-center py-3 text-xs text-muted-foreground italic flex flex-col items-center gap-1">
                                <Plus className="w-4 h-4 text-emerald-500/60" />
                                <span>Kéo thả hoặc bấm (+) từ thư viện</span>
                              </div>
                            ) : (
                              grossComponents.map((item, chipIdx) => {
                                const isBeingDragged = draggedStructureItem?.id === item.id;
                                const isTargetBefore =
                                  dragOverInfo?.category === "income" &&
                                  dragOverInfo?.targetId === item.id &&
                                  dragOverInfo?.position === "before";
                                const isTargetAfter =
                                  dragOverInfo?.category === "income" &&
                                  dragOverInfo?.targetId === item.id &&
                                  dragOverInfo?.position === "after";

                                const isFirst = chipIdx === 0;
                                const isLast = chipIdx === grossComponents.length - 1;

                                return (
                                  <div
                                    key={item.id}
                                    draggable
                                    onDragStart={(e) => {
                                      e.stopPropagation();
                                      e.dataTransfer.setData("text/plain", item.id);
                                      e.dataTransfer.effectAllowed = "move";
                                      requestAnimationFrame(() => setDraggedStructureItem(item));
                                    }}
                                    onDragEnd={() => {
                                      setDraggedStructureItem(null);
                                      setDragOverInfo(null);
                                    }}
                                    onDragOver={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      if (isDeductionDragActive) {
                                        e.dataTransfer.dropEffect = "none";
                                        return;
                                      }
                                      if (draggedStructureItem?.id === item.id) return;
                                      e.dataTransfer.dropEffect = "move";
                                      const rect = e.currentTarget.getBoundingClientRect();
                                      const relX = (e.clientX - rect.left) / rect.width;
                                      setDragOverInfo({
                                        category: "income",
                                        targetId: item.id,
                                        position: relX < 0.5 ? "before" : "after",
                                      });
                                    }}
                                    onDrop={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      if (isDeductionDragActive) {
                                        notify("Khoản khấu trừ không thể đưa sang nhóm Thu nhập.", "warning");
                                        setDragOverInfo(null);
                                        return;
                                      }
                                      if (draggedStructureItem?.id === item.id) {
                                        setDragOverInfo(null);
                                        return;
                                      }
                                      const pos = dragOverInfo?.position || "after";
                                      if (draggedStructureItem && draggedStructureItem.category === "income") {
                                        reorderStructureItems("income", draggedStructureItem.id, item.id, pos);
                                      } else if (draggedItem && draggedItem.category === "income") {
                                        insertComponentAtPosition(draggedItem, item.id, pos);
                                      }
                                      setDraggedStructureItem(null);
                                      setDragOverInfo(null);
                                    }}
                                    className={cn(
                                      "relative px-2.5 py-1.5 rounded-lg border border-emerald-500/30 bg-card text-foreground text-xs font-semibold inline-flex items-center gap-1.5 shadow-2xs hover:border-emerald-500 transition-colors max-w-full cursor-grab active:cursor-grabbing select-none shrink-0",
                                      isBeingDragged && "opacity-35 scale-95 border-emerald-500 border-dashed",
                                      isTargetBefore && "ring-2 ring-emerald-500 bg-emerald-500/15 border-emerald-500 before:content-[''] before:absolute before:-left-1.5 before:top-1 before:bottom-1 before:w-1 before:bg-emerald-500 before:rounded-full before:shadow-xs",
                                      isTargetAfter && "ring-2 ring-emerald-500 bg-emerald-500/15 border-emerald-500 after:content-[''] after:absolute after:-right-1.5 after:top-1 after:bottom-1 after:w-1 after:bg-emerald-500 after:rounded-full after:shadow-xs"
                                    )}
                                    title={`Kéo để đổi thứ tự: ${item.name}`}
                                  >
                                    <GripVertical className={cn("w-3.5 h-3.5 text-emerald-500/70 shrink-0 cursor-grab active:cursor-grabbing hover:text-emerald-500", (draggedItem || draggedStructureItem) && "pointer-events-none")} />
                                    <span className={cn("py-0.5 leading-snug break-words", (draggedItem || draggedStructureItem) && "pointer-events-none")}>{item.name}</span>

                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        removeComponentFromStructure(item.id);
                                      }}
                                      className="text-muted hover:text-destructive p-0.5 rounded hover:bg-destructive/10 transition-colors ml-0.5 cursor-pointer"
                                      title={`Gỡ bỏ ${item.name}`}
                                      aria-label={`Gỡ bỏ ${item.name}`}
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                );
                              })
                            )}
                            {isIncomeDragActive && grossComponents.length > 0 && (
                              <div className="px-2 py-1 rounded-md border border-dashed border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium inline-flex items-center gap-1">
                                <Plus className="w-3 h-3" />
                                <span>Thả vào cuối</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Dedicated Center Operator Bridge (Never overlaps card borders) */}
                    <div className="flex md:flex-col items-center justify-center shrink-0 self-center py-0.5 md:py-0 px-1">
                      <div
                        className="w-7 h-7 rounded-full bg-card border border-border shadow-2xs flex items-center justify-center text-muted-foreground hover:border-primary/40 transition-colors select-none"
                        title="Trừ đi các khoản khấu trừ"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    {/* Right Box: Deductions (Khấu Trừ) */}
                    {(() => {
                      const isIncomeDragActive =
                        (draggedItem && (draggedItem.code?.toUpperCase().includes("PIT") || draggedItem.code?.toUpperCase().includes("TAX") || draggedItem.name?.toLowerCase().includes("thuế") || draggedItem.name?.toLowerCase().includes("thue") ? false : draggedItem.category === "income")) ||
                        (draggedStructureItem && draggedStructureItem.category === "income");
                      const isDeductionDragActive =
                        (draggedItem && (draggedItem.code?.toUpperCase().includes("PIT") || draggedItem.code?.toUpperCase().includes("TAX") || draggedItem.name?.toLowerCase().includes("thuế") || draggedItem.name?.toLowerCase().includes("thue") ? true : draggedItem.category === "deduction")) ||
                        (draggedStructureItem && draggedStructureItem.category === "deduction");

                      return (
                        <div
                          onDragOver={(e) => {
                            if (isIncomeDragActive) {
                              e.preventDefault();
                              e.dataTransfer.dropEffect = "none";
                              return;
                            }
                            if (isDeductionDragActive) {
                              e.preventDefault();
                              e.dataTransfer.dropEffect = "move";
                            }
                          }}
                          onDragLeave={(e) => {
                            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                              if (dragOverInfo?.category === "deduction") {
                                setDragOverInfo(null);
                              }
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (isIncomeDragActive) {
                              notify("Khoản thu nhập không thể đưa sang nhóm Khấu trừ.", "warning");
                              return;
                            }
                            if (draggedStructureItem && draggedStructureItem.category === "deduction") {
                              const last = deductionComponents[deductionComponents.length - 1];
                              if (last && last.id !== draggedStructureItem.id) {
                                reorderStructureItems("deduction", draggedStructureItem.id, last.id, "after");
                              }
                            } else if (draggedItem && (isDeductionDragActive || draggedItem.category === "deduction")) {
                              addComponentToStructure(draggedItem);
                            }
                            setDraggedStructureItem(null);
                            setDragOverInfo(null);
                          }}
                          className={cn(
                            "flex-1 rounded-xl border p-3.5 flex flex-col space-y-2.5 transition-all",
                            isDeductionDragActive
                              ? "border-rose-500/70 bg-rose-500/10 ring-2 ring-rose-500/30 shadow-xs"
                              : isIncomeDragActive
                                ? "border-rose-500/15 bg-secondary/30 opacity-40 cursor-not-allowed"
                                : "border-rose-500/25 bg-rose-500/5 dark:bg-rose-500/10 hover:border-rose-500/40"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <strong className="text-xs font-bold text-foreground uppercase tracking-wide">
                              Các khoản Khấu trừ
                            </strong>
                            <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                              {deductionComponents.length} khoản
                            </span>
                          </div>

                          <div
                            className={cn(
                              "border border-dashed rounded-lg p-2.5 min-h-[76px] bg-card/60 flex flex-wrap items-center content-start gap-2 flex-1 transition-colors",
                              isDeductionDragActive ? "border-rose-500/70 bg-rose-500/10" : "border-rose-500/30"
                            )}
                          >
                            {deductionComponents.length === 0 ? (
                              <div className="w-full text-center py-3 text-xs text-muted-foreground italic flex flex-col items-center gap-1">
                                <Plus className="w-4 h-4 text-rose-500/60" />
                                <span>Kéo thả hoặc bấm (+) từ thư viện</span>
                              </div>
                            ) : (
                              deductionComponents.map((item, chipIdx) => {
                                const isBeingDragged = draggedStructureItem?.id === item.id;
                                const isTargetBefore =
                                  dragOverInfo?.category === "deduction" &&
                                  dragOverInfo?.targetId === item.id &&
                                  dragOverInfo?.position === "before";
                                const isTargetAfter =
                                  dragOverInfo?.category === "deduction" &&
                                  dragOverInfo?.targetId === item.id &&
                                  dragOverInfo?.position === "after";

                                const isFirst = chipIdx === 0;
                                const isLast = chipIdx === deductionComponents.length - 1;

                                return (
                                  <div
                                    key={item.id}
                                    draggable
                                    onDragStart={(e) => {
                                      e.stopPropagation();
                                      e.dataTransfer.setData("text/plain", item.id);
                                      e.dataTransfer.effectAllowed = "move";
                                      requestAnimationFrame(() => setDraggedStructureItem(item));
                                    }}
                                    onDragEnd={() => {
                                      setDraggedStructureItem(null);
                                      setDragOverInfo(null);
                                    }}
                                    onDragOver={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      if (isIncomeDragActive) {
                                        e.dataTransfer.dropEffect = "none";
                                        return;
                                      }
                                      if (draggedStructureItem?.id === item.id) return;
                                      e.dataTransfer.dropEffect = "move";
                                      const rect = e.currentTarget.getBoundingClientRect();
                                      const relX = (e.clientX - rect.left) / rect.width;
                                      setDragOverInfo({
                                        category: "deduction",
                                        targetId: item.id,
                                        position: relX < 0.5 ? "before" : "after",
                                      });
                                    }}
                                    onDrop={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      if (isIncomeDragActive) {
                                        notify("Khoản thu nhập không thể đưa sang nhóm Khấu trừ.", "warning");
                                        setDragOverInfo(null);
                                        return;
                                      }
                                      if (draggedStructureItem?.id === item.id) {
                                        setDragOverInfo(null);
                                        return;
                                      }
                                      const pos = dragOverInfo?.position || "after";
                                      if (draggedStructureItem && draggedStructureItem.category === "deduction") {
                                        reorderStructureItems("deduction", draggedStructureItem.id, item.id, pos);
                                      } else if (draggedItem && (isDeductionDragActive || draggedItem.category === "deduction")) {
                                        insertComponentAtPosition(draggedItem, item.id, pos);
                                      }
                                      setDraggedStructureItem(null);
                                      setDragOverInfo(null);
                                    }}
                                    className={cn(
                                      "relative px-2.5 py-1.5 rounded-lg border border-rose-500/30 bg-card text-foreground text-xs font-semibold inline-flex items-center gap-1.5 shadow-2xs hover:border-rose-500 transition-colors max-w-full cursor-grab active:cursor-grabbing select-none shrink-0",
                                      isBeingDragged && "opacity-35 scale-95 border-rose-500 border-dashed",
                                      isTargetBefore && "ring-2 ring-rose-500 bg-rose-500/15 border-rose-500 before:content-[''] before:absolute before:-left-1.5 before:top-1 before:bottom-1 before:w-1 before:bg-rose-500 before:rounded-full before:shadow-xs",
                                      isTargetAfter && "ring-2 ring-rose-500 bg-rose-500/15 border-rose-500 after:content-[''] after:absolute after:-right-1.5 after:top-1 after:bottom-1 after:w-1 after:bg-rose-500 after:rounded-full after:shadow-xs"
                                    )}
                                    title={`Kéo để đổi thứ tự: ${item.name}`}
                                  >
                                    <GripVertical className={cn("w-3.5 h-3.5 text-rose-500/70 shrink-0 cursor-grab active:cursor-grabbing hover:text-rose-500", (draggedItem || draggedStructureItem) && "pointer-events-none")} />
                                    <span className={cn("py-0.5 leading-snug break-words", (draggedItem || draggedStructureItem) && "pointer-events-none")}>{item.name}</span>

                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        removeComponentFromStructure(item.id);
                                      }}
                                      className="text-muted hover:text-destructive p-0.5 rounded hover:bg-destructive/10 transition-colors ml-0.5 cursor-pointer"
                                      title={`Gỡ bỏ ${item.name}`}
                                      aria-label={`Gỡ bỏ ${item.name}`}
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                );
                              })
                            )}
                            {isDeductionDragActive && deductionComponents.length > 0 && (
                              <div className="px-2 py-1 rounded-md border border-dashed border-rose-500/50 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[11px] font-medium inline-flex items-center gap-1">
                                <Plus className="w-3 h-3" />
                                <span>Thả vào cuối</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                </div>
              </div>

              {/* 4. Cấu hình công thức chi tiết từng mục (Gộp tất cả items vào cùng 1 card duy nhất) */}
              <div className="content-card">
                <div className="card-heading">
                  <div>
                    <h3 className="flex items-center gap-2">
                      <Wand2 className="w-4 h-4 text-primary" /> Cấu hình công thức chi tiết từng mục trong cấu trúc
                    </h3>
                    <p>Thiết lập hoặc tùy chỉnh chuỗi công thức tính toán cho từng thành phần lương đã kéo thả ở trên.</p>
                  </div>
                </div>

                <div className="p-4 space-y-3.5 bg-secondary/30">
                  {formulas.length === 0 ? (
                    <div className="p-8 text-center text-xs text-muted bg-card border border-border rounded-xl">
                      Chưa có mục nào trong cấu trúc lương. Hãy chọn/kéo thả các mục từ Thư viện Thành phần Lương ở bên trái.
                    </div>
                  ) : (
                    formulas.map((formula, idx) => {
                      const isIncome = formula.category === "income";
                      const isEditing = editingFormulaIds.has(formula.id);
                      const isModified = modifiedFormulaIds.has(formula.id);

                      const isBeingDragged = draggedStructureItem?.id === formula.id;
                      const isCardTargetBefore =
                        dragOverInfo?.category === formula.category &&
                        dragOverInfo?.targetId === formula.id &&
                        dragOverInfo?.position === "before";
                      const isCardTargetAfter =
                        dragOverInfo?.category === formula.category &&
                        dragOverInfo?.targetId === formula.id &&
                        dragOverInfo?.position === "after";

                      const isFirstInCategory = isIncome
                        ? grossComponents.findIndex((f) => f.id === formula.id) === 0
                        : deductionComponents.findIndex((f) => f.id === formula.id) === 0;
                      const isLastInCategory = isIncome
                        ? grossComponents.findIndex((f) => f.id === formula.id) === grossComponents.length - 1
                        : deductionComponents.findIndex((f) => f.id === formula.id) === deductionComponents.length - 1;

                      const cardCat: "income" | "deduction" = formula.category === "deduction" ? "deduction" : "income";

                      return (
                        <div
                          key={formula.id}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (!draggedStructureItem || draggedStructureItem.id === formula.id) return;
                            const draggedCat: "income" | "deduction" =
                              draggedStructureItem.category === "deduction" ? "deduction" : "income";
                            if (draggedCat !== cardCat) {
                              e.dataTransfer.dropEffect = "none";
                              return;
                            }
                            e.dataTransfer.dropEffect = "move";
                            const rect = e.currentTarget.getBoundingClientRect();
                            const relY = (e.clientY - rect.top) / rect.height;
                            setDragOverInfo({
                              category: cardCat,
                              targetId: formula.id,
                              position: relY < 0.5 ? "before" : "after",
                            });
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (!draggedStructureItem || draggedStructureItem.id === formula.id) return;
                            const draggedCat: "income" | "deduction" =
                              draggedStructureItem.category === "deduction" ? "deduction" : "income";
                            if (draggedCat !== cardCat) {
                              notify("Không thể sắp xếp giữa nhóm Thu nhập và Khấu trừ.", "warning");
                              setDragOverInfo(null);
                              return;
                            }
                            const pos = dragOverInfo?.position || "after";
                            reorderStructureItems(cardCat, draggedStructureItem.id, formula.id, pos);
                            setDraggedStructureItem(null);
                            setDragOverInfo(null);
                          }}
                          className={cn(
                            "rounded-xl border transition-colors p-4 space-y-3.5 bg-card relative",
                            isModified
                              ? "border-amber-500/80 dark:border-amber-400/80 shadow-xs ring-1 ring-amber-500/20"
                              : isEditing
                                ? "border-primary/80 shadow-sm"
                                : "border-border shadow-2xs hover:border-primary/40",
                            isBeingDragged && "opacity-35 scale-[0.99] border-dashed border-primary",
                            isCardTargetBefore && "border-primary ring-2 ring-primary/40",
                            isCardTargetAfter && "border-primary ring-2 ring-primary/40"
                          )}
                        >
                          {/* DROP INDICATOR LINE BEFORE (Đường kẻ định vị thả phía trên) */}
                          {isCardTargetBefore && (
                            <div className="absolute -top-1.5 left-2 right-2 flex items-center z-30 pointer-events-none">
                              <div className="w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-card shadow-xs -ml-1 shrink-0" />
                              <div className="flex-1 h-1 bg-primary rounded-full shadow-xs" />
                              <div className="w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-card shadow-xs -mr-1 shrink-0" />
                            </div>
                          )}

                          {/* DROP INDICATOR LINE AFTER (Đường kẻ định vị thả phía dưới) */}
                          {isCardTargetAfter && (
                            <div className="absolute -bottom-1.5 left-2 right-2 flex items-center z-30 pointer-events-none">
                              <div className="w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-card shadow-xs -ml-1 shrink-0" />
                              <div className="flex-1 h-1 bg-primary rounded-full shadow-xs" />
                              <div className="w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-card shadow-xs -mr-1 shrink-0" />
                            </div>
                          )}
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              {/* Drag handle for reordering card directly */}
                              <div
                                draggable
                                onDragStart={(e) => {
                                  e.stopPropagation();
                                  e.dataTransfer.setData("text/plain", formula.id);
                                  e.dataTransfer.effectAllowed = "move";
                                  requestAnimationFrame(() => setDraggedStructureItem(formula));
                                }}
                                onDragEnd={() => {
                                  setDraggedStructureItem(null);
                                  setDragOverInfo(null);
                                }}
                                title="Kéo thả để sắp xếp thứ tự công thức"
                                className="cursor-grab active:cursor-grabbing p-1 -ml-1 text-muted-foreground/60 hover:text-primary rounded hover:bg-secondary transition-colors"
                              >
                                <GripVertical className="w-4 h-4" />
                              </div>

                              <span className="w-7 h-7 rounded-lg bg-primary/10 text-primary border border-primary/20 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                              <div className="min-w-0">
                                <strong className="text-sm font-bold text-foreground py-0.5 leading-snug break-words">{formula.name}</strong>
                              </div>
                              <Badge tone={isIncome ? "success" : formula.category === "deduction" ? "danger" : "info"}>
                                {categoryLabels[formula.category]}
                              </Badge>
                              {isModified && (
                                <Badge tone="warning">
                                  Chưa lưu
                                </Badge>
                              )}
                              {(() => {
                                const missingParams = getMissingCustomParams(formula);
                                if (missingParams.length === 0) return null;
                                return (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
                                    <AlertCircle className="w-3 h-3" /> Cần nhập: {missingParams.map((m) => m.name).join(", ")}
                                  </span>
                                );
                              })()}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {/* Quick Move Up/Down button group */}
                              <div className="flex items-center gap-0.5 bg-secondary/50 rounded-lg p-0.5 border border-border/60">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  disabled={isFirstInCategory}
                                  onClick={() => moveStructureItem(formula.id, "up")}
                                  title="Di chuyển lên trên"
                                  className="h-7 w-7 p-0 text-muted hover:text-foreground disabled:opacity-25"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  disabled={isLastInCategory}
                                  onClick={() => moveStructureItem(formula.id, "down")}
                                  title="Di chuyển xuống dưới"
                                  className="h-7 w-7 p-0 text-muted hover:text-foreground disabled:opacity-25"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </Button>
                              </div>

                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleEditFormula(formula.id)}
                                title={isEditing ? "Thu gọn" : "Chỉnh sửa công thức"}
                              >
                                {isEditing ? <ChevronUp className="w-4 h-4 text-muted" /> : <Pencil className="w-4 h-4 text-primary" />}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeComponentFromStructure(formula.id)}
                                title="Gỡ khỏi cấu trúc"
                                className="text-muted hover:text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>

                          {/* VIEW MODE SUMMARY WITH GUARANTEED HIGH CONTRAST OPERATOR BADGES */}
                          {!isEditing && (
                            <div className="p-3 rounded-xl bg-secondary/40 border border-border/60 flex flex-wrap items-center gap-2 text-xs">
                              <span className="text-xs font-bold text-muted-foreground shrink-0 mr-1">
                                Biểu thức tính toán:
                              </span>
                              <FormulaVisualExpression
                                formula={formula}
                                rawText={getFormulaRawText(formula)}
                                variableNameMap={variableNameMap}
                              />
                            </div>
                          )}

                          {/* EDIT MODE PANEL */}
                          {isEditing && (
                            <div className="pt-3 border-t border-border space-y-3">
                              <SmartFormulaEditor
                                formula={formula}
                                rawText={getFormulaRawText(formula)}
                                variables={variables}
                                variableNameMap={variableNameMap}
                                onChange={(nextText) => updateFormulaText(formula.id, nextText)}
                              />
                              <span className="text-[11px] text-muted opacity-80 block pt-0.5">
                                * Thay đổi được áp dụng tạm thời. Nhấn nút <strong>Lưu cấu hình</strong> ở phía trên để lưu chính thức vào hệ thống.
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </section>
          </div>
        </>
      )}

      {/* Project Parameters Dedicated Modal */}
      <ProjectParametersModal
        projectId={projectId}
        isOpen={isParamsModalOpen}
        onClose={() => setIsParamsModalOpen(false)}
      />

      {/* Salary Structures (Quy chế lương) Dedicated Modal */}
      <SalaryStructuresModal
        projectId={projectId}
        isOpen={isStructuresModalOpen}
        onClose={() => setIsStructuresModalOpen(false)}
      />

      <SaveBar visible={dirty && salaryStructures.length > 0 && Boolean(selectedStructureId)} saving={saveMutation.isPending} onSave={() => saveMutation.mutate()} onCancel={cancel} />
    </div>
  );
}
