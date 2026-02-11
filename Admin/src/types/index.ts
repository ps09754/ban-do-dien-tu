export type Id = string;

export type Category = {
  _id: Id;
  name: string;
  description: string;
  label: string;
  bannerImage: string;
  order: number;
  isActive: boolean;
};

export type Product = {
  _id: Id;
  name: string;
  sku: string;
  category: Category | Id;
  brand: string;
  price: number;
  oldPrice: number;
  discountPercent: number;
  cost: number;
  stock: number;
  description: string;
  highlights: string[];
  specs: { label: string; value: string }[];
  warrantyMonths: number;
  origin: string;
  rating: number;
  reviewCount: number;
  sold: number;
  tags: string[];
  isFeatured: boolean;
  images: string[];
  isActive: boolean;
};

export type PurchaseItem = {
  product: Product | Id;
  quantity: number;
  cost: number;
};

export type PurchaseInvoice = {
  _id: Id;
  supplierName: string;
  items: PurchaseItem[];
  totalCost: number;
  note: string;
  date: string;
};

export type SaleItem = {
  product: Product | Id;
  quantity: number;
  price: number;
  discount: number;
};

export type Sale = {
  _id: Id;
  customerName: string;
  items: SaleItem[];
  subtotal: number;
  discountTotal: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'transfer' | 'other';
  date: string;
};

export type IncomeExpense = {
  _id: Id;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  note: string;
  date: string;
};

export type PromotionItem = {
  product: Product | Id;
  discountPercent: number;
};

export type Promotion = {
  _id: Id;
  name: string;
  type?: 'percent' | 'fixed';
  value?: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  items?: PromotionItem[];
};

export type EventItem = {
  _id: Id;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  banner: string;
  isActive: boolean;
};

export type Banner = {
  _id: Id;
  type: 'hero' | 'promo' | 'category';
  title: string;
  subtitle: string;
  image: string;
  link: string;
  badge: string;
  order: number;
  isActive: boolean;
};

export type Brand = {
  _id: Id;
  name: string;
  logo: string;
  link: string;
  order: number;
  isActive: boolean;
};

export type NewsItem = {
  _id: Id;
  title: string;
  summary: string;
  image: string;
  link: string;
  publishedAt: string;
  order: number;
  isActive: boolean;
};

export type PaginatedResponse<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
};

export type ApiSuccess<T> = {
  success: true;
  data: T;
};

export type FinanceReport = {
  totalIncome: number;
  totalExpense: number;
  net: number;
};

export type SalesGroupByPeriod = {
  period: string;
  orders: number;
  revenue: number;
};

export type SalesGroupByProduct = {
  productId: Id;
  productName: string;
  quantity: number;
  revenue: number;
};
