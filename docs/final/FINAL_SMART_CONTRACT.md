# Smart Contract cuối cùng

> **ĐÃ CHỐT — 07/12/2026.** Thống nhất với [nguồn trung tâm đã duyệt](FINAL_REPORT_CONTEXT.md). Giữ nguyên kết quả kiểm thử đã đạt; các trạng thái cũ trong nhật ký không thay thế kết quả full Backend 104 tests + 25 subtests. Không tiếp tục truy tìm RPC lịch sử.

> Rà soát ngày 07/12/2026. Nguồn chính: mã tại commit `110b76a172d20ec01897497a0cff51c6a2add887` và các thay đổi dọn dẹp chưa commit trên `main`. Không gửi giao dịch Sepolia, không truy vấn/sửa dữ liệu production trong lần rà soát này.

## Mã nguồn, kế thừa và deployment

Nguồn chuẩn: `contracts/contracts/FoodTraceability.sol`; kế thừa `ERC721URIStorage`, `AccessControl`, `ReentrancyGuard` của OpenZeppelin 5.4.0. Solidity 0.8.28, optimizer 200 runs theo `contracts/hardhat.config.ts`. Constructor tạo token collection “Food Traceability Batch” / “FTB”, cấp `DEFAULT_ADMIN_ROLE` cho deployer. `ADMIN_ROLE` đồng nhất default admin; các role nghiệp vụ là hash FARMER/LOGISTICS/RETAILER. AccessControl kế thừa có grant/revoke/renounce; không có bộ quản trị multisig/timelock riêng trong contract này.

Deployment được ghi trong `docs/deployments/sepolia.json`: chainId `11155111`, address `0x650525fC71559CafcF37DcF8fA2844a5577f2FD3`, block `12215175`, tx `0x0f2921bcf1577fb95a1ce945284bb2480972861a518735d7f58711538cb5e999`. Đây là dữ liệu manifest đã tồn tại; không phải deployment mới hoặc receipt vừa truy vấn trong lần audit.

Manifest ghi commit triển khai `c63f34917c16cfed08469f83791557542fa3f9f5`, `dirty: true`. SHA-256 source hiện tại khớp `contractSourceSha256` trong manifest. ABI 3 bản runtime khớp Ignition artifact và artifact compile local; keccak của ABI compact khớp manifest. Điều này chưa thay thế việc đọc bytecode testnet và xác minh compiler metadata trực tiếp, vốn không được thực hiện ở lần này.

## Dữ liệu

| Cấu trúc | Nội dung / mục đích |
| --- | --- |
| `BatchInfo` | batchCode, harvestGroupId, farmLocation, quantityKg, harvestDate, expiryDate |
| `Batch` | tokenId, batchCode, farmId, farmLocation, harvestGroupId, quantityKg, harvest/expiry, lifecycle, recalled, metadataHash, certificateHash, imageHash |
| `PendingTransfer` | requestId, tokenId, from, to, active; một request active mỗi token |
| `Incident` | incidentId, tokenId, reporter, reportCID, reportHash, timestamp |
| `Lifecycle` | Created, InTransit, Delivered, Sold |
| `LockReason` | Sold, Expired, Recalled; là lý do chặn, không phải lifecycle |

Mapping: `farmIdOf`, `_batchCodeToTokenId`, `_batches`, `_pendingTransfers`, `_readingUsed`, `_lastObservedAt`, `_incidents`; bộ đếm token/request/incident bắt đầu từ 1. Các struct/field chính xác nằm ngay đầu file Solidity; không thêm trường database suy đoán vào mô hình contract. NFT owner dùng ERC-721 `ownerOf`, không sao chép vào Batch struct.

## Hàm nghiệp vụ và điều kiện

| Hàm trong FoodTraceability.sol | Kiểm tra/chuyển trạng thái | Event chính |
| --- | --- | --- |
| `assignFarmer(address,string)` | Admin, địa chỉ khác zero, farmId không rỗng; gán mapping và grant Farmer | FarmerAssigned, RoleGranted khi mới cấp |
| `createBatch(BatchInfo,string,bytes32,bytes32,bytes32)` | Farmer có farmId; code không rỗng/không trùng; quantity=1000; harvest không tương lai, expiry còn hiệu lực; CID và 3 hash không rỗng | BatchCreated, Transfer từ zero |
| `requestTransfer(uint256,address)` | Owner, không Sold/Expired/Recalled, đúng tuyến role/lifecycle, chưa có pending; chưa chuyển NFT | TransferRequested |
| `acceptTransfer(uint256,uint256,bytes32[3])` | Đúng recipient/requestId active, owner và role hai bên còn hợp lệ, không khóa, 3 hash đúng | Transfer, TransferAccepted |
| `rejectTransfer`, `cancelTransfer` | Recipient reject hoặc sender cancel đúng request; không đổi owner; có thể đóng request ngay cả khi lô bị khóa | TransferRejected/Cancelled |
| `recordTransit(uint256,uint256,int32,uint64,string)` | Owner Logistics, InTransit, không khóa, readingId chưa dùng, observedAt không tương lai/không giảm | TransitRecorded |
| `markSold(uint256)` | Owner Retailer, Delivered, không khóa → Sold; không đổi owner | BatchSold |
| `reportIncident(uint256,string,bytes32)` | Owner Retailer; Delivered hoặc Sold; CID/hash không rỗng; không tự Recall | IncidentReported |
| `recallBatch(uint256,uint256,string,bytes32)` | Admin, batch tồn tại/chưa recalled, incident tồn tại, reasonCID/hash không rỗng; chỉ bật recalled | BatchRecalled |
| `getBatch`, `getTokenIdByCode`, `getPendingTransfer`, `isExpired`, `getIncident` | Hàm đọc; kết hợp `ownerOf`, `tokenURI`, `hasRole` kế thừa | Không transaction khi eth_call |

`_validateBatch`, `_checkNotLocked`, `_validateRoute`, `_validateAcceptRoles` thực thi các ràng buộc nội bộ. `getTokenIdByCode` dùng hash byte code, không suy tokenId từ số đuôi code. `tokenURI` là `ipfs://` + metadataCID. Hash là bytes32 SHA-256 tham chiếu do người gửi cung cấp, contract không tự tải IPFS để băm.

`assignFarmer` hiện cho phép gán lại mapping; batch đã tạo giữ farmId snapshot của lần mint. Không viết trong báo cáo rằng mapping bất biến. `reportIncident` không gọi `_checkNotLocked`, do đó không tự bị cấm chỉ vì Sold/Expired/Recalled nếu các điều kiện riêng vẫn đúng. `recallBatch` có thể tham chiếu incident của lô khác để Admin xử lý lô liên quan; không yêu cầu incident.tokenId bằng token đang recall. Test C17 bảo vệ hành vi này; giao diện phải giải thích rõ thay vì tự thêm ràng buộc không có trong contract.

## NFT, lifecycle và CTE

Farmer mint Created → accept chặng đầu chuyển owner Logistics và InTransit → accept chặng sau chuyển owner Retailer và Delivered → markSold giữ owner Retailer và chuyển Sold. Recalled không burn, không chuyển owner, không đổi lifecycle. Sold + Recalled hợp lệ; Expired là phép tính theo block timestamp và expiryDate. Không tự thu hồi hàng loạt theo farm/group.

`transferFrom`, `safeTransferFrom` có data, `approve`, `setApprovalForAll` bị override để revert `DirectTransferDisabled`; safeTransferFrom ba tham số đi qua overload bị chặn. Transfer hợp lệ trong `acceptTransfer` dùng `_safeTransfer` nội bộ; pending được đóng trước callback, có nonReentrant.

CTE trong event: FarmerAssigned, BatchCreated, TransferRequested/Accepted/Rejected/Cancelled, TransitRecorded, BatchSold, IncidentReported, BatchRecalled và ERC-721 Transfer / AccessControl events. Readings không có getter danh sách lưu toàn bộ trong storage: lịch sử lấy TransitRecorded. Reason CID/hash của Recall nằm trong BatchRecalled. Cần quét đúng deployBlock, đúng address, xử lý range/RPC lỗi và không biến lỗi thành danh sách rỗng.

## Revert và kiểm thử

Custom errors khai báo trực tiếp trong Solidity: ZeroAddress, EmptyFarmId, FarmNotAssigned, EmptyBatchCode, DuplicateBatchCode, InvalidQuantity, InvalidDates, EmptyMetadata, BatchNotFound, NotTokenOwner, NotRecipient, NotSender, RoleNoLongerValid, BatchLocked, InvalidRoute, PendingExists, NoActiveRequest, StaleRequest, HashMismatch, InvalidLifecycle, ReadingUsed, InvalidObservedAt, EmptyReport, UnknownIncident, AlreadyRecalled, EmptyReason, DirectTransferDisabled; cộng lỗi OpenZeppelin AccessControl/ERC721/ReentrancyGuard. Không coi danh sách này là API HTTP.

`contracts/test/FoodTraceability*.ts` kiểm mint, dates/hash/quantity, role, request/accept, cancel/reject, role revoke, reentrancy và direct transfers, transit, Sold, report/recall. `contracts/contracts/mocks/MaliciousReceiver.sol` là mock tấn công phục vụ test, phải giữ. Kết quả mới: [kiểm thử](FINAL_DEPLOYMENT_AND_TESTING.md).

## Ranh giới xác nhận RPC và deployment lịch sử

Xác nhận SolidRPC Production Frontend/Backend của chủ dự án ngày 07/12/2026 không chứng minh provider đã dùng khi triển khai contract trước đây. Checkout hiện không có `.env.sepolia`/`SEPOLIA_RPC_URL` thật để xác minh provider local. Không đổi Hardhat config, ABI, contract hoặc manifest để khớp một provider mới; provider không phải một phần địa chỉ/hàm nghiệp vụ của hợp đồng. Full Backend pytest bổ sung chạy PostgreSQL local và fake chain, không deploy hoặc gửi transaction Sepolia.
