# Các luồng nghiệp vụ cuối cùng

> **ĐÃ CHỐT — 07/12/2026.** Thống nhất với [nguồn trung tâm đã duyệt](FINAL_REPORT_CONTEXT.md). Giữ nguyên kết quả kiểm thử đã đạt; các trạng thái cũ trong nhật ký không thay thế kết quả full Backend 104 tests + 25 subtests. Không tiếp tục truy tìm RPC lịch sử.

> Nguồn: source tại commit `110b76a172d20ec01897497a0cff51c6a2add887` và thay đổi dọn dẹp chưa commit trên `main`, rà soát 07/12/2026. Không thực hiện giao dịch Sepolia hoặc truy cập dữ liệu production.

Mỗi mục chỉ rõ nguồn thực thi; API là endpoint có trong code, không phát minh endpoint tìm kiếm sự cố hoặc indexer. Read-only RPC/HTTP không tiêu thụ gas từ người dùng; vẫn có chi phí/quota dịch vụ.

## 01. Kết nối ví và đăng nhập

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Người dùng nghiệp vụ |
| Điều kiện đầu vào | MetaMask, đúng chain, ví có role để vào workspace |
| Nguồn và công nghệ | frontend/src/features/auth; app/session.tsx; backend/app/services/auth_service.py và session_service.py |
| API / Smart Contract và đường đi | POST /auth/challenge → ký thông điệp → POST /auth/verify; logout qua POST /auth/logout |
| Kiểm tra và xử lý | Backend dựng challenge wallet/domain/chain/nonce; verifier phục hồi địa chỉ, consume nonce chưa dùng/chưa hết hạn; FE đọc hasRole |
| Nơi lưu dữ liệu | PostgreSQL auth_nonces/sessions; token_hash trong DB, token phiên trong browser memory/sessionStorage |
| Kết quả | Session hợp lệ để gọi API; chỉ vào role có quyền, Consumer bỏ qua đăng nhập |
| On-chain / Off-chain / Gas | Off-chain + eth_call đọc role; chữ ký đăng nhập không tốn gas, không thay thế ký transaction |

## 02. Admin cấp quyền và gán Farm ID

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Admin |
| Điều kiện đầu vào | Ví có ADMIN_ROLE; địa chỉ hợp lệ, Farm ID không rỗng |
| Nguồn và công nghệ | frontend/src/features/admin/RolesPage.tsx, FarmsPage.tsx; contracts/contracts/FoodTraceability.sol |
| API / Smart Contract và đường đi | assignFarmer; grantRole/revokeRole kế thừa AccessControl |
| Kiểm tra và xử lý | Admin ký qua MetaMask; receipt thành công rồi đọc role/farmId; grant/revoke không chuyển NFT, không tự đóng pending transfer |
| Nơi lưu dữ liệu | On-chain farmIdOf và role; FarmerAssigned/RoleGranted/RoleRevoked |
| Kết quả | Farmer có mapping để mint; role Logistics/Retailer có thể tham gia tuyến |
| On-chain / Off-chain / Gas | Ghi on-chain, có gas; tra cứu bằng eth_call không gas |

## 03. Upload hồ sơ, tạo lô và mint NFT

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Farmer |
| Điều kiện đầu vào | Farmer role + farmId, code chưa tồn tại, 1000 kg, ngày hợp lệ |
| Nguồn và công nghệ | frontend/src/features/farmer/pages/FarmerCreatePage.tsx; backend/app/services/upload_rules.py, metadata.py, document_service.py |
| API / Smart Contract và đường đi | POST /documents image/certificate → metadata; createBatch; POST /documents/{id}/bind |
| Kiểm tra và xử lý | Byte file → SHA-256 + IPFS CID; metadata tham chiếu ảnh/chứng chỉ; ký mint, đọc BatchCreated/Transfer/owner, bind dùng receipt; upload trước metadata; hash byte gốc |
| Nơi lưu dữ liệu | Byte trên IPFS, Document trong PostgreSQL, Batch và NFT/URI/hash trên chain |
| Kết quả | Created, owner Farmer; bind lỗi không có nghĩa mint lỗi; recovery chỉ bind lại hồ sơ |
| On-chain / Off-chain / Gas | Upload/hash/bind off-chain không gas; createBatch on-chain có gas |

## 04. Farmer bàn giao cho Logistics

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Farmer gửi, Logistics nhận |
| Điều kiện đầu vào | Farmer đang owner, Created, không Sold/Expired/Recalled, ví nhận đúng role |
| Nguồn và công nghệ | frontend/src/features/farmer/pages/FarmerTransfersPage.tsx; frontend/src/features/logistics/IncomingPage.tsx; Solidity |
| API / Smart Contract và đường đi | requestTransfer(tokenId,to) → acceptTransfer(tokenId,requestId,hashes); rejectTransfer/cancelTransfer khi cần |
| Kiểm tra và xử lý | Request chỉ ghi pending; Logistics đối chiếu 3 byte/hash, đúng ví/requestId/role cả hai bên; receipt accept + đọc owner/lifecycle mới hoàn tất |
| Nơi lưu dữ liệu | PendingTransfer, ERC-721 ownership, lifecycle và events trên chain |
| Kết quả | Logistics owner + InTransit sau accept; reject/cancel không chuyển quyền |
| On-chain / Off-chain / Gas | Cả request/accept/reject/cancel là on-chain có gas; tải/kiểm hồ sơ off-chain |

## 05. Xác minh ba hồ sơ SHA-256

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Logistics hoặc Retailer; Consumer có thể tự xem kết quả |
| Điều kiện đầu vào | Có tokenURI, metadata và 3 hash tham chiếu từ đúng contract |
| Nguồn và công nghệ | frontend/src/features/logistics/services/logisticsChain.ts; retailer/services/retailerChain.ts; public/services/publicChainReader.ts; lib/hash.ts |
| API / Smart Contract và đường đi | getBatch/tokenURI; tải metadata trước rồi certificate/image; acceptTransfer nhận bộ hash theo thứ tự metadata/certificate/image |
| Kiểm tra và xử lý | So hash metadata với chain trước khi tin các URI; tải đúng byte không reserialize; CID không phải SHA-256; mismatch/mất nguồn không giả Verified |
| Nơi lưu dữ liệu | IPFS giữ byte; chain giữ hash; kết quả đối chiếu ở UI bộ nhớ |
| Kết quả | Match/Mismatch/Unavailable; match không chứng nhận nội dung đúng |
| On-chain / Off-chain / Gas | Eth_call + HTTP + hash local không gas; giao dịch accept sau đó có gas |

## 06. Ghi IoT bằng Python/Web3.py

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Logistics hoặc CLI dùng ví Logistics |
| Điều kiện đầu vào | Owner Logistics, InTransit, không khóa, CSV hợp lệ, readingId chưa dùng, observedAt hợp lệ |
| Nguồn và công nghệ | iot/simulate.py::read_rows/settings/connect/validate_batch/run; iot/readings.csv |
| API / Smart Contract và đường đi | recordTransit(tokenId,readingId,tempCenti,observedAt,location); --dry-run; --receipt |
| Kiểm tra và xử lý | CSV tempCenti nguyên centi-degree; kiểm toàn CSV, role/owner/state, estimate; ký cục bộ, journal hash, chờ receipt và TransitRecorded; uncertain phải hỏi receipt trước khi gửi lại |
| Nơi lưu dữ liệu | Dedup/thời gian gần nhất trong contract, reading đầy đủ trong event; journal .local-data bị gitignore |
| Kết quả | Reading on-chain; 18°C có thể vượt ngưỡng demo nhưng transaction vẫn thành công |
| On-chain / Off-chain / Gas | recordTransit có gas; dry-run/read receipt chỉ đọc/estimate không gửi, không gas |

## 07. Logistics bàn giao Retailer

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Logistics gửi, Retailer nhận |
| Điều kiện đầu vào | Logistics owner InTransit, Retailer đúng role, không khóa |
| Nguồn và công nghệ | frontend/src/features/logistics/OutgoingPage.tsx; retailer/IncomingPage.tsx; services tương ứng |
| API / Smart Contract và đường đi | requestTransfer → acceptTransfer cùng contract |
| Kiểm tra và xử lý | Retailer tải và so 3 hash, kiểm requestId/current role/current owner; receipt + read-back; Logistics không ký thay Retailer |
| Nơi lưu dữ liệu | PendingTransfer, Transfer/TransferAccepted và lifecycle on-chain |
| Kết quả | Retailer owner + Delivered sau accept; pending vẫn Logistics/InTransit |
| On-chain / Off-chain / Gas | Request/accept on-chain có gas; xác minh IPFS off-chain |

## 08. Đánh dấu đã bán

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Retailer |
| Điều kiện đầu vào | Owner Retailer, Delivered, không Expired/Recalled, chưa Sold |
| Nguồn và công nghệ | frontend/src/features/retailer/SalesPage.tsx; services/retailerChain.ts; Solidity::markSold |
| API / Smart Contract và đường đi | markSold(tokenId) |
| Kiểm tra và xử lý | Ký, chờ receipt, BatchSold và đọc getBatch; không chia nguyên lô thành token nhỏ, không chuyển NFT cho Consumer |
| Nơi lưu dữ liệu | Lifecycle Sold và BatchSold trên chain |
| Kết quả | Sold, owner Retailer giữ nguyên |
| On-chain / Off-chain / Gas | On-chain có gas; xem kết quả eth_call không gas |

## 09. Mã hóa invoice riêng

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Farmer uploader |
| Điều kiện đầu vào | Session + Farmer role; PDF không quá 10 MiB; MASTER_KEY hợp lệ ở server |
| Nguồn và công nghệ | backend/app/core/crypto.py::encrypt_document; services/document_service.py::create_document; frontend/src/features/farmer/components/PrivateDocumentsPanel.tsx |
| API / Smart Contract và đường đi | POST /documents doc_type=invoice; bind tới NFT do chính Farmer tạo |
| Kiểm tra và xử lý | Backend hash plaintext, sinh DEK/IV, AES-GCM với AAD, wrap DEK; upload ciphertext, không plaintext/key; kiểm creator khi bind hậu mint |
| Nơi lưu dữ liệu | Ciphertext trên IPFS; CID/hash/wrapped_key/AAD trong documents; MASTER_KEY ở env |
| Kết quả | Invoice riêng có record và gắn lô, không công khai cho mọi holder |
| On-chain / Off-chain / Gas | Off-chain qua HTTPS/IPFS/DB, không gas |

## 10. Cấp và thu hồi ACL

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Uploader invoice |
| Điều kiện đầu vào | Phiên hợp lệ, đúng uploader; grant target có role nghiệp vụ |
| Nguồn và công nghệ | backend/app/api/documents.py::grant_access/revoke_grant; services/document_service.py::grant_access/revoke_grant |
| API / Smart Contract và đường đi | POST /documents/{id}/grants; DELETE /documents/{id}/grants/{wallet} |
| Kiểm tra và xử lý | Không cho grantee hoặc Admin đơn thuần cấp quyền thay uploader; regrant tái dùng grant row; kiểm role từ chain |
| Nơi lưu dữ liệu | document_grants với granted/revoked timestamp trong PostgreSQL |
| Kết quả | Đọc lần sau được phép hoặc bị chặn; không thu hồi bản plaintext đã tải |
| On-chain / Off-chain / Gas | Off-chain có eth_call kiểm role, không blockchain gas |

## 11. Truy xuất và giải mã invoice

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Uploader hoặc ví được grant |
| Điều kiện đầu vào | Bearer session còn hiệu lực + role nghiệp vụ hiện tại + ACL |
| Nguồn và công nghệ | backend/app/api/documents.py::read_document_content; document_service.read_private_document; crypto.decrypt_document |
| API / Smart Contract và đường đi | GET /documents?token_id=...; GET /documents/{id}/content |
| Kiểm tra và xử lý | Kiểm session/role/ACL trước fetch/decrypt; unwrap DEK, GCM tag/AAD và plaintext hash; fail-closed khi RPC lỗi; 401/403 khác nhau |
| Nơi lưu dữ liệu | IPFS ciphertext + DB wrapped key/AAD; plaintext trả qua HTTPS, không ghi ngược IPFS |
| Kết quả | PDF chỉ tới người được quyền; frontend không nhận MASTER_KEY/DEK |
| On-chain / Off-chain / Gas | Off-chain/eth_call, không gas |

## 12. Retailer báo sự cố F10

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Retailer hiện giữ NFT |
| Điều kiện đầu vào | Role Retailer + owner; Delivered hoặc Sold; reportCID/hash hợp lệ |
| Nguồn và công nghệ | frontend/src/features/retailer/NewIncidentPage.tsx; backend upload; Solidity::reportIncident |
| API / Smart Contract và đường đi | POST /documents incident_report → bind; reportIncident(tokenId,reportCID,reportHash) |
| Kiểm tra và xử lý | PDF và/hoặc manifest JSON được chuẩn bị theo UI, upload byte/hash; ký report; nhận IncidentReported/incidentId, receipt; retry uncertain phải kiểm trước |
| Nơi lưu dữ liệu | Bằng chứng IPFS, Document DB, Incident và IncidentReported on-chain |
| Kết quả | Có báo cáo, chưa Recall; không suy nội dung đúng chỉ từ hash |
| On-chain / Off-chain / Gas | Upload off-chain không gas; reportIncident on-chain có gas |

## 13. Truy ngược các lô liên quan

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Admin xem xét |
| Điều kiện đầu vào | Incident hợp lệ và token tồn tại; RPC/IPFS đọc được hoặc hiển thị lỗi nguồn |
| Nguồn và công nghệ | frontend/src/features/admin/services/adminChain.ts; relatedBatchClassifier.ts; IncidentDetailPage.tsx |
| API / Smart Contract và đường đi | getIncident/getBatch/ownerOf; query BatchCreated, Transfer, TransitRecorded, BatchRecalled |
| Kiểm tra và xử lý | Xác định creator/farm/group; cùng farm+harvestGroup là tập ứng viên liên quan; khác nhóm/farm là đối chứng; tải và hash bằng chứng riêng; không tự kết luận nhiễm khuẩn |
| Nơi lưu dữ liệu | Chain/events là nguồn; tính phân loại trong frontend, không DB event cache |
| Kết quả | Nguồn gốc và danh sách ứng viên để Admin quyết định từng lô |
| On-chain / Off-chain / Gas | Chỉ đọc eth_call/getLogs và HTTP, không gas |

## 14. Admin thu hồi lô

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Admin |
| Điều kiện đầu vào | Admin role; batch chưa recall; incident tồn tại; reason CID/hash không rỗng |
| Nguồn và công nghệ | frontend/src/features/admin/IncidentDetailPage.tsx; BatchDetailPage.tsx; services/adminChain.ts; Solidity::recallBatch |
| API / Smart Contract và đường đi | POST /documents recall_reason, bind; recallBatch(tokenId,incidentId,reasonCID,reasonHash) |
| Kiểm tra và xử lý | Chuẩn bị file/manifest lý do và hash; xác nhận token mục tiêu/incident; ký, receipt BatchRecalled và read-back recalled; có thể dùng incident của lô gốc để xử lý lô liên quan |
| Nơi lưu dữ liệu | IPFS reason; DB document; recalled flag và BatchRecalled trên chain |
| Kết quả | Recalled=true, owner và lifecycle không đổi; Sold+Recalled hợp lệ, không bulk tự động |
| On-chain / Off-chain / Gas | Upload/off-chain kiểm không gas; recallBatch từng lô có gas |

## 15. Consumer tra mã, Token ID hoặc QR

| Thành phần | Nội dung |
| --- | --- |
| Người thực hiện | Bất kỳ người dùng |
| Điều kiện đầu vào | Public RPC/contract config đúng; không cần ví hay backend login |
| Nguồn và công nghệ | frontend/src/features/public/pages/TraceSearchPage.tsx, TraceBlockchainPage.tsx; components/QrScanner.tsx, TraceQRCode.tsx; publicChainReader.ts |
| API / Smart Contract và đường đi | getTokenIdByCode/getBatch/tokenURI/ownerOf, event logs; /trace/{chainId}/{contractAddress}/{tokenId} |
| Kiểm tra và xử lý | Validate chain/address/token; resolve code thật; tải 3 hồ sơ, so SHA-256; hiển thị lịch sử, nhiệt độ, Expired/Recalled; QR encode route đúng cấu hình |
| Nơi lưu dữ liệu | Dữ liệu chain + IPFS, trạng thái UI local; không yêu cầu PostgreSQL giữ ownership |
| Kết quả | Hồ sơ công khai kèm cảnh báo, explorer tham chiếu từ dữ liệu đọc được |
| On-chain / Off-chain / Gas | Chỉ đọc, không gas và không MetaMask |

## Quy tắc chung khi giao dịch chưa rõ

Chữ ký thông điệp đăng nhập không phải transaction. Có txHash chưa đồng nghĩa thành công. Chờ receipt status=1, đối chiếu event đúng contract và đọc lại trạng thái cần thiết. RPC timeout không được tự đổi thành Failed hay tự ký lại. Hash/reference từ on-chain là dữ liệu tham chiếu, không chứng nhận sức khỏe sản phẩm. Các ca từ chối/khóa/khôi phục vẫn được giữ trong tests; không xóa để demo trông luôn thành công.

## Danh mục API đã đối chiếu với OpenAPI từ source

Danh sách dưới đây lấy từ `app.main.create_app(origins=[]).openapi()` mà không chạy request DB/RPC/IPFS. Không phải endpoint mới hoặc bằng chứng API production vừa được kiểm thử.

| Method | Path chính xác | Handler |
| --- | --- | --- |
| POST | `/auth/challenge` | `auth.challenge` |
| POST | `/auth/verify` | `auth.verify` |
| POST | `/auth/logout` | `auth.logout` |
| GET | `/documents` | `documents.list_documents` |
| POST | `/documents` | `documents.upload_document` |
| GET | `/documents/drafts` | `documents.list_draft_documents` |
| GET | `/documents/mine` | `documents.list_my_documents` |
| POST | `/documents/{document_id}/bind` | `documents.bind_document` |
| GET | `/documents/{document_id}/content` | `documents.read_document_content` |
| POST | `/documents/{document_id}/grants` | `documents.grant_access` |
| DELETE | `/documents/{document_id}/grants/{target_wallet}` | `documents.revoke_grant` |
| GET | `/health` | `main.health_check` |

Các ký hiệu `{id}` hoặc `{wallet}` trong phần diễn giải ở trên là tên rút gọn cho path parameter, không phải endpoint khác. FastAPI mặc định còn cung cấp `/docs`, `/redoc`, `/openapi.json`; đường dẫn phải thuộc host Backend, không mặc định là host Frontend Vercel. Endpoint `/api/rpc` là Vercel Function riêng, không thuộc danh sách FastAPI này.

## Nguồn RPC và phạm vi xác nhận ở phiên bản chốt

Theo kiểm tra Production do chủ dự án cung cấp ngày 07/12/2026, Frontend đọc blockchain qua Vercel gateway SolidRPC và Backend Render đọc qua SolidRPC, upstream hostname `rpc.solidrpc.io`. IoT/Hardhat local chưa có env thật tại checkout để xác định provider. MetaMask ký/gửi transaction bằng RPC do ví quản lý độc lập; không suy rằng thao tác gửi đi qua gateway đọc. Không dùng cấu hình hiện tại để kết luận provider khi deploy contract lịch sử.

Full Backend pytest mới đạt 104 tests và 25 subtests trên PostgreSQL riêng; các luồng contract/Frontend/IoT vẫn có kết quả vòng cleanup trước đó như ghi trong tài liệu kiểm thử, không tuyên bố tất cả được chạy lại trong lượt chốt này.
