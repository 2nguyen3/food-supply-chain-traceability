import type { Lifecycle } from '../../domain/types'

export type DemoActor = 'Farmer A' | 'Farmer B' | 'Logistics' | 'Retailer' | (string & {})
export type DemoEventKind =
  | 'BatchCreated'
  | 'TransferAccepted'
  | 'TransitRecorded'
  | 'BatchSold'
  | 'IncidentReported'
  | 'BatchRecalled'

export interface DemoEvent {
  id: string
  kind: DemoEventKind
  at: string
  detail: string
  transactionHash?: string
  /** Tệp đính kèm công khai của sự kiện (báo cáo sự cố, lý do thu hồi). */
  attachment?: { label: string; url: string }
}

export interface DemoOwnership {
  id: string
  kind: 'mint' | 'transfer'
  from: DemoActor | 'zero-address'
  to: DemoActor
  at: string
  transactionHash?: string
}

export interface DemoReading {
  id: number
  observedAt: string
  temperatureC: number
  location?: string
  transactionHash?: string
  /** Thời điểm block ghi nhận (khác thời điểm quan sát của thiết bị). */
  blockTime?: string
}

export interface DemoDocument {
  kind?: 'certificate' | 'image' | 'metadata'
  name: 'certificate.pdf' | 'batch.jpg' | 'metadata.json' | (string & {})
  label: string
  cid?: string
  sha256?: string
  fileUrl?: string
  /** Kết quả đối chiếu SHA-256 byte tải về với hash trên chain (chỉ có khi đọc chain thật). */
  verified?: 'match' | 'mismatch' | 'unavailable'
}

/** Lý do thu hồi đọc từ event BatchRecalled và manifest JSON đã đối chiếu hash trên chain. */
export interface DemoRecall {
  incidentId: number
  admin?: string
  at?: string
  transactionHash?: string
  reasonCid: string
  reasonHash: string
  /** Manifest JSON lý do thu hồi (CID ghi trên chain) kèm kết quả đối chiếu SHA-256. */
  manifest?: DemoDocument
  /** Lý do chỉ hiển thị khi manifest đúng schema và hash khớp chain. */
  reasonText?: string
  /** PDF gốc khai báo trong manifest, đã đối chiếu SHA-256 trên byte tải về. */
  pdf?: DemoDocument
}

export interface DemoBatch {
  code: string
  tokenId: string
  farmId: string
  harvestGroupId: string
  lifecycle: Lifecycle
  recalled: boolean
  /** Thông tin thu hồi chi tiết (chỉ có khi đọc chain thật và lô đã bị thu hồi). */
  recall?: DemoRecall
  owner: DemoActor
  farmer: DemoActor
  quantityKg: 1000
  farmLocation?: string
  variety?: string
  fertilizer?: string
  harvestDate?: string
  expiryDate?: string
  contractAddress?: string
  tokenUri?: string
  metadataCid?: string
  minTemperatureC?: number
  maxTemperatureC?: number
  events: DemoEvent[]
  ownership: DemoOwnership[]
  readings: DemoReading[]
  documents: DemoDocument[]
  /** 'chain' khi đọc từ blockchain thật; mặc định là dữ liệu mẫu. */
  source?: 'demo' | 'chain'
  /** False means event/ownership/temperature history has NOT been fetched yet. */
  historyLoaded?: boolean
  network?: string
  imageUrl?: string
  warnings?: string[]
  /** Địa chỉ ví đầy đủ theo nhãn hiển thị (chỉ có khi đọc chain thật). */
  wallets?: Record<string, string>
  ownerAddress?: string
  farmerAddress?: string
}
