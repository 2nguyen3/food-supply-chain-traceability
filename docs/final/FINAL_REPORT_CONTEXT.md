# Nguồn trung tâm để viết báo cáo cuối kỳ CocoMark

> **ĐÃ CHỐT — 07/12/2026.** Đây là nguồn trung tâm đã được chủ dự án duyệt cho giai đoạn viết báo cáo. Bảng công nghệ/dịch vụ và kết quả kiểm thử chốt nằm ở cuối tài liệu; các ghi nhận trước đó được giữ theo trình tự lịch sử.

## Snapshot và thứ tự ưu tiên

Rà soát ngày 07/12/2026 tại repository `food-supply-chain-traceability`. Snapshot gốc: commit `110b76a172d20ec01897497a0cff51c6a2add887` (`docs: update project README`). Các thay đổi cuối kỳ hiện chưa commit, thực hiện trực tiếp trên `main` theo yêu cầu người dùng; không có branch/bản repo song song, không commit/push.

Ưu tiên khi viết: **source/config/lockfile hiện tại → deployment manifest và bằng chứng kiểm thử có ngày → bộ docs/final này → kế hoạch/thiết kế lịch sử**. Nếu mã sau này đổi, phải kiểm lại docs, không dùng ngày audit này để khẳng định phiên bản mới giống hệt. `docs/bao-cao.md` là bản nháp untracked có trước audit của người dùng, không bị chỉnh sửa; không dùng nó làm nguồn chuẩn thay source.

## Tóm tắt hiện thực cuối cùng

CocoMark quản lý nguyên lô dừa 1000 kg bằng ERC-721: Farmer mint, hai lần request/accept qua Logistics/Retailer, IoT simulator recordTransit, Retailer markSold/reportIncident, Admin truy ngược và recall, Consumer trace không cần ví. Contract roles và owner/lifecycle là nguồn sự thật on-chain. Expired và Recalled độc lập với Created/InTransit/Delivered/Sold. Recall không đổi owner, không burn, không tự recall các lô cùng nhóm.

Off-chain: IPFS raw hồ sơ công khai và ciphertext invoice; PostgreSQL nonce/session, document metadata, wrapped key và ACL. Backend xác thực chữ ký ví với nonce, opaque Bearer session (không JWT), role hiện thời + ACL. Không có email/password/OTP/account database trong phiên bản hiện thực. Figma có thể có proposal khác, phải phân biệt trong báo cáo.

## Bộ tài liệu chính thức

| Tài liệu | Dùng cho phần báo cáo |
| --- | --- |
| [Tổng quan](FINAL_SYSTEM_OVERVIEW.md) | Bài toán, mục tiêu, phạm vi, chức năng, giới hạn |
| [Kiến trúc](FINAL_ARCHITECTURE.md) | Công nghệ, thành phần, on/off-chain, sơ đồ và RPC theo từng consumer |
| [Smart Contract](FINAL_SMART_CONTRACT.md) | Struct/mapping, RBAC/ERC-721, hàm, events, ràng buộc, deployment |
| [15 luồng nghiệp vụ](FINAL_BUSINESS_FLOWS.md) | Actor, precondition, dữ liệu, API/contract, kết quả và gas |
| [Dữ liệu và bảo mật](FINAL_DATA_AND_SECURITY.md) | DB, metadata, CID/hash, AES-GCM, nonce/session/ACL và giới hạn |
| [Triển khai và kiểm thử](FINAL_DEPLOYMENT_AND_TESTING.md) | Local/cloud, bằng chứng cũ và full Backend pytest mới đã chạy PostgreSQL |
| [Đối chiếu Rubik/đề bài](FINAL_RUBRIC_MAPPING.md) | Mapping từng tiêu chí với source/test/minh chứng, không chấm điểm |
| [Báo cáo dọn dẹp](FINAL_CLEANUP_REPORT.md) | File thay đổi/xóa/giữ, kiểm thử sau dọn, vấn đề và khôi phục |
| [Phân loại repository](REPOSITORY_INVENTORY.csv) | KEEP/UPDATE/REMOVE/ARCHIVE/REVIEW cho từng file snapshot gốc |

## Những thông tin đã xác minh

- API auth/documents, model và migrations tồn tại; route và services năm vai trò có tích hợp thực tế.
- Source contract SHA-256 khớp manifest; 3 ABI runtime khớp Ignition/compile local, hash ABI khớp manifest.
- Kết quả vòng cleanup: Contract local 95 tests, Frontend 20 unit tests, incident integration 7 tests, IoT 9 tests. Lượt chốt bổ sung 07/12/2026: toàn bộ Backend pytest trên PostgreSQL test riêng đạt 104 passed, 0 failed/errors/skipped/deselected và 25 subtests passed; 2 dependency warnings. Subset 59 tests trước đó là kết quả lịch sử của vòng cleanup, không phải giới hạn hiện tại.
- Production Frontend qua Vercel gateway và Backend Render đều dùng SolidRPC, hostname upstream `rpc.solidrpc.io`, Sepolia 11155111; chủ dự án trực tiếp xác nhận 07/12/2026. Gateway chỉ dành cho đường đọc Frontend; Backend kết nối provider riêng.
- Fonts frontend thực tế Be Vietnam Pro/JetBrains Mono, plain CSS; không mô tả nhầm Barlow/Inter hay Tailwind của thiết kế khác thành stack runtime.
- Rubik gốc và đề bài gốc được tìm thấy ở Downloads/UIT/Blockchain/Đồ án và đối chiếu read-only; source hash và ô rubric ghi trong mapping.

## Thiết kế ban đầu và kết quả cuối

Kế hoạch v2.2 Rev.04 xác định ví là danh tính; code hiện tại tuân theo wallet auth. Tài liệu Frontend foundation cũ nói placeholder/interface-only đã được cập nhật. Mock Public Trace hard-coded đã thay bằng chain reader; type view model được giữ tại `features/public/types.ts` để không gỡ nhầm chức năng. `docs/reference/figma-make`, kế hoạch, sơ đồ nguồn, DOCX và logs được giữ làm lịch sử, không phải frontend thứ hai cần deploy.

## Chưa xác minh / không được khẳng định

- Provider IoT/Hardhat local: không có env thật hoặc biến RPC trong process tại checkout. RPC MetaMask do ví quản lý độc lập. Uptime, version DB Neon và trạng thái runtime hiện tại chưa được kiểm trực tiếp; cấu hình Production Frontend/Backend SolidRPC đã được chủ dự án xác nhận.
- Bytecode chain mới đọc so với build; manifest có `dirty: true`, không nói commit triển khai là working tree sạch.
- Full E2E standalone, Pinata live và browser/MetaMask chưa chạy lại trong lần chốt. Full Backend pytest + API/PostgreSQL đã chạy thành công trên local food_test riêng, không còn bị chặn bởi thiếu database.
- Mức đạt điểm, số lỗi video demo, chất lượng slide và bản báo cáo cuối; không tự suy ra từ test code.
- Chứng chỉ, số đo cảm biến, báo cáo sự cố không được xác nhận chất lượng thật chỉ vì IPFS/hash/receipt.

Khi viết báo cáo: chỉ trích số test cùng ngày và môi trường; phân biệt minh chứng Sepolia cũ với test local mới; không đưa secret/env thật, hardhat key, bearer token hay MASTER_KEY vào phụ lục. Sau khi người dùng review và commit, ghi bổ sung commit chốt báo cáo ở đây; hiện chưa có release/tag mới.

## Trạng thái nguồn báo cáo sau lượt chốt bổ sung

`FINAL_REPORT_CONTEXT.md` hiện có thể dùng làm nguồn trung tâm để viết báo cáo, cùng source và các tài liệu liên kết. Đã phân biệt ba nguồn bằng chứng: mã/lockfile/manifest trong repo; kết quả kiểm thử local có thời điểm; cấu hình Production SolidRPC do chủ dự án trực tiếp xác nhận ngày 07/12/2026. Không gộp các nguồn này thành tuyên bố đã tự kiểm toàn bộ production.

Danh sách công nghệ hiện tại: React/TypeScript/Vite/plain CSS, ethers/MetaMask, Solidity/OpenZeppelin/ERC-721/AccessControl/Hardhat/Ignition, Python/FastAPI/Uvicorn/Pydantic/Web3.py/eth-account, PostgreSQL/SQLAlchemy/Alembic/psycopg, cryptography AES-256-GCM/SHA-256, IPFS/Pinata, Vercel/Render/Neon, SolidRPC cho Frontend/Backend Production. Công cụ kiểm thử local gồm Docker/Compose/Colima, pytest/unittest/Node test runner/Mocha-Chai. Figma/draw.io/Markdown/DOCX/Mermaid là công cụ thiết kế/tài liệu. Chi tiết phiên bản xem FINAL_ARCHITECTURE và FINAL_DEPLOYMENT_AND_TESTING.

Không liệt kê Alchemy là dịch vụ đang dùng của Frontend/Backend. Còn chưa xác định provider IoT/Hardhat local do thiếu env thật, RPC MetaMask do ví quản lý, provider tại thời điểm deploy lịch sử, Neon engine version và uptime/runtime mới. Những giới hạn này không làm thay đổi kết quả full pytest đã ghi, cũng không được tự suy đoán để điền báo cáo.

Không cần thao tác bổ sung từ người dùng để hoàn thành hai hạng mục RPC cloud và full Backend pytest. Nếu cần ghi provider IoT/Hardhat/MetaMask vào báo cáo, chủ dự án chỉ cung cấp hostname/provider đã kiểm trực tiếp; không gửi key, URL chứa secret hay private key. Chưa stage/commit/push, chưa có release tag mới.

## Cách mô tả RPC IoT sau khi truy vết lịch sử

Đã kiểm tra history Terminal read-only ngày 07/12/2026. Có bằng chứng đã nhập cấu hình PublicNode (`ethereum-sepolia-rpc.publicnode.com`) và sau đó nhập lệnh simulator yêu cầu 5 readings; snapshot cấu hình có mtime 29/11/2026 18:22:39 ICT, snapshot có các lệnh không dry-run có mtime 30/11/2026 22:00:01 ICT. Không lấy mtime làm timestamp thực thi.

Kết luận đã xác minh chỉ là dấu vết cấu hình/lệnh trong history. Provider thực sự phục vụ đủ 5 giao dịch thành công chưa được chốt tuyệt đối vì không còn output/journal cũ gắn với phiên chạy và history không ghi thời gian từng command. PublicNode là suy luận có căn cứ, không ghi chắc chắn IoT dùng Alchemy/SolidRPC hoặc biến suy luận thành xác nhận runtime. Thông tin chi tiết và nguồn snapshot tại [FINAL_ARCHITECTURE](FINAL_ARCHITECTURE.md).

Đây là kết quả cho luồng IoT lịch sử, không thay đổi cấu hình Production Frontend/Backend SolidRPC đã được chủ dự án xác nhận. Không đưa raw shell history, URL credential, key hoặc giá trị nhập tương tác vào báo cáo.

## Thông tin công nghệ và dịch vụ đã chốt

Chủ dự án duyệt ngày **07/12/2026**, kết thúc giai đoạn Final Repository Cleanup & Documentation Audit. Không tiếp tục truy tìm RPC lịch sử; các giới hạn dưới đây được chấp nhận và giữ nguyên khi viết báo cáo.

| Thành phần | Thông tin chính thức |
| --- | --- |
| Frontend Production | SolidRPC thông qua Vercel RPC Gateway; frontend hostname `cocomark.vercel.app`, path `/api/rpc`, upstream hostname `rpc.solidrpc.io` |
| Backend Production | SolidRPC trên Render, hostname `rpc.solidrpc.io`, Ethereum Sepolia chainId `11155111` |
| IoT Simulator | Python, Web3.py và CSV gồm 5 mức nhiệt độ giả lập; PublicNode, hostname `ethereum-sepolia-rpc.publicnode.com`, được xác nhận trong lịch sử cấu hình RPC, chưa đủ bằng chứng xác nhận provider của từng giao dịch |
| Hardhat | Công cụ phát triển, biên dịch, kiểm thử Blockchain local và hỗ trợ triển khai Smart Contract lên Sepolia; không suy provider deploy lịch sử từ cấu hình hiện tại |
| MetaMask | Chrome Extension quản lý ví, ký thông điệp xác thực/ký giao dịch và sử dụng RPC độc lập do ví quản lý |
| Alchemy | Không còn được liệt kê là dịch vụ Production hiện tại của Frontend và Backend; chỉ giữ các đề cập lịch sử hoặc placeholder có nhãn rõ |

Các thành phần còn lại được xác nhận từ source/lockfile/config: React, TypeScript, Vite, plain CSS, ethers, Solidity, OpenZeppelin ERC-721/AccessControl, Ignition, FastAPI/Uvicorn/Pydantic, PostgreSQL/SQLAlchemy/Alembic/psycopg, eth-account, cryptography AES-256-GCM, SHA-256, Pinata/IPFS, Vercel, Render và Neon. Công cụ kiểm thử local gồm pytest, unittest, Node test runner, Mocha/Chai, Docker/Compose/Colima. Phiên bản và vai trò chi tiết xem [FINAL_ARCHITECTURE](FINAL_ARCHITECTURE.md).

## Kết quả kiểm thử được giữ nguyên khi chốt

| Bộ kiểm thử | Kết quả đã ghi nhận |
| --- | --- |
| Smart Contract | 95 passed |
| Frontend | 20 passed |
| Integration | 7 passed |
| Backend đầy đủ | 104 passed và 25 subtests passed; 0 failed/errors/skipped; 2 dependency warnings |
| IoT | 9 passed |

Đây là kết quả của các lượt kiểm thử đã ghi ngày 07/12/2026, **không phải bộ tests được chạy lại trong lượt chốt tài liệu này**. 59 Backend offline tests là kết quả subset lịch sử; kết quả chính thức cuối cùng là full Backend suite 104 tests và 25 subtests trên PostgreSQL local riêng. JUnit 129 testcases không được trình bày thành 129 tests độc lập. Các giới hạn fake chain/IPFS, E2E standalone chưa chạy lại và phạm vi testnet xem [FINAL_DEPLOYMENT_AND_TESTING](FINAL_DEPLOYMENT_AND_TESTING.md).

## Sẵn sàng chuyển sang báo cáo chính thức

**FINAL_REPORT_CONTEXT.md đã sẵn sàng làm nguồn thông tin trung tâm để viết báo cáo cuối kỳ**, cùng source và bộ tài liệu được liên kết. Source snapshot vẫn là HEAD `110b76a172d20ec01897497a0cff51c6a2add887` cộng các thay đổi cleanup/tài liệu chưa commit đã được review. Không ghi sai rằng đã có release commit/tag mới. Sau khi chủ dự án commit, có thể bổ sung mã commit chốt để trích dẫn trong báo cáo.

Giữ nguyên giới hạn đã được chấp nhận: provider của từng giao dịch IoT và provider deploy lịch sử chưa được xác nhận; MetaMask dùng RPC độc lập; không biến hash match thành chứng nhận chất lượng, không suy điểm rubric từ thiết kế/code. Không cần tiếp tục xác minh RPC lịch sử ở giai đoạn này.

Giai đoạn Final Repository Cleanup & Documentation Audit kết thúc tại đây. Bước tiếp theo chỉ thực hiện khi chủ dự án yêu cầu: phân tích đề bài, Rubik và xây dựng mục lục báo cáo; chưa viết báo cáo hoặc phát triển chức năng trong lượt chốt này. Chưa stage/commit/push.
