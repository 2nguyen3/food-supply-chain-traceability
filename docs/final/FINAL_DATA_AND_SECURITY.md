# Dữ liệu và bảo mật

> **ĐÃ CHỐT — 07/12/2026.** Thống nhất với [nguồn trung tâm đã duyệt](FINAL_REPORT_CONTEXT.md). Giữ nguyên kết quả kiểm thử đã đạt; các trạng thái cũ trong nhật ký không thay thế kết quả full Backend 104 tests + 25 subtests. Không tiếp tục truy tìm RPC lịch sử.

> Rà soát ngày 07/12/2026. Nguồn chính: mã tại commit `110b76a172d20ec01897497a0cff51c6a2add887` và các thay đổi dọn dẹp chưa commit trên `main`. Không gửi giao dịch Sepolia, không truy vấn/sửa dữ liệu production trong lần rà soát này.

## Mô hình lưu trữ

Contract xem [FINAL_SMART_CONTRACT](FINAL_SMART_CONTRACT.md). PostgreSQL được định nghĩa tại `backend/app/db/models.py`, migration `0001_baseline`, `0002_core_tables`, `0003_recall_reason_doc_type`. Không xóa hoặc sửa lịch sử migration đã áp dụng.

| Bảng | Trường/chức năng đáng chú ý |
| --- | --- |
| `auth_nonces` | UUID, wallet, nonce unique, domain, chain_id, issued_at, expires_at, used_at |
| `sessions` | UUID, wallet, token_hash unique, created_at, expires_at, revoked_at |
| `documents` | UUID, uploader, token_id Numeric(78,0), bind_tx_hash, visibility, doc_type, cid, sha256, mime_type, size_bytes, schema_version, aad, wrapped_key, wrap_iv, wrap_tag, created_at |
| `document_grants` | Khóa ghép document_id/wallet; granted_by, granted_at, revoked_at |

Không có bảng users/password/OTP, batch owner hay event indexer. Visibility suy từ doc_type: invoice private, certificate/image/metadata/incident_report/recall_reason public. Farmer upload certificate PDF, image JPEG/PNG/WebP, metadata JSON và invoice PDF; Retailer upload incident report PDF/JSON; Admin upload reason PDF/JSON. Giới hạn upload 10 MiB, kiểm magic bytes/JSON thật tại `upload_rules.validate_content`, không tin MIME do browser gửi. `DocumentOut` không trả wrapped key/master key.

## Metadata và tính toàn vẹn

`backend/app/services/metadata.py::check_metadata` yêu cầu name, description, batchCode, farmId, harvestGroupId, cultivar, fertilizer, farmLocation, image, certificateURI, certificateSHA256, imageSHA256, schemaVersion, tempMin, tempMax, quantityKg. image/certificateURI dạng ipfs://CID; SHA-256 64 hex có thể có 0x; số hữu hạn và min ≤ max; quantity=1000; không được đặt metadataHash trong chính metadata.

Trình tự: có byte image/certificate → hash và CID → tạo byte metadata chứa tham chiếu → hash byte metadata và upload. `upload_rules.sha256_of` băm đúng byte gốc, không parse rồi stringify lại để so hash. CID là địa chỉ nội dung IPFS theo cơ chế DAG/codec, không đồng nhất với SHA-256 file ghi trong contract. Hash khớp chứng minh toàn vẹn so với tham chiếu; không chứng minh chất lượng hay tính trung thực nội dung.

`PinataClient.upload/fetch` trong `backend/app/services/ipfs.py` gọi Pinata API và gateway, có giới hạn tải và fallback. Consumer dùng `publicChainReader.ts` cùng `hash.ts`, `readResponseBytes.ts`, `imageFormat.ts`. Các sample PDF phục vụ demo, không phải chứng chỉ chính thức được cơ quan cấp xác thực.

## AES-256-GCM và quản lý khóa

`backend/app/core/crypto.py::encrypt_document` sinh Data Key 32 byte và IV 12 byte mới cho từng invoice. AAD byte UTF-8 là `schemaVersion|documentId|uploader.lower()`. Gói IPFS có `FTE` + version một byte + IV + tag 16 byte + ciphertext. Data Key không nằm trong gói.

Data Key được AES-GCM wrap bằng MASTER_KEY với wrap IV riêng. PostgreSQL giữ wrapped_key, wrap_iv, wrap_tag, AAD và SHA-256 plaintext, không giữ raw Data Key. MASTER_KEY đến từ env, chấp nhận hex 64 ký tự hoặc base64 giải mã được 32 byte, không lưu trong repo/DB. Riêng hosted startup hiện yêu cầu hex 64 ký tự theo `scripts/start_hosted.py`, dù hàm crypto chấp nhận cả base64. Khi đọc, unwrap → decrypt xác minh tag/AAD → so SHA-256 plaintext → trả qua HTTPS. `decrypt_document` từ chối package/version/key/tag/AAD sai. Không có client-side E2E encryption: backend có thể giải mã khi giữ DB và MASTER_KEY; phải mô tả đúng ranh giới tin cậy.

Mất MASTER_KEY đồng nghĩa không giải mã được dữ liệu tương ứng. Repo chưa có KMS/rotation tự động; không xoay khóa hoặc thử thay MASTER_KEY production trong audit. Bản sao lưu DB không tự đủ để phục hồi invoice nếu mất khóa; quản trị khóa là yêu cầu vận hành riêng.

## Xác thực, RBAC và ACL

`auth_service.create_challenge/build_message/verify_challenge`: thông điệp kiểu EIP-4361/SIWE gồm domain, chainId, wallet, nonce, thời hạn 5 phút; eth-account xác minh chữ ký và tiêu thụ nonce nguyên tử. Không tuyên bố dùng một SIWE server library đầy đủ: đây là message + verifier hiện thực trong source.

`session_service.create_session` tạo opaque token ngẫu nhiên; DB chỉ lưu SHA-256 token, mặc định TTL 20 phút; logout revoke. Token không phải JWT. `frontend/services/sessionStore.ts` giữ phiên trong sessionStorage của tab, token cũng ở bộ nhớ; không lưu localStorage. SessionStorage vẫn có rủi ro XSS, không tương đương HttpOnly cookie. Đổi wallet/chain, hết phiên và lỗi xác thực có xử lý UI; contract/API kiểm quyền độc lập.

`document_service.read_private_document/list_private_documents`: cần session hợp lệ và role nghiệp vụ hiện thời; uploader hoặc grant chưa revoke mới được đọc. Admin đơn thuần không mặc nhiên đọc invoice. NFT ownership không tự cho quyền tài liệu. `grant_access/revoke_grant`: uploader quản lý ACL, ví nhận phải có role nghiệp vụ; không giới hạn grant chỉ cho các đối tác đang giữ NFT nếu source không áp điều kiện đó. Revoke chặn lần đọc tiếp theo, không xóa bản đã tải.

`bind_document`: chỉ uploader; public mint docs kiểm receipt thành công, BatchCreated đúng contract/Farmer/token và CID/hash; invoice hậu mint kiểm creator; report kiểm owner; reason kiểm Admin và batch tồn tại. Lặp bind cùng payload trả kết quả cũ, đổi binding bị chặn; không mint lại khi bind lỗi. Receipt có thể đi qua DelegationManager: kiểm event phát từ CocoMark, không loại chỉ vì `receipt.to` khác contract; `test_chain_receipts.py` bảo vệ hai cách gọi.

## Giới hạn bảo mật và phát hiện cần xem xét

- Không phát hiện file `.env` thật được Git theo dõi qua kiểm tên; đây không phải chứng nhận không có secret trong toàn bộ lịch sử commit. Không xuất giá trị nhạy cảm trong audit.
- Public gateway kiểm origin/allowlist/host nhưng không có identity/rate limit phân tán; cần quota tại provider/hạ tầng. Chỉ timeout giới hạn request, không tự đảm bảo chống DoS hoàn chỉnh.
- Hash/role chứng minh tính toàn vẹn/quyền thao tác, không chứng minh quan sát IoT hoặc báo cáo là đúng ngoài đời.
- Không có account/password/OTP backend, KMS hay audit bảo mật độc lập trong phạm vi đã xác minh.
- Khóa Logistics dùng cho IoT chỉ ở môi trường máy chạy, không backend/browser; không tái sử dụng tài khoản Hardhat công khai trên Sepolia.
- `reportIncident` và `recallBatch` không mặc định idempotent. Khi receipt chưa rõ phải tra transaction/state trước khi ký lại, tránh duplicate incident hoặc phí thừa.

## Kiểm thử quyền và mật mã đã bổ sung PostgreSQL

Ngày 07/12/2026, toàn bộ Backend pytest đạt 104 tests và 25 subtests trên database local `food_test`, role riêng không có CONNECT tới `food_dev`; không đọc/sửa Neon. Kết quả này bao gồm ca API auth/nonce/session, documents/binding, AES-GCM và ACL theo suite, thay cho việc chỉ chạy subset offline. Chain/IPFS dùng fake fixtures, không giả thành kiểm chứng cloud hay kiểm thử bảo mật độc lập. Xem [kết quả đầy đủ](FINAL_DEPLOYMENT_AND_TESTING.md).

RPC Production Frontend/Backend đã được chủ dự án xác nhận dùng SolidRPC. Secret upstream chỉ ở Vercel server-side và Render env; tài liệu chỉ ghi hostname/provider, không cần hoặc sao chép URL chứa credential. Không dùng giá trị production để chạy test local.
