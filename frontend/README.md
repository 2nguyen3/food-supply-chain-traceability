# CocoMark Frontend

Ứng dụng React 19 / TypeScript / Vite 7 kết nối Ethereum Sepolia, MetaMask, IPFS và FastAPI. Các workspace Admin, Farmer, Logistics, Retailer và Public Trace đã có mã xử lý nghiệp vụ, không còn là route placeholder.

## Chạy và kiểm tra

Dùng Node 22 theo `.nvmrc` tại gốc repository. Từ `frontend/`:

```sh
npm ci
cp .env.example .env.local
npm run dev
npm run typecheck
npm run lint
npm run build
node --test tests/*.test.mjs
```

Điền biến public trong `.env.local`; không đặt secret vào bất kỳ `VITE_*` nào. `VITE_PUBLIC_RPC_URL` cần URL HTTP(S) của RPC đọc, có thể là URL tuyệt đối tới `/api/rpc` trên Vercel. Gateway này dùng `SOLIDRPC_RPC_URL` server-side; Vite dev không tự chạy Vercel Functions. Biến cloud thực tế cần được người quản trị đối chiếu riêng. Không đồng nhất RPC đọc với RPC ví MetaMask dùng khi ký/gửi giao dịch.

## Cấu trúc và quyền

- `src/app/router.tsx`: route và guard; `session.tsx`: kết nối, ký thông điệp, khôi phục và đóng phiên.
- `src/features/{public,auth,admin,farmer,logistics,retailer}`: màn hình và dịch vụ từng vai trò.
- `src/features/public/types.ts`: kiểu dữ liệu hiển thị truy xuất; các tên `Demo*` được giữ để tương thích, không cung cấp dữ liệu blockchain giả.
- `src/services/{wallet,roles,tx,chainLogs,chainConcurrency}.ts`: wallet, role, transaction và đọc event.
- `src/services/{api,http,authApi,documentsApi,sessionStore}.ts`: HTTP, Bearer session và hồ sơ.
- `src/mocks/session.ts`: hỗ trợ preview development; không cấp quyền production.
- `src/components`, `src/styles`: UI dùng chung và plain CSS. Font thực tế: Be Vietnam Pro / JetBrains Mono.
- `api/rpc.js`: Vercel Function read-only dành cho SolidRPC Sepolia; không ký hay gửi transaction.

Consumer không cần wallet hoặc backend session để đọc trace công khai. Pending transfer không thay owner; phải có receipt thành công và đọc lại contract. Expired/Recalled độc lập với lifecycle. Phiên nằm trong sessionStorage của tab, không phải localStorage; không xem frontend guard là thay thế quyền contract/API.

Integration truy ngược cần node Hardhat riêng `127.0.0.1:18545`, không dùng node dữ liệu của người dùng:

```sh
TRACE_TEST_RPC_URL=http://127.0.0.1:18545 node --test tests/incident-trace.integration.mjs
```

Xem [routes](../docs/frontend/routes.md), [kiến trúc](../docs/frontend/architecture.md) và [ngữ cảnh báo cáo cuối kỳ](../docs/final/FINAL_REPORT_CONTEXT.md). Không chạy seed/deploy hay giao dịch Sepolia trong vòng kiểm tra local.
