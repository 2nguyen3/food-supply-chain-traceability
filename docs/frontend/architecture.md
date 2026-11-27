# Kiến trúc Frontend hiện thực

Nguồn xác minh: `frontend/src/app/router.tsx`, `app/session.tsx`, `features/*/services`, `services/*` tại snapshot ghi trong [FINAL_REPORT_CONTEXT](../final/FINAL_REPORT_CONTEXT.md).

Router ghép các route feature; PublicLayout phục vụ Consumer và wallet login, DashboardLayout phục vụ bốn role. Guard kiểm session, chainId và role. Consumer đọc RPC/IPFS trực tiếp, không cần wallet, không dùng PostgreSQL làm nguồn owner/lifecycle/event. `features/public/types.ts` chứa kiểu view model; dữ liệu runtime do `publicChainReader.ts` đọc từ contract và byte IPFS.

`services/wallet.ts`, `roles.ts`, `tx.ts`, `chainLogs.ts`, `chainConcurrency.ts` là các module đang dùng. Không có module `services/web3.ts` trong phiên bản này. Các reader dùng `VITE_PUBLIC_RPC_URL`, writer dùng signer MetaMask; `tx.ts` kiểm account/network, receipt và event theo contract. Log reader chia block range, retry 429, cache trong bộ nhớ; không có database event indexer.

`services/http.ts` chuẩn hóa HTTP và gắn Bearer token; `authApi.ts` gọi `/auth/challenge`, `/auth/verify`, `/auth/logout`. `documentsApi.ts` gọi upload/list/bind/content/grants. Các endpoint đã có mã backend, không chỉ là interface dự kiến. Session được giữ trong bộ nhớ và sessionStorage để sống qua F5, khôi phục kèm kiểm ví/role; thay account và chain phải xử lý lại quyền.

`src/mocks/session.ts` chỉ hỗ trợ development preview và kiểu session. Không xóa module này chỉ vì tên mocks. Public temperature chart được lazy import trong `TracePanels.tsx`; phải giữ dù phân tích static import đơn giản không tìm thấy.

Vercel Function `frontend/api/rpc.js` chuyển tiếp một JSON-RPC request đọc tới SolidRPC Sepolia, giới hạn origin/method/block span và che credential upstream. Nó không phải proxy transaction và không tự chứng minh biến cloud đã được cấu hình. Xem [FINAL_ARCHITECTURE](../final/FINAL_ARCHITECTURE.md) để phân biệt từng RPC consumer.

Font/palette thực tế xem `src/styles/tokens.css`; Figma và prototype lịch sử không được ưu tiên hơn source khi viết báo cáo hiện thực.
