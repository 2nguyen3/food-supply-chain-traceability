# Tổng quan hệ thống cuối kỳ

> **ĐÃ CHỐT — 07/12/2026.** Thống nhất với [nguồn trung tâm đã duyệt](FINAL_REPORT_CONTEXT.md). Giữ nguyên kết quả kiểm thử đã đạt; các trạng thái cũ trong nhật ký không thay thế kết quả full Backend 104 tests + 25 subtests. Không tiếp tục truy tìm RPC lịch sử.

> Rà soát ngày 07/12/2026. Nguồn chính: mã tại commit `110b76a172d20ec01897497a0cff51c6a2add887` và các thay đổi dọn dẹp chưa commit trên `main`. Không gửi giao dịch Sepolia, không truy vấn/sửa dữ liệu production trong lần rà soát này.

## Bài toán, mục tiêu và phạm vi

CocoMark là đồ án IS355: theo dõi nguyên lô dừa từ Farmer qua Logistics đến Retailer, cho Consumer truy xuất công khai. Một lô cố định 1.000 kg tương ứng một ERC-721 NFT. NFT đại diện định danh/quyền quản lý lô trong hệ thống, không tự chứng minh vật lý lô hàng hoặc chất lượng dừa. Dữ liệu nguồn gốc do người có quyền nhập; blockchain giúp kiểm tra tính nhất quán, lịch sử và dấu vết thay đổi.

Nguồn hiện thực: `contracts/contracts/FoodTraceability.sol`, `frontend/src/features/`, `backend/app/`, `iot/simulate.py`. Kế hoạch `docs/KeHoach.docx` là v2.2 Rev.04 ngày 20/10/2026; `docs/Code_Spec.docx` và các kế hoạch Markdown là tài liệu đối chiếu, không thay thế source hiện tại.

## Tác nhân và chức năng đã có mã hiện thực

| Tác nhân | Chức năng | Nơi hiện thực |
| --- | --- | --- |
| Admin | Cấp/thu hồi role, gán farmId, tra lô/sự cố, xác định nhóm liên quan, quyết định Recall | `features/admin`, `assignFarmer`, AccessControl, `recallBatch` |
| Farmer | Upload image/certificate/metadata, tạo lô/mint, bind hồ sơ/recovery, request bàn giao, invoice riêng và ACL | `features/farmer`, `createBatch`, `requestTransfer`, `/documents` |
| Logistics | Nhận/từ chối NFT sau đối chiếu 3 hash, readings, gửi Retailer, xem tài liệu được cấp | `features/logistics`, `acceptTransfer`, `recordTransit` |
| Retailer | Nhận NFT, xem bằng chứng, markSold, báo sự cố, xem invoice được cấp | `features/retailer`, `markSold`, `reportIncident` |
| Consumer | Tìm mã lô/Token ID, scan QR, lịch sử/ownership/nhiệt độ, hồ sơ gốc và hash, cảnh báo | `features/public`; không bắt đăng nhập/ví |
| IoT Simulator | Đọc CSV, kiểm quyền/owner/state, gửi readings hoặc dry-run, journal/receipt recovery | `iot/simulate.py` |

Các giao diện email/password/OTP đã từng được đề xuất ở giai đoạn thiết kế không phải tính năng backend đã hiện thực. Phiên bản mã này đăng nhập bằng ví, nonce và chữ ký thông điệp; không có bảng account/password/OTP.

## Quy trình tổng thể

Admin gán Farmer và farmId → Farmer upload chứng chỉ/ảnh rồi metadata, mint và bind → Farmer request bàn giao → Logistics tải byte, kiểm 3 SHA-256, accept → Logistics ghi nhiệt độ/vị trí → request Retailer → Retailer kiểm/accept → markSold nguyên lô → Consumer xem truy xuất. Nếu có sự cố, Retailer upload bằng chứng và `reportIncident`; Admin xem nguồn gốc/nhóm liên quan, chuẩn bị lý do và `recallBatch` từng lô cần xử lý.

`Created → InTransit → Delivered → Sold` là lifecycle. `Expired` được tính từ hạn sử dụng; `Recalled` là cờ riêng. Report không tự Recall. Request chưa chuyển NFT; accept mới chuyển. Sold và Recall không đổi owner Retailer. Không chia/gộp NFT hoặc chuyển NFT cho từng Consumer.

## Đã hoàn thành và giới hạn nghiệm thu

Có mã và tests cho RBAC, mint, hai chặng request/accept, SHA-256, transit, Sold, report/recall, upload/retrieve, AES-GCM/ACL, wallet auth/session và các workspace. Deployment manifest Sepolia và video được README liên kết. Lượt chốt bổ sung 07/12/2026 đã chạy full Backend pytest trên PostgreSQL riêng: 104 passed, 25 subtests passed, không fail/skip. Kiểm thử local mới và bằng chứng lịch sử phải đọc riêng trong [triển khai/kiểm thử](FINAL_DEPLOYMENT_AND_TESTING.md); không suy diễn đã kiểm lại cloud/browser/testnet trong lần này.

Giới hạn: IoT là dữ liệu giả lập, không có chứng thực phần cứng; ngưỡng 8–15°C của demo không phải tiêu chuẩn dừa đã thẩm định. Hash khớp chỉ chứng minh byte không đổi so với tham chiếu, không chứng nhận nội dung đúng. IPFS qua Pinata/gateway phụ thuộc khả dụng dịch vụ. Database và MASTER_KEY là điểm tin cậy off-chain cho invoice. Thu hồi quyền không thu hồi bản plaintext đã được tải hợp lệ. Event scanning trực tiếp có chi phí khi lịch sử lớn; frontend bundle còn cảnh báo kích thước. Production Frontend/Backend dùng SolidRPC đã được chủ dự án xác nhận ngày 07/12/2026; provider IoT/Hardhat local chưa xác định do thiếu env thật, MetaMask quản lý RPC độc lập.

Hướng phát triển cần đánh giá riêng: cảm biến có danh tính/chữ ký, quản trị khóa/KMS và rotation, giám sát/quota RPC, indexer có cơ chế đối chiếu chain nếu quy mô tăng, đo hiệu năng trên dữ liệu lớn và kiểm thử bảo mật triển khai. Không xem các hướng này là tính năng đã có.
