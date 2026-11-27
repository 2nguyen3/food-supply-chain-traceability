# Kiến trúc và công nghệ cuối cùng

> **ĐÃ CHỐT — 07/12/2026.** Thống nhất với [nguồn trung tâm đã duyệt](FINAL_REPORT_CONTEXT.md). Giữ nguyên kết quả kiểm thử đã đạt; các trạng thái cũ trong nhật ký không thay thế kết quả full Backend 104 tests + 25 subtests. Không tiếp tục truy tìm RPC lịch sử.

> Rà soát ngày 07/12/2026. Nguồn chính: mã tại commit `110b76a172d20ec01897497a0cff51c6a2add887` và các thay đổi dọn dẹp chưa commit trên `main`. Không gửi giao dịch Sepolia, không truy vấn/sửa dữ liệu production trong lần rà soát này.

## Thành phần và nguồn sự thật

React/Vite chạy trên trình duyệt; Vercel phục vụ frontend và Function `/api/rpc`. FastAPI được cấu hình triển khai Docker trên Render. PostgreSQL lưu nonce, session, document và ACL; Neon là dịch vụ triển khai được README mô tả. Pinata upload IPFS; gateway tải byte. Ethereum Sepolia lưu contract, ownership, roles, hash, trạng thái và event. Consumer đọc chain/IPFS trực tiếp, không lấy owner/lifecycle từ PostgreSQL.

`render.yaml`, `backend/Dockerfile`, `frontend/vercel.json` xác minh hình thức deploy trong repo. Bổ sung ngày 07/12/2026: chủ dự án đã trực tiếp kiểm tra Production trên Vercel và Render, xác nhận cả Frontend và Backend dùng SolidRPC trên Sepolia. Đây là bằng chứng cấu hình do chủ dự án cung cấp, không phải Codex truy cập dashboard hoặc đọc secret. Không thay đổi deployment hay env production trong lần này.

```mermaid
flowchart LR
    User[Người dùng] --> FE[React và Vite trên Vercel]
    FE --> ReadRPC[RPC đọc theo VITE_PUBLIC_RPC_URL]
    ReadRPC --> Chain[Ethereum Sepolia và FoodTraceability]
    FE --> Wallet[MetaMask ký thông điệp hoặc transaction]
    Wallet --> WalletRPC[RPC do ví cấu hình]
    WalletRPC --> Chain
    FE --> API[FastAPI trên Render]
    API --> DB[(PostgreSQL trên Neon)]
    API --> BackendRPC[RPC_URL của Backend]
    BackendRPC --> Chain
    API --> Pinata[Pinata upload và IPFS gateway]
    FE --> Gateway[IPFS gateway lấy hồ sơ công khai]
    Gateway --> IPFS[IPFS]
    Pinata --> IPFS
    IoT[Python IoT Simulator] --> IoTRPC[RPC_URL riêng của Simulator]
    IoTRPC --> Chain
```

## Ma trận công nghệ xác minh từ lockfile/source

| Phạm vi | Công nghệ | Căn cứ và trạng thái |
| --- | --- | --- |
| Frontend runtime | React 19.3.1, React Router DOM 7, ethers 6.17.0, Recharts, qrcode.react, jsQR, plain CSS | `frontend/package-lock.json`, imports trong `src`; không dùng Tailwind runtime |
| Frontend build | Vite 7.3.7, TypeScript 5.8.3, ESLint 9, Prettier | `frontend/package.json`, config và lockfile |
| Contract | Solidity 0.8.28, OpenZeppelin 5.4.0 | `FoodTraceability.sol`, `hardhat.config.ts`, lockfile |
| Contract dev/test | Hardhat 3.20.0, EDR, ethers, Mocha/Chai, Ignition, TypeScript 6.0.3 | `contracts/package-lock.json`; Node 22 theo `.nvmrc` |
| API | Python 3.12, FastAPI 0.153.0, Uvicorn 0.54.0, Pydantic 2.14.1 | `backend/requirements.lock`, Dockerfile |
| DB | PostgreSQL 16 local, SQLAlchemy 2.1.5, Alembic 1.20.0, psycopg 3.3.6 | compose, model, migrations; phiên bản PostgreSQL Neon thực tế chưa xác minh |
| Crypto/Web3 | cryptography 50.0.2, eth-account 0.14.0, Web3.py 7.13.0, SHA-256 | backend services, IoT và lockfile |
| Dịch vụ | Sepolia, SolidRPC, Vercel, Render, Neon, Pinata/IPFS, MetaMask | Source/config và xác nhận Production Vercel/Render của chủ dự án 07/12/2026; không kiểm lại uptime hoặc nội dung DB/IPFS |
| Kiểm thử | pytest, unittest, Node test runner, Hardhat/Mocha, fake chain/IPFS, SQLite RAM, PostgreSQL test riêng | `backend/tests`, `frontend/tests`, `contracts/test`, `iot/tests`; Docker 29.5.2 / Compose 5.7.1 / Colima 0.10.3 dùng local cho full Backend suite |
| Thiết kế/tài liệu | Figma, Markdown, Mermaid, draw.io, DOCX | `docs/reference`, `docs/diagrams`, tài liệu kế hoạch; không phải dependency runtime |

Font runtime là Be Vietnam Pro và JetBrains Mono theo `frontend/src/styles/tokens.css`, không dùng mô tả Barlow/Inter của giai đoạn Figma để viết sai hiện thực. `docs/reference/figma-make` là snapshot thiết kế; không import app prototype vào production. Không xác định được bằng source rằng framework/dịch vụ nào từng triển khai rồi bị gỡ hoàn toàn; không tự gán nhãn “đã thay thế” chỉ từ kế hoạch cũ.

## RPC theo từng đường đi

| Thành phần | Biến/đường đi | Kết luận từ code | Môi trường triển khai |
| --- | --- | --- | --- |
| FE đọc | `VITE_PUBLIC_RPC_URL` → ethers JsonRpcProvider | Các reader role và Public dùng cùng public config; URL phải phù hợp HTTP(S), nên dùng URL tuyệt đối khi qua gateway | Chủ dự án xác nhận Production: hostname `cocomark.vercel.app`, path `/api/rpc` |
| Vercel gateway | `frontend/api/rpc.js`, secret `SOLIDRPC_RPC_URL`, `RPC_ALLOWED_ORIGIN` | Chỉ HTTPS `rpc.solidrpc.io`, đường Sepolia 11155111, allowlist method đọc, không gửi raw transaction | Chủ dự án xác nhận `SOLIDRPC_RPC_URL` đã cấu hình Secret Production; upstream hostname `rpc.solidrpc.io` |
| Backend | `RPC_URL` → `ChainClient` Web3 | Đọc role, receipt, owner, batch; không có private key ký giao dịch | Chủ dự án xác nhận SolidRPC, hostname `rpc.solidrpc.io`, Ethereum Sepolia 11155111 |
| IoT | `RPC_URL`, manifest, `IOT_PRIVATE_KEY` ở máy chạy | Python/Web3.py và CSV 5 mức nhiệt độ giả lập; gửi qua ví Logistics | PublicNode đã được xác nhận trong lịch sử cấu hình, chưa đủ bằng chứng xác nhận provider từng giao dịch; checkout hiện không có env thật |
| MetaMask | Chrome Extension, injected EIP-1193 → BrowserProvider signer | Quản lý ví, ký giao dịch; RPC độc lập do ví quản lý | Không suy provider từ gateway đọc hoặc Backend |
| Deploy CLI | `SEPOLIA_RPC_URL`, `SEPOLIA_PRIVATE_KEY` | Chỉ công cụ deploy/kiểm chứng riêng | Không có `.env.sepolia` hoặc process `SEPOLIA_RPC_URL` ở checkout; provider local chưa xác định; không chạy deploy/giao dịch Sepolia |

Alchemy không còn trong danh sách dịch vụ Production hiện tại của Frontend/Backend theo xác nhận của chủ dự án. Các giá trị Alchemy ở `.env.example` là placeholder; tài liệu triển khai cũ vẫn giữ lịch sử. Chưa có căn cứ xác định provider IoT/Hardhat local hoặc RPC MetaMask, nên không gán các thành phần này cho Alchemy hay SolidRPC. Cấu hình hôm nay không chứng minh provider đã dùng khi deploy contract ngày trước. Không copy credential vào `VITE_*` hoặc tài liệu.

Gateway giới hạn request 32 KiB theo độ dài chuỗi, response 3 MiB theo độ dài chuỗi, `eth_getLogs` tối đa 8.000 block và timeout 13 giây; từ chối batch request và origin khác. Origin check không thay thế rate limiting/identity: client ngoài trình duyệt có thể giả header. `chainLogs.ts` xử lý giới hạn range và 429; không lưu cache event trong DB.

## Phân chia dữ liệu

On-chain: roles, farmer mapping, batch/3 hash, tokenURI/owner, pending transfer, incident, recalled; readings và lý do recall chủ yếu có trong event. Off-chain IPFS: byte image/certificate/metadata/report/reason/ciphertext invoice. PostgreSQL: tài liệu, hash, binding, wrapped key/AAD, nonce/session và ACL. Không lưu plaintext invoice trên IPFS; không lưu event cache làm nguồn quyền.

```mermaid
sequenceDiagram
    participant FE as DApp
    participant API as FastAPI
    participant IPFS as Pinata IPFS
    participant W as Wallet
    participant SC as FoodTraceability
    participant DB as PostgreSQL
    FE->>API: Upload image và certificate bằng session
    API->>IPFS: Upload byte và nhận CID
    API->>DB: Lưu document và SHA-256 byte gốc
    FE->>API: Upload metadata sau khi có CID và hash
    API-->>FE: Metadata CID và hash
    FE->>W: Yêu cầu ký createBatch
    W->>SC: Gửi transaction
    SC-->>FE: Receipt và BatchCreated cùng Transfer
    FE->>API: Bind document với tokenId và txHash
    API->>SC: Kiểm receipt và event đúng contract
    API->>DB: Bind nguyên tử
    API-->>FE: Hồ sơ gắn với NFT
```

## Kết quả kiểm tra RPC local ngày 07/12/2026

Không có `.env`, `.env.sepolia`, `.env.hosting`, `iot/.env`, `contracts/.env`, `contracts/.env.sepolia` hoặc file env thực tế Frontend ở checkout này. Process của lượt audit không có RPC_URL, SEPOLIA_RPC_URL, VITE_PUBLIC_RPC_URL hay SOLIDRPC_RPC_URL. Không đọc key từ nơi khác hoặc suy đoán env trên máy từng quay demo.

`iot/simulate.py::settings` ưu tiên biến process; khi cần mới load `.env` root rồi `iot/.env` với `override=False`. Manifest cấp chain/address/block/wallet và kiểm xung đột, không phải bằng chứng provider. Nếu chain local 31337 và không có RPC_URL, code có fallback loopback; đây là mặc định source, không phải cấu hình đang chạy đã xác nhận.

`contracts/hardhat.config.ts` dùng network EDR giả lập cho local; network Sepolia đọc `configVariable("SEPOLIA_RPC_URL")`. CLI `scripts/sepolia.mjs` đọc biến process tương ứng. Không có env thật để xác định hostname/provider hiện tại. Không chạy lệnh deploy để “kiểm tra”.

MetaMask quản lý endpoint mạng trong ví; workspace chỉ thấy injected EIP-1193/BrowserProvider, không đủ căn cứ xác minh provider của extension. Provider gửi giao dịch này độc lập với gateway đọc Frontend và RPC Backend. Nội dung báo cáo chỉ ghi hostname/provider/mục đích, không ghi URL upstream chứa credential.

## Truy vết RPC IoT lịch sử — kiểm tra read-only ngày 07/12/2026

Đã đọc và lọc tại chỗ `~/.zsh_history`, các snapshot `~/.zsh_sessions/*.history`, các đường env/local journal còn tồn tại và lịch sử Git. Không chạy lại simulator, không ký/gửi giao dịch, không đọc secret ra output, không sao chép nguyên history vào repository. Các thời điểm dưới đây là **mtime của file snapshot**, không phải timestamp thực thi từng lệnh: history không có bản ghi EXTENDED_HISTORY kèm thời gian từng command.

| Mức bằng chứng | Provider / hostname | Thời điểm và nguồn |
| --- | --- | --- |
| Đã xác nhận có lệnh cấu hình trong history | PublicNode, `ethereum-sepolia-rpc.publicnode.com` | Có lệnh export RPC_URL trong `.zsh_history`; snapshot `~/.zsh_sessions/A54B156A-74E1-4119-B471-DB8B1FCA5161.history` đã chứa hostname này khi file được lưu lúc 18:22:39 ngày 29/11/2026 ICT. Không coi đây là giờ thực thi chính xác |
| Đã xác nhận thứ tự lệnh trong cùng snapshot | PublicNode đứng trước các lệnh simulator yêu cầu 5 readings, gồm lệnh không có dry-run | Snapshot `~/.zsh_sessions/F74FE21D-2382-4509-BBB4-444FC96D62FC.history`: export ở dòng 2207; các command không có dry-run ở 2218–2222, 2224–2228, 2247–2251, 2253–2257. Mtime snapshot: 22:00:01 ngày 30/11/2026 ICT; không phải giờ giao dịch |
| Suy luận, chưa xác minh toàn bộ lần gửi thành công | PublicNode là ứng viên có bằng chứng mạnh nhất cho chuỗi lệnh 5 readings sau export | Không thấy lệnh gán/unset RPC_URL khác trong đoạn đã đối chiếu; các lệnh source xen giữa là activate Python venv. History không lưu output/exit code/receipt của từng lần; không chứng minh lần nào trong các lần thử đã hoàn thành 5 giao dịch |
| Chưa xác định provider của lượt IoT sớm hơn | Chưa xác định | Snapshot `~/.zsh_sessions/730425CB-8F68-4F98-B9D7-AF30F406BB90.history`, mtime 17:33:06 ngày 28/11/2026 ICT, có command yêu cầu 5 readings nhưng không có hostname RPC tương ứng; có bước nhập RPC tương tác, giá trị nhập không nằm trong history |
| Không phải bằng chứng IoT chuyển provider | SolidRPC, `rpc.solidrpc.io` | Commit `17cc515`, author/committer date 25/11/2026 12:00 ICT, thêm gateway và thay đổi reader Frontend. `iot/simulate.py` không thay đổi qua commit này; không chứng minh transport của simulator |

Các snapshot session có thể chứa bản sao lịch sử đã merge, không phải nhiều nguồn xác nhận runtime độc lập. Không suy rằng mọi dòng nằm trong một snapshot đã chạy trong cùng một process/env, hoặc tất cả command không có dry-run đều đã gửi thành công.

Không tìm thấy env thật hoặc `.local-data/iot-transactions.csv` lịch sử trong repository và các vị trí Documents/Downloads đã kiểm tra. Các log IoT ở `/private/tmp` của lượt cleanup ngày 07/12 là unit tests/dry-run local, không phải minh chứng 5 transaction Sepolia trước đây. Journal schema của simulator không lưu hostname/provider; receipt/event on-chain cũng không xác định RPC transport đã được client dùng.

**Kết luận dùng cho báo cáo:** đã xác nhận dấu vết cấu hình PublicNode và chuỗi lệnh 5 readings trong history. Việc chính 5 transaction thành công của video được gửi qua PublicNode vẫn là suy luận có căn cứ, chưa xác minh tuyệt đối. Không ghi chắc chắn IoT dùng Alchemy hoặc SolidRPC, cũng không nâng suy luận PublicNode thành kết quả on-chain đã xác minh. Muốn chốt tuyệt đối cần log phiên chạy/ghi hình thể hiện hostname lúc chạy gắn với kết quả 5 giao dịch, không cần cung cấp secret hay nguyên URL.

Điều này không thay đổi xác nhận Production Frontend/Backend hiện tại dùng SolidRPC do chủ dự án cung cấp; provider lúc triển khai Smart Contract vẫn là câu hỏi lịch sử riêng.
