# TÀI LIỆU CẬP NHẬT — PHÂN NHÓM LAO ĐỘNG, CHẾ ĐỘ NHÂN VIÊN & TÍNH LƯƠNG

**Ngày cập nhật:** 03/12/2026  
**Phân hệ:** Web Payroll (`Employee Groups`, `Employee Policies`, `Payroll Engine`)  
**Mục tiêu:**
1. Xử lý triệt để trường hợp nhân viên **nghỉ việc hoặc chuyển từ Dự án A sang Dự án B** nhưng cuối tháng vẫn cần phân nhóm và chốt lương tại Dự án A.
2. Cô lập hoàn toàn dữ liệu phân nhóm theo từng dự án (gán nhóm ở Dự án B không làm mất nhóm ở Dự án A).
3. Bỏ cơ chế âm thầm áp nhóm mặc định khi tính lương: cảnh báo & yêu cầu xác nhận nếu còn nhân viên chưa phân nhóm; nếu xác nhận tiếp tục thì ghi nhận lương = `0` (`CHƯA PHÂN NHÓM`).
4. Chuẩn hóa công chuẩn tháng cho kỳ lương tạm ứng dài ngày (15–20 ngày).

---

## 1. TỔNG QUAN CÁC THAY ĐỔI NGHIỆP VỤ

| # | Vấn đề trước đây | Giải pháp sau khi chỉnh sửa |
|---|---|---|
| 1 | Gán nhóm qua UI (`AddEmployeesToGroupAsync`) xóa mapping cũ trên **toàn hệ thống** (không lọc `project_id`), khiến khi NV sang Dự án B được gán nhóm thì **mất luôn nhóm ở Dự án A**. | Cô lập theo dự án: chỉ xóa mapping cũ thuộc đúng `project_id` đang thao tác. Một nhân viên có thể giữ 1 nhóm độc lập trên mỗi dự án. |
| 2 | Màn hình phân nhóm (`GET /projects/{projectId}/employees`) và Import Excel chỉ lọc `dbo.Employee.ProjectId = @ProjectId`, nên NV đã chuyển sang Dự án B bị biến mất khỏi Dự án A. | Mở rộng nguồn NV thuộc dự án gồm: NV đang ở dự án (`e.ProjectId = @ProjectId`) **HOẶC** có lịch sử công tác tại dự án (`hr.employee_working_history.project_id = @ProjectId`). **Không** kéo từ `project_timesheet_detail` để tránh lẫn NV đi hỗ trợ. |
| 3 | API lấy NV trong 1 nhóm (`GetEmployeesInGroupAsync`) select sai cột (`position_level`, `contract_type`, `status`) không khớp bảng `dbo.Employee` và `GroupEmployeeItemDto`. | Sửa lại câu SQL select đúng các cột `Gender`, `CurrentGroupId`, `CurrentGroupName`, `WorkingStatus`, `IsCurrentProject`. |
| 4 | Màn Chế độ nhân viên (`ProjectPolicyEmployeeRepository`) lấy nhóm từ `hr.employee_policy_group` nhưng không lọc `ptg.project_id` và `ptg.status`, dễ bốc nhầm nhóm của Dự án B sang Dự án A. | Bổ sung lọc `ptg.project_id = @ProjectId` và `ptg.status` active ở toàn bộ truy vấn liên quan; đồng thời mở rộng hiển thị NV có lịch sử công tác tại dự án. |
| 5 | Khi tính lương, NV chưa phân nhóm bị engine **âm thầm áp nhóm mặc định đầu tiên** của dự án, dễ gây sai đơn giá mà không ai phát hiện. | Thêm bước kiểm tra trước khi tính lương + cờ xác nhận `confirmUnassignedEmployees`. Nếu xác nhận tiếp tục, NV chưa phân nhóm vẫn hiện trên bảng lương với Bộ phận = `"CHƯA PHÂN NHÓM"` và **lương = `0`**. |
| 6 | Kỳ tạm ứng không có `POL_STANDARD_WORKDAYS` chỉ tự sửa công chuẩn khi `standard_workdays < 15`, nên nếu tạo kỳ tạm ứng 15–20 ngày có thể bị chia đơn giá theo 20 ngày thay vì công chuẩn tháng. | Với mọi kỳ tạm ứng (`isAdvancePeriod = true`) không có `POL_STANDARD_WORKDAYS`, luôn lấy công chuẩn theo kỳ tháng cùng dự án (hoặc mặc định `26.0`). |

---

## 2. CHI TIẾT API THAY ĐỔI & BỔ SUNG (CHO FRONTEND)

### 2.1. Lấy danh sách nhân viên trong dự án (màn Phân nhóm)
- **Endpoint:** `GET /api/web/payroll/projects/{projectId}/employees`
- **Query Parameter mới:**
  - `workingStatus` *(string, tùy chọn, mặc định `null`)*: lọc theo trạng thái làm việc tại dự án — `null` (Tất cả) | `"ACTIVE"` (Đang làm việc) | `"RESIGNED"` (Đã nghỉ việc) | `"TRANSFERRED"` (Đã chuyển dự án).
- **Thay đổi hành vi:**
  - Bao gồm cả nhân viên đang làm việc tại dự án, nhân viên đã nghỉ việc (`RESIGNED`), nhân viên đã điều chuyển sang dự án khác (`TRANSFERRED`) có trong `hr.employee_working_history` của dự án, và nhân viên đang nằm trong nhóm active của dự án.
  - Không bao gồm nhân viên đi hỗ trợ tạm thời từ dự án khác.
- **Trường bổ sung trong response (`ProjectEmployeeGroupPagedResultDto` kế thừa `PagedResult<GroupEmployeeItemDto>`):**
  ```json
  {
    "items": [
      {
        "employeeCode": "NV001",
        "fullName": "Nguyễn Văn A",
        "gender": "Male",
        "currentGroupId": 10,
        "currentGroupName": "Khối trực tiếp",
        "workingStatus": "TRANSFERRED",
        "isCurrentProject": false
      }
    ],
    "pageIndex": 1,
    "pageSize": 20,
    "totalRow": 51,
    "totalAllEmployees": 158,
    "totalAssignedEmployees": 107,
    "totalUnassignedEmployees": 51,
    "totalActiveEmployees": 120,
    "totalResignedEmployees": 30,
    "totalTransferredEmployees": 8
  }
  ```
  - `totalRow`: tổng bản ghi **theo bộ lọc hiện tại** (dùng cho phân trang).
  - `totalAllEmployees` / `totalAssignedEmployees` / `totalUnassignedEmployees` / `totalActiveEmployees` / `totalResignedEmployees` / `totalTransferredEmployees`: các số tổng cố định toàn dự án (**không thay đổi** khi filter theo `groupId`, `isAssigned`, `workingStatus`, `search`).
  - Frontend nên bind mục **"Tất cả nhân sự"** vào `totalAllEmployees` và mục **"Chưa phân nhóm"** vào `totalUnassignedEmployees` (không dùng `totalRow`).
  - `workingStatus`: `"ACTIVE"` | `"TRANSFERRED"` | `"RESIGNED"`.
  - `isCurrentProject`: `true` nếu `dbo.Employee.ProjectId == projectId`, ngược lại `false` (đã chuyển sang dự án khác).

### 2.2. Lấy danh sách nhân viên trong 1 nhóm cụ thể
- **Endpoint:** `GET /api/web/payroll/projects/{projectId}/employee-groups/{groupId}/employees`
- **Thay đổi:** Đã sửa lỗi SQL sai cột, trả về đúng cấu trúc `GroupEmployeeItemDto` (gồm cả `gender`, `currentGroupId`, `currentGroupName`, `workingStatus`, `isCurrentProject`).

### 2.3. Gán nhân viên vào nhóm (UI) & Import Excel phân nhóm
- **Endpoints:**
  - `POST /api/web/payroll/projects/{projectId}/employee-groups/{groupId}/employees`
  - `POST /api/web/payroll/projects/{projectId}/employee-groups/import`
- **Thay đổi:**
  - Chấp nhận gán/import cho cả nhân viên đã nghỉ việc hoặc đã chuyển sang dự án khác miễn là có lịch sử công tác tại `projectId` trong `hr.employee_working_history`.
  - Chỉ thay thế phân nhóm cũ **trong phạm vi `projectId` hiện tại**, tuyệt đối không ảnh hưởng phân nhóm của nhân viên ở dự án khác.
  - API `POST .../employees` trả về đúng số lượng nhân viên được gán mới (không cộng dồn số dòng `DELETE`).

### 2.4. [MỚI] Kiểm tra nhân viên chưa phân nhóm trước khi tính lương
- **Endpoint:** `GET /api/web/payroll/periods/{id}/check-unassigned-groups`
- **Query Parameters:**
  - `employeeCodes` *(tùy chọn, lặp nhiều lần nếu truyền nhiều mã)*: chỉ kiểm tra trong danh sách mã NV chỉ định; bỏ trống để kiểm tra toàn bộ kỳ lương.
- **Response mẫu (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "payrollPeriodId": 45,
      "projectId": 1017,
      "hasUnassignedEmployees": true,
      "unassignedCount": 2,
      "unassignedEmployees": [
        {
          "employeeCode": "NV001",
          "fullName": "Nguyễn Văn A",
          "workingStatus": "ACTIVE"
        },
        {
          "employeeCode": "NV002",
          "fullName": "Trần Thị B",
          "workingStatus": "TRANSFERRED"
        }
      ]
    },
    "message": "Phát hiện 2 nhân viên chưa được phân nhóm lao động."
  }
  ```

### 2.5. Chạy tính lương kỳ lương (có cảnh báo & xác nhận)
- **Endpoint:** `POST /api/web/payroll/periods/{id}/calculate`
- **Request Body (`CalculatePayrollRequest`):**
  ```json
  {
    "employeeCodes": null,
    "confirmUnassignedEmployees": false
  }
  ```
  - `confirmUnassignedEmployees` *(boolean, mặc định `false`)*:
    - Khi `false`: Nếu kỳ lương còn nhân viên trong `payroll.payroll_input` chưa có nhóm active thuộc dự án → API **chặn và trả HTTP `400 Bad Request`** kèm danh sách chi tiết trong `error.details`:
      ```json
      {
        "success": false,
        "data": null,
        "message": "Có 2 nhân viên chưa được phân nhóm lao động trong dự án. Vui lòng phân nhóm trước khi tính lương, hoặc xác nhận tiếp tục (các nhân viên chưa phân nhóm sẽ có lương = 0).",
        "error": {
          "code": "BAD_REQUEST",
          "details": {
            "payrollPeriodId": 45,
            "projectId": 1017,
            "hasUnassignedEmployees": true,
            "unassignedCount": 2,
            "unassignedEmployees": [
              {
                "employeeCode": "NV001",
                "fullName": "Nguyễn Văn A",
                "workingStatus": "ACTIVE"
              }
            ]
          }
        }
      }
      ```
    - Khi `true`: Tiếp tục chạy tính lương cho kỳ:
      - Nhân viên **đã phân nhóm**: tính lương bình thường.
      - Nhân viên **chưa phân nhóm**: vẫn ghi nhận trên `payroll.payroll_employee` với `target_group_id = NULL`, `target_group_code = "CHƯA PHÂN NHÓM"`, giữ nguyên công/giờ thực tế từ bảng công, **toàn bộ khoản lương/phụ cấp/khấu trừ/thực lĩnh = `0`**.

- **Luồng tích hợp gợi ý cho Frontend:**
  1. Khi C&B bấm **"Tính lương"**, gửi `POST /periods/{id}/calculate` với `confirmUnassignedEmployees: false` (hoặc gọi trước `GET /periods/{id}/check-unassigned-groups`).
  2. Nếu trả về `hasUnassignedEmployees = true` (HTTP 400 có `error.details.unassignedEmployees`): hiển thị Popup cảnh báo liệt kê danh sách NV chưa phân nhóm kèm 2 nút:
     - **"Đi phân nhóm"** → điều hướng sang màn Phân nhóm lao động.
     - **"Vẫn tính lương (lương = 0 cho NV chưa phân nhóm)"** → gọi lại `POST /periods/{id}/calculate` với `confirmUnassignedEmployees: true`.

---

## 3. DANH SÁCH FILE ĐÃ CHỈNH SỬA

| File | Nội dung chỉnh sửa |
|---|---|
| `HrisApi.Data/WebPayroll/dto/EmployeeGroupDto.cs` | Bổ sung `WorkingStatus`, `IsCurrentProject` vào `GroupEmployeeItemDto`. |
| `HrisApi.Data/WebPayroll/Repositories/IEmployeeGroupRepository.cs` | Cập nhật chữ ký `GetEmployeesInGroupAsync` và `AddEmployeesToGroupAsync` nhận thêm `projectId`. |
| `HrisApi.Data/WebPayroll/Services/EmployeeGroupService.cs` | Truyền `projectId` xuống `GetEmployeesInGroupAsync` và `AddEmployeesToGroupAsync`. |
| `HrisApi.Data/WebPayroll/Repositories/EmployeeGroupRepository.cs` | Cô lập `DELETE` theo `@ProjectId` trong `AddEmployeesToGroupAsync`; mở rộng truy vấn theo `hr.employee_working_history` cho `GetAllEmployeesByProjectAsync` & `ImportEmployeeGroupsAsync`; sửa lỗi SQL sai cột ở `GetEmployeesInGroupAsync`. |
| `HrisApi.Data/WebPayroll/Repositories/ProjectPolicyEmployeeRepository.cs` | Bổ sung lọc `ptg.project_id` và `ptg.status` active ở toàn bộ truy vấn join `hr.employee_policy_group`; mở rộng lấy NV theo `hr.employee_working_history`. |
| `HrisApi.Data/Models/PayrollEngineModels.cs` | Bổ sung `ConfirmUnassignedEmployees` vào `CalculatePayrollRequest`; thêm `UnassignedGroupEmployeeDto`, `UnassignedGroupCheckResultDto`, `UnassignedEmployeesException`. |
| `HrisApi.Data/Repositories/Interfaces/IPayrollEngineRepository.cs` | Thêm `CheckUnassignedEmployeesAsync`. |
| `HrisApi.Data/Repositories/PayrollEngineRepository.cs` | Cài đặt `CheckUnassignedEmployeesAsync`; chuẩn hóa cập nhật `standard_workdays` cho kỳ tạm ứng (bỏ ngưỡng `< 15`). |
| `HrisApi.Data/Services/IPayrollEngineService.cs` | Thêm `CheckUnassignedEmployeesAsync`; thêm tham số `confirmUnassignedEmployees` vào `CalculatePayrollAsync`. |
| `HrisApi.Data/Services/PayrollEngineService.cs` | Cài đặt bước kiểm tra & ném `UnassignedEmployeesException` trước khi tính lương nếu chưa xác nhận. |
| `HrisApi/Controllers/WebPayrollPeriodController.cs` | Thêm endpoint `GET /periods/{id}/check-unassigned-groups`; cập nhật `POST /periods/{id}/calculate` xử lý `confirmUnassignedEmployees` và trả `error.details` khi có `UnassignedEmployeesException`. |
| `HrisApi.Data/PayrollEngine/PayrollCalculationEngine.cs` | Bỏ fallback nhóm mặc định cho NV chưa phân nhóm (ghi nhận `TargetGroupCode = "CHƯA PHÂN NHÓM"` và lương = `0`); đổi điều kiện công chuẩn kỳ tạm ứng thành `isAdvancePeriod \|\| standardWorkdays < 15m`. |

---

## 4. CHECKLIST KIỂM THỬ (QA / TEST CASES)

1. **Chuyển dự án A → B và phân nhóm độc lập:**
   - Gán `NV001` vào Nhóm X của Dự án A.
   - Chuyển `NV001` sang Dự án B (có bản ghi trong `hr.employee_working_history`).
   - Gán `NV001` vào Nhóm Y của Dự án B qua UI (`POST .../employees`).
   - **Kỳ vọng:**
     - `GET /projects/{A}/employees` vẫn hiển thị `NV001` với `workingStatus = "TRANSFERRED"`, `isCurrentProject = false`, `currentGroupName = "Nhóm X"`.
     - Import Excel phân nhóm lại `NV001` ở Dự án A thành công, không báo lỗi "không thuộc dự án", và không làm mất Nhóm Y ở Dự án B.
     - Màn Chế độ nhân viên của Dự án A hiển thị đúng Nhóm X (không bị nhảy sang Nhóm Y của Dự án B).
2. **Lấy nhân viên trong 1 nhóm:**
   - Gọi `GET /projects/{A}/employee-groups/{groupId}/employees` → trả 200 OK, đầy đủ `gender`, `currentGroupId`, `currentGroupName`, `workingStatus`, `isCurrentProject`.
3. **Cảnh báo & tính lương = 0 cho NV chưa phân nhóm:**
   - Có ít nhất 1 NV trong `payroll.payroll_input` chưa gán nhóm ở dự án.
   - Gọi `POST /periods/{id}/calculate` với body `{}` → trả HTTP 400 kèm danh sách NV chưa phân nhóm trong `error.details.unassignedEmployees`.
   - Gọi lại với `{ "confirmUnassignedEmployees": true }` → trả HTTP 200; NV chưa phân nhóm xuất hiện trên bảng lương với `targetGroupId = null`, `targetGroupCode = "CHƯA PHÂN NHÓM"`, `grossSalary = 0`, `netSalary = 0`.
   - Gán nhóm cho NV đó rồi tính lại → ra đúng lương theo nhóm.
4. **Kỳ tạm ứng 20 ngày không cấu hình `POL_STANDARD_WORKDAYS`:**
   - Tạo kỳ tạm ứng 20 ngày với dự án chưa cấu hình `POL_STANDARD_WORKDAYS` → chạy tính lương phải lấy công chuẩn theo kỳ tháng của dự án (hoặc `26.0`), không lấy `20`.

---

## 5. LƯU Ý VẬN HÀNH

- **Quy trình khóa kỳ:** Do giai đoạn này chưa bật phân nhóm theo `effective_from`/`effective_to`, C&B cần **khóa kỳ lương tháng T trước khi đổi nhóm cho tháng T+1** (tránh đổi nhóm sớm rồi tính lại kỳ T chưa khóa).
- **Dữ liệu lịch sử cũ:** Với các nhân viên chuyển dự án trước khi có `hr.employee_working_history`, chạy script `HrisApi/script/Migration/Migration_Sync_Existing_Local_Employees.sql` để đồng bộ lịch sử từ Master.
