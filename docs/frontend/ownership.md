# Trách nhiệm các module Frontend

Tài liệu này mô tả mã hiện tại; phân công nhân sự trong kế hoạch cũ không phải bằng chứng module còn chờ hiện thực.

| Module | Trách nhiệm |
| --- | --- |
| `src/app`, `src/layouts` | Router, session, guard, shell và navigation |
| `src/components`, `src/styles`, `src/domain`, `src/config` | UI, style, DTO, public configuration dùng chung |
| `src/services` | Wallet, role, receipt, logs, API, session |
| `src/features/public`, `auth` | Tra cứu không cần ví; kết nối/ký thông điệp/xử lý network và thiếu quyền |
| `src/features/admin` | Role/farm mapping, registry, truy ngược sự cố và recall |
| `src/features/farmer` | Upload, mint, bind/recovery, bàn giao và invoice ACL |
| `src/features/logistics` | Nhận/gửi NFT, readings và tài liệu được cấp |
| `src/features/retailer` | Nhận NFT, markSold, reportIncident và tài liệu được cấp |

Không có thư mục `features/transfers` riêng: luồng bàn giao nằm trong từng feature. Contract và backend là nơi thực thi quyền; preview role selector không cấp quyền. Khi sửa shared DTO/service phải kiểm tra các feature và unit/integration tests liên quan. Không đưa mock từ `docs/reference/figma-make` vào runtime.
