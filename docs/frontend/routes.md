# Routes hiện thực

Các route dưới đây có màn hình và tích hợp nghiệp vụ. Nguồn: `frontend/src/app/router.tsx` và `features/*/routes.tsx`; không lấy route của Figma prototype làm route runtime.

| Area | URL patterns |
|---|---|
| Public | `/`, `/trace`, `/trace/demo/:code`, `/trace/:chainId/:contractAddress/:tokenId` |
| Auth | `/connect`, `/auth/sign`, `/auth/network`, `/auth/no-access` |
| Admin | `/admin/overview`, `/admin/roles`, `/admin/farms`, `/admin/incidents`, `/admin/incidents/:id`, `/admin/batches`, `/admin/batches/:code` |
| Farmer | `/farmer/overview`, `/farmer/batches`, `/farmer/batches/:code`, `/farmer/create`, `/farmer/recover`, `/farmer/transfers` |
| Logistics | `/logistics/overview`, `/logistics/incoming`, `/logistics/batches`, `/logistics/batches/:code`, `/logistics/batches/:code/transit`, `/logistics/outgoing` |
| Retailer | `/retailer/overview`, `/retailer/incoming`, `/retailer/batches`, `/retailer/batches/:code`, `/retailer/sales`, `/retailer/incidents/new` |

The four area roots redirect to `overview`. Unknown paths render 404. A connected wallet without the required role sees 403; disconnected dashboard visitors go to `/connect`; wrong-chain wallets go to `/auth/network`. Consumer routes are public.

Đăng nhập hiện thực dùng ví và chữ ký thông điệp qua `/auth/challenge` → `/auth/verify`; không có email/password/OTP trong backend này. `/trace/demo/:code` chỉ redirect sang `/trace?q=...`, không trả fixture giả. Các URL `:code` phải được resolve đúng lô; token ID do contract cấp, không suy từ hậu tố Batch Code. Tài liệu riêng nằm trong màn hình chi tiết của vai trò, không có route document độc lập. Xem [luồng cuối cùng](../final/FINAL_BUSINESS_FLOWS.md).
