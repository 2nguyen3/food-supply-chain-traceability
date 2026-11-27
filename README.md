# CocoMark – Food Supply Chain Traceability

> Hệ thống truy xuất nguồn gốc thực phẩm ứng dụng Blockchain
> **Đồ án môn IS355 – Công nghệ Blockchain**
> Trường Đại học Công nghệ Thông tin, ĐHQG-HCM (UIT)

CocoMark là ứng dụng truy xuất nguồn gốc thực phẩm sử dụng **Ethereum Blockchain, NFT ERC-721 và IPFS** nhằm ghi nhận, theo dõi và xác minh lịch sử của các lô sản phẩm trong chuỗi cung ứng.

Dự án sử dụng **lô dừa nguyên trái** làm đối tượng quản lý, với quy ước **1 lô = 1.000 kg = 1 NFT**.

## 1. Liên kết dự án

| Thành phần          | Liên kết / Thông tin                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| Web Application     | [CocoMark DApp](https://cocomark.vercel.app/)                                                         |
| Public Traceability | [Tra cứu nguồn gốc](https://cocomark.vercel.app/trace)                                                |
| Video Demo          | [Demo COCOMARK](https://drive.google.com/file/d/147eO2hoPcd3Ax1TYsVGbOatr-Lnu3Scw/view?usp=sharing)   |
| Blockchain Network  | Ethereum Sepolia Testnet                                                                              |
| Chain ID            | `11155111`                                                                                            |
| Smart Contract      | [Xem trên Etherscan](https://sepolia.etherscan.io/address/0x650525fC71559CafcF37DcF8fA2844a5577f2FD3) |
| Source Code         | [GitHub Repository](https://github.com/2nguyen3/food-supply-chain-traceability)                       |

**Contract Address:**

`0x650525fC71559CafcF37DcF8fA2844a5577f2FD3`

**Dữ liệu minh họa trên Sepolia:**

- Batch Code: `COCONUT-SEPOLIA-003`
- Token ID: `3`
- Khối lượng: `1.000 kg`
- Chuẩn token: `ERC-721`

> Đây là hệ thống triển khai phục vụ học tập và kiểm chứng trên mạng thử nghiệm. Dữ liệu IoT và hồ sơ chứng nhận trong kịch bản demo là dữ liệu mô phỏng.

## 2. Video Demo

Video trình diễn toàn bộ quy trình nghiệp vụ CocoMark, từ khởi tạo lô hàng đến kiểm chứng giao dịch trên Ethereum Sepolia.

**Video Demo: [Demo COCOMARK](https://drive.google.com/file/d/147eO2hoPcd3Ax1TYsVGbOatr-Lnu3Scw/view?usp=sharing)**

Các nội dung được trình diễn:

1. Admin phân quyền các bên tham gia.
2. Farmer đăng ký lô hàng và tải hồ sơ lên IPFS.
3. Farmer mint NFT ERC-721 đại diện cho lô sản phẩm.
4. Farmer bàn giao NFT cho Logistics.
5. Logistics xác minh hồ sơ và ghi nhận dữ liệu IoT bằng Web3.py.
6. Logistics bàn giao NFT cho Retailer.
7. Retailer xác nhận tiếp nhận và đánh dấu lô đã bán.
8. Retailer báo cáo sự cố và Admin thực hiện thu hồi.
9. Consumer truy xuất nguồn gốc bằng mã lô hoặc QR.
10. Kiểm chứng giao dịch và sự kiện trên Sepolia Etherscan.

## 3. Giới thiệu bài toán

Thông tin trong chuỗi cung ứng thực phẩm thường phát sinh tại nhiều đơn vị độc lập, từ nông trại, đơn vị vận chuyển đến nhà bán lẻ.

Việc quản lý dữ liệu phân tán giữa các bên gây khó khăn trong việc:

- Xác định nguồn gốc và lịch sử vận chuyển của sản phẩm.
- Kiểm chứng tính toàn vẹn của hồ sơ chứng nhận.
- Theo dõi điều kiện bảo quản trong quá trình vận chuyển.
- Xác định trách nhiệm và truy ngược các lô liên quan khi xảy ra sự cố.
- Bảo vệ các thông tin thương mại nhạy cảm.

CocoMark giải quyết bài toán thông qua việc kết hợp:

- **Blockchain:** Ghi nhận các sự kiện nghiệp vụ và trạng thái lô hàng.
- **NFT ERC-721:** Đại diện cho từng lô và ghi nhận lịch sử chuyển quyền sở hữu.
- **IPFS:** Lưu trữ hồ sơ sản phẩm ngoài chuỗi.
- **SHA-256:** Kiểm chứng tính toàn vẹn tài liệu.
- **AES-256-GCM:** Mã hóa tài liệu riêng tư.
- **RBAC/ACL:** Kiểm soát quyền thực hiện nghiệp vụ và truy cập tài liệu.
- **IoT Simulator:** Giả lập dữ liệu cảm biến và ghi nhận lên Blockchain.

## 4. Các chức năng chính

### 4.1. Admin

- Quản lý vai trò của các địa chỉ ví.
- Gán Farmer với định danh trang trại (Farm ID).
- Theo dõi danh sách lô và trạng thái trên Blockchain.
- Tiếp nhận và xem xét báo cáo sự cố.
- Truy ngược trang trại, nhóm thu hoạch và các lô liên quan.
- Thực hiện thu hồi lô bằng giao dịch `recallBatch()`.

### 4.2. Farmer

- Đăng ký thông tin lô hàng.
- Tải chứng chỉ PDF, hình ảnh và metadata lên IPFS.
- Tạo NFT bằng `createBatch()`.
- Quản lý các lô đã đăng ký.
- Gửi yêu cầu bàn giao NFT cho Logistics.
- Tải hóa đơn riêng tư và cấp quyền truy cập tài liệu.

### 4.3. Logistics

- Xem và tiếp nhận yêu cầu bàn giao.
- Xác minh tính toàn vẹn của ba hồ sơ IPFS.
- Nhận quyền sở hữu NFT qua `acceptTransfer()`.
- Ghi nhận nhiệt độ, vị trí và thời gian vận chuyển.
- Theo dõi dữ liệu và trạng thái lô.
- Gửi yêu cầu bàn giao NFT cho Retailer.
- Truy cập hóa đơn riêng khi được cấp quyền.

### 4.4. Retailer

- Xác minh hồ sơ trước khi nhận lô.
- Tiếp nhận NFT từ Logistics.
- Đánh dấu lô đã bán bằng `markSold()`.
- Quản lý danh sách lô đã tiếp nhận.
- Tạo báo cáo sự cố bằng `reportIncident()`.
- Tải tài liệu chứng minh sự cố lên IPFS.

### 4.5. Consumer

- Tra cứu sản phẩm bằng mã lô hoặc QR.
- Không yêu cầu kết nối MetaMask.
- Xem thông tin trang trại và thu hoạch.
- Theo dõi lịch sử vận chuyển và nhiệt độ.
- Xem lịch sử chuyển quyền sở hữu NFT.
- Truy xuất chứng chỉ, ảnh và metadata từ IPFS.
- Kiểm chứng SHA-256 của hồ sơ công khai.
- Xem cảnh báo sự cố và trạng thái thu hồi.
- Mở giao dịch tương ứng trên Sepolia Etherscan.

## 5. Quy trình nghiệp vụ

CocoMark mô hình hóa hành trình của một lô dừa từ thu hoạch, đóng gói hồ sơ đến vận chuyển, tiếp nhận, bán lẻ và truy xuất nguồn gốc. **Mỗi lô 1.000 kg tương ứng một NFT ERC-721**. Việc chuyển quyền sở hữu NFT chỉ diễn ra khi bên nhận xác minh hồ sơ và xác nhận giao dịch thành công.

### 5.1. Vòng đời lô hàng và bàn giao NFT

```mermaid
flowchart TD
    F["Farmer: đăng ký lô và hồ sơ IPFS"]
    A["Created: NFT được mint cho Farmer"]
    B["InTransit: Logistics sở hữu NFT"]
    C["Delivered: Retailer sở hữu NFT"]
    D["Sold: Retailer đã đánh dấu bán"]
    T["Consumer: tra cứu công khai mã lô / QR"]

    F -->|"createBatch() / mint NFT"| A
    A -->|"Farmer: requestTransfer() • Logistics: acceptTransfer()"| B
    B -->|"recordTransit(): ghi nhiệt độ / vị trí"| B
    B -->|"Logistics: requestTransfer() • Retailer: acceptTransfer()"| C
    C -->|"markSold()"| D

    A -.->|"Đọc trạng thái, hồ sơ và sự kiện"| T
    B -.-> T
    C -.-> T
    D -.-> T
```

- **Created:** Farmer tạo lô bằng `createBatch()` và mint NFT; `tokenURI` tham chiếu metadata trên IPFS.
- **InTransit:** Farmer gửi `requestTransfer()`; Logistics kiểm tra các tệp và gọi `acceptTransfer()` để nhận NFT. Chỉ giai đoạn này mới ghi dữ liệu vận chuyển qua `recordTransit()`.
- **Delivered:** Logistics gửi yêu cầu; Retailer kiểm tra hồ sơ và `acceptTransfer()` để nhận NFT.
- **Sold:** Retailer gọi `markSold()`; NFT vẫn thuộc Retailer, không tự động chuyển cho Consumer.
- **Consumer:** Có thể tra cứu thông tin công khai ở các giai đoạn phù hợp mà **không cần kết nối MetaMask**.

### 5.2. Báo cáo sự cố và thu hồi

```mermaid
flowchart TD
    A["Lô ở trạng thái Delivered hoặc Sold"]
    B["Retailer: reportIncident() và đính kèm PDF"]
    C["IncidentReported: ghi nhận sự cố trên chuỗi"]
    D["Admin: kiểm tra Farm ID, Harvest Group và lô liên quan"]
    E["Admin: recallBatch() với lý do và tài liệu chứng minh"]
    F["recalled = true: cảnh báo thu hồi"]

    A --> B --> C --> D --> E --> F
```

> **Lưu ý:** `Recalled` là **cờ thu hồi độc lập**, không phải trạng thái tiếp theo của `Sold`. Thu hồi không xóa NFT, không xóa lịch sử, không tự đổi chủ sở hữu và không tự động thu hồi tất cả các lô cùng trang trại. Việc truy ngược dùng các thông tin Farm ID và Harvest Group để hỗ trợ điều tra; dữ liệu nhiệt độ vượt ngưỡng trong demo là **tình huống giả lập**, không phải bằng chứng sản phẩm đã bị nhiễm khuẩn.

## 6. Kiến trúc hệ thống

CocoMark được xây dựng theo kiến trúc kết hợp giữa ứng dụng Web3 và hệ thống backend truyền thống.

```mermaid

flowchart TD
    U["Admin / Farmer / Logistics / Retailer"]
    C["Consumer"]
    FE["React + TypeScript DApp (Vercel)"]
    MM["MetaMask / ethers.js"]
    API["FastAPI Backend (Render)"]
    DB[("PostgreSQL / Neon")]
    IPFS[("Pinata / IPFS")]
    READRPC["RPC đọc Frontend: VITE_PUBLIC_RPC_URL"]
    WALLET_RPC["RPC do MetaMask cấu hình"]
    BACKEND_RPC["RPC_URL của Backend"]
    IOT_RPC["RPC_URL của IoT"]
    ETH["Ethereum Sepolia / Smart Contract ERC-721"]
    IOT["IoT Simulator (Python / Web3.py)"]

    U --> FE
    C --> FE

    FE -->|"Ký giao dịch"| MM
    MM --> WALLET_RPC
    WALLET_RPC --> ETH

    FE -->|"Đọc blockchain"| READRPC
    READRPC --> ETH

    IOT -->|"Ghi nhiệt độ"| IOT_RPC
    IOT_RPC --> ETH

    FE -->|"Xác thực / tài liệu"| API
    API -->|"Lưu phiên / ACL"| DB
    API -->|"Upload / Retrieve"| IPFS
    API -->|"Đọc trạng thái"| BACKEND_RPC
    BACKEND_RPC --> ETH

    FE -->|"Đọc hồ sơ công khai"| IPFS
```

Cấu hình Production được chủ dự án trực tiếp xác nhận ngày 07/12/2026: Frontend đọc qua gateway `/api/rpc` trên hostname `cocomark.vercel.app`, upstream SolidRPC có hostname `rpc.solidrpc.io`; Backend Render cũng dùng SolidRPC trên Ethereum Sepolia, chainId `11155111`. IoT/Hardhat local chưa xác định provider vì checkout này không có env thật; MetaMask quản lý RPC gửi transaction độc lập. Đây là xác nhận cấu hình hiện tại, không suy ngược provider đã dùng lúc deploy contract.

### Phân chia dữ liệu

| Thành phần       | Dữ liệu                                                          |
| ---------------- | ---------------------------------------------------------------- |
| Ethereum Sepolia | NFT, trạng thái lô, vai trò, hash, sự kiện, lịch sử quyền sở hữu |
| IPFS             | Chứng chỉ PDF, ảnh lô, metadata JSON, báo cáo và tài liệu mã hóa |
| PostgreSQL       | Phiên đăng nhập, nonce, metadata tài liệu riêng và ACL           |

Smart Contract là nguồn xác định trạng thái nghiệp vụ và chủ sở hữu NFT.

PostgreSQL hỗ trợ các chức năng backend và quản lý tài liệu riêng; không thay thế lịch sử chuyển quyền sở hữu trên Blockchain.

## 7. Công nghệ và dịch vụ

| Nhóm             | Công nghệ / Dịch vụ     | Vai trò                                    |
| ---------------- | ----------------------- | ------------------------------------------ |
| Frontend         | React, TypeScript, Vite | Xây dựng Web DApp                          |
| Web3             | ethers.js, MetaMask     | Kết nối ví và gửi giao dịch                |
| Smart Contract   | Solidity, OpenZeppelin  | ERC-721, phân quyền và nghiệp vụ           |
| Development      | Hardhat                 | Biên dịch, kiểm thử và triển khai hợp đồng |
| Blockchain       | Ethereum Sepolia        | Mạng thử nghiệm                            |
| RPC Production | SolidRPC | Frontend qua Vercel gateway; Backend Render qua `rpc.solidrpc.io`, Sepolia 11155111; chủ dự án xác nhận 07/12/2026 |
| Backend          | Python, FastAPI         | API, xác thực và xử lý tài liệu            |
| Database         | PostgreSQL / Neon       | Lưu dữ liệu vận hành và ACL                |
| Storage          | Pinata / IPFS           | Lưu trữ hồ sơ ngoài chuỗi                  |
| Cryptography     | AES-256-GCM, SHA-256    | Mã hóa và kiểm chứng dữ liệu               |
| IoT              | Python, Web3.py         | Ghi dữ liệu cảm biến giả lập               |
| Frontend Hosting | Vercel                  | Triển khai ứng dụng web                    |
| Backend Hosting  | Render                  | Triển khai Backend API                     |
| Charts           | Recharts                | Trực quan hóa nhiệt độ                     |
| Version Control  | Git, GitHub             | Quản lý mã nguồn                           |

## 8. Smart Contract và NFT

Smart Contract chính:

`contracts/contracts/FoodTraceability.sol`

Hợp đồng sử dụng chuẩn ERC-721 để đại diện cho từng lô hàng.

### Các nghiệp vụ On-chain

| Hàm                 | Chức năng                         |
| ------------------- | --------------------------------- |
| `createBatch()`     | Tạo lô và mint NFT                |
| `requestTransfer()` | Gửi yêu cầu bàn giao              |
| `acceptTransfer()`  | Xác minh hồ sơ và tiếp nhận NFT   |
| `recordTransit()`   | Ghi nhiệt độ, vị trí và thời gian |
| `markSold()`        | Đánh dấu lô đã bán                |
| `reportIncident()`  | Ghi nhận báo cáo sự cố            |
| `recallBatch()`     | Thu hồi lô hàng                   |

### Các ràng buộc chính

**Trusted Farmers**

Chỉ ví có `FARMER_ROLE` và Farm ID hợp lệ mới được tạo lô.

**Lifecycle Validation**

Chỉ Logistics hợp lệ mới được ghi dữ liệu vận chuyển khi lô đang ở trạng thái `InTransit`.

Các lô đã `Sold`, hết hạn hoặc bị thu hồi không được phép ghi thêm dữ liệu vận chuyển.

**Verified Transfer**

Quyền sở hữu NFT chỉ được chuyển khi bên nhận thực hiện `acceptTransfer()` với ba giá trị hash hồ sơ hợp lệ.

### NFT Ownership History

Quyền sở hữu được ghi nhận qua sự kiện `Transfer` của ERC-721:

`Farmer → Logistics → Retailer`

Lịch sử này được truy xuất trực tiếp từ Blockchain.

## 9. IPFS và bảo mật

### 9.1. Hồ sơ công khai

Mỗi lô có ba loại tài liệu chính:

1. Chứng chỉ chất lượng dạng PDF.
2. Ảnh lô sản phẩm.
3. Metadata JSON.

Quy trình:

1. Upload tài liệu lên IPFS.
2. Nhận CID và tính SHA-256.
3. Liên kết CID/hash với dữ liệu lô.
4. Tải lại tài liệu bằng CID.
5. Tính và đối chiếu SHA-256 trước khi xác nhận hợp lệ.

NFT tham chiếu metadata theo định dạng:

`ipfs://<metadataCID>`

### 9.2. Hóa đơn riêng tư

Các hóa đơn chứa giá mua sỉ được mã hóa bằng AES-256-GCM trước khi upload.

Backend quản lý thông tin phục vụ giải mã và kiểm tra quyền của ví yêu cầu.

Chỉ người tải lên hoặc địa chỉ ví được cấp quyền hợp lệ mới có thể truy cập tài liệu đã giải mã.

### 9.3. Phân quyền

- **RBAC:** Quản lý vai trò nghiệp vụ trên Smart Contract.
- **ACL:** Quản lý quyền đọc theo từng tài liệu riêng ở backend.

Quyền sở hữu NFT không đồng nghĩa với quyền đọc toàn bộ tài liệu riêng tư.

## 10. IoT Simulator

CocoMark sử dụng Python/Web3.py để mô phỏng việc ghi dữ liệu cảm biến lên Blockchain.

Thư mục:

`iot/`

Các tệp chính:

- `iot/simulate.py`
- `iot/readings.csv`
- `iot/requirements.lock`

Dữ liệu cảm biến **giả lập** trong kịch bản demo gồm năm mức nhiệt độ:

| Reading | Nhiệt độ |
| ------- | -------: |
| 1       |     10°C |
| 2       |     12°C |
| 3       |     18°C |
| 4       |     13°C |
| 5       |     11°C |

Trong kịch bản bảo quản 8–15°C, bản ghi **18°C** vượt ngưỡng trên.

Dữ liệu này là dữ liệu giả lập, không phải kết quả của cảm biến vật lý.

Mỗi bản ghi hợp lệ được gửi qua `recordTransit()` và phát sự kiện `TransitRecorded`.

## 11. Cấu trúc thư mục

```text
food-supply-chain-traceability/
├── backend/
│   ├── app/
│   ├── alembic/
│   ├── scripts/
│   └── tests/
├── contracts/
│   ├── contracts/
│   ├── ignition/
│   ├── scripts/
│   └── test/
├── frontend/
│   ├── public/
│   ├── src/
│   └── tests/
├── iot/
│   ├── simulate.py
│   ├── readings.csv
│   └── tests/
├── db/
├── docs/
│   ├── diagrams/
│   ├── deployments/
│   ├── notes/
│   └── plan/
├── docker-compose.yml
├── render.yaml
└── README.md
```

## 12. Hướng dẫn cài đặt

### 12.1. Yêu cầu môi trường

- Node.js 22
- Python 3.12
- npm
- Docker và Docker Compose
- Git
- MetaMask (để thực hiện nghiệp vụ Web3)

### 12.2. Clone repository

```bash
git clone https://github.com/2nguyen3/food-supply-chain-traceability.git
cd food-supply-chain-traceability
```

### 12.3. Cài đặt Smart Contract

```bash
cd contracts
npm ci
npx hardhat compile
npx hardhat test
cd ..
```

### 12.4. Cài đặt Backend

Tạo Python virtual environment:

```bash
python3.12 -m venv backend/.venv
```

Trên macOS/Linux:

```bash
backend/.venv/bin/python -m pip install -r backend/requirements.lock
```

Trên Windows PowerShell:

```powershell
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.lock
```

### 12.5. Cài đặt Frontend

```bash
cd frontend
npm ci
cd ..
```

### 12.6. Cấu hình môi trường

Sao chép các tệp cấu hình mẫu:

```bash
cp .env.example .env
cp frontend/.env.example frontend/.env.local
```

Các biến quan trọng cần cấu hình:

| Biến               | Mục đích                     |
| ------------------ | ---------------------------- |
| `DATABASE_URL`     | Kết nối PostgreSQL           |
| `RPC_URL`          | Ethereum RPC                 |
| `CHAIN_ID`         | Mã mạng Blockchain           |
| `CONTRACT_ADDRESS` | Địa chỉ Smart Contract       |
| `DEPLOY_BLOCK`     | Block triển khai             |
| `PINATA_JWT`       | Xác thực Pinata              |
| `IPFS_GATEWAY`     | IPFS Gateway                 |
| `MASTER_KEY`       | Khóa chủ cho tài liệu mã hóa |
| `ALLOWED_ORIGIN`   | Frontend origin được phép    |
| `AUTH_DOMAIN`      | Domain xác thực ví           |

Frontend sử dụng các biến `VITE_*` được mô tả trong `frontend/.env.example`.

**Bảo mật:** Không commit `.env`, `.env.local`, private key, seed phrase hoặc API token thật lên repository.

## 13. Chạy ứng dụng ở môi trường Local

Cấu hình local cần dùng cùng một Hardhat deployment cho Smart Contract, Frontend, Backend và IoT.

### Bước 1. Khởi động PostgreSQL

```bash
docker compose up -d db
```

Sau khi cấu hình `DATABASE_URL`, áp dụng migration:

```bash
cd backend
.venv/bin/python -m alembic upgrade head
cd ..
```

Trên Windows, thay `.venv/bin/python` bằng `.venv\Scripts\python.exe`.

### Bước 2. Khởi động Hardhat Node

Mở Terminal mới và chạy:

```bash
cd contracts
npx hardhat node
```

Giữ Terminal này hoạt động. Ở Terminal khác, sau khi đã thiết lập backend/database và RPC local, có thể tạo deployment và dữ liệu mẫu bằng script `backend/scripts/seed_local.py`:

```bash
cd backend
.venv/bin/python scripts/seed_local.py
```

Trên Windows, thay `.venv/bin/python` bằng `.venv\Scripts\python.exe`. Script yêu cầu cấu hình phù hợp, bao gồm kết nối PostgreSQL và Pinata.

> **Chỉ dùng script này cho Hardhat local. Không chạy `seed_local.py` trên Sepolia hoặc môi trường sản xuất.**

### Bước 3. Khởi động Backend

Mở Terminal khác, cấu hình đúng `DATABASE_URL`, RPC/Chain ID, địa chỉ contract local và các biến cần thiết. Các thành phần phải cùng kết nối một deployment:

```bash
cd backend
.venv/bin/python -m uvicorn app.main:app --reload
```

API mặc định:

`http://127.0.0.1:8000`

Health Check:

`http://127.0.0.1:8000/health`

### Bước 4. Khởi động Frontend

Mở Terminal khác và xác nhận `frontend/.env.local` đang trỏ đến backend và contract local:

```bash
cd frontend
npm run dev
```

Ứng dụng mặc định:

`http://localhost:5173`

Lưu ý: cần kiểm tra cấu hình `CHAIN_ID`, RPC, Contract Address và Frontend/Backend URL trước khi thực hiện giao dịch.

## 14. Kiểm thử

Dự án có các bộ kiểm thử cho Smart Contract, Backend, Frontend và IoT.

### Smart Contract

```bash
cd contracts
npx hardhat test
```

### Backend

Sau khi cấu hình PostgreSQL thử nghiệm:

```bash
backend/.venv/bin/python -m pytest backend
```

### Frontend

```bash
cd frontend
npm run typecheck
npm run lint
npm run build
```

### IoT

```bash
backend/.venv/bin/python -m unittest discover -s iot/tests -v
```

Các lệnh trên là hướng dẫn chạy bộ kiểm thử, không phải kết quả kiểm thử được xác nhận cho mọi commit.

Kết quả nghiệm thu chính thức cần lấy từ log của phiên bản mã nguồn được bàn giao.

## 15. Chạy IoT Simulator

Trước khi gửi giao dịch, cần bảo đảm:

- Các thành phần đang sử dụng cùng một Contract Address và Chain ID.
- Lô đang ở trạng thái `InTransit`.
- Ví Logistics đang sở hữu NFT.
- Ví có quyền `LOGISTICS_ROLE`.
- Các `readingId` chưa được sử dụng cho lô tương ứng.

Kiểm tra trước bằng chế độ dry-run:

```bash
backend/.venv/bin/python iot/simulate.py --dry-run
```

Sau khi xác nhận cấu hình, gửi năm bản ghi:

```bash
backend/.venv/bin/python iot/simulate.py --count 5 --interval 2
```

**Lưu ý:** Lệnh thứ hai gửi giao dịch thật lên mạng đang cấu hình và có thể tiêu thụ phí gas.

Không chạy lại dữ liệu cảm biến cho một lô đã `Sold` hoặc `Recalled`.

Hướng dẫn chi tiết:

[iot/README.md](iot/README.md)

## 16. Triển khai Ethereum Sepolia

Thông tin triển khai được lưu tại:

`docs/deployments/sepolia.json`

| Thông số     | Giá trị                                      |
| ------------ | -------------------------------------------- |
| Network      | Ethereum Sepolia                             |
| Chain ID     | `11155111`                                   |
| Contract     | `0x650525fC71559CafcF37DcF8fA2844a5577f2FD3` |
| Deploy Block | `12215175`                                   |

**Giao dịch triển khai hợp đồng:**

[View Deployment Transaction](https://sepolia.etherscan.io/tx/0x0f2921bcf1577fb95a1ce945284bb2480972861a518735d7f58711538cb5e999)

Dữ liệu demo Sepolia:

- Batch: `COCONUT-SEPOLIA-003`
- Token ID: `3`

Để tra cứu, truy cập:

https://cocomark.vercel.app/trace

Nhập mã lô và xem thông tin công khai, lịch sử NFT, sự kiện IoT và hồ sơ IPFS.

## 17. Giới hạn hiện tại

- Hệ thống triển khai trên mạng thử nghiệm Ethereum Sepolia, chưa vận hành trên Ethereum Mainnet.
- Dữ liệu IoT được mô phỏng từ CSV, chưa tích hợp cảm biến vật lý.
- Chứng chỉ và tài liệu minh họa không thay thế chứng nhận kiểm định thực tế.
- Chưa hỗ trợ chia hoặc gộp lô trong quá trình phân phối.
- Chưa tích hợp thanh toán điện tử hoặc thị trường NFT.
- Khả năng truy cập dịch vụ phụ thuộc vào RPC, IPFS Gateway, Backend và các dịch vụ hosting.

Blockchain cung cấp khả năng đối chiếu dữ liệu đã ghi nhận nhưng không tự chứng minh rằng dữ liệu đầu vào phản ánh đúng chất lượng thực tế của sản phẩm.

## 18. Hướng phát triển

- Kết nối cảm biến IoT vật lý để thu thập dữ liệu nhiệt độ theo thời gian thực.
- Tăng cường xác thực nguồn dữ liệu từ thiết bị và đơn vị kiểm định.
- Mở rộng hệ thống cho nhiều loại thực phẩm.
- Hỗ trợ chia/gộp lô và mô hình truy xuất đa cấp.
- Cải thiện hiệu năng truy xuất khi số lượng lô và giao dịch tăng.
- Tối ưu chi phí Blockchain, IPFS và RPC khi triển khai trên quy mô lớn.

## 19. Tài liệu tham khảo

- [Solidity Documentation](https://docs.soliditylang.org/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/5.x/)
- [Hardhat Documentation](https://hardhat.org/docs)
- [Ethereum Documentation](https://ethereum.org/developers/docs/)
- [IPFS Documentation](https://docs.ipfs.tech/)
- [ethers.js Documentation](https://docs.ethers.org/v6/)
- [Web3.py Documentation](https://web3py.readthedocs.io/)
- [Sepolia Etherscan](https://sepolia.etherscan.io/)

## 20. Thành viên thực hiện

| STT | Họ và tên               |   MSSV   | Vai trò     |
| :-: | ----------------------- | :------: | ----------- |
|  1  | Nguyễn Trần Thảo Nguyên | 23521052 | Nhóm trưởng |
|  2  | Nguyễn Thuý Ngân        | 23520996 | Thành viên  |
|  3  | Lê Đào Anh Thư          | 23521537 | Thành viên  |
|  4  | Trần Ngọc Quỳnh Hoa     | 23520507 | Thành viên  |

**Giảng viên hướng dẫn:** ThS. Hà Lê Hoài Trung

**Đơn vị:** Trường Đại học Công nghệ Thông tin – ĐHQG-HCM

---

**CocoMark – Blockchain-Based Food Traceability System**
_Academic Project | IS355 – Blockchain Technology_

## Nguồn kỹ thuật cho báo cáo cuối kỳ

Bộ tài liệu [docs/final/FINAL_REPORT_CONTEXT.md](docs/final/FINAL_REPORT_CONTEXT.md) tổng hợp hiện thực từ source, deployment manifest, kiểm thử mới và các thông tin chưa xác minh. Kế hoạch, prototype Figma và nhật ký cũ vẫn được giữ làm minh chứng lịch sử.

`frontend/api/rpc.js` là gateway đọc SolidRPC trên Vercel; `SOLIDRPC_RPC_URL` là Secret Production do chủ dự án xác nhận đã cấu hình. `VITE_PUBLIC_RPC_URL` trỏ gateway cùng hostname `cocomark.vercel.app`, đường `/api/rpc`. Backend Render dùng `RPC_URL` với hostname `rpc.solidrpc.io`. IoT dùng `RPC_URL` cục bộ; Hardhat Sepolia dùng `SEPOLIA_RPC_URL`, hiện chưa có env thật tại checkout để xác định provider. MetaMask dùng RPC do ví quản lý. Alchemy không còn thuộc danh sách dịch vụ Production Frontend/Backend hiện tại; env mẫu và tài liệu cũ nhắc Alchemy được giữ làm tham chiếu/lịch sử. Không đưa credential RPC vào biến public hoặc báo cáo.

### Kiểm thử Backend đã hoàn tất trước khi chốt

Ngày 07/12/2026, toàn bộ `python -m pytest backend` (không lọc `-k`) trên PostgreSQL 16.16 local riêng đạt **104 passed, 0 failed, 0 skipped, 25 subtests passed**, có 2 dependency warnings. Bộ này dùng fake chain/IPFS và không truy cập Neon production hay gửi transaction Sepolia. Kết quả 59 offline tests trước đó là subset của vòng cleanup, không phải toàn bộ kết quả Backend hiện tại. Quy trình, giới hạn và kết quả chi tiết: [FINAL_DEPLOYMENT_AND_TESTING](docs/final/FINAL_DEPLOYMENT_AND_TESTING.md).

### Dấu vết RPC IoT trong lịch sử phát triển

Kiểm tra read-only ngày 07/12/2026 tìm được cấu hình PublicNode, hostname `ethereum-sepolia-rpc.publicnode.com`, trước các lệnh simulator yêu cầu 5 readings. Snapshot history lưu cấu hình ngày 29/11/2026 và các lệnh không dry-run ngày 30/11/2026; đây là thời điểm lưu file, không phải thời gian giao dịch. PublicNode là provider có dấu vết lịch sử phù hợp nhất, nhưng chưa đủ bằng chứng gắn chắc chắn với cả 5 giao dịch thành công. Không mặc định IoT dùng SolidRPC theo Frontend/Backend. Xem [nguồn và giới hạn xác minh](docs/final/FINAL_ARCHITECTURE.md).

## Phiên bản tài liệu đã chốt

Chủ dự án duyệt ngày **07/12/2026**, kết thúc Final Repository Cleanup & Documentation Audit.

- Frontend Production: SolidRPC thông qua Vercel RPC Gateway.
- Backend Production: SolidRPC trên Render.
- IoT Simulator: Python, Web3.py và CSV gồm 5 mức nhiệt độ giả lập. PublicNode được xác nhận trong lịch sử cấu hình RPC; chưa đủ bằng chứng xác nhận provider của từng giao dịch.
- Hardhat: phát triển, biên dịch, kiểm thử Blockchain local và hỗ trợ triển khai Smart Contract lên Sepolia.
- MetaMask: Chrome Extension quản lý ví, ký giao dịch và sử dụng RPC độc lập.
- Alchemy không còn được liệt kê là dịch vụ Production hiện tại của Frontend/Backend. Giữ tài liệu lịch sử, không tiếp tục truy tìm RPC lịch sử.

| Bộ kiểm thử | Kết quả đã đạt |
| --- | --- |
| Smart Contract | 95 passed |
| Frontend | 20 passed |
| Integration | 7 passed |
| Backend | 104 passed và 25 subtests passed |
| IoT | 9 passed |

Các kết quả được giữ từ những lượt kiểm thử đã ghi nhận, không chạy lại trong lượt chốt tài liệu. [FINAL_REPORT_CONTEXT.md](docs/final/FINAL_REPORT_CONTEXT.md) là nguồn trung tâm đã sẵn sàng cho việc viết báo cáo cuối kỳ; chi tiết môi trường, giới hạn và kết quả kiểm thử nằm trong các tài liệu được liên kết. Chưa có commit/release mới tự động từ quá trình audit.
