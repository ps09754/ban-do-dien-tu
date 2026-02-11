require('dotenv').config();
const mongoose = require('mongoose');
const { connectDb } = require('./config/db');
const Banner = require('./models/Banner');
const Brand = require('./models/Brand');
const Category = require('./models/Category');
const Product = require('./models/Product');
const PurchaseInvoice = require('./models/PurchaseInvoice');
const Sale = require('./models/Sale');
const IncomeExpense = require('./models/IncomeExpense');
const Promotion = require('./models/Promotion');
const Event = require('./models/Event');
const News = require('./models/News');

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const roundPrice = (value) => Math.round(value / 10000) * 10000;
const pickMany = (arr, min = 1, max = 3) => {
  const count = Math.min(arr.length, randomInt(min, max));
  return [...arr].sort(() => Math.random() - 0.5).slice(0, count);
};

const HERO_BANNERS = [
  {
    type: 'hero',
    title: 'TẾT BÌNH NGÔ',
    subtitle: 'Build PC đỉnh cao - Ưu đãi cực đã',
    image:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&fm=jpg&q=70&w=1600',
    badge: 'Giảm sốc',
    link: '#',
    order: 1,
    isActive: true
  },
  {
    type: 'hero',
    title: 'Tuần lễ Gaming',
    subtitle: 'Giảm giá GPU, RAM, SSD tới 40%',
    image:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&fm=jpg&q=70&w=1600',
    badge: 'Ưu đãi nóng',
    link: '#',
    order: 2,
    isActive: true
  }
];

const PROMO_BANNERS = [
  {
    type: 'promo',
    title: 'Bảo hành 1 đổi 1',
    subtitle: 'Trong 7 ngày',
    image:
      'https://images.unsplash.com/photo-1545239351-ef35f43d514b?auto=format&fit=crop&fm=jpg&q=70&w=600',
    link: '#',
    order: 1,
    isActive: true
  },
  {
    type: 'promo',
    title: 'Miễn phí giao hàng',
    subtitle: 'Đơn từ 1.000.000 VND',
    image:
      'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&fm=jpg&q=70&w=600',
    link: '#',
    order: 2,
    isActive: true
  },
  {
    type: 'promo',
    title: 'Trả góp 0%',
    subtitle: 'Duyệt nhanh trong ngày',
    image:
      'https://images.unsplash.com/photo-1521791055366-0d553872125f?auto=format&fit=crop&fm=jpg&q=70&w=600',
    link: '#',
    order: 3,
    isActive: true
  },
  {
    type: 'promo',
    title: 'Hotline kỹ thuật',
    subtitle: 'Hỗ trợ 24/7',
    image:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&fm=jpg&q=70&w=600',
    link: '#',
    order: 4,
    isActive: true
  }
];

const BRAND_LIST = [
  {
    name: 'AMD',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7c/AMD_Logo.svg',
    link: '#',
    order: 1,
    isActive: true
  },
  {
    name: 'ASUS',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/ASUS_Logo.svg',
    link: '#',
    order: 2,
    isActive: true
  },
  {
    name: 'MSI',
    logo: 'https://upload.wikimedia.org/wikipedia/en/3/36/MSI_Logo.svg',
    link: '#',
    order: 3,
    isActive: true
  },
  {
    name: 'GIGABYTE',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/6/6f/Gigabyte_Technology_logo.svg',
    link: '#',
    order: 4,
    isActive: true
  },
  {
    name: 'KINGSTON',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/8/8b/Kingston_Technology_logo.svg',
    link: '#',
    order: 5,
    isActive: true
  }
];

const NEWS_LIST = [
  {
    title: 'RTX 50 Series lộ diện',
    summary: 'Thông tin rò rỉ về tổng thể hiệu năng và điện năng.',
    image:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&fm=jpg&q=70&w=1200',
    link: '#',
    order: 1,
    isActive: true
  },
  {
    title: 'AMD ra mắt CPU mới',
    summary: 'Lựa chọn tuyệt vời cho game thủ 1440p.',
    image:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&fm=jpg&q=70&w=1200',
    link: '#',
    order: 2,
    isActive: true
  },
  {
    title: 'SSD Gen5 đã sẵn sàng',
    summary: 'Tốc độ đọc ghi tăng gấp 2 lần Gen4.',
    image:
      'https://cdn.pixabay.com/photo/2014/04/09/08/16/data-storage-319844_1280.jpg',
    link: '#',
    order: 3,
    isActive: true
  }
];

const CATEGORY_DEFS = [
  {
    name: 'PC Gaming',
    description: 'Cấu hình PC gaming mạnh mẽ',
    label: 'Cảm nổi tác vụ',
    bannerImage:
      'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&fm=jpg&q=70&w=900',
    order: 1
  },
  {
    name: 'Card đồ họa',
    description: 'Card đồ họa cho gaming và creator',
    label: 'Giá sốc tấn công',
    bannerImage:
      'https://images.unsplash.com/photo-1545239351-ef35f43d514b?auto=format&fit=crop&fm=jpg&q=70&w=900',
    order: 2
  },
  {
    name: 'RAM & SSD',
    description: 'Nâng cấp tốc độ hệ thống',
    label: 'Tốc độ thần tốc',
    bannerImage:
      'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&fm=jpg&q=70&w=900',
    order: 3
  },
  {
    name: 'Laptop',
    description: 'Laptop gaming và đồ họa',
    label: 'Mỏng nhẹ mượt mà',
    bannerImage:
      'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&fm=jpg&q=70&w=900',
    order: 4
  },
  {
    name: 'Màn hình',
    description: 'Màn hình đồ họa/chơi game',
    label: 'Đẹp hình mượt mắt',
    bannerImage:
      'https://cdn.pixabay.com/photo/2014/09/24/20/36/gaming-459544_1280.jpg',
    order: 5
  },
  {
    name: 'Phụ kiện',
    description: 'Bàn phím, chuột, tai nghe',
    label: 'Hàng chất giá mềm',
    bannerImage:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&fm=jpg&q=70&w=900',
    order: 6
  }
];

const PRODUCT_TAGS = [
  'Bán chạy',
  'Giảm giá',
  'Mới',
  'Nổi bật',
  'Gaming',
  'Đồ họa',
  'RGB',
  'Hiệu năng cao',
  'Siêu mượt'
];

const PRODUCT_HIGHLIGHTS = [
  'Bảo hành chính hãng toàn quốc',
  'Hỗ trợ trả góp 0% qua thẻ',
  'Tặng vệ sinh máy miễn phí',
  'Giao hàng nhanh trong 2 giờ',
  'Đổi trả trong 7 ngày nếu lỗi',
  'Tặng kèm quà ngẫu nhiên'
];

const ORIGIN_LIST = ['Việt Nam', 'Trung Quốc', 'Đài Loan', 'Mỹ', 'Nhật Bản', 'Hàn Quốc'];

const SPEC_SETS = {
  'PC Gaming': [
    { label: 'CPU', values: ['Intel Core i5-14600K', 'Intel Core i7-14700K', 'Ryzen 7 7800X3D'] },
    { label: 'GPU', values: ['RTX 4070', 'RTX 4060 Ti', 'RX 7800 XT'] },
    { label: 'RAM', values: ['16GB DDR5', '32GB DDR5', '64GB DDR5'] },
    { label: 'SSD', values: ['1TB NVMe Gen4', '2TB NVMe Gen4', '512GB NVMe Gen4'] },
    { label: 'Nguồn', values: ['650W 80+ Bronze', '750W 80+ Gold', '850W 80+ Gold'] },
    { label: 'Case', values: ['Mid Tower RGB', 'Mini Tower RGB', 'ATX Airflow'] }
  ],
  'Card đồ họa': [
    { label: 'GPU', values: ['RTX 4070', 'RTX 4060', 'RX 7800 XT'] },
    { label: 'VRAM', values: ['8GB GDDR6', '12GB GDDR6X', '16GB GDDR6'] },
    { label: 'Bus', values: ['192-bit', '256-bit'] },
    { label: 'Xung boost', values: ['2.4GHz', '2.6GHz', '2.8GHz'] },
    { label: 'Cổng', values: ['HDMI + 3xDP', '2xHDMI + 2xDP'] }
  ],
  'RAM & SSD': [
    { label: 'Dung lượng', values: ['16GB', '32GB', '1TB', '2TB'] },
    { label: 'Chuẩn', values: ['DDR5 6000', 'DDR4 3600', 'NVMe Gen4'] },
    { label: 'Tốc độ', values: ['7.000 MB/s', '5.000 MB/s', '3.600 MB/s'] },
    { label: 'Định dạng', values: ['DIMM', 'SO-DIMM', 'M.2 2280'] },
    { label: 'Bảo hành', values: ['36 tháng', '60 tháng'] }
  ],
  'Laptop': [
    { label: 'CPU', values: ['Intel Core i7', 'Intel Core i9', 'Ryzen 7'] },
    { label: 'GPU', values: ['RTX 4060', 'RTX 4070', 'RTX 4050'] },
    { label: 'RAM', values: ['16GB', '32GB'] },
    { label: 'Ổ cứng', values: ['1TB SSD', '512GB SSD'] },
    { label: 'Màn hình', values: ['15.6" 165Hz', '16" 240Hz', '14" 120Hz'] }
  ],
  'Màn hình': [
    { label: 'Kích thước', values: ['24"', '27"', '32"', '34"'] },
    { label: 'Tần số quét', values: ['144Hz', '165Hz', '180Hz', '240Hz'] },
    { label: 'Độ phân giải', values: ['Full HD', '2K', '4K'] },
    { label: 'Tấm nền', values: ['IPS', 'VA', 'OLED'] },
    { label: 'Kết nối', values: ['HDMI + DP', 'HDMI + USB-C'] }
  ],
  'Phụ kiện': [
    { label: 'Kết nối', values: ['USB', 'Bluetooth', 'Wireless 2.4G'] },
    { label: 'Đèn LED', values: ['RGB', 'Không LED'] },
    { label: 'Tính năng', values: ['Macro', 'Chống ồn', 'DPI cao'] },
    { label: 'Chất liệu', values: ['Nhựa ABS', 'Nhôm', 'Da PU'] }
  ]
};

const buildSpecs = (category) => {
  const items = SPEC_SETS[category] || [];
  return items.map((spec) => ({
    label: spec.label,
    value: pick(spec.values)
  }));
};

const PRODUCT_DEFS = [
  {
    name: 'Intel Core i5-14600K',
    sku: 'CPU-14600K',
    category: 'PC Gaming',
    brand: 'Intel',
    price: 7990000,
    oldPrice: 8590000,
    discountPercent: 7,
    cost: 6500000,
    stock: 40,
    rating: 4.8,
    reviewCount: 230,
    sold: 120,
    tags: ['Bán chạy', 'Nổi bật'],
    isFeatured: true,
    description: 'CPU Intel Gen 14 cho hiệu năng chơi game cao.',
    images: [
      'https://images.unsplash.com/photo-1615293889204-6db03c596147?auto=format&fit=crop&fm=jpg&q=70&w=1200'
    ]
  },
  {
    name: 'AMD Ryzen 7 7800X3D',
    sku: 'CPU-7800X3D',
    category: 'PC Gaming',
    brand: 'AMD',
    price: 10990000,
    oldPrice: 12990000,
    discountPercent: 15,
    cost: 8900000,
    stock: 28,
    rating: 4.9,
    reviewCount: 180,
    sold: 90,
    tags: ['Bán chạy'],
    isFeatured: true,
    description: 'CPU gaming cao cấp với 3D V-Cache.',
    images: [
      'https://images.unsplash.com/photo-1615293889204-6db03c596147?auto=format&fit=crop&fm=jpg&q=70&w=1200'
    ]
  },
  {
    name: 'NVIDIA GeForce RTX 4070',
    sku: 'GPU-RTX4070',
    category: 'Card đồ họa',
    brand: 'NVIDIA',
    price: 17990000,
    oldPrice: 19990000,
    discountPercent: 10,
    cost: 15000000,
    stock: 18,
    rating: 4.7,
    reviewCount: 140,
    sold: 75,
    tags: ['Giảm giá'],
    isFeatured: true,
    description: 'Card đồ họa mạnh cho gaming 1440p và ray tracing.',
    images: [
      'https://images.unsplash.com/photo-1762838362268-88d90464ab6c?fm=jpg&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&ixlib=rb-4.1.0&q=60&w=2000'
    ]
  },
  {
    name: 'RTX 4060 Aero White',
    sku: 'GPU-RTX4060W',
    category: 'Card đồ họa',
    brand: 'MSI',
    price: 11990000,
    oldPrice: 13590000,
    discountPercent: 12,
    cost: 9800000,
    stock: 22,
    rating: 4.5,
    reviewCount: 90,
    sold: 60,
    tags: ['Mới'],
    isFeatured: true,
    description: 'GPU màu trắng đẹp mắt, phù hợp build gọn.',
    images: [
      'https://images.unsplash.com/photo-1761132046162-01e1b6d29dd7?auto=format&fit=crop&fm=jpg&q=60&w=2000'
    ]
  },
  {
    name: 'DDR5 32GB 6000MHz Kit',
    sku: 'RAM-32GB-6000',
    category: 'RAM & SSD',
    brand: 'Kingston',
    price: 3290000,
    oldPrice: 3690000,
    discountPercent: 11,
    cost: 2500000,
    stock: 60,
    rating: 4.6,
    reviewCount: 220,
    sold: 150,
    tags: ['Bán chạy'],
    isFeatured: true,
    description: 'RAM DDR5 tốc độ cao cho dàn máy gaming.',
    images: [
      'https://images.unsplash.com/photo-1758577675588-c5bbbbbf8e97?auto=format&fit=crop&fm=jpg&q=60&w=2000'
    ]
  },
  {
    name: 'SSD 1TB NVMe Gen4',
    sku: 'SSD-1TB-NVME',
    category: 'RAM & SSD',
    brand: 'Samsung',
    price: 2090000,
    oldPrice: 2590000,
    discountPercent: 19,
    cost: 1600000,
    stock: 90,
    rating: 4.8,
    reviewCount: 300,
    sold: 220,
    tags: ['Giảm giá'],
    isFeatured: true,
    description: 'SSD NVMe tốc độ cao, truy xuất nhanh.',
    images: [
      'https://cdn.pixabay.com/photo/2014/04/09/08/16/data-storage-319844_1280.jpg'
    ]
  },
  {
    name: '27" 165Hz Gaming Monitor',
    sku: 'MON-27-165',
    category: 'Màn hình',
    brand: 'ASUS',
    price: 4990000,
    oldPrice: 5590000,
    discountPercent: 11,
    cost: 3800000,
    stock: 32,
    rating: 4.5,
    reviewCount: 120,
    sold: 70,
    tags: ['Nổi bật'],
    isFeatured: true,
    description: 'Màn hình IPS 165Hz mượt cho thi đấu.',
    images: [
      'https://cdn.pixabay.com/photo/2014/09/24/20/36/gaming-459544_1280.jpg'
    ]
  },
  {
    name: 'Mechanical Keyboard RGB',
    sku: 'KB-MECH-RGB',
    category: 'Phụ kiện',
    brand: 'Logitech',
    price: 1490000,
    oldPrice: 1790000,
    discountPercent: 17,
    cost: 1100000,
    stock: 70,
    rating: 4.6,
    reviewCount: 210,
    sold: 160,
    tags: ['Mới'],
    isFeatured: true,
    description: 'Bàn phím cơ switch rõ ràng, LED RGB từng phím.',
    images: [
      'https://images.unsplash.com/photo-1750756662621-771b8c294058?fm=jpg&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&ixlib=rb-4.1.0&q=60&w=2000'
    ]
  },
  {
    name: 'Gaming Mouse Pro',
    sku: 'MOUSE-PRO',
    category: 'Phụ kiện',
    brand: 'Razer',
    price: 990000,
    oldPrice: 1190000,
    discountPercent: 17,
    cost: 700000,
    stock: 80,
    rating: 4.7,
    reviewCount: 175,
    sold: 140,
    tags: ['Giảm giá'],
    isFeatured: true,
    description: 'Chuột nhẹ, cảm biến chính xác.',
    images: [
      'https://images.unsplash.com/photo-1756928626912-17d51297f43d?auto=format&fit=crop&fm=jpg&q=60&w=2000'
    ]
  },
  {
    name: 'Gaming Headset X',
    sku: 'HEADSET-X',
    category: 'Phụ kiện',
    brand: 'HyperX',
    price: 1290000,
    oldPrice: 1590000,
    discountPercent: 19,
    cost: 900000,
    stock: 55,
    rating: 4.4,
    reviewCount: 130,
    sold: 110,
    tags: ['Nổi bật'],
    isFeatured: true,
    description: 'Tai nghe âm thanh vòm, mic rõ.',
    images: [
      'https://cdn.pixabay.com/photo/2016/02/29/03/18/headset-1227981_1280.jpg'
    ]
  },
  {
    name: 'Laptop Gaming RTX 4060',
    sku: 'LAP-RTX4060',
    category: 'Laptop',
    brand: 'ASUS',
    price: 24990000,
    oldPrice: 27990000,
    discountPercent: 11,
    cost: 21000000,
    stock: 15,
    rating: 4.6,
    reviewCount: 85,
    sold: 40,
    tags: ['Laptop', 'Nổi bật'],
    isFeatured: true,
    description: 'Laptop gaming 16\" RTX 4060, màn hình 165Hz.',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&fm=jpg&q=70&w=1200'
    ]
  },
  {
    name: 'Laptop Creator Studio',
    sku: 'LAP-CREATOR',
    category: 'Laptop',
    brand: 'MSI',
    price: 32990000,
    oldPrice: 35990000,
    discountPercent: 8,
    cost: 28000000,
    stock: 10,
    rating: 4.7,
    reviewCount: 55,
    sold: 28,
    tags: ['Đồ họa'],
    isFeatured: true,
    description: 'Laptop đồ họa màn hình 2.5K, màu sắc chuẩn.',
    images: [
      'https://images.unsplash.com/photo-1484788984921-03950022c9ef?auto=format&fit=crop&fm=jpg&q=70&w=1200'
    ]
  },
  {
    name: 'UltraWide 34\" Monitor',
    sku: 'MON-34-UW',
    category: 'Màn hình',
    brand: 'LG',
    price: 7990000,
    oldPrice: 8990000,
    discountPercent: 11,
    cost: 6500000,
    stock: 12,
    rating: 4.4,
    reviewCount: 48,
    sold: 30,
    tags: ['Siêu rộng'],
    isFeatured: true,
    description: 'Màn hình cong 34\" cho làm việc và gaming.',
    images: [
      'https://images.unsplash.com/photo-1527443224154-9ee3c0c702a0?auto=format&fit=crop&fm=jpg&q=70&w=1200'
    ]
  }
];

const PRODUCT_SETS = [
  {
    category: 'PC Gaming',
    code: 'PC',
    count: 20,
    names: ['PC Gaming', 'PC Build', 'PC RGB', 'PC Mini Tower', 'PC Hiệu năng cao'],
    series: ['Pro', 'Ultra', 'Elite', 'Max', 'X'],
    brands: ['ASUS', 'MSI', 'GIGABYTE', 'Corsair', 'NZXT'],
    minPrice: 15000000,
    maxPrice: 60000000,
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&fm=jpg&q=70&w=1200',
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&fm=jpg&q=70&w=1200',
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&fm=jpg&q=70&w=1200'
    ]
  },
  {
    category: 'Card đồ họa',
    code: 'GPU',
    count: 20,
    names: ['RTX', 'RX', 'VGA'],
    series: ['Gaming', 'OC', 'Dual', 'Eagle', 'Ventus'],
    brands: ['NVIDIA', 'ASUS', 'MSI', 'GIGABYTE', 'ZOTAC'],
    minPrice: 6000000,
    maxPrice: 35000000,
    images: [
      'https://images.unsplash.com/photo-1762838362268-88d90464ab6c?auto=format&fit=crop&fm=jpg&q=60&w=2000',
      'https://images.unsplash.com/photo-1761132046162-01e1b6d29dd7?auto=format&fit=crop&fm=jpg&q=60&w=2000'
    ]
  },
  {
    category: 'RAM & SSD',
    code: 'RAMSSD',
    count: 20,
    names: ['DDR5', 'DDR4', 'SSD NVMe', 'SSD SATA', 'RAM Kit'],
    series: ['Pro', 'X', 'Elite', 'Speed', 'Boost'],
    brands: ['Kingston', 'Samsung', 'Corsair', 'G.SKILL', 'Crucial'],
    minPrice: 800000,
    maxPrice: 7000000,
    images: [
      'https://cdn.pixabay.com/photo/2014/04/09/08/16/data-storage-319844_1280.jpg',
      'https://images.unsplash.com/photo-1758577675588-c5bbbbbf8e97?auto=format&fit=crop&fm=jpg&q=60&w=2000'
    ]
  },
  {
    category: 'Laptop',
    code: 'LAP',
    count: 20,
    names: ['Laptop Gaming', 'Laptop Creator', 'Laptop Office', 'Laptop Pro'],
    series: ['RTX', 'Studio', 'Slim', 'X', 'Pro'],
    brands: ['ASUS', 'MSI', 'Acer', 'Dell', 'Lenovo'],
    minPrice: 12000000,
    maxPrice: 65000000,
    images: [
      'https://images.unsplash.com/photo-1484788984921-03950022c9ef?auto=format&fit=crop&fm=jpg&q=70&w=1200',
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&fm=jpg&q=70&w=1200'
    ]
  },
  {
    category: 'Màn hình',
    code: 'MON',
    count: 20,
    names: ['Monitor', 'Màn hình', 'UltraWide', 'Gaming Monitor'],
    series: ['165Hz', '180Hz', '240Hz', '2K', '4K'],
    brands: ['ASUS', 'LG', 'Samsung', 'Dell', 'Acer'],
    minPrice: 2500000,
    maxPrice: 18000000,
    images: [
      'https://cdn.pixabay.com/photo/2014/09/24/20/36/gaming-459544_1280.jpg',
      'https://images.unsplash.com/photo-1527443224154-9ee3c0c702a0?auto=format&fit=crop&fm=jpg&q=70&w=1200'
    ]
  },
  {
    category: 'Phụ kiện',
    code: 'ACC',
    count: 20,
    names: ['Chuột', 'Bàn phím', 'Tai nghe', 'Ghế gaming', 'Bàn di chuột'],
    series: ['Pro', 'X', 'Mini', 'RGB', 'Wireless'],
    brands: ['Logitech', 'Razer', 'HyperX', 'SteelSeries', 'Corsair'],
    minPrice: 200000,
    maxPrice: 8000000,
    images: [
      'https://images.unsplash.com/photo-1750756662621-771b8c294058?fm=jpg&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&ixlib=rb-4.1.0&q=60&w=2000',
      'https://images.unsplash.com/photo-1756928626912-17d51297f43d?auto=format&fit=crop&fm=jpg&q=60&w=2000',
      'https://cdn.pixabay.com/photo/2016/02/29/03/18/headset-1227981_1280.jpg'
    ]
  }
];

const createCategories = async () => {
  return Category.insertMany(
    CATEGORY_DEFS.map((item) => ({
      ...item,
      isActive: true
    }))
  );
};

const createProducts = async (categories) => {
  const map = new Map(categories.map((cat) => [cat.name, cat._id]));
  const setByCategory = new Map(PRODUCT_SETS.map((set) => [set.category, set]));
  const baseDocs = PRODUCT_DEFS.map((product) => {
    const set = setByCategory.get(product.category);
    const extraImages = set ? pickMany(set.images, 1, 2) : [];
    const images = product.images?.length
      ? Array.from(new Set([...product.images, ...extraImages]))
      : extraImages;

    return {
      ...product,
      category: map.get(product.category),
      highlights: product.highlights?.length ? product.highlights : pickMany(PRODUCT_HIGHLIGHTS, 3, 5),
      specs: product.specs?.length ? product.specs : buildSpecs(product.category),
      warrantyMonths: typeof product.warrantyMonths === 'number' ? product.warrantyMonths : randomInt(12, 36),
      origin: product.origin || pick(ORIGIN_LIST),
      images,
      isActive: true
    };
  });

  const bulkDocs = PRODUCT_SETS.flatMap((set) =>
    Array.from({ length: set.count }).map((_, index) => {
      const discountPercent = Math.random() < 0.65 ? randomInt(5, 25) : 0;
      const price = roundPrice(randomInt(set.minPrice, set.maxPrice));
      const oldPrice = discountPercent ? roundPrice(price / (1 - discountPercent / 100)) : 0;
      const cost = roundPrice(price * (0.65 + Math.random() * 0.2));
      const rating = Number((Math.random() * 1.2 + 3.6).toFixed(1));
      const reviewCount = randomInt(10, 420);
      const sold = randomInt(5, 260);
      const stock = randomInt(10, 160);
      const name = `${pick(set.names)} ${pick(set.series)} ${randomInt(10, 99)}`;
      const sku = `${set.code}-${String(index + 1).padStart(3, '0')}-${randomInt(100, 999)}`;

      return {
        name,
        sku,
        category: map.get(set.category),
        brand: pick(set.brands),
        price,
        oldPrice,
        discountPercent,
        cost,
        stock,
        rating,
        reviewCount,
        sold,
        tags: pickMany(PRODUCT_TAGS, 1, 3),
        isFeatured: Math.random() < 0.15,
        description: 'Sản phẩm demo cho cửa hàng điện tử, cấu hình ổn định.',
        highlights: pickMany(PRODUCT_HIGHLIGHTS, 3, 5),
        specs: buildSpecs(set.category),
        warrantyMonths: randomInt(12, 36),
        origin: pick(ORIGIN_LIST),
        images: pickMany(set.images, 2, 3),
        isActive: true
      };
    })
  );

  return Product.insertMany([...baseDocs, ...bulkDocs]);
};

const createPromotions = async (products, categories) => {
  const now = new Date();
  const buildItems = (countMin = 3, countMax = 5) =>
    pickMany(products, countMin, countMax).map((product) => ({
      product: product._id,
      discountPercent: randomInt(5, 30)
    }));
  const promotions = [
    {
      name: 'Khuyến mãi Tết công nghệ',
      type: 'percent',
      value: 0,
      startDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      endDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
      isActive: true,
      items: buildItems(4, 6),
      applyToProducts: [],
      applyToCategories: [pick(categories)._id]
    },
    {
      name: 'Combo cuối tuần',
      type: 'percent',
      value: 0,
      startDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      endDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
      isActive: true,
      items: buildItems(3, 5),
      applyToProducts: [],
      applyToCategories: []
    }
  ];

  return Promotion.insertMany(promotions);
};


const createEvents = async () => {
  const now = new Date();
  const events = [
    {
      title: 'StarTech Gaming Festival',
      description: 'Showcase of new gaming rigs and peripherals.',
      startDate: new Date(now.getTime() + 24 * 60 * 60 * 1000),
      endDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
      location: 'Ho Chi Minh City',
      banner: 'https://images.unsplash.com/photo-1743862558309-d3e9da38404c?auto=format&fit=crop&fm=jpg&q=60&w=2000',
      isActive: true
    }
  ];

  return Event.insertMany(events);
};

const createFinanceRecords = async () => {
  const records = [];
  for (let i = 0; i < 12; i += 1) {
    records.push({
      type: i % 3 === 0 ? 'expense' : 'income',
      amount: 50000 + i * 25000,
      category: i % 3 === 0 ? 'Vận hành' : 'Bán hàng',
      note: 'Auto generated',
      date: new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    });
  }
  return IncomeExpense.insertMany(records);
};

const createPurchases = async (products) => {
  const purchases = [];
  for (let i = 0; i < 6; i += 1) {
    const items = Array.from({ length: 3 }).map(() => {
      const product = pick(products);
      const quantity = 5 + i;
      const cost = product.cost || 1000000;
      return { product: product._id, quantity, cost };
    });

    const totalCost = items.reduce((sum, item) => sum + item.cost * item.quantity, 0);
    purchases.push({
      supplierName: `Supplier ${i + 1}`,
      items,
      totalCost,
      note: 'Auto generated',
      date: new Date(Date.now() - i * 2 * 24 * 60 * 60 * 1000)
    });
  }

  const inserted = await PurchaseInvoice.insertMany(purchases);

  for (const invoice of inserted) {
    for (const item of invoice.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }
  }

  return inserted;
};

const createSales = async (products) => {
  const sales = [];
  for (let i = 0; i < 10; i += 1) {
    const items = Array.from({ length: 2 }).map(() => {
      const product = pick(products);
      const quantity = 1 + (i % 3);
      const discount = Math.min(150000, Math.floor(product.price * 0.05));
      return {
        product: product._id,
        quantity,
        price: product.price,
        discount
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discountTotal = items.reduce((sum, item) => sum + item.discount * item.quantity, 0);
    const total = Math.max(subtotal - discountTotal, 0);

    sales.push({
      customerName: `Customer ${i + 1}`,
      items,
      subtotal,
      discountTotal,
      total,
      paymentMethod: pick(['cash', 'card', 'transfer', 'other']),
      date: new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    });
  }

  const inserted = await Sale.insertMany(sales);

  for (const sale of inserted) {
    for (const item of sale.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
    }
  }

  return inserted;
};

const seed = async () => {
  try {
    await connectDb();

    await Promise.all([
      Banner.deleteMany({}),
      Brand.deleteMany({}),
      News.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      PurchaseInvoice.deleteMany({}),
      Sale.deleteMany({}),
      IncomeExpense.deleteMany({}),
      Promotion.deleteMany({}),
      Event.deleteMany({})
    ]);

    await Banner.insertMany([...HERO_BANNERS, ...PROMO_BANNERS]);
    await Brand.insertMany(BRAND_LIST);
    await News.insertMany(NEWS_LIST);

    const categories = await createCategories();
    const products = await createProducts(categories);

    await Promise.all([
      createPromotions(products, categories),
      createEvents(),
      createFinanceRecords()
    ]);

    await createPurchases(products);
    await createSales(products);

    // eslint-disable-next-line no-console
    console.log('Seed completed');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Seed failed', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
