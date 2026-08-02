export interface Category {
  id: string;
  name: string;        // Mongolian name e.g. "Шарсан мах"
  nameKr?: string;     // Korean name e.g. "구이류"
  slug: string;        // Unique slug e.g. "bbq"
  order: number;
}

export interface PortionOption {
  label: string;       // e.g., "1 хүний порц" or "28см"
  price: number;       // e.g., 24900
}

export interface MenuItem {
  id: string;
  itemNumber?: number; // Menu item number e.g. 1, 2, 3...
  name: string;        // Mongolian name e.g., "Самгёбсаль"
  nameKr: string;      // Korean name e.g., "삼겹살"
  nameEn: string;      // English name e.g., "Samgyeopsal"
  description: string; // Description in Mongolian
  price: number;       // Base price in MNT (₮)
  portions?: PortionOption[]; // Multi-portion or size options if applicable
  categorySlug: string;
  image: string;
  isPopular?: boolean;
  isSpicy?: boolean;
  isAvailable: boolean;
}

export interface CartItem {
  id: string; // unique item id + portion key
  menuItem: MenuItem;
  quantity: number;
  selectedPortion?: PortionOption;
  selectedPrice: number;
  notes?: string;
}

export type OrderType = 'table_reservation' | 'delivery';

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'completed' | 'cancelled';

export type PaymentMethod = 'pay_after_service' | 'qpay' | 'bank_transfer';

export interface TableDetails {
  date: string;
  time: string;
  guests: number;
  payAfterService: boolean;
  tableNotes?: string;
}

export interface DeliveryDetails {
  address: string;
  deliveryNote?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  orderType: OrderType;
  customerPhone: string;
  customerName: string;
  tableDetails?: TableDetails;
  deliveryDetails?: DeliveryDetails;
  items: CartItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'unpaid' | 'paid';
  status: OrderStatus;
  createdAt: string;
}

export interface CustomerUser {
  phone: string;
  name: string;
  createdAt: string;
}

export interface BannerSettings {
  heroEyebrow: string;
  heroTitleMain: string;
  heroTitleSub: string;
  heroDescription: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutParagraph1: string;
  aboutParagraph2: string;
  stat1Value: string;
  stat1Label: string;
  stat2Value: string;
  stat2Label: string;
  stat3Value: string;
  stat3Label: string;
}

export const DEFAULT_BANNER_SETTINGS: BannerSettings = {
  heroEyebrow: 'Luxury Dining Experience',
  heroTitleMain: 'Гал ба ширээний уулзах цэг',
  heroTitleSub: '불과 맛이 만나는 곳 • Gangnam Korean BBQ',
  heroDescription: 'Дээд зэрэглэлийн Солонгос хоолны соёл, амтыг хамгийн тансаг орчинд мэдрээрэй. Гангнам ресторан танд мартагдашгүй оройг амлаж байна.',
  aboutEyebrow: 'Heritage & Hospitality',
  aboutTitle: 'Гал ба Амт Хавсарсан Тансаг Орчин',
  aboutParagraph1: 'Ганнам Солонгос Ресторан нь Дархан хотын төвд Golden Rose зочид буудал, үйлчилгээний төвийн 2 давхарт байрлаж, Солонгос улсын уламжлалт BBQ шарсан мах болон халуун шөл, үндсэн хоолыг хамгийн дээд зэргийн чанартай өргөн барьж байна.',
  aboutParagraph2: 'Бид тусгайлан бэлтгэсэн модон нүүрсний гал дээр самгёбсаль, мугсаль болон амталсан үхрийн махыг таны ширээн дээр шууд шарж, шинэхэн банчан хачирнуудын хамт амтлах боломжийг бүрдүүлсэн.',
  stat1Value: '100%',
  stat1Label: 'Уламжлалт Орц',
  stat2Value: '35+',
  stat2Label: 'Амтат Хоол',
  stat3Value: 'VIP',
  stat3Label: 'Ширээ Захиалга',
};

export interface BankAccountSettings {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  qpayQrText: string;
  transferMemoInstruction: string;
}

export const DEFAULT_BANK_SETTINGS: BankAccountSettings = {
  bankName: 'Хаан Банк (Khan Bank)',
  accountNumber: '5012 9990 6015',
  accountHolder: 'Ганнам Ресторан ХХК',
  qpayQrText: 'QPay • Gangnam',
  transferMemoInstruction: 'Гүйлгээний утга дээр заавал өөрийн УТАСНЫ ДУГААР-аа бичнэ үү!',
};
