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
  category: Category;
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

export type PromotionItem = {
  product: Product;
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

export type ActivePromotionItem = {
  promoId: Id;
  promoName: string;
  startDate: string;
  endDate: string;
  discountPercent: number;
  salePrice: number;
  product: Product;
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

export type HomeCategoryBlock = {
  category: Category;
  products: Product[];
};

export type HomeData = {
  heroBanners: Banner[];
  promoBanners: Banner[];
  features: { title: string; desc: string }[];
  categoryBlocks: HomeCategoryBlock[];
  brands: Brand[];
  news: NewsItem[];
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
