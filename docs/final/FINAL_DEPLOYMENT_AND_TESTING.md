# Triển khai và kiểm thử

> **ĐÃ CHỐT — 07/12/2026.** Thống nhất với [nguồn trung tâm đã duyệt](FINAL_REPORT_CONTEXT.md). Giữ nguyên kết quả kiểm thử đã đạt; các trạng thái cũ trong nhật ký không thay thế kết quả full Backend 104 tests + 25 subtests. Không tiếp tục truy tìm RPC lịch sử.

> Nguồn: source tại commit `110b76a172d20ec01897497a0cff51c6a2add887` và thay đổi dọn dẹp chưa commit trên `main`, rà soát 07/12/2026. Không thực hiện giao dịch Sepolia hoặc truy cập dữ liệu production.

## Môi trường và cài đặt local

Node 22 theo `.nvmrc`, Python 3.12 theo `.python-version`. Dùng lockfile hiện tại, không nâng phiên bản hàng loạt. Từ root:

```sh
npm ci --prefix contracts
npm ci --prefix frontend
python3.12 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.lock
```

IoT dùng `iot/requirements.lock` tham chiếu lock Backend, không phải một môi trường dependency mâu thuẫn. Trên Windows dùng đường dẫn `Scripts/python.exe` tương ứng. Ví dụ env chỉ chứa giá trị giả, phải tự điền ở máy vận hành và không commit file thật.

DB local: `docker-compose.yml` dùng postgres:16, bind loopback, hai DB/role dev và test tách nhau, `db/init.sh` chỉ khởi tạo ở volume mới. Không sửa password env rồi cho rằng role trong volume đã tự đổi. Không chạy `down -v` tùy tiện. Chỉ migration dev hoặc một test DB riêng; không trỏ pytest vào Neon production.

```sh
# Sau khi đã kiểm tra .env chỉ trỏ local và Docker daemon chạy:
docker compose up -d db
cd backend
.venv/bin/python -m alembic upgrade head
.venv/bin/python -m uvicorn app.main:app --reload
```

Hardhat node dev chain 31337 và Vite dev ở cửa sổ riêng. Contract address local phải lấy từ deploy local, không dùng address Sepolia cho local. `backend/scripts/seed_local.py` tạo dữ liệu local và có upload Pinata thật, nên không chạy trong audit. E2E `backend/tests/e2e_local.py` thao tác DB test; `--real-ipfs` có upload dịch vụ thật, không được dùng mặc định ở audit này.

```sh
cd contracts
npx hardhat compile
npx hardhat test
# Chỉ khi cần chạy DApp local:
npx hardhat node
```

Frontend `.env.local` cấu hình cùng chain/address/block với Backend và node local; không có private key trong VITE_*. `VITE_API_BASE_URL` trỏ API, `VITE_IPFS_GATEWAY` gateway, public RPC là URL HTTP(S). Mở app bằng host phù hợp AUTH_DOMAIN/ALLOWED_ORIGIN. Các route thật: [routes](../frontend/routes.md).

## Triển khai đã ghi nhận trong repo

| Thành phần | Căn cứ | Phạm vi xác minh lần này |
| --- | --- | --- |
| Sepolia | `docs/deployments/sepolia.json`, Ignition chain-11155111 | Đối chiếu file/source/ABI, không deploy lại/không gửi tx |
| Vercel | `frontend/vercel.json`, hostname `cocomark.vercel.app` | Chủ dự án xác nhận Production 07/12/2026: frontend đọc `/api/rpc`, SOLIDRPC_RPC_URL là Secret đã cấu hình; không kiểm lại uptime |
| Render | `render.yaml`, `backend/Dockerfile`, `scripts/start_hosted.py` | Chủ dự án xác nhận Production 07/12/2026: RPC_URL dùng SolidRPC, hostname `rpc.solidrpc.io`, Sepolia 11155111; không restart/deploy |
| Neon | README và DATABASE_URL deployment setting do quản trị cấp | Không kết nối hoặc đọc/sửa dữ liệu production |
| Pinata/IPFS | `services/ipfs.py`, PINATA_JWT/IPFS_GATEWAY | Mock HTTP và tests byte; không upload/delete file thật |

Backend Docker dùng Python 3.12-slim, cài lock, chạy appuser; `start_hosted.py` kiểm cấu hình, thực hiện migration khi startup rồi chạy Uvicorn. Vì có migration, không chạy script hosted này trong audit. `render.yaml` theo branch main/autodeploy commit; sửa local chưa commit không thay cloud. Không push trong lần này.

Trình tự deploy contract để tham khảo (không thực hiện): compile/test local → xác minh env Sepolia, ví/quota → Ignition/script trong `contracts/scripts/sepolia.mjs` → ghi manifest/ABI → đồng bộ frontend/backend/IoT → kiểm receipt/code/read-back. Không đổi deployment đã nghiệm thu để dọn code. `scripts/export-abi.ts` chỉ xuất ABI vào `contracts/abi`; bản FE/BE cần đối chiếu riêng, không giả định tự đồng bộ cả ba.

Manifest: chainId 11155111; contract `0x650525fC71559CafcF37DcF8fA2844a5577f2FD3`; deploy block 12215175; deployment tx `0x0f2921bcf1577fb95a1ce945284bb2480972861a518735d7f58711538cb5e999`. Role tx nằm trong manifest. Đường dẫn explorer nếu dùng phải từ chính dữ liệu này; audit không tự sinh tx.

RPC từng thành phần xem [FINAL_ARCHITECTURE](FINAL_ARCHITECTURE.md). Production Frontend và Backend đã chuyển sang SolidRPC theo kiểm tra trực tiếp của chủ dự án ngày 07/12/2026. IoT/Hardhat local chưa xác định provider vì không có env thật ở checkout; MetaMask là cấu hình độc lập của ví. Alchemy chỉ còn trong placeholder hoặc lịch sử, không liệt kê là dịch vụ Production Frontend/Backend hiện tại. Không suy ngược provider triển khai contract từ cấu hình hôm nay.

## Kiểm thử lịch sử và minh chứng

- `docs/environment.md` ghi E2E local 66/66 ngày 30/10/2026: bằng chứng lịch sử, chưa chạy lại ở vòng này.
- `docs/notes/incident-trace-validation.md` ghi phép đo local ngày 25/11: gateway giả có độ trễ chủ động, bốn lô; không ngoại suy thành tốc độ Sepolia hoặc Pinata thật.
- `docs/deployments/STEP08-PROGRESS.md`, Ignition journal/artifact, `docs/test/Farmer.txt`, sample incident/reason PDF và manifest: giữ nguyên nội dung làm minh chứng, chỉ thêm nhãn lịch sử ở nhật ký phù hợp.
- Video demo đang liên kết trong README: https://drive.google.com/file/d/147eO2hoPcd3Ax1TYsVGbOatr-Lnu3Scw/view?usp=sharing . Lần này không xem lại toàn video/slide hay tuyên bố demo không lỗi.

## Kiểm thử vòng cleanup ngày 07/12/2026 — trước bổ sung PostgreSQL

Thử ban đầu shell mặc định Node 23.10.0; đã chạy lại baseline bằng Node 22.23.3 theo `.nvmrc`. Python venv tạm 3.12 cài đúng lockfile, không nâng pins. npm install dùng `--ignore-scripts`; build/tests thực tế xác nhận binary cần thiết chạy được trên máy audit. Không thay lockfile.

| Bộ kiểm tra trước dọn | Kết quả thực tế |
| --- | --- |
| Contract compile Solidity 0.8.28 | Đạt; cảnh báo unreachable code ở ERC721 kế thừa do chặn direct transfer, không sửa library/contract |
| Contract Hardhat tests | 95 passing |
| `node --test scripts/sepolia.test.mjs` | 2 pass, chỉ mock/CLI tests, không gửi Sepolia |
| Frontend typecheck / lint / build (Node 22) | Đạt; build cảnh báo chunk >500 kB đã có trước dọn |
| `node --test tests/*.test.mjs` | 20 pass |
| Incident trace integration node riêng 18545 | 7 pass (gồm test cha), gateway/IPFS giả, không dùng node 8545 |
| Backend offline subset | 59 pass, 10 deselected, 25 subtests pass; không đại diện toàn bộ API+PostgreSQL |
| Backend toàn bộ pytest | Ở vòng cleanup: bị chặn do thiếu test DB. Đã giải quyết bằng PostgreSQL riêng trong lượt chốt bổ sung bên dưới |
| IoT unittest | 9 pass |
| IoT CLI `--dry-run` | 5 readings, 0 giao dịch mới; fixture Hardhat riêng chain 31337, không cần private key |
| ABI/source/manifest | ABI FE/BE/contracts/Ignition/compile local bằng nhau; ABI hash và source SHA khớp manifest |

Lệnh offline subset (không tạo cache ở repo và không load `.env` thật):

```sh
PYTHON_DOTENV_DISABLED=1 PYTHONPATH=backend DATABASE_URL=postgresql+psycopg://audit:audit@127.0.0.1:65432/cocomark_audit_test python -m pytest -p no:cacheprovider  backend/tests/test_crypto.py backend/tests/test_chain_receipts.py  backend/tests/test_file_integrity_unit.py backend/tests/test_private_documents_unit.py  backend/tests/test_health.py backend/tests/test_hosted_startup.py  -k 'not api and not ipfs_fetch_failure' -q
python -m unittest discover -s iot/tests -v
```

Chuỗi connection trên là placeholder local không có server, chỉ để Settings khởi tạo khi unit tests không dùng DB. Không dùng nó làm cấu hình cloud. Full pytest phải chạy trên database test riêng có tên kết thúc `_test` (đã tạo và chạy thành công trong lượt chốt bên dưới); fixture sẽ DROP SCHEMA public và dựng lại migration. Điều kiện hậu tố tên không thay thế việc kiểm host/role để tránh trỏ nhầm production.

Integration cần `npx hardhat node --hostname 127.0.0.1 --port 18545` ở terminal riêng và artifact local:

```sh
cd frontend
TRACE_TEST_RPC_URL=http://127.0.0.1:18545 node --test tests/incident-trace.integration.mjs
```

IoT dry-run cần lô local thật ở InTransit và ví Logistics owner; chọn token bằng `--token-id`, cấu hình cùng deployment. Dry-run vẫn đọc RPC và estimate, không phải chế độ hoàn toàn offline. Nhật ký kết quả sau dọn và kiểm tra tài liệu nằm trong [FINAL_CLEANUP_REPORT](FINAL_CLEANUP_REPORT.md). Các cảnh báo dependency deprecation không được xử lý bằng nâng cấp hàng loạt trong vòng này.

## Chốt bổ sung ngày 07/12/2026 — RPC Production và toàn bộ Backend tests

### RPC đã xác nhận và RPC còn chưa xác định

Nguồn xác nhận Production: chủ dự án trực tiếp kiểm tra Vercel/Render và cung cấp kết quả trong yêu cầu ngày 07/12/2026. Frontend dùng hostname `cocomark.vercel.app`, path `/api/rpc`, qua gateway `frontend/api/rpc.js`; secret upstream SolidRPC đã cấu hình server-side. Backend Render dùng SolidRPC với hostname `rpc.solidrpc.io`, chainId `11155111`. Không ghi upstream URL có credential vào tài liệu.

Checkout không có env thật root/IoT/Hardhat/Frontend và process không có biến RPC liên quan. Vì vậy provider local của IoT/Hardhat chưa xác định; MetaMask là cấu hình độc lập của ví. Alchemy chỉ còn ở ví dụ/lịch sử, không thuộc danh sách dịch vụ Production Frontend/Backend hiện tại. Không suy ngược provider thời điểm deployment từ cấu hình hôm nay.

### Môi trường và giới hạn an toàn

- Docker context mặc định trước/sau vẫn là `desktop-linux`, không chuyển context toàn máy. Profile Colima cũ `default` được giữ nguyên; khi kiểm tra có quyền đầy đủ, trạng thái là Stopped. Kết quả Broken từ lệnh trong sandbox không được coi là hỏng VM thực tế.
- Tạo Colima profile riêng `cocomark-test`, `--activate=false`; Colima 0.10.3, Docker Engine 29.5.2, Docker Compose 5.7.1. Dùng `docker-compose.yml` và `db/init.sh` nguyên bản, không sửa source/config dự án.
- Compose project `cocomark-final-test`; container `food-traceability-db` trên daemon riêng; volume `cocomark-final-test_food_pgdata`; chỉ bind `127.0.0.1:55432` tới 5432 trong container.
- Image `postgres:16` thực tế chạy **PostgreSQL 16.16**, Linux aarch64. Database `food_test`, role `food_test`; database dev `food_dev`, role `food_dev` tách riêng. Đã kiểm `has_database_privilege(food_test, food_dev, CONNECT) = false`.
- Profile mới không có container/volume trước khi tạo. Không kết luận các VM cũ chưa từng có DB test: chỉ xác nhận không có test DB khả dụng trong môi trường kiểm tra ban đầu và daemon riêng mới trống.
- Credential test ngẫu nhiên ở env tạm ngoài repo, mode 0600; không copy env production, không in password/URL kết nối ra báo cáo. Root `.env` không được tạo. Test process đặt `PYTHON_DOTENV_DISABLED=1`, `DATABASE_URL` và `TEST_DATABASE_URL` đều trỏ đúng local `food_test`; loại bỏ các biến RPC/private key/Pinata/MASTER_KEY từ process trước khi chạy.
- Chỉ fixture `food_test` được phép DROP/CREATE schema và chạy Alembic; migration cuối `0003`. Không kết nối Neon, không upload Pinata, không gửi Sepolia. Chain và IPFS trong pytest được mock theo fixtures của repository; SQLite RAM vẫn được dùng cho một số unit tests.

Docker client ban đầu báo thiếu `docker-credential-desktop`; đã dùng client config tạm rỗng cho image public, không sửa credential config của người dùng. Phương án cài PostgreSQL native dự phòng được hủy trước khi cài package sau khi Docker sẵn sàng; không start service PostgreSQL hệ thống.

### Lệnh và kết quả thực tế

Python **3.12.16**, đúng dependency từ `backend/requirements.lock`. Chạy từ root repository, không đặt `-k` để lọc test:

```sh
python -m pytest backend -p no:cacheprovider -q -ra \
  --junitxml=/private/tmp/cocomark-backend-full-final.xml
```

Trước lệnh này, runner kiểm hostname loopback/cổng 55432, database/user đúng food_test và kiểm cách ly dev. Credential được nạp vào process từ env tạm, không đặt trực tiếp trong dòng lệnh hay tài liệu.

| Chỉ số lần chốt bổ sung | Kết quả |
| --- | ---: |
| Passed tests | 104 |
| Failed | 0 |
| Errors | 0 |
| Skipped | 0 |
| Deselected | 0 |
| Subtests passed | 25 |
| Warnings | 2 |
| Thời gian pytest báo | 4.65 giây |

Bắt đầu 13:52:08, kết thúc 13:52:13 ngày 07/12/2026 (ICT/UTC+7). JUnit ghi 129 testcases vì gồm 104 tests và 25 subtests; không báo sai thành 129 tests độc lập. Exit code 0. Log, JUnit và summary JSON của lần chạy ở `/private/tmp/cocomark-backend-full-final.log`, `/private/tmp/cocomark-backend-full-final.xml`, `/private/tmp/cocomark-backend-full-final-result.json` trên máy audit; đây là artifact kiểm thử tạm, không chứa URL/password production và không đưa tự động vào Git.

Hai warnings là Starlette TestClient dùng httpx (dependency đề nghị httpx2) và deprecation websockets.legacy; không có failure. Không tự nâng dependency để xử lý warning trong giai đoạn chốt.

Kết quả này **thay thế trạng thái bị chặn của full Backend pytest ở vòng cleanup**, không xóa bằng chứng trước: 59 offline tests + 25 subtests trước đó là subset; lần này 104 tests + 25 subtests là toàn bộ suite pytest Backend. E2E standalone `backend/tests/e2e_local.py`, Pinata live, browser/MetaMask và kiểm chứng runtime Sepolia không nằm trong lần chạy pytest này, không tự đánh dấu đã chạy lại.

### Chạy lại môi trường test

Môi trường dùng env riêng `/private/tmp/cocomark-final-test-20261207.env`, Docker client config `/private/tmp/cocomark-docker-client` và runner `/private/tmp/cocomark-run-full-backend-tests.py`. Env tạm có credential test, không commit hoặc chép vào báo cáo. Cần file tạm còn tồn tại; nếu hệ điều hành đã dọn, tạo lại cấu hình test riêng, không trỏ sang Neon.

```sh
colima start cocomark-test --activate=false
DOCKER_CONFIG=/private/tmp/cocomark-docker-client \
DOCKER_HOST=unix:///Users/nguyen/.colima/cocomark-test/docker.sock \
  docker-compose --project-name cocomark-final-test \
  --env-file /private/tmp/cocomark-final-test-20261207.env \
  -f docker-compose.yml up -d db
/private/tmp/cocomark-audit-venv/bin/python /private/tmp/cocomark-run-full-backend-tests.py
```

Runner chỉ dành cho máy audit và cổng test đã kiểm, không phải script runtime mới trong repository. Khi đổi máy, tự cấu hình test DB theo `.env.example`, xác minh host/role/name trước full pytest. Không chạy `down -v` hoặc xóa profile/volume cũ của người dùng để dựng lại test.

Sau kiểm thử, đã dừng container test và Colima profile `cocomark-test` lúc 13:53 ngày 07/12/2026; kiểm tra có quyền đầy đủ xác nhận profile Stopped. Volume test được giữ, không dùng `down -v`; Docker context mặc định vẫn `desktop-linux`, profile cũ không bị thay đổi. Nếu env tạm bị hệ điều hành xóa, không tạo password mới rồi kỳ vọng volume cũ tự cập nhật: dùng một môi trường test mới tên riêng hoặc khôi phục quyền DB test qua admin local. Không đổi credential production để tái chạy test.

## Bổ sung chứng cứ RPC IoT từ lịch sử Terminal

Kiểm tra read-only ngày 07/12/2026 tìm được lệnh cấu hình PublicNode với hostname `ethereum-sepolia-rpc.publicnode.com`, đứng trước chuỗi lệnh simulator yêu cầu 5 readings. Snapshot có cấu hình được lưu lúc 18:22:39 ngày 29/11/2026 ICT; snapshot có các lệnh không dry-run tương ứng được lưu lúc 22:00:01 ngày 30/11/2026 ICT. Đây là mtime file history, không phải giờ chạy hoặc giờ receipt.

Không có timestamp từng command, output/exit code hay journal Sepolia cũ để gắn chắc chắn 5 lần gửi thành công với provider. Vì vậy xác nhận được **cấu hình/lệnh trong history**; PublicNode là suy luận có căn cứ cho chuỗi chạy sau đó, chưa phải kết luận tuyệt đối về 5 giao dịch của video. Lượt command sớm hơn được ghi trong snapshot 28/11/2026 không xác định được provider do dùng nhập RPC tương tác. Không dùng commit SolidRPC Frontend để kết luận IoT đã chuyển provider.

Nguồn cụ thể và mức bằng chứng xem [FINAL_ARCHITECTURE](FINAL_ARCHITECTURE.md), mục “Truy vết RPC IoT lịch sử”. Không chạy lại tests/simulator hoặc truy vấn/gửi blockchain để tạo bằng chứng thay thế trong lượt này. Kết quả full Backend 104 tests + 25 subtests của lượt trước không thay đổi.
