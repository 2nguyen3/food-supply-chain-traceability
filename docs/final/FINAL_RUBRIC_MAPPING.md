# Đối chiếu đề bài và Rubik

> **ĐÃ CHỐT — 07/12/2026.** Thống nhất với [nguồn trung tâm đã duyệt](FINAL_REPORT_CONTEXT.md). Giữ nguyên kết quả kiểm thử đã đạt; các trạng thái cũ trong nhật ký không thay thế kết quả full Backend 104 tests + 25 subtests. Không tiếp tục truy tìm RPC lịch sử.

> Đối chiếu source commit `110b76a172d20ec01897497a0cff51c6a2add887` cùng thay đổi dọn dẹp chưa commit, ngày 07/12/2026. Không chấm điểm hoặc khẳng định điểm tối đa.

## Nguồn gốc tiêu chí

Đã tìm và đọc file gốc tại `Downloads/UIT/Blockchain/Đồ án/`: `Rubik.xlsx`, sheet `Sheet1`, và `Đề bài.docx` (tên filesystem dùng Unicode tổ hợp). File gốc không được sao chép vào repo hay thay đổi. Kế hoạch `docs/KeHoach.docx` tham chiếu cùng năm nhóm nhưng không được dùng thay rubric gốc khi có bản Excel.

Đề bài nêu tên nghiệp vụ minh họa `harvestProduct`, `updateTransitStatus`, `receiveAndVerify`; hiện thực tương ứng `createBatch`, `recordTransit`, `acceptTransfer`, không viết báo cáo rằng contract có các tên hàm ví dụ không tồn tại. Đề bài ví dụ Expired như trạng thái; bản chốt tách expiry tính toán khỏi lifecycle, phải giải thích cách hiện thực.

## Ma trận tiêu chí — mã, kiểm thử, minh chứng và nội dung báo cáo

| Nguồn rubric | Yêu cầu | Hiện thực và hàm | Tests / minh chứng | Cần trình bày và giới hạn |
| --- | --- | --- | --- | --- |
| D3 | Ít nhất 3 nghiệp vụ contract | `FoodTraceability.sol`: createBatch, request/acceptTransfer, recordTransit, markSold, reportIncident, recallBatch | `contracts/test/FoodTraceability*.ts`; manifest và demo README | Giải thích input, role, state/event; số hàm không tự quyết định điểm |
| D4 + H4 | Ít nhất 2 ràng buộc, giải thích kỹ thuật | onlyRole/AccessControl, ownerOf, farmIdOf, `_validateBatch`, `_checkNotLocked`, `_validateAcceptRoles` | Tests sai role/farm, quantity/dates/hash, Sold chặn transit, request cũ | Nêu modifier, require/revert custom error và atomic rollback; UI disable không thay contract guard |
| D5 | Deploy và test thành công trên testnet | Manifest Sepolia và Ignition artifacts/journal | `docs/deployments/sepolia.json`, `STEP08-PROGRESS.md`, video và Etherscan | Bằng chứng lịch sử; audit này chỉ test local, không khẳng định testnet vừa được chạy lại |
| D6 | Minh họa/giải thích chức năng contract | Các workspace và chức năng trong smart contract | Video README; contract tests | Báo cáo cần ảnh/code ngắn, bảng hàm/event và kết quả; source có hàm chưa đủ chứng minh thuyết trình tốt |
| D8 | DApp có ít nhất 3 tương tác on-chain | Farmer mint, Logistics accept/transit, Retailer sold/report, Admin recall | FE services/tx.ts; contract tests và incident integration | Chỉ rõ đọc và ghi, wallet signature, txHash, receipt và read-back |
| D9 | Tối đa 1 lỗi giao dịch trong demo | Luồng recovery và lỗi wallet/RPC trong services/tx.ts và simulator | Video là nguồn cần xem để đếm lỗi thực tế | Đây là giới hạn lỗi demo, không phải yêu cầu cố tình tạo một lỗi. Lần audit không phát lại video/đếm lỗi; chưa kết luận đạt mục này |
| D10 | Mã hóa dữ liệu nhạy cảm | `core/crypto.py` AES-256-GCM, document_service invoice | test_crypto, test_private_documents_unit và tests API PostgreSQL | Phân biệt plaintext hash, ciphertext CID, wrapped DEK/MASTER_KEY, quyền đọc; full Backend pytest mới đã đạt 104 tests + 25 subtests trên PostgreSQL riêng; không phải kiểm thử production |
| D12 | 3 loại dữ liệu IPFS | certificate PDF, image JPEG/PNG/WebP, metadata JSON | `upload_rules.py`, `metadata.py`, file-integrity tests, sample_data | Certificate hiện upload PDF, không tuyên bố hỗ trợ IMG cho doc_type certificate nếu code chưa có; ảnh là loại riêng |
| D13 | Upload và retrieve | `PinataClient.upload/fetch`, documents API, Public reader | Mock HTTP tests; video/hồ sơ demo lịch sử | Audit mới kiểm byte bằng mock, không upload Pinata thật |
| D14 | Access control/RBAC tài nguyên | `require_uploader_role`, `read_private_document`, grant/revoke | ACL/AES unit tests + API tests cần PostgreSQL | Admin không tự đọc invoice; owner NFT không thay ACL; revoke chặn truy xuất sau, không xóa bản tải |
| D15 | Demo truy xuất thành công | `/trace`, public reader, hash và original viewers | Demo link README; incident integration đọc public state | Phải kiểm video/tài liệu tại thời điểm bảo vệ; local mocked gateway không chứng minh gateway production đang khả dụng |
| D17 | Có ERC-20 hoặc NFT contract | ERC-721URIStorage Food Traceability Batch | Contract source, manifest, ERC-721 Transfer | Không có ERC-20/marketplace; đề tài chọn nhánh NFT, không cần tự bổ sung marketplace |
| D18 | Ít nhất 2 nghiệp vụ dùng token | createBatch mint; acceptTransfer chuyển NFT; ownerOf/URI truy xuất | Deploy/lifecycle/transfer tests; hai chặng demo | 1 NFT = nguyên lô 1000 kg; markSold không chuyển NFT cho Consumer |
| D19 | Test hoặc demo token transaction | Mocha + demo các transfer/mint | 95 tests contract mới; manifest/testnet evidence cũ | Liên kết receipt/event đúng contract, không chỉ screenshot txHash |
| D21 | Chính tả | Tài liệu tiếng Việt và UI | Cần soát báo cáo/slide hoàn chỉnh | Chưa có bản báo cáo cuối kỳ được nghiệm thu trong audit |
| D22 | Số slide/số trang | Chưa có con số định lượng trong ô rubric | Bản slide/báo cáo phải được kiểm tra riêng | Không tự đặt số trang/slide hoặc tuyên bố đạt từ code |
| D23 | Caption hình/bảng | Báo cáo/slide | Chưa nghiệm thu bản cuối | Thêm số, tiêu đề và dẫn nguồn cho từng ảnh/bảng |
| D24 | Bảng chữ viết tắt | Có thể lấy từ docs/final | Chưa thay thế bảng trong báo cáo chính thức | Chuẩn hóa NFT, ERC-721, CID, IPFS, RPC, RBAC, ACL, AES-GCM, CTE |
| D25 | Tài liệu tham khảo | README có liên kết; source pin phiên bản | Báo cáo cần thư mục tài liệu tham khảo riêng | Trích tài liệu chính thức và source/deployment; không biến link thành chứng cứ kiểm thử mới |
| D26 | Cỡ chữ slide >18, Word >14 | Thuộc artifact thuyết trình/báo cáo | Chưa kiểm file slide/báo cáo cuối trong vòng này | Không thể kết luận bằng Markdown/code; giữ đúng bất đẳng thức của rubric |
| D27 | Tương phản foreground/background | Giao diện/slide/báo cáo | Chưa visual-audit artifact cuối | Không redesign UI trong audit; cần soát hình xuất cuối |
| D28 | Có thể dùng video nhưng phải có caption | Video link ở README | Caption đã được user thực hiện ở giai đoạn trước, chưa xem lại lần này | Kiểm bản video sẽ chiếu có caption đúng và đọc được; không đánh dấu hoàn tất chỉ từ filename |

## Kịch bản truy ngược trong đề bài

Nguồn: mục Workflow / Giai đoạn 4 của đề bài. Retailer báo một lô ở siêu thị → Admin `IncidentDetailPage` đọc getIncident/getBatch/BatchCreated và phân loại cùng farm/harvestGroup → đối chiếu báo cáo → chọn lô cần Recall riêng → Consumer thấy cảnh báo. `relatedBatchClassifier.ts` và `incident-trace.integration.mjs` có kiểm nhóm đối chứng. Nhiệt độ bất thường và cùng nhóm không phải kết quả xét nghiệm nhiễm khuẩn.

Phép đo năm lần local cũ trong `docs/notes/incident-trace-validation.md` và phép đo mới khác môi trường; không dùng số local để cam kết “vài giây” trên Internet. Khi bảo vệ cần dùng kết quả demo thực tế, ghi rõ điều kiện mạng/quy mô và thời gian truy ngược so với thời gian tải bằng chứng.

## Kết luận phạm vi

Có source và kiểm thử hỗ trợ bốn nhóm kỹ thuật. Những mục liên quan chất lượng demo testnet, số lỗi giao dịch, slide, báo cáo và thuyết trình cần kiểm bằng artifact cuối, không tự quy đổi thành điểm. Tài liệu này là mapping minh chứng cho báo cáo, không phải biên bản chấm của giảng viên.

## Dấu vết file gốc

- Rubik.xlsx SHA-256: `5f80b60fb374dc3a57a49a7e550d18e8957489a2b9b8bec9ce4e1d23e2b07ff6`.
- Đề bài.docx SHA-256: `88e90456521239570029166339a009346c3522118f0fac276846720d4af31cdf`.
