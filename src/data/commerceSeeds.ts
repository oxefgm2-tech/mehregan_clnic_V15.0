import type {
  PetGuide,
  ShopCategory,
  ShopProduct,
  ShopReview,
  ShopStateCode,
} from '../types.ts';

export const AUSTRALIAN_STATES: { value: ShopStateCode | 'all'; label: string }[] = [
  { value: 'all', label: 'همه مناطق / استان‌ها' },
  { value: 'NSW', label: 'نیو ساوت ولز (NSW)' },
  { value: 'VIC', label: 'ویکتوریا (VIC)' },
  { value: 'QLD', label: 'کوئینزلند (QLD)' },
  { value: 'SA', label: 'استرالیای جنوبی (SA)' },
  { value: 'WA', label: 'استرالیای غربی (WA)' },
];

export const CREATE_PRODUCT_STATES: { value: ShopStateCode; label: string }[] = [
  { value: 'NSW', label: 'نیو ساوت ولز (NSW)' },
  { value: 'VIC', label: 'ویکتوریا (VIC)' },
  { value: 'QLD', label: 'کوئینزلند (QLD)' },
  { value: 'SA', label: 'استرالیای جنوبی (SA)' },
  { value: 'WA', label: 'استرالیای غربی (WA)' },
  { value: 'All', label: 'سراسر کشور' },
];

export interface CityCoordinate {
  city: string;
  label: string;
  state: ShopStateCode;
  lat: number;
  lng: number;
}

export const AUSTRALIAN_CITIES: CityCoordinate[] = [
  { city: 'Adelaide', label: 'آدلاید', state: 'SA', lat: -34.9285, lng: 138.6007 },
  { city: 'Ballarat', label: 'بالارات', state: 'VIC', lat: -37.5622, lng: 143.8503 },
  { city: 'Bendigo', label: 'بندیگو', state: 'VIC', lat: -36.7570, lng: 144.2794 },
  { city: 'Brisbane', label: 'بریزبن', state: 'QLD', lat: -27.4698, lng: 153.0251 },
  { city: 'Bunbury', label: 'بانبری', state: 'WA', lat: -33.3267, lng: 115.6381 },
  { city: 'Cairns', label: 'کرنز', state: 'QLD', lat: -16.9186, lng: 145.7781 },
  { city: 'Fremantle', label: 'فریمنتل', state: 'WA', lat: -32.0569, lng: 115.7439 },
  { city: 'Geelong', label: 'جیلانگ', state: 'VIC', lat: -38.1499, lng: 144.3617 },
  { city: 'Gold Coast', label: 'گلد کوست', state: 'QLD', lat: -28.0167, lng: 153.0000 },
  { city: 'Melbourne', label: 'ملبورن', state: 'VIC', lat: -37.8136, lng: 144.9631 },
  { city: 'Mount Gambier', label: 'ماونت گمبیر', state: 'SA', lat: -37.8290, lng: 140.7832 },
  { city: 'Newcastle', label: 'نیوکاسل', state: 'NSW', lat: -32.9283, lng: 151.7817 },
  { city: 'Parramatta', label: 'پاراماتا', state: 'NSW', lat: -33.8151, lng: 151.0001 },
  { city: 'Perth', label: 'پرت', state: 'WA', lat: -31.9505, lng: 115.8605 },
  { city: 'Sydney', label: 'سیدنی', state: 'NSW', lat: -33.8688, lng: 151.2093 },
  { city: 'Townsville', label: 'تاونزویل', state: 'QLD', lat: -19.2590, lng: 146.8169 },
  { city: 'Wollongong', label: 'ولونگونگ', state: 'NSW', lat: -34.4278, lng: 150.8931 },
];

export const CITY_LABEL_MAP: Record<string, string> = Object.fromEntries(
  AUSTRALIAN_CITIES.map((c) => [c.city.toLowerCase(), c.label])
);

export function formatCityLabel(city?: string): string {
  if (!city) return '';
  return CITY_LABEL_MAP[String(city).trim().toLowerCase()] || city;
}

export function calculateHaversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const SHOP_CATEGORIES: { value: ShopCategory; label: string; createLabel: string; bg: string; text: string }[] = [
  { value: 'food', label: 'غذا و تغذیه', createLabel: 'غذا و خوراک', bg: '#DCFCE7', text: '#166534' },
  { value: 'treats', label: 'تشویقی', createLabel: 'تشویقی و اسنک', bg: '#FEF3C7', text: '#92400E' },
  { value: 'toys', label: 'اسباب‌بازی', createLabel: 'اسباب‌بازی', bg: '#FCE7F3', text: '#9D174D' },
  { value: 'beds', label: 'تخت و جای خواب', createLabel: 'تخت و جای خواب', bg: '#F3E8FF', text: '#6B21A8' },
  { value: 'collars', label: 'قلاده گردنی', createLabel: 'قلاده گردنی', bg: '#DBEAFE', text: '#1E40AF' },
  { value: 'leashes', label: 'بند قلاده', createLabel: 'بند و لیش', bg: '#CFFAFE', text: '#155E75' },
  { value: 'bowls', label: 'ظرف غذا و آب', createLabel: 'ظرف غذا و آب', bg: '#FFEDD5', text: '#9A3412' },
  { value: 'grooming', label: 'آرایش و بهداشت', createLabel: 'آرایش و نظافت', bg: '#FFE4E6', text: '#9F1239' },
  { value: 'health', label: 'سلامت و مکمل', createLabel: 'سلامت و داروخانه', bg: '#FEE2E2', text: '#991B1B' },
  { value: 'clothing', label: 'پوشاک', createLabel: 'پوشاک حیوانات', bg: '#E0E7FF', text: '#3730A3' },
  { value: 'carriers', label: 'باکس و حمل', createLabel: 'باکس و تجهیزات سفر', bg: '#CCFBF1', text: '#115E59' },
  { value: 'aquarium', label: 'آکواریوم', createLabel: 'تجهیزات آکواریوم', bg: '#E0F2FE', text: '#075985' },
  { value: 'cages', label: 'قفس و زیستگاه', createLabel: 'قفس و زیستگاه', bg: '#F5F5F4', text: '#292524' },
  { value: 'other', label: 'سایر', createLabel: 'سایر محصولات', bg: '#F3F4F6', text: '#1F2937' },
];

export const SHOP_CATEGORY_MAP: Record<string, { label: string; createLabel: string; bg: string; text: string }> = Object.fromEntries(
  SHOP_CATEGORIES.map((c) => [c.value, { label: c.label, createLabel: c.createLabel, bg: c.bg, text: c.text }])
);

export const DEFAULT_SELLER_EMAIL = 'petshop@mehreganpetclinic.ir';

export const SEED_SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: 'shop-prod-1',
    name: 'تشک و تخت ارتوپدیک مموری‌فوم سگ',
    description: 'تشک طبی چندلایه با فوم هوشمند ارتوپدیک، روکش قابل شست‌وشو و لبه‌های محافظ برای سگ‌های مسن و نژادهای بزرگ جهت محافظت از مفاصل.',
    category: 'beds',
    species: ['Dog'],
    brand: 'PetFusion',
    price: 189.99,
    sale_price: 159.99,
    stock_quantity: 30,
    sku: 'PF-BED-001',
    weight_kg: 4.5,
    dimensions: '91x71x23 cm',
    images: ['/media/shop/dog-bed.jpg', '/media/landing/dog-play-01-960.webp'],
    state: 'All',
    city: 'Sydney',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: true,
    rating: 4.8,
    total_reviews: 4,
    total_sold: 42,
    created_at: '2026-11-20T10:00:00.000Z',
  },
  {
    id: 'shop-prod-2',
    name: 'پرتاب‌کننده هوشمند توپ سگ',
    description: 'دستگاه خودکار پرتاب مینی‌توپ تنیس با سه تنظیم فاصله (۳، ۶ و ۹ متر) مناسب برای تخلیه انرژی و بازی در فضای داخلی و حیاط.',
    category: 'toys',
    species: ['Dog'],
    brand: 'iFetch',
    price: 149.99,
    sale_price: 119.99,
    stock_quantity: 25,
    sku: 'IF-TOY-002',
    weight_kg: 1.4,
    dimensions: '27x24x21 cm',
    images: ['/media/landing/dog-play-01-960.webp', '/media/shop/pet-bowls.jpg'],
    state: 'All',
    city: 'Brisbane',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: true,
    rating: 4.7,
    total_reviews: 3,
    total_sold: 38,
    created_at: '2026-11-19T14:30:00.000Z',
  },
  {
    id: 'shop-prod-3',
    name: 'لانه و جای خواب نمدی گرم گربه',
    description: 'لانه دست‌بافت از پشم مرینوس طبیعی ۱۰۰٪ با تنظیم خودکار دما که پناهگاهی دنج و آرامش‌بخش برای استراحت گربه‌های خانگی فراهم می‌کند.',
    category: 'beds',
    species: ['Cat'],
    brand: 'Meowfia',
    price: 59.99,
    sale_price: null,
    stock_quantity: 45,
    sku: 'MW-BED-003',
    weight_kg: 0.9,
    dimensions: '46x46x30 cm',
    images: ['/media/landing/cat-warm-02-960.webp'],
    state: 'VIC',
    city: 'Melbourne',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: false,
    rating: 4.6,
    total_reviews: 2,
    total_sold: 27,
    created_at: '2026-11-18T11:20:00.000Z',
  },
  {
    id: 'shop-prod-4',
    name: 'غذای مرطوب گربه با طعم سالمون',
    description: 'پک کامل غذای تر سالمون و ماهی تن غنی‌شده با تائورین متعادل، اسیدهای چرب امگا و ویتامین E برای سلامت گربه‌های بالغ.',
    category: 'food',
    species: ['Cat'],
    brand: 'Whiskas',
    price: 45.99,
    sale_price: null,
    stock_quantity: 100,
    sku: 'WH-FOOD-004',
    weight_kg: 3.2,
    dimensions: '30x20x15 cm',
    images: ['/media/landing/cat-warm-02-960.webp'],
    state: 'All',
    city: 'Melbourne',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: false,
    rating: 4.5,
    total_reviews: 5,
    total_sold: 84,
    created_at: '2026-11-17T09:00:00.000Z',
  },
  {
    id: 'shop-prod-5',
    name: 'قفس بزرگ پرواز پرنده با پایه چرخ‌دار',
    description: 'قفس فرفورژه جادار با پوشش ضدزنگ روی پایه چرخ‌دار همراه با چهار دان‌خوری استیل، نشیمنگاه چوبی طبیعی و سینی کشویی نظافت آسان.',
    category: 'cages',
    species: ['Bird'],
    brand: 'Prevue',
    price: 249.99,
    sale_price: 199.99,
    stock_quantity: 10,
    sku: 'PR-CAGE-005',
    weight_kg: 18.5,
    dimensions: '79x52x132 cm',
    images: ['/media/landing/birds-exotic-03-960.webp'],
    state: 'All',
    city: 'Adelaide',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: true,
    rating: 5.0,
    total_reviews: 2,
    total_sold: 19,
    created_at: '2026-11-16T16:10:00.000Z',
  },
  {
    id: 'shop-prod-6',
    name: 'ست دو تایی ظرف غذا و آب استیل با پایه چوبی',
    description: 'ظروف بهداشتی دوگانه از استیل ضدزنگ روی پایه مرتفع بلوطی ضدلغزش برای حفظ وضعیت صحیح گردن هنگام تغذیه سگ و گربه.',
    category: 'bowls',
    species: ['Dog', 'Cat'],
    brand: 'Loving Pets',
    price: 29.99,
    sale_price: null,
    stock_quantity: 90,
    sku: 'LP-BOWL-006',
    weight_kg: 1.1,
    dimensions: '38x19x8 cm',
    images: ['/media/shop/pet-bowls.jpg'],
    state: 'All',
    city: 'Perth',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: false,
    rating: 4.9,
    total_reviews: 6,
    total_sold: 63,
    created_at: '2026-11-15T12:00:00.000Z',
  },
  {
    id: 'shop-prod-7',
    name: 'کیت کامل شروع آکواریوم ۲۰ لیتری',
    description: 'آکواریوم شیشه‌ای شفاف بدون قاب مجهز به نور LED طیف کامل گیاهی، فیلتراسیون بی‌صدا و محلول کلرزدای اولیه آب.',
    category: 'aquarium',
    species: ['Fish'],
    brand: 'Fluval',
    price: 159.99,
    sale_price: null,
    stock_quantity: 15,
    sku: 'FL-AQUA-007',
    weight_kg: 6.2,
    dimensions: '40x25x28 cm',
    images: ['/media/shop/aquarium-kit.jpg'],
    state: 'VIC',
    city: 'Melbourne',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: true,
    rating: 4.9,
    total_reviews: 3,
    total_sold: 22,
    created_at: '2026-11-14T10:30:00.000Z',
  },
  {
    id: 'shop-prod-8',
    name: 'کیت حرفه‌ای آرایش و اصلاح خانگی حیوانات',
    description: 'مجموعه کامل گرومینگ خانگی شامل برس اسلیکر استیل، قیچی خمیده اصلاح، ناخن‌گیر ایمن و شانه جمع‌آوری موی مرده.',
    category: 'grooming',
    species: ['Dog', 'Cat'],
    brand: 'Wahl',
    price: 79.99,
    sale_price: 64.99,
    stock_quantity: 40,
    sku: 'WL-GROOM-008',
    weight_kg: 0.75,
    dimensions: '26x18x6 cm',
    images: ['/media/shop/grooming-kit.jpg'],
    state: 'All',
    city: 'Sydney',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: false,
    rating: 4.8,
    total_reviews: 4,
    total_sold: 51,
    created_at: '2026-11-13T15:15:00.000Z',
  },
  {
    id: 'shop-prod-9',
    name: 'قلاده ایمن گربه با قفل بازشونده و زنگوله',
    description: 'قلاده نایلونی سبک و نرم مجهز به سگک ایمنی بازشونده در فشار ناگهانی و زنگوله ملایم مناسب گربه‌های خانگی و حیاطی.',
    category: 'collars',
    species: ['Cat'],
    brand: 'Blueberry Pet',
    price: 14.99,
    sale_price: null,
    stock_quantity: 100,
    sku: 'BP-COL-009',
    weight_kg: 0.08,
    dimensions: '20-30x1 cm',
    images: ['/media/landing/cat-warm-02-960.webp'],
    state: 'All',
    city: 'Sydney',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: false,
    rating: 4.5,
    total_reviews: 3,
    total_sold: 95,
    created_at: '2026-11-12T08:45:00.000Z',
  },
  {
    id: 'shop-prod-10',
    name: 'تشویقی دندانی گربه با علف گربه (کت‌نیپ)',
    description: 'تشویقی ترد حاوی کلروفیل و کت‌نیپ طبیعی که به کاهش مکانیکی جرم دندان و ایجاد بوی مطبوع دهان گربه کمک می‌کند.',
    category: 'treats',
    species: ['Cat'],
    brand: 'Greenies',
    price: 18.99,
    sale_price: null,
    stock_quantity: 60,
    sku: 'GR-TRT-010',
    weight_kg: 0.28,
    dimensions: '18x12x6 cm',
    images: ['/media/landing/cat-warm-02-960.webp'],
    state: 'VIC',
    city: 'Melbourne',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: false,
    rating: 4.7,
    total_reviews: 4,
    total_sold: 71,
    created_at: '2026-11-11T17:00:00.000Z',
  },
  {
    id: 'shop-prod-11',
    name: 'تشویقی طبیعی سگ - نوار گوشت گوساله خشک',
    description: 'فیله گوشت خشک‌شده آرام‌پز تک‌پروتئینه بدون مواد نگهدارنده مصنوعی، غلات و سویا مناسب برای پاداش‌دهی در آموزش سگ.',
    category: 'treats',
    species: ['Dog'],
    brand: 'Zesty Paws',
    price: 24.99,
    sale_price: null,
    stock_quantity: 75,
    sku: 'ZP-TRT-011',
    weight_kg: 0.4,
    dimensions: '22x15x5 cm',
    images: ['/media/landing/dog-play-01-960.webp'],
    state: 'NSW',
    city: 'Sydney',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: false,
    rating: 4.8,
    total_reviews: 5,
    total_sold: 67,
    created_at: '2026-11-10T13:25:00.000Z',
  },
  {
    id: 'shop-prod-12',
    name: 'غذای خشک پریمیوم سگ - مرغ و برنج',
    description: 'خوراک خشک بالانس‌شده توسط دامپزشکان با پروتئین مرغ زود‌هضم، فیبرهای پری‌بیوتیک و اسیدهای چرب EPA/DHA برای سلامت گوارش و پوست.',
    category: 'food',
    species: ['Dog'],
    brand: 'Royal Canin',
    price: 89.99,
    sale_price: null,
    stock_quantity: 50,
    sku: 'RC-FOOD-012',
    weight_kg: 8.0,
    dimensions: '55x35x14 cm',
    images: ['/media/landing/dog-play-01-960.webp'],
    state: 'All',
    city: 'Sydney',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: false,
    rating: 4.9,
    total_reviews: 7,
    total_sold: 112,
    created_at: '2026-11-09T09:15:00.000Z',
  },
  {
    id: 'shop-prod-13',
    name: 'بند قلاده مقاوم شب‌نما سگ (۱.۸ متری)',
    description: 'بند کوهنوردی با دسته فومی نرم و نوار بازتابنده نور ۳۶۰ درجه همراه با قلاب قفل‌شونده چرخان برای پیاده‌روی ایمن در شب.',
    category: 'leashes',
    species: ['Dog'],
    brand: 'Ruffwear',
    price: 39.99,
    sale_price: 32.99,
    stock_quantity: 4,
    sku: 'RW-LSH-013',
    weight_kg: 0.35,
    dimensions: '180x2 cm',
    images: ['/media/landing/dog-play-01-960.webp'],
    state: 'NSW',
    city: 'Newcastle',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: false,
    rating: 4.8,
    total_reviews: 3,
    total_sold: 29,
    created_at: '2026-11-08T14:40:00.000Z',
  },
  {
    id: 'shop-prod-14',
    name: 'کاپشن و ژاکت پشمی چهارفصل سگ',
    description: 'رویه ضدآب تنفس‌پذیر با آستر فلیس گرم و شیار عبور بند قلاده مناسب برای پیاده‌روی در روزهای سرد و بارانی.',
    category: 'clothing',
    species: ['Dog'],
    brand: 'Kurgo',
    price: 54.99,
    sale_price: null,
    stock_quantity: 18,
    sku: 'KG-CLT-014',
    weight_kg: 0.45,
    dimensions: '42x30x4 cm',
    images: ['/media/landing/dog-play-01-960.webp'],
    state: 'VIC',
    city: 'Geelong',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: false,
    rating: 4.4,
    total_reviews: 2,
    total_sold: 15,
    created_at: '2026-11-07T11:00:00.000Z',
  },
  {
    id: 'shop-prod-15',
    name: 'باکس پارچه‌ای استاندارد پرواز سگ و گربه',
    description: 'ساک حمل استاندارد ایرلاین با توری تهویه سه‌طرفه، اسکلت نگهدارنده استیل، بند اتصال به کمربند خودرو و تشک قابل شست‌وشو.',
    category: 'carriers',
    species: ['Cat', 'Dog'],
    brand: 'Sherpa',
    price: 94.99,
    sale_price: 79.99,
    stock_quantity: 22,
    sku: 'SH-CAR-015',
    weight_kg: 1.8,
    dimensions: '45x28x28 cm',
    images: ['/media/landing/cat-warm-02-960.webp'],
    state: 'QLD',
    city: 'Gold Coast',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: true,
    rating: 4.7,
    total_reviews: 4,
    total_sold: 33,
    created_at: '2026-11-06T16:50:00.000Z',
  },
  {
    id: 'shop-prod-16',
    name: 'مکمل جویدنی مفاصل و لگن امگا',
    description: 'قرص جویدنی دامپزشکی حاوی گلوکزآمین، کندرویتین، MSM و عصاره صدف لب‌سبز برای پشتیبانی از غضروف و تحرک سگ‌ها و گربه‌ها.',
    category: 'health',
    species: ['Dog', 'Cat'],
    brand: 'Zesty Paws',
    price: 49.99,
    sale_price: null,
    stock_quantity: 35,
    sku: 'ZP-HLT-016',
    weight_kg: 0.5,
    dimensions: '11x11x14 cm',
    images: ['/media/shop/grooming-kit.jpg'],
    state: 'SA',
    city: 'Adelaide',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: false,
    rating: 4.9,
    total_reviews: 6,
    total_sold: 48,
    created_at: '2026-11-05T10:10:00.000Z',
  },
  {
    id: 'shop-prod-17',
    name: 'غذای پولکی بایو ماهی‌های گرمسیری',
    description: 'ترکیب مغذی با اسپیرولینا، کریل و کاروتنوئیدهای طبیعی با کمترین پسماند برای حفظ شفافیت آب و رنگ‌پذیری طبیعی ماهی‌ها.',
    category: 'other',
    species: ['Fish', 'Other'],
    brand: 'Fluval',
    price: 19.99,
    sale_price: null,
    stock_quantity: 0,
    sku: 'FL-OTH-017',
    weight_kg: 0.2,
    dimensions: '10x10x16 cm',
    images: ['/media/shop/aquarium-kit.jpg'],
    state: 'WA',
    city: 'Perth',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: false,
    rating: 4.6,
    total_reviews: 2,
    total_sold: 41,
    created_at: '2026-11-04T08:00:00.000Z',
  },
  {
    id: 'shop-prod-18',
    name: 'پک جویدنی و سرگرمی طبیعی خرگوش و جوندگان',
    description: 'ترکیب چوب سیب تصفیه‌شده، توپ‌های بافته‌شده از یونجه تیموتی و حلقه‌های بید بدون رنگ برای سایش طبیعی دندان‌های خرگوش و خوکچه هندی.',
    category: 'toys',
    species: ['Other', 'All'],
    brand: 'Oxbow',
    price: 27.99,
    sale_price: 21.99,
    stock_quantity: 32,
    sku: 'OX-TOY-018',
    weight_kg: 0.6,
    dimensions: '24x18x12 cm',
    images: ['/media/landing/rabbit-playful-04-960.webp'],
    state: 'All',
    city: 'Wollongong',
    seller_email: DEFAULT_SELLER_EMAIL,
    seller_name: 'فروشگاه کلینیک دامپزشکی مهرگان',
    is_active: true,
    is_featured: false,
    rating: 4.8,
    total_reviews: 3,
    total_sold: 24,
    created_at: '2026-11-03T12:15:00.000Z',
  },
];

export const SEED_SHOP_REVIEWS: ShopReview[] = [
  {
    id: 'rev-bird-1',
    reviewer_email: 'guardian1@mehreganpetclinic.ir',
    reviewer_name: 'سارا احمدی',
    reviewee_email: DEFAULT_SELLER_EMAIL,
    product_id: 'shop-prod-5',
    rating: 5,
    title: 'ساختار بسیار مستحکم و جابه‌جایی آسان',
    comment: 'عروس‌های هلندی من بلافاصله با قفس اخت شدند. رنگ کوره‌ای بسیار بادوام است، فاصله میله‌ها ایمن و سینی کشویی نظافت صبحگاهی را خیلی سریع کرده است.',
    images: ['/media/landing/birds-exotic-03-960.webp'],
    would_recommend: true,
    review_type: 'product',
    is_verified: true,
    seller_response: 'سپاسگزاریم خانم احمدی! خوشحالیم که پرندگان عزیزتان از زیستگاه جدیدشان لذت می‌برند.',
    seller_response_date: '2026-11-18T09:00:00.000Z',
    created_at: '2026-11-17T14:20:00.000Z',
  },
  {
    id: 'rev-bird-2',
    reviewer_email: 'guardian2@mehreganpetclinic.ir',
    reviewer_name: 'دانیال کریمی',
    reviewee_email: DEFAULT_SELLER_EMAIL,
    product_id: 'shop-prod-5',
    rating: 5,
    title: 'ارزش خرید فوق‌العاده برای طوطی‌های پرانرژی',
    comment: 'فضای کافی برای بال زدن دارد، هیچ لبه تیز یا جوش زبر ندارد و مونتاژ آن کمتر از ۲۵ دقیقه زمان برد.',
    images: [],
    would_recommend: true,
    review_type: 'product',
    is_verified: true,
    created_at: '2026-11-16T19:45:00.000Z',
  },
];

function buildLongGuideMarkdown(
  title: string,
  intro: string,
  sections: { heading: string; subheadings: { title: string; bullets: string[]; body: string }[]; quote?: string }[],
  conclusion: string
): string {
  const parts: string[] = [
    `# ${title}`,
    '',
    '## مقدمه',
    '',
    intro,
    '',
  ];

  sections.forEach((sec, idx) => {
    parts.push(`## ${sec.heading}`);
    parts.push('');
    sec.subheadings.forEach((sub) => {
      parts.push(`### ${sub.title}`);
      parts.push('');
      parts.push(sub.body);
      parts.push('');
      sub.bullets.forEach((b) =>
        parts.push(`- **${b.split(':')[0]}**${b.includes(':') ? ':' + b.split(':').slice(1).join(':') : ''}`)
      );
      parts.push('');
    });
    if (idx === 0 && sec.quote) {
      parts.push(`> ${sec.quote}`);
      parts.push('');
    }
  });

  parts.push('## جمع‌بندی');
  parts.push('');
  parts.push(conclusion);
  return parts.join('\n');
}

export const SEED_PET_GUIDES: PetGuide[] = [
  {
    id: 'guide-1',
    title: 'زبان بدن گربه‌ها: درک نشانه‌های دوست گربه‌سان شما',
    slug: 'cat-body-language-reading-your-feline-friend',
    species: 'Cat',
    category: 'behavior',
    excerpt: 'بیاموزید زاویه گوش‌ها، حالت دم، گشادشدن مردمک چشم و پلک‌زدن آرام چگونه احساس آرامش، کنجکاوی یا استرس گربه را پیش از چنگ‌زدن آشکار می‌کنند.',
    featured_image: '/media/landing/cat-warm-02-960.webp',
    author_name: 'دکتر امیلی واتسون',
    author_email: 'emily.watson@mehreganpetclinic.ir',
    reading_time_minutes: 12,
    tags: ['گربه', 'زبان بدن', 'رفتارشناسی', 'استرس', 'ارتباط'],
    difficulty_level: 'beginner',
    is_published: true,
    view_count: 142,
    save_count: 18,
    created_at: '2026-11-24T10:00:00.000Z',
    content: buildLongGuideMarkdown(
      'زبان بدن گربه‌ها: درک نشانه‌های دوست گربه‌سان شما',
      'گربه‌ها به‌جای صداهای بلند، پیوسته از طریق وضعیت بدن، زاویه گوش‌ها، کشش سبیل و حرکت دم با ما گفتگو می‌کنند. شناخت این علائم ظریف اعتماد را عمیق‌تر کرده و از واکنش‌های تدافعی هنگام بازی یا معاینه دامپزشکی جلوگیری می‌کند.',
      [
        {
          heading: 'وضعیت و حرکت دم گربه',
          quote: 'دم عمودی با خمیدگی ملایم شبیه علامت سؤال در نوک آن، یکی از گرم‌ترین خوشامدگویی‌ها در دنیای گربه‌هاست.',
          subheadings: [
            {
              title: 'دم آرام و صمیمی',
              body: 'وقتی گربه با دمی صاف و رو به بالا یا کمی خمیده به شما نزدیک می‌شود، احساس امنیت و آمادگی برای ارتباط اجتماعی دارد. لرزش خفیف پایه دم نشانه هیجان و خوشحالی است.',
              bullets: [
                'خم علامت سؤال: کنجکاوی دوستانه و آمادگی برای نوازش آرام سر',
                'پیچیدن دور ساق پا: علامت‌گذاری بویی به‌عنوان عضو خانواده مورد اعتماد',
                'ضربه ملایم هنگام استراحت: تفکر آرام بدون تنش فوری',
              ],
            },
            {
              title: 'تحریک بیش از حد و دم هشداردهنده',
              body: 'شلاق‌زدن سریع دم به طرفین یا پف‌کردن شدید موهای دم نشانه برانگیختگی بالا، کلافگی یا ترس است. توقف فوری نوازش به گربه فرصت آرام‌گرفتن می‌دهد.',
              bullets: [
                'تکان سریع نوک دم: هشدار اولیه رسیدن به مرز تحمل نوازش',
                'دم جمع‌شده زیر شکم: اضطراب، تردید یا تمایل به پنهان‌شدن از صدای بلند',
                'پف‌کردن کامل دم: تلاش دفاعی برای بزرگ‌تر نشان‌دادن جثه هنگام ترس',
              ],
            },
          ],
        },
        {
          heading: 'گوش‌ها، چشم‌ها و سبیل‌ها',
          subheadings: [
            {
              title: 'قطب‌نمای چهره گربه',
              body: 'چهره گربه طی چند ثانیه وضعیت هیجانی او را نشان می‌دهد. همواره گوش و چشم را با محیط اطراف بسنجید تا حالت بازی شکارچی را با ترس اشتباه نگیرید.',
              bullets: [
                'پلک‌زدن آرام: نشانه عمدی آرامش و محبت که می‌توانید با پلک آهسته پاسخ دهید',
                'گوش‌های صاف رو به جلو: توجه و اشتیاق به اسباب‌بازی یا تشویقی',
                'گوش‌های خوابیده به عقب: ترس یا تنش دفاعی نیازمند فضای آرام',
              ],
            },
            {
              title: 'جهت‌گیری سبیل‌ها',
              body: 'سبیل‌ها در حالت عادی کمی به طرفین باز هستند، در شکار یا بازی به جلو متمایل می‌شوند و در استرس شدید یا درد کاملاً به گونه‌ها می‌چسبند.',
              bullets: [
                'حالت رها روی گونه: آرامش پایه در محیط آشنا',
                'کشیده به جلو: تمرکز بالا روی میله پر یا پازل غذایی',
                'چسبیده به عقب: ناراحتی، درد یا هشدار تدافعی',
              ],
            },
          ],
        },
        {
          heading: 'احترام به رضایت گربه در لمس',
          subheadings: [
            {
              title: 'آزمون سه ثانیه‌ای نوازش',
              body: 'پشت دست خود را آرام نزدیک گونه گربه نگه دارید و پس از سه نوازش کوتاه مکث کنید. اگر سرش را دوباره به دست شما مالید ادامه دهید و اگر رو برگرداند اجازه استراحت بدهید.',
              bullets: [
                'نقاط محبوب: بن گوش‌ها، زیر چانه و گونه‌ها دارای غدد آرامش‌بخش بو هستند',
                'نقاط حساس: شکم و پنجه‌های عقب در بسیاری از گربه‌ها واکنش دفاعی ایجاد می‌کنند',
              ],
            },
          ],
        },
      ],
      'نگاه‌کردن به گوش، چشم، دم و تنفس گربه به‌صورت یک مجموعه واحد، زندگی روزمره را آرام‌تر و همکاری در کلینیک را بسیار ساده‌تر می‌کند.'
    ),
  },
  {
    id: 'guide-2',
    title: 'آموزش پیشرفته سگ: فراتر از فرمان‌های پایه',
    slug: 'advanced-dog-training-beyond-basic-commands',
    species: 'Dog',
    category: 'training',
    excerpt: 'ایجاد فراخوانی مطمئن بدون قلاده، ماندن در مکان وسط عوامل حواس‌پرتی محیطی و کنترل هیجان آرام با شرطی‌سازی مثبت ساختارمند.',
    featured_image: '/media/landing/dog-play-01-960.webp',
    author_name: 'مارک تامپسون',
    author_email: 'mark.thompson@mehreganpetclinic.ir',
    reading_time_minutes: 15,
    tags: ['سگ', 'آموزش پیشرفته', 'فراخوانی', 'کنترل تکانه', 'اطاعت'],
    difficulty_level: 'advanced',
    is_published: true,
    view_count: 118,
    save_count: 15,
    created_at: '2026-11-23T15:30:00.000Z',
    content: buildLongGuideMarkdown(
      'آموزش پیشرفته سگ: فراتر از فرمان‌های پایه',
      'اجرای فرمان بشین و بخواب در اتاق ساکت تنها نقطه شروع است. اطاعت قابل اتکا در دنیای واقعی نیازمند تمرین تدریجی روی فاصله، مدت زمان و حواس‌پرتی با علامت‌گذاری دقیق پاداش است.',
      [
        {
          heading: 'مثلث تثبیت آموزش (فاصله، زمان، حواس‌پرتی)',
          quote: 'هرگز فاصله، مدت زمان و عامل حواس‌پرتی را هم‌زمان افزایش ندهید؛ یک متغیر را بالا ببرید و دو متغیر دیگر را آسان نگه دارید.',
          subheadings: [
            {
              title: 'پیشرفت گام‌به‌گام',
              body: 'سگ‌ها رفتارها را به‌صورت خودکار از فرش اتاق به پارک شلوغ تعمیم نمی‌دهند. هر مهارت را به مراحل کوچک تقسیم کنید تا نرخ موفقیت حداقل ۸۰ درصد بماند.',
              bullets: [
                'فاصله: ابتدا یک قدم عقب بروید و به تدریج به ۵ تا ۱۰ متر برسید',
                'مدت زمان: انتظار ساکت را از ۳ ثانیه به ۶۰ ثانیه با تشویق آرام برسانید',
                'حواس‌پرتی: ابتدا با اسباب‌بازی کم‌جاذبه شروع کنید سپس محیط پارک را وارد کنید',
              ],
            },
          ],
        },
        {
          heading: 'فراخوانی اضطراری و بازگشت مطمئن',
          subheadings: [
            {
              title: 'ارزشمندتر کردن بازگشت از محیط',
              body: 'یک سوت اختصاصی یا واژه شاد را منحصراً برای جوایز فوق‌العاده مثل سینه مرغ پخته گرم یا بازی طناب نگه دارید.',
              bullets: [
                'قانون بدون تنبیه: هرگز پس از دیر آمدن، سگ را سرزنش نکنید',
                'بازگشت به بازی: پس از پاداش و لمس آرام قلاده دوباره اجازه کشف و بوکشیدن بدهید',
                'بند بلند تمرینی: در فضای باز با بند ۱۰ متری تمرین کنید تا عادت کامل تثبیت شود',
              ],
            },
          ],
        },
        {
          heading: 'آرامش و استقرار روی زیرانداز',
          subheadings: [
            {
              title: 'تبدیل جایگاه به کلید خاموشی هیجان',
              body: 'آموزش استراحت روی تخت یا مت به سگ کمک می‌کند در سالن انتظار کلینیک، زنگ در یا کافه آرام بماند.',
              bullets: [
                'دقت علامت‌گذاری: زمانی پاداش دهید که چانه پایین و لگن رها باشد نه هنگام خیره شدن عصبی',
                'ثبات فرمان رهاسازی: با فرمان «آزاد» مشخص کنید وظیفه چه زمانی به پایان می‌رسد',
              ],
            },
          ],
        },
      ],
      'اطاعت پیشرفته بر پایه شفافیت، زمان‌بندی درست و اعتماد بنا می‌شود. جلسات کوتاه و متمرکز با پاداش باارزش، موقعیت‌های شلوغ را به موفقیت مشترک تبدیل می‌کند.'
    ),
  },
  {
    id: 'guide-3',
    title: 'مراقبت از دندان سگ: راهنمای جامع سلامت دهان',
    slug: 'dog-dental-care-complete-guide',
    species: 'Dog',
    category: 'health',
    excerpt: 'پیشگیری از بیماری‌های دردناک لثه، بوی بد دهان و التهاب سیستمیک با برنامه مسواک روزانه و بررسی‌های دوره‌ای مورد تایید دامپزشک.',
    featured_image: '/media/shop/grooming-kit.jpg',
    author_name: 'دکتر پاتریشیا کولمن',
    reading_time_minutes: 14,
    tags: ['سگ', 'دندانپزشکی', 'مسواک', 'سلامت دهان', 'پیشگیری'],
    difficulty_level: 'beginner',
    is_published: true,
    view_count: 96,
    save_count: 14,
    created_at: '2026-11-22T09:15:00.000Z',
    content: buildLongGuideMarkdown(
      'مراقبت از دندان سگ: راهنمای جامع سلامت دهان',
      'بیش از ۷۰ درصد سگ‌ها تا سن سه‌سالگی نشانه‌های اولیه التهاب لثه را تجربه می‌کنند. پلاک میکروبی طی ۴۸ تا ۷۲ ساعت به جرم سخت تبدیل می‌شود و رعایت بهداشت دهان در خانه تاثیر مستقیمی بر طول عمر دارد.',
      [
        {
          heading: 'ساختن عادت مسواک بدون استرس',
          quote: 'هرگز از خمیردندان انسانی برای سگ استفاده نکنید؛ فلوراید و زایلیتول هنگام بلع برای سگ سمی هستند.',
          subheadings: [
            {
              title: 'حساسیت‌زدایی تدریجی طی چهار هفته',
              body: 'ابتدا خمیردندان آنزیمی مخصوص سگ با طعم مرغ را به‌عنوان تشویقی معرفی کنید و سپس به آرامی لثه‌ها و دندان‌ها را لمس کنید.',
              bullets: [
                'هفته اول: اجازه دهید سگ روزانه خمیردندان را از روی نوک انگشت تمیز شما بلیسد',
                'هفته دوم: لب بالا را در ناحیه دندان‌های کناری به مدت ۵ ثانیه آرام بالا ببرید',
                'هفته سوم: سطح بیرونی دندان‌های نیش و آسیاب را با زاویه ۴۵ درجه مسواک بزنید',
              ],
            },
          ],
        },
        {
          heading: 'علائم هشدار و جویدنی‌های تاییدشده',
          subheadings: [
            {
              title: 'چه زمانی معاینه تخصصی لازم است',
              body: 'سگ‌ها درد مزمن دندان را بسیار خوب پنهان می‌کنند. هر هفته لثه را از نظر قرمزی، خونریزی، شکستگی یا ترجیح غذای نرم بررسی کنید.',
              bullets: [
                'خط قرمز کنار لثه: نشانه اولیه ژنژیویت که با مسواک و جرم‌گیری قابل درمان است',
                'هشدار اجسام خیلی سخت: از دادن سم، استخوان پخته یا سنگ که دندان را می‌شکنند پرهیز کنید',
                'جویدنی‌های استاندارد: محصولاتی را برگزینید که با مهر دامپزشکی سرعت تشکیل پلاک را کم می‌کنند',
              ],
            },
          ],
        },
      ],
      'فقط ۳۰ ثانیه مسواک ملایم در بیشتر شب‌ها دندان‌ها را نجات می‌دهد، از آبسه ریشه جلوگیری می‌کند و فشار روی قلب و کلیه‌ها را کاهش می‌دهد.'
    ),
  },
  {
    id: 'guide-4',
    title: 'آماده‌سازی خانه برای ورود توله‌سگ جدید',
    slug: 'preparing-your-home-for-a-new-puppy',
    species: 'Dog',
    category: 'care',
    excerpt: 'راهنمای ضروری ایمن‌سازی خانه و تهیه لوازم مورد نیاز پیش از آوردن عضو پشمالوی جدید خانواده.',
    featured_image: '/media/landing/dog-play-01-960.webp',
    author_name: 'جسیکا هارپر',
    reading_time_minutes: 15,
    tags: ['توله‌سگ', 'آماده‌سازی', 'لوازم ضروری', 'ایمنی', 'پت جدید'],
    difficulty_level: 'beginner',
    is_published: true,
    view_count: 184,
    save_count: 27,
    created_at: '2026-11-21T11:00:00.000Z',
    content: `# آماده‌سازی خانه برای ورود توله‌سگ جدید

## مقدمه

آوردن یک توله‌سگ به خانه تجربه‌ای هیجان‌انگیز است! آماده‌سازی درست پیش از ورود، گذار آرام‌تری رقم می‌زند و از بسیاری از مشکلات رفتاری و حوادث پیشگیری می‌کند.

## پیش از رسیدن توله‌سگ

**۲ تا ۳ هفته قبل:**
- تحقیق و خرید لوازم ضروری و غذای مناسب سن
- ایمن‌سازی کامل فضاهای خانه (Puppy-Proofing)
- انتخاب کلینیک دامپزشکی و هماهنگی برنامه واکسیناسیون
- برنامه‌ریزی مرخصی یا حضور یکی از اعضای خانواده در روزهای نخست

**روز ورود:**
- فراهم‌کردن یک روز آرام و بدون شلوغی
- آماده‌بودن جای خواب، آب تازه و محل دستشویی
- هماهنگی تمام اعضای خانواده با قوانین واحد

## لوازم ضروری

- ظرف غذای استیل ضدزنگ یا سرامیکی (پرهیز از پلاستیک)
- پارک یا قفس آموزشی با ابعاد مناسب برای ایستادن و چرخیدن
- محلول پاک‌کننده آنزیمی برای از بین‌بردن بوی خطاهای ادرار
- قلاده قابل تنظیم همراه با پلاک مشخصات و شماره تماس
- بند پیاده‌روی ۱.۵ تا ۱.۸ متری
- اسباب‌بازی جویدنی، پازل غذایی و مت بوکشیدن
- شامپوی مخصوص توله، برس نرم، ناخن‌گیر و مسواک پت

## ایمن‌سازی خانه در سطح دید توله‌سگ

در ارتفاع دید توله‌سگ بنشینید و خطرات احتمالی را برطرف کنید:
- سیم‌های برق و شارژرها
- اشیای کوچک قابل بلع (سکه، باتری، کش مو، جوراب)
- گیاهان و خوراکی‌های سمی (شکلات، انگور، کشمش، پیاز، سیر، زایلیتول)
- داروها و شوینده‌های خانگی (نگهداری در کابینت قفل‌دار)

> توله‌سگ را مطلقاً وارد پارکینگ یا انباری نکنید؛ ضدیخ خودرو حتی به مقدار بسیار ناچیز کشنده است.

### آشپزخانه

سطل زباله را دردار و محکم نگه دارید و دستمال‌های آشپزخانه را دور از دسترس بگذارید.

### اتاق نشیمن

سیم‌ها را مخفی کنید، پایه‌های مبل چوبی را محافظت نمایید و گلدان‌ها را روی طبقات بلند قرار دهید.

### حیاط

شکاف‌های نرده و دروازه را بررسی کنید و هرگونه کود، سم باغچه و گیاه سمی را جمع‌آوری نمایید.

## چیدمان فضای اختصاصی توله

یک محدوده امن با آب تازه، اسباب‌بازی، تشک خواب و پد یا فضای دستشویی مشخص بسازید. وعده‌های غذایی را داخل قفس یا پارک بدهید تا حس مثبت و امنیت شکل بگیرد و هرگز از آن برای تنبیه استفاده نکنید.

## هماهنگی اعضای خانواده

پیش از ورود درباره قوانین خانه (اجازه ورود به مبل یا اتاق خواب) تصمیم بگیرید، وظیفه تغذیه و دستشویی را تقسیم کنید و به کودکان بیاموزید هنگام خواب مزاحم توله نشوند.

## روز اول و هفته نخست

بلافاصله هنگام ورود، توله‌سگ را به محل دستشویی ببرید، آشنایی با اعضای خانه را آرام نگه دارید و یک روتین منظم شامل غذا، دستشویی، بازی کوتاه، چرت‌های کافی و آموزش ملایم بسازید.

## اشتباهات رایج که باید پرهیز کرد

- خسته‌کردن توله با دعوت مهمانان زیاد در روزهای اول
- آزادی کامل در تمام خانه پیش از یادگیری قوانین دستشویی
- قوانین متناقض بین اعضای خانواده
- تنبیه‌کردن خطاها به‌جای تشویق دستشویی در محل درست

## جمع‌بندی

آماده‌سازی صحیح خانه، ورود توله‌سگ را ایمن‌تر و لذت‌بخش‌تر می‌کند. با فراهم‌کردن محیط، تجهیزات و برنامه روزانه قبل از ورود، هفته‌های نخست برای همه بسیار آسان‌تر سپری خواهد شد.`,
  },
  {
    id: 'guide-5',
    title: 'چکاپ سلامت سگ: در معاینه دامپزشکی چه می‌گذرد؟',
    slug: 'dog-health-checkup-what-to-expect',
    species: 'Dog',
    category: 'health',
    excerpt: 'با تمام مراحل معاینه بالینی از پوزه تا دم، زمان‌بندی یادآور واکسن‌ها و آزمایش‌های پایه خون و انگل‌زدایی آشنا شوید.',
    featured_image: '/media/landing/dog-play-01-960.webp',
    author_name: 'دکتر امین بیاتی',
    reading_time_minutes: 10,
    tags: ['سگ', 'معاینه دامپزشکی', 'چکاپ', 'واکسیناسیون', 'سلامت'],
    difficulty_level: 'beginner',
    is_published: true,
    view_count: 85,
    save_count: 11,
    created_at: '2026-11-20T14:00:00.000Z',
    content: buildLongGuideMarkdown(
      'چکاپ سلامت سگ: در معاینه دامپزشکی چه می‌گذرد؟',
      'معاینات پیشگیرانه سالانه یا شش‌ماهه، سوفل‌های خفیف قلبی، خشکی اولیه مفاصل یا تغییرات متابولیک را ماه‌ها پیش از بروز علائم در خانه شناسایی می‌کنند.',
      [
        {
          heading: 'معاینه بالینی کامل از سر تا دم',
          quote: 'ثبت دقیق وزن در هر مراجعه اغلب نخستین سرنخ تغییرات غدد درون‌ریز یا کلیه را نشان می‌دهد.',
          subheadings: [
            {
              title: 'بررسی سر، قلب، ریه و شکم',
              body: 'دامپزشک به‌ترتیب رنگ مخاط دهان، مجرای گوش، شفافیت چشم، غدد لنفاوی، ریتم قلب، صدای ریه و اندام‌های شکمی را لمس و ارزیابی می‌کند.',
              bullets: [
                'سمع قلب و ریه: تشخیص زودهنگام آریتمی یا سوفل‌های خفیف',
                'امتیاز وضعیت بدنی: بررسی چربی دنده و کمر در مقیاس ۱ تا ۹',
                'دامنه حرکت مفاصل: معاینه لگن، زانو و ستون فقرات از نظر درد پنهان',
              ],
            },
          ],
        },
        {
          heading: 'آزمایش‌های تشخیصی و کنترل انگل',
          subheadings: [
            {
              title: 'پایش آزمایشگاهی و یادآورها',
              body: 'آزمایش سالانه مدفوع، تست کرم قلب و پنل خون پایه در سگ‌های مسن تصویری روشن از وضعیت سلامت داخلی سگ ثبت می‌کند.',
              bullets: [
                'همراه‌داشتن نمونه تازه مدفوع: شناسایی انگل‌های میکروسکوپی نظیر ژیاردیا و آسکاریس',
                'یادداشت تغییرات خانگی: هرگونه تغییر در مصرف آب، اشتها یا کیفیت مو را پیش از ویزیت ثبت کنید',
              ],
            },
          ],
        },
      ],
      'حضور در کلینیک با یادداشت سؤالات، نام غذای مصرفی و شرح تغییرات رفتاری، ارزش هر ویزیت سلامتی را دوچندان می‌کند.'
    ),
  },
  {
    id: 'guide-6',
    title: 'نیازهای حرکتی و ورزشی سگ: راهنمای بر اساس نژاد و سن',
    slug: 'dog-exercise-requirements-breed-specific',
    species: 'Dog',
    category: 'care',
    excerpt: 'تنظیم فعالیت بدنی ایمن و غنی‌سازی ذهنی متناسب با سن، گروه نژادی، آناتومی پوزه‌کوتاه و مفاصل در حال رشد توله‌سگ.',
    featured_image: '/media/landing/dog-play-01-960.webp',
    author_name: 'لیام کارتر',
    reading_time_minutes: 11,
    tags: ['سگ', 'ورزش', 'تخلیه انرژی', 'نژادها', 'مفاصل'],
    difficulty_level: 'beginner',
    is_published: true,
    view_count: 74,
    save_count: 9,
    created_at: '2026-11-19T12:00:00.000Z',
    content: buildLongGuideMarkdown(
      'نیازهای حرکتی و ورزشی سگ: راهنمای بر اساس نژاد و سن',
      'همه سگ‌ها به دویدن ۱۰ کیلومتری نیاز ندارند و تحرک بیش از حد در نژادهای غول‌پیکر در حال رشد یا نژادهای پوزه‌کوتاه می‌تواند به صفحات رشد استخوانی یا تنفس آسیب بزند.',
      [
        {
          heading: 'تطبیق ورزش با پیشینه نژادی',
          quote: 'بیست دقیقه بازی بوکشیدن و حل پازل اغلب به اندازه یک ساعت پیاده‌روی تند انرژی ذهنی سگ را تخلیه می‌کند.',
          subheadings: [
            {
              title: 'نژادهای گله‌دار، شکاری و آپارتمانی',
              body: 'سگ‌های کار و شکاری از ترکیب حل مسئله و دویدن کنترل‌شده لذت می‌برند، در حالی که نژادهای براکی‌سفالیک با قدم‌زدن آرام در ساعات خنک‌تر روز سرحال‌ترند.',
              bullets: [
                'نژادهای گله‌دار و شکاری: ۶۰ تا ۹۰ دقیقه ترکیب بازی توپ، ردیابی بو و پیاده‌روی',
                'نژادهای پوزه‌کوتاه: پیاده‌روی کوتاه در هوای خنک با توقف مکرر و آب کافی',
                'توله‌سگ‌های در حال رشد: بازی کنترل‌شده روی چمن نرم برای محافظت از صفحات رشد مفاصل',
              ],
            },
          ],
        },
        {
          heading: 'ایمنی گرما و ورزش ذهنی',
          subheadings: [
            {
              title: 'محافظت از پنجه‌ها و پیشگیری از گرمازدگی',
              body: 'پیش از پیاده‌روی ظهر، دمای آسفالت را با پشت دست به مدت ۷ ثانیه تست کنید و در روزهای بارانی پازل‌های غذایی را جایگزین کنید.',
              bullets: [
                'پیاده‌روی بوکشیدن: اجازه دهید سگ با ریتم طبیعی خودش بوهای محیط را بررسی کند',
                'سگ‌های مسن: جایگزین‌کردن پرش‌های سنگین با شنا یا مسیرهای هموار',
              ],
            },
          ],
        },
      ],
      'ترکیب حرکت فیزیکی متناسب با بوکشیدن و بازی فکری، عضلات را قوی و رفتارهای تخریبی ناشی از حوصله‌سررفتن را کنترل می‌کند.'
    ),
  },
  {
    id: 'guide-7',
    title: 'اجتماعی‌سازی سگ: ساخت اعتمادبه‌نفس و رفتار آرام',
    slug: 'dog-socialization-building-confidence',
    species: 'Dog',
    category: 'training',
    excerpt: 'چگونه توله‌سگ و سگ بالغ را با افراد، صداها، سطوح مختلف و سگ‌های آرام به‌صورت ایمن و بدون فشار آشنا کنیم.',
    featured_image: '/media/landing/dog-play-01-960.webp',
    author_name: 'هانا رید',
    reading_time_minutes: 13,
    tags: ['سگ', 'اجتماعی‌سازی', 'اعتمادبه‌نفس', 'توله‌سگ', 'واکنش‌پذیری'],
    difficulty_level: 'intermediate',
    is_published: true,
    view_count: 89,
    save_count: 13,
    created_at: '2026-11-18T10:30:00.000Z',
    content: buildLongGuideMarkdown(
      'اجتماعی‌سازی سگ: ساخت اعتمادبه‌نفس و رفتار آرام',
      'اجتماعی‌سازی واقعی به معنای رهاکردن سگ در پارک شلوغ نیست؛ بلکه آشناکردن تدریجی با مناظر، صداها و سطوح تازه در فاصله امن همراه با پاداش آرامش‌بخش است.',
      [
        {
          heading: 'پنجره طلایی یادگیری و ادامه مسیر',
          quote: 'یک تجربه مثبت و سنجیده ارزشمندتر از ده سلام‌و‌احوالپرسی عجولانه است که در آن سگ احساس گیر‌افتادن کند.',
          subheadings: [
            {
              title: 'تماشای دنیا بدون فشار',
              body: 'روی نیمکت پارک ساکت بنشینید و صرفاً برای نگاه‌کردن آرام سگ به کالسکه، دوچرخه، چتر یا عابران دور بدون پارس یا جهش، تشویقی بدهید.',
              bullets: [
                'حفظ حریم راحتی: اگر سگ خشک شد یا تشویقی را رد کرد فوراً فاصله را بیشتر کنید',
                'تنوع سطوح: راه‌رفتن آرام روی چمن، سنگ‌فرش، کفپوش لاستیکی و شن را تمرین کنید',
                'بی‌تفاوتی آرام: هدف همزیستی آرام در کنار سایر سگ‌هاست نه سلام به تک‌تک آن‌ها',
              ],
            },
          ],
        },
        {
          heading: 'آمادگی برای معاینه و آرایش',
          subheadings: [
            {
              title: 'پایه‌گذاری همکاری در معاینه',
              body: 'لمس آرام پنجه‌ها، نگاه به داخل گوش و پیچیدن حوله همراه با تشویقی را در خانه تمرین کنید تا ویزیت کلینیک قابل پیش‌بینی باشد.',
              bullets: [
                'جلسات کوتاه: ۱۰ تا ۱۵ دقیقه تجربه مثبت بسیار بهتر از دو ساعت حضور خسته‌کننده است',
                'حمایت از سگ خجالتی: مودبانه اجازه ندهید غریبه‌ها به‌اجبار به سگ مضطرب دست بزنند',
              ],
            },
          ],
        },
      ],
      'اجتماعی‌سازی آگاهانه و بدون شتاب سگ‌هایی متعادل تربیت می‌کند که با کنجکاوی آرام به جای ترس با محیط روبه‌رو می‌شوند.'
    ),
  },
  {
    id: 'guide-8',
    title: 'درک تغذیه سگ: راهنمای کامل خوراک و جیره',
    slug: 'understanding-dog-nutrition-complete-feeding-guide',
    species: 'Dog',
    category: 'nutrition',
    excerpt: 'تحلیل کیفیت پروتئین، استانداردهای سنی، وزن‌کشی دقیق وعده‌ها و فهرست مواد خوراکی ممنوع و سمی در آشپزخانه.',
    featured_image: '/media/shop/pet-bowls.jpg',
    author_name: 'دکتر نینا پاتل',
    reading_time_minutes: 14,
    tags: ['سگ', 'تغذیه', 'رژیم غذایی', 'غذای خشک', 'برنامه تغذیه'],
    difficulty_level: 'intermediate',
    is_published: true,
    view_count: 109,
    save_count: 16,
    created_at: '2026-11-17T08:40:00.000Z',
    content: buildLongGuideMarkdown(
      'درک تغذیه سگ: راهنمای کامل خوراک و جیره',
      'تغذیه متعادل سوخت سیستم ایمنی، درخشندگی پوشش مو، سلامت مدفوع و حفظ وزن ایده‌آل مفاصل از دوران تولگی تا سالمندی است.',
      [
        {
          heading: 'خواندن برچسب غذایی فراتر از تبلیغات روی بسته',
          quote: 'به جای اعتماد صرف به تصاویر روی بسته، جدول ترکیبات و استاندارد کامل سنی پشت بسته را بررسی کنید.',
          subheadings: [
            {
              title: 'درشت‌مغذی‌ها و آبرسانی',
              body: 'سگ‌ها به اسیدهای آمینه قابل جذب، اسیدهای چرب امگا ۳ و ۶، فیبرهای قابل هضم و نسبت دقیق کلسیم و فسفر متناسب با سن نیاز دارند.',
              bullets: [
                'توله‌سگ‌های نژاد بزرگ: نیازمند نسبت کنترل‌شده کلسیم و فسفر برای رشد سالم استخوان',
                'وزن‌کشی دقیق وعده: به‌جای پیمانه‌های چشمی پر، از ترازوی آشپزخانه بر حسب گرم استفاده کنید',
                'قانون ۱۰ درصد تشویقی: خوراکی‌های جایزه نباید بیش از ۱۰٪ کالری روزانه باشند',
              ],
            },
          ],
        },
        {
          heading: 'تغییر تدریجی غذا و خوراکی‌های خطرناک',
          subheadings: [
            {
              title: 'پروتکل ۷ روزه تعویض خوراک',
              body: 'طی هفت روز به تدریج درصد غذای جدید را افزایش دهید تا فلور میکروبی روده فرصت سازگاری بیابد و اسهال ایجاد نشود.',
              bullets: [
                'ممنوعیت مطلق: انگور، کشمش، زایلیتول، پیاز، سیر، شکلات و آجیل ماکادمیا',
                'آب تازه و ظرف تمیز: ظرف آب استیل را روزانه بشویید تا بیوفیلم باکتریایی شکل نگیرد',
              ],
            },
          ],
        },
      ],
      'سنجش دقیق جیره، دسترسی همیشگی به آب پاکیزه و تغذیه علمی زیربنای شادابی و طول عمر سگ است.'
    ),
  },
  {
    id: 'guide-9',
    title: 'راهنمای مراقبت از بچه‌گربه: ضروریات سال اول',
    slug: 'kitten-care-guide-first-year-essentials',
    species: 'Cat',
    category: 'care',
    excerpt: 'چک‌لیست گام‌به‌گام شامل آماده‌سازی ظرف خاک، جدول واکسیناسیون، اجتماعی‌سازی ایمن، زمان عقیم‌سازی و تغذیه رشد.',
    featured_image: '/media/landing/cat-warm-02-960.webp',
    author_name: 'دکتر امیلی واتسون',
    reading_time_minutes: 13,
    tags: ['بچه‌گربه', 'گربه', 'سال اول', 'آموزش خاک', 'واکسن'],
    difficulty_level: 'beginner',
    is_published: true,
    view_count: 131,
    save_count: 19,
    created_at: '2026-11-16T15:00:00.000Z',
    content: buildLongGuideMarkdown(
      'راهنمای مراقبت از بچه‌گربه: ضروریات سال اول',
      'دوازده ماه نخست زندگی بچه‌گربه دورانی فشرده از رشد عصبی، رویش دندان‌ها، تکامل ایمنی و شکل‌گیری عادات همیشگی است.',
      [
        {
          heading: 'چیدمان اتاق پایه ایمن',
          quote: 'قانون ظرف خاک: یک ظرف به ازای هر گربه به‌علاوه یک ظرف اضافه، در فاصله مناسب از ظرف غذا و وسایل پرصدا.',
          subheadings: [
            {
              title: 'شروع در یک اتاق آرام برای جلوگیری از ترس',
              body: 'ابتدا یک اتاق دنج با ظرف خاک کم‌لبه بدون اسانس، ظروف سرامیکی پهن، اسکرچر محکم و پناهگاه گرم آماده کنید.',
              bullets: [
                'وعده‌های مکرر و کم‌حجم: بچه‌گربه‌های زیر ۶ ماه به ۳ تا ۴ وعده روزانه نیاز دارند',
                'دست شما اسباب‌بازی نیست: گازگرفتن را همواره به عروسک یا میله بازی هدایت کنید',
                'دوستی با باکس حمل: درِ باکس را با تشک نرم داخل خانه باز بگذارید تا فضای آشنا شود',
              ],
            },
          ],
        },
        {
          heading: 'زمان‌بندی واکسیناسیون و دندان',
          subheadings: [
            {
              title: 'پنجره‌های مهم دامپزشکی',
              body: 'تزریق یادآورهای سه‌گانه گربه هر ۳ تا ۴ هفته تا سن ۱۶ هفتگی با کاهش ایمنی مادری، ایمنی بچه‌گربه را کامل می‌کند.',
              bullets: [
                'ضدانگل منظم: برنامه ماهانه ضدانگل داخلی و خارجی طبق نظر دامپزشک',
                'ریزش دندان شیری: دندان‌های شیری به‌طور طبیعی بین ۴ تا ۶ ماهگی می‌افتند',
              ],
            },
          ],
        },
      ],
      'ساختار ملایم و مراقبت دقیق در سال اول، گربه‌های بالغی اجتماعی، منظم در استفاده از خاک و سالم می‌سازد.'
    ),
  },
  {
    id: 'guide-10',
    title: 'راهنمای کامل آرایش و نظافت گربه در خانه',
    slug: 'complete-cat-grooming-guide',
    species: 'Cat',
    category: 'grooming',
    excerpt: 'مهارت پیشگیری از گره‌خوردن مو، کوتاه‌کردن ایمن ناخن، شانه‌زدن نژادهای موبلند و تشخیص زمانی که گلوله‌های مو نشانه بیماری‌اند.',
    featured_image: '/media/shop/grooming-kit.jpg',
    author_name: 'کلر مونتگومری',
    reading_time_minutes: 10,
    tags: ['گربه', 'آرایش و نظافت', 'شانه‌کشی', 'کوتاهی ناخن', 'پوست و مو'],
    difficulty_level: 'beginner',
    is_published: true,
    view_count: 78,
    save_count: 8,
    created_at: '2026-11-15T10:15:00.000Z',
    content: buildLongGuideMarkdown(
      'راهنمای کامل آرایش و نظافت گربه در خانه',
      'حتی گربه‌هایی که مرتب خودشان را لیس می‌زنند از شانه‌کشی و اصلاح ناخن سود می‌برند—به‌خصوص نژادهای موبلند مانند پرشین و رگدال یا گربه‌های مسن.',
      [
        {
          heading: 'انتخاب ابزار متناسب با نوع پوشش مو',
          quote: 'هرگز گره چسبیده به پوست گربه را با قیچی تیز نبرید؛ پوست گربه بسیار نازک است و به‌سرعت زخمی می‌شود.',
          subheadings: [
            {
              title: 'موی کوتاه در برابر موی بلند',
              body: 'دستکش لاستیکی موهای شل موکوتاه‌ها را به نرمی جمع می‌کند، در حالی که شانه استیل دندانه‌درشت گره‌های زیر بغل مو‌بلندها را باز می‌کند.',
              bullets: [
                'جهت شانه‌زدن: آرام در جهت خواب مو در جلسات کوتاه ۲ دقیقه‌ای پیش بروید',
                'اصلاح ناخن: با فشار ملایم به پنجه، فقط بخش شفاف و خمیده نوک ناخن را بچینید',
                'نظافت چشم و چانه: لکه‌های اشک را با پنبه مرطوب ولرم به آرامی پاک کنید',
              ],
            },
          ],
        },
        {
          heading: 'نشانه‌های سلامت از روی پوست و مو',
          subheadings: [
            {
              title: 'پوست کدر یا شوره چه می‌گوید',
              body: 'ایجاد شوره روی کمر یا چرب‌شدن مو اغلب نشان می‌دهد گربه به دلیل خشکی مفصل یا اضافه وزن نمی‌تواند به خوبی پشتش را تمیز کند.',
              bullets: [
                'حمام نادر: اکثر گربه‌های خانگی سالم به ندرت به شست‌وشوی کامل با آب نیاز دارند',
                'کاهش گلوله مویی: شانه‌کشی منظم حجم موی بلعیده‌شده را به شدت کاهش می‌دهد',
              ],
            },
          ],
        },
      ],
      'مراسم کوتاه و همراه‌با‌تشویقی نظافت، پوست را سالم نگه می‌دارد، توده‌های پوستی را زود آشکار می‌کند و از خراشیده‌شدن مبلمان جلوگیری می‌نماید.'
    ),
  },
  {
    id: 'guide-11',
    title: 'اصول آموزش گربه: بله، گربه هم آموزش‌پذیر است!',
    slug: 'cat-training-basics',
    species: 'Cat',
    category: 'training',
    excerpt: 'استفاده از کلیکر، چوب هدف و تشویقی‌های پوره برای آموزش ورود داوطلبانه به باکس، همکاری هنگام دارو و پیاده‌روی با هارنس.',
    featured_image: '/media/landing/cat-warm-02-960.webp',
    author_name: 'دکتر امیلی واتسون',
    reading_time_minutes: 9,
    tags: ['گربه', 'کلیکر', 'آموزش گربه', 'باکس حمل'],
    difficulty_level: 'intermediate',
    is_published: true,
    view_count: 68,
    save_count: 10,
    created_at: '2026-11-14T16:45:00.000Z',
    content: buildLongGuideMarkdown(
      'اصول آموزش گربه: بله، گربه هم آموزش‌پذیر است!',
      'گربه‌ها یادگیرندگان هوشمندی هستند که رفتارهای دارای پیامد خوشایند را تکرار می‌کنند. آموزش با کلیکر از همین هوش برای کاهش استرس ویزیت و تقویت رابطه استفاده می‌کند.',
      [
        {
          heading: 'معرفی علامت کلیکر و زمان‌بندی دقیق',
          quote: 'جلسات آموزش گربه را زیر سه دقیقه تمام کنید و همیشه پیش از خستگی گربه با یک موفقیت جلسه را ببندید.',
          subheadings: [
            {
              title: 'پاداش‌های کوچک و سریع',
              body: 'از کلیک آرام خودکار یا صدای ملایم زبان بلافاصله قبل از دادن تکه کوچک مرغ خشک یخ‌زده یا تشویقی پوره استفاده کنید.',
              bullets: [
                'لمس نوک هدف: لمس سر قاشق چوبی با بینی را تشویق کرده و به تدریج به ترازو یا باکس هدایت کنید',
                'انتظار روی مت: نشستن روی یک مت مشخص هنگام آماده‌سازی غذا را آموزش دهید',
              ],
            },
          ],
        },
        {
          heading: 'مزایای واقعی در مراقبت پزشکی',
          subheadings: [
            {
              title: 'ورود آرام به باکس و کوتاه‌کردن ناخن',
              body: 'گربه‌هایی که داوطلبانه با فرمان داخل باکس می‌روند فشار خون پایین‌تر و آرامش بسیار بیشتری هنگام معاینه کلینیکی دارند.',
              bullets: [
                'بدون اجبار: اگر گربه متوقف شد، گام حرکتی را به مراحل کوچک‌تر بشکنید',
                'قبل از وعده غذا: ده دقیقه قبل از غذا که انگیزه خوراکی بالاست تمرین کنید',
              ],
            },
          ],
        },
      ],
      'احترام به استقلال گربه همراه با تشویق قدم‌های کوچک، آموزش را به یک بازی جذاب برای گربه و سرپرست تبدیل می‌کند.'
    ),
  },
  {
    id: 'guide-12',
    title: 'شناخت و اصلاح مشکلات رفتاری گربه‌ها',
    slug: 'understanding-cat-behavior-problems',
    species: 'Cat',
    category: 'behavior',
    excerpt: 'حل مشکل اجتناب از ظرف خاک، چنگ‌زدن به مبلمان، فعالیت‌های شبانه و تنش در خانه‌های چندگربه‌ای با رفع ریشه‌های محیطی و پزشکی.',
    featured_image: '/media/landing/cat-warm-02-960.webp',
    author_name: 'سوفیا بنت',
    reading_time_minutes: 12,
    tags: ['گربه', 'مشکلات رفتاری', 'ظرف خاک', 'چنگ‌زدن', 'چند گربه'],
    difficulty_level: 'intermediate',
    is_published: true,
    view_count: 92,
    save_count: 12,
    created_at: '2026-11-13T11:30:00.000Z',
    content: buildLongGuideMarkdown(
      'شناخت و اصلاح مشکلات رفتاری گربه‌ها',
      'رفتارهای ناخوشایند گربه‌ها در خانه تقریباً هیچ‌گاه از سر لجبازی نیست؛ پشت بیشتر تغییرات ناگهانی، نیاز محیطی بی‌پاسخ، استرس پنهان یا درد ادراری و مفصلی نهفته است.',
      [
        {
          heading: 'نخست عوامل پزشکی را رد کنید',
          quote: 'ادرارکردن ناگهانی بیرون از ظرف خاک نشانه فوری نیاز به بررسی دامپزشکی از نظر عفونت یا کریستال ادراری است.',
          subheadings: [
            {
              title: 'بازبینی استاندارد ظرف خاک',
              body: 'ظرف‌های مسقف و خاک‌های معطر بوی آمونیاک را حبس کرده و حس کمین‌گاه ایجاد می‌کنند. جابه‌جایی به ظرف باز با خاک ریز بدون بو بسیاری از موارد را فوری حل می‌کند.',
              bullets: [
                'نظافت دو بار در روز: بستر تمیز دعوت‌کننده استفاده منظم است',
                'لبه کوتاه برای مسن‌ترها: عبور آسان برای گربه‌های دچار خشکی مفصل',
                'شوینده آنزیمی: از بین‌بردن کامل رد بوی اسید اوریک روی فرش یا پارچه',
              ],
            },
          ],
        },
        {
          heading: 'هدایت چنگ‌زنی و تنظیم انرژی شبانه',
          subheadings: [
            {
              title: 'چرخه شکار-غذا-خواب پیش از استراحت شب',
              body: 'پانزده دقیقه بازی پرانرژی با میله پر درست پیش از شام آخر شب، ریتم غریزی شکارچی گربه را با خواب شبانه شما همگام می‌سازد.',
              bullets: [
                'اسکرچر بلند و محکم: قرارگیری ستون کنفی در کنار گوشه مبل و مسیرهای تردد',
                'توزیع منابع: ظرف غذا، آب، خواب و خاک در خانه‌های چندگربه‌ای در نقاط جدا چیده شوند',
              ],
            },
          ],
        },
      ],
      'ترکیب معاینه پزشکی با مسیرهای عمودی و منابع پاکیزه، رفتارهای آزاردهنده را به‌سرعت به آرامش روزانه تبدیل می‌کند.'
    ),
  },
  {
    id: 'guide-13',
    title: 'بیماری‌های رایج گربه‌ها و راه‌های پیشگیری',
    slug: 'common-cat-health-problems-and-prevention',
    species: 'Cat',
    category: 'health',
    excerpt: 'تشخیص علائم ظریف اولیه بیماری کلیوی، انسداد مجاری ادراری، پرکاری تیروئید، دیابت و بیماری دندان گربه پیش از مرحله اورژانس.',
    featured_image: '/media/landing/cat-warm-02-960.webp',
    author_name: 'دکتر امین بیاتی',
    reading_time_minutes: 13,
    tags: ['گربه', 'بیماری کلیوی', 'مجاری ادراری', 'پیشگیری', 'سلامت'],
    difficulty_level: 'intermediate',
    is_published: true,
    view_count: 88,
    save_count: 15,
    created_at: '2026-11-12T09:20:00.000Z',
    content: buildLongGuideMarkdown(
      'بیماری‌های رایج گربه‌ها و راه‌های پیشگیری',
      'از آنجا که گربه‌ها در طبیعت ضعف خود را برای بقا پنهان می‌کردند، کوچک‌ترین تغییر در حجم خاک مرطوب، ارتفاع پرش یا عادات نظافت مستلزم توجه سریع است.',
      [
        {
          heading: 'علائم هشدار ادراری و کم‌آبی',
          quote: 'زورزدن مکرر گربه نر داخل ظرف خاک بدون خروج ادرار، یک اورژانس حیاتی و نیازمند مراجعه فوری به دامپزشکی است.',
          subheadings: [
            {
              title: 'حمایت همیشگی از کلیه‌ها',
              body: 'گربه‌ها به طور طبیعی حس تشنگی ضعیفی دارند. افزودن غذای مرطوب روزانه و آبخوری‌های چرخان سرامیکی از کلیه‌ها محافظت می‌کند.',
              bullets: [
                'بررسی اندازه گلوله‌های خاک: کلوخه‌های ناگهانی بسیار بزرگ نشانه افزایش تشنگی است',
                'پایش بی‌اشتهایی: نخوردن غذا بیش از ۲۴ تا ۳۶ ساعت خطر کبد چرب گربه‌ها را به همراه دارد',
              ],
            },
          ],
        },
        {
          heading: 'غربالگری پیشگیرانه پس از هفت‌سالگی',
          subheadings: [
            {
              title: 'چکاپ شش‌ماهه گربه‌های میانسال و مسن',
              body: 'پایش فشار خون، نشانگرهای کلیوی و هورمون تیروئید امکان اصلاح رژیم غذایی را سال‌ها پیش از بحران فراهم می‌آورد.',
              bullets: [
                'مکث پیش از پرش: تردید در پریدن روی مبل می‌تواند نشانه درد مفصلی باشد',
                'حذف کامل گل سوسن و زنبق: حتی گرده این گل‌ها برای کلیه گربه بسیار مرگبار است',
              ],
            },
          ],
        },
      ],
      'رصد روزانه وزن، حجم ادرار در خاک و آبرسانی، همکاری سرپرست و دامپزشک را برای سلامت گربه تا سنین بالا تضمین می‌کند.'
    ),
  },
  {
    id: 'guide-14',
    title: 'غنی‌سازی محیط گربه‌های خانگی: راز گربه شاد',
    slug: 'indoor-cat-enrichment-keeping-your-cat-happy',
    species: 'Cat',
    category: 'care',
    excerpt: 'تبدیل فضای آپارتمان به زیستگاه عمودی جذاب با جایگاه کنار پنجره، پازل غذایی، علف ایمن گربه و چرخش اسباب‌بازی‌ها.',
    featured_image: '/media/landing/cat-warm-02-960.webp',
    author_name: 'جسیکا هارپر',
    reading_time_minutes: 10,
    tags: ['گربه', 'آپارتمانی', 'غنی‌سازی محیط', 'درخت گربه', 'پازل غذایی'],
    difficulty_level: 'beginner',
    is_published: true,
    view_count: 102,
    save_count: 14,
    created_at: '2026-11-11T14:00:00.000Z',
    content: buildLongGuideMarkdown(
      'غنی‌سازی محیط گربه‌های خانگی: راز گربه شاد',
      'زندگی در فضای بسته خانه میانگین عمر گربه‌ها را با دورنگه‌داشتن از ترافیک و عفونت دو برابر می‌کند و غنی‌سازی هوشمندانه محیط این سال‌ها را سرشار از نشاط نگه می‌دارد.',
      [
        {
          heading: 'تفکر عمودی و چشم‌انداز بیرونی',
          quote: 'یک نشیمنگاه آفتاب‌گیر کنار پنجره رو به درخت و پرندگان، جذاب‌ترین سرگرمی طبیعی برای گربه است.',
          subheadings: [
            {
              title: 'طبقات دیواری، درخت گربه و پناهگاه‌ها',
              body: 'مسیرهای دیواری و درخت‌های محکم فضای مفید خانه را چند برابر کرده و امکان رصد آرام محیط از ارتفاع را فراهم می‌سازند.',
              bullets: [
                'جست‌وجوی غذا به‌جای کاسه پر: پنهان‌کردن دانه خشک داخل توپ پازلی یا لوله‌های مقوایی',
                'چرخش هفتگی اسباب‌بازی: هر هفته فقط ۴ اسباب‌بازی در دسترس باشد و بقیه تعویض شوند',
              ],
            },
          ],
        },
        {
          heading: 'ایمنی حسی و گیاهان خانگی',
          subheadings: [
            {
              title: 'سبزه ایمن و توری پنجره استاندارد',
              body: 'کاشت سینی کوچک سبزه جو یا گندم میل به جویدن گیاه را ایمن پاسخ می‌دهد و قفل توری پنجره‌های طبقات بالا ضروری است.',
              bullets: [
                'بررسی سمیت گیاهان: هر گیاه تازه را پیش از ورود از نظر ایمنی برای گربه‌ها چک کنید',
                'گوشه دنج و بی‌صدا: یک جای خواب دور از مسیر جاروبرقی و رفت‌وآمد در نظر بگیرید',
              ],
            },
          ],
        },
      ],
      'مسیرهای عمودی، چالش‌های جست‌وجوی غذا و بازی روزانه با میله پر، غرایز طبیعی گربه را در امن‌ترین خانه برآورده می‌کنند.'
    ),
  },
  {
    id: 'guide-15',
    title: 'راهنمای جامع آموزش توله‌سگ از روز نخست',
    slug: 'complete-guide-to-puppy-training',
    species: 'Dog',
    category: 'training',
    excerpt: 'برنامه‌ریزی بی‌خطای دستشویی، آموزش کنترل نرمی آرواره، عادت آرام به قفس و قدم‌های نخست راه‌رفتن با قلاده بدون کشیدن.',
    featured_image: '/media/landing/dog-play-01-960.webp',
    author_name: 'مارک تامپسون',
    reading_time_minutes: 14,
    tags: ['توله‌سگ', 'آموزش', 'دستشویی', 'کنترل گاز', 'قلاده'],
    difficulty_level: 'beginner',
    is_published: true,
    view_count: 154,
    save_count: 22,
    created_at: '2026-11-10T10:00:00.000Z',
    content: buildLongGuideMarkdown(
      'راهنمای جامع آموزش توله‌سگ از روز نخست',
      'توله‌سگ‌ها در تمام دقایقی که بیدارند در حال یادگیری‌اند. برنامه‌ریزی شفاف، نظارت پیشگیرانه و تشویق شاداب مانع تثبیت عادت‌های اشتباه پیش از شکل‌گیری آن‌ها می‌شود.',
      [
        {
          heading: 'زمان‌بندی بدون خطای دستشویی',
          quote: 'هرگز توله را پس از خیس‌کردن زمین سرزنش نکنید؛ محل را با آنزیم تمیز کرده و بازه بیرون‌بردن را کوتاه‌تر کنید.',
          subheadings: [
            {
              title: 'چهار زمان طلایی دستشویی',
              body: 'توله را با قلاده بلافاصله پس از بیدارشدن از خواب، بلافاصله بعد از غذا، پس از بازی هیجانی و درست پیش از خواب شب به محل دستشویی ببرید.',
              bullets: [
                'جایزه فوری در لحظه درست: درست هم‌زمان با اتمام کار در محل صحیح، تشویقی نرم بدهید',
                'مدیریت فضا: میان چرت‌ها توله را در محدوده دید یا پارک امن نگه دارید',
              ],
            },
          ],
        },
        {
          heading: 'گازگرفتن بازیگوشانه و توجه به اسم',
          subheadings: [
            {
              title: 'آموزش نرمی دهان و ارتباط چشمی',
              body: 'هنگام جویدن دست، آرام اسباب‌بازی طنابی را جایگزین کنید؛ در صورت فشار بیش از حد دندان ۵ ثانیه بی‌حرکت بایستید تا بازی متوقف شود.',
              bullets: [
                'بازی اسم: نامش را آرام صدا بزنید و برای نگاه فوری به چشم‌هایتان جایزه بدهید',
                '۱۸ تا ۲۰ ساعت خواب: توله خسته بیشتر گاز می‌گیرد؛ چرت‌های منظم بعدازظهر حیاتی هستند',
              ],
            },
          ],
        },
      ],
      'صبر، احترام به ساعت‌های خواب توله‌سگ و ثبات گرم در تشویق، توله‌های پرجنب‌وجوش را به همراهانی خوش‌رفتار تبدیل می‌کند.'
    ),
  },
  {
    id: 'guide-16',
    title: 'درک تغذیه گربه: راهنمای علمی گوشتخواران اجباری',
    slug: 'understanding-cat-nutrition-complete-guide',
    species: 'Cat',
    category: 'nutrition',
    excerpt: 'شناخت نیاز به پروتئین حیوانی و تائورین، نقش غذای مرطوب در سلامت مجاری ادراری و مدیریت امن وزن در گربه‌های عقیم‌شده.',
    featured_image: '/media/shop/pet-bowls.jpg',
    author_name: 'دکتر نینا پاتل',
    reading_time_minutes: 11,
    tags: ['گربه', 'تغذیه', 'غذای مرطوب', 'تائورین', 'کنترل وزن'],
    difficulty_level: 'beginner',
    is_published: true,
    view_count: 87,
    save_count: 11,
    created_at: '2026-11-09T13:15:00.000Z',
    content: buildLongGuideMarkdown(
      'درک تغذیه گربه: راهنمای علمی گوشتخواران اجباری',
      'گربه یک گوشتخوار اجباری است که فیزیولوژی بدنش برای دریافت پروتئین حیوانی، ویتامین A فعال، اسید آراشیدونیک، تائورین و بخش عمده آب مورد نیاز از غذا تکامل یافته است.',
      [
        {
          heading: 'اهمیت روزانه رطوبت در غذا',
          quote: 'گنجاندن غذای مرطوب روزانه یکی از ساده‌ترین راه‌ها برای رقیق‌نگه‌داشتن ادرار و محافظت از مثانه گربه است.',
          subheadings: [
            {
              title: 'تعادل غذای تر و خشک',
              body: 'پوچ‌ها و کنسروهای استاندارد تراکم کالری کمتری دارند و رطوبت ادرار را بالا می‌برند که کنترل وزن پس از عقیم‌سازی را ساده‌تر می‌کند.',
              bullets: [
                'پرهیز از رژیم گیاه‌خواری گربه: گربه قادر به ساخت تائورین ضروری از منابع گیاهی نیست',
                'اندازه‌گیری غذای خشک: پرکردن همیشگی کاسه یکی از علل اصلی چاقی خانگی است',
                'ظرف پهن و کم‌عمق: ظرف‌های سرامیکی پهن از فشار و خستگی سبیل جلوگیری می‌کنند',
              ],
            },
          ],
        },
        {
          heading: 'ریتم ایمن کاهش وزن',
          subheadings: [
            {
              title: 'ممنوعیت گرسنگی‌دادن ناگهانی',
              body: 'کم‌کردن ناگهانی یا قطع غذا در گربه چاق می‌تواند کبد چرب خطرناک ایجاد کند؛ کاهش وزن باید با نظر دامپزشک حدود ۱ درصد هفتگی باشد.',
              bullets: [
                'نظافت آبخوری: فیلترها و پمپ آبخوری را هر یک تا دو هفته بشویید',
              ],
            },
          ],
        },
      ],
      'وعده‌های سرشار از پروتئین حیوانی، غنی از رطوبت و اندازه‌گیری‌شده، توده عضلانی را حفظ و مجاری ادراری گربه را سالم نگه می‌دارد.'
    ),
  },
  {
    id: 'guide-17',
    title: 'اصول نظافت و حمام سگ در خانه',
    slug: 'dog-grooming-essentials-at-home-care',
    species: 'Dog',
    category: 'grooming',
    excerpt: 'چک‌لیست عملی شانه پیش از حمام، شست‌وشوی ایمن با شامپوی متعادل، خشک‌کردن گوش‌ها و کوتاه‌کردن بی‌استرس ناخن.',
    featured_image: '/media/shop/grooming-kit.jpg',
    author_name: 'کلر مونتگومری',
    reading_time_minutes: 10,
    tags: ['سگ', 'گرومینگ', 'حمام', 'مراقبت گوش', 'ریزش مو'],
    difficulty_level: 'beginner',
    is_published: true,
    view_count: 79,
    save_count: 9,
    created_at: '2026-11-08T16:20:00.000Z',
    content: buildLongGuideMarkdown(
      'اصول نظافت و حمام سگ در خانه',
      'مراقبت منظم در خانه مانع نمدی‌شدن مو در چین‌های پوستی می‌شود، انگل‌های فصلی را سریع آشکار می‌سازد و ویزیت‌های آرایشگاه را آرام‌تر می‌کند.',
      [
        {
          heading: 'شانه‌کشی کامل پیش از خیس‌کردن',
          quote: 'خیس‌شدن گره‌های مو آن‌ها را سفت‌تر و نمدی‌تر می‌کند؛ همواره پیش از بازکردن شیر آب، موها را در حالت خشک شانه بزنید.',
          subheadings: [
            {
              title: 'انتخاب شامپو متناسب با pH پوست سگ',
              body: 'پوست سگ نسبت به انسان اسیدیته کمتری دارد. همیشه از شامپوهای دامپزشکی بدون سولفات و مناسب پوست سگ استفاده کرده و زیر بغل و سینه را کامل آبکشی کنید.',
              bullets: [
                'کفپوش ضدلغزش وان: اضطراب سر خوردن در حمام را از بین می‌برد',
                'محافظت گوش‌ها: قبل از شست‌وشو پنبه خشک در ورودی بیرونی گوش بگذارید و پس از حمام خشک کنید',
                'اصلاح موی بین بالشتک پنجه: برای جلوگیری از لیزخوردن سگ روی سرامیک و پارکت',
              ],
            },
          ],
        },
        {
          heading: 'بازرسی هفتگی پنجه و ناخن',
          subheadings: [
            {
              title: 'زمان مناسب کوتاهی ناخن',
              body: 'وقتی صدای برخورد ناخن با کف خانه شنیده می‌شود، هر هفته نوک بسیار باریکی را بچینید تا رگ داخل ناخن بدون خونریزی عقب‌نشینی کند.',
              bullets: [
                'مت لیسیدن روی دیوار: مالیدن ماست کم‌چرب یا کره بادام‌زمینی مجاز حواس سگ را آرام نگه می‌دارد',
              ],
            },
          ],
        },
      ],
      'یک برنامه آرام شانه‌کشی و بررسی هفتگی، تنفس پوست، سلامت ناخن و پیوند صمیمی شما با سگتان را تقویت می‌کند.'
    ),
  },
  {
    id: 'guide-18',
    title: 'مراقبت از حیوانات خانگی مسن و سالمند',
    slug: 'senior-pet-care-special-considerations',
    species: 'All',
    category: 'health',
    excerpt: 'افزایش کیفیت زندگی سگ‌ها و گربه‌های سالخورده با تشک ارتوپدیک، تشخیص درد مفصلی، چالش‌های ذهنی ملایم و چکاپ شش‌ماهه.',
    featured_image: '/media/shop/dog-bed.jpg',
    author_name: 'دکتر پاتریشیا کولمن',
    reading_time_minutes: 12,
    tags: ['حیوانات مسن', 'آرتروز', 'تحرک', 'همه پت‌ها', 'سالمندی'],
    difficulty_level: 'intermediate',
    is_published: true,
    view_count: 112,
    save_count: 20,
    created_at: '2026-11-07T09:45:00.000Z',
    content: buildLongGuideMarkdown(
      'مراقبت از حیوانات خانگی مسن و سالمند',
      'هنگامی که همراهان دوست‌داشتنی ما وارد سال‌های طلایی عمر می‌شوند—حدود ۷ سالگی برای سگ‌های بزرگ و ۹ تا ۱۰ سالگی برای گربه‌ها و نژادهای کوچک—تغییرات کوچک در خانه راحتی چشمگیری ایجاد می‌کند.',
      [
        {
          heading: 'فضای زندگی دوستدار مفاصل',
          quote: 'پیری بیماری نیست؛ درد پنهان استئوآرتریت تقریباً همیشه در صورت تشخیص زودهنگام قابل تسکین ایمن است.',
          subheadings: [
            {
              title: 'ارگونومی خانه و سطح غیرلغزنده',
              body: 'فرش‌های باریک در راهروهای سر، رمپ ملایم کنار مبل یا خودرو و تشک‌های مموری‌فوم دور از جریان باد کف اتاق معجزه می‌کنند.',
              bullets: [
                'ظرف خاک کم‌ارتفاع: حذف مانع بالا رفتن دردناک برای گربه‌های سالخورده',
                'ظرف غذا در ارتفاع مناسب: کاهش فشار گردن و شانه هنگام غذاخوردن',
                'پتو و گرمای ملایم: گرم‌کردن آرام جای خواب پیش از پیاده‌روی کوتاه صبح',
              ],
            },
          ],
        },
        {
          heading: 'پشتیبانی شناختی و چکاپ منظم',
          subheadings: [
            {
              title: 'مدیریت گیجی شبانه و ضعف دید',
              body: 'چراغ‌خواب ملایم در راهروها برای دید ضعیف‌تر نصب کنید و ساعت غذا و خواب را ثابت نگه دارید تا آرامش ذهنی حفظ شود.',
              bullets: [
                'معاینه هر ۶ ماه: شناسایی سریع تغییرات کلیه، قلب یا فشار خون',
                'بازی‌های آرام بویایی: استفاده از مت بوکشیدن نرم برای تحریک ملایم ذهن',
              ],
            },
          ],
        },
      ],
      'تناسب‌سازی فضای خانه و پایش پزشکی شش‌ماهه، عزت، آرامش و سال‌های شاداب‌تری را به حیوانات سالمند هدیه می‌دهد.'
    ),
  },
  {
    id: 'guide-19',
    title: 'رفتارشناسی پرندگان خانگی: درک زبان طوطی و عروس هلندی',
    slug: 'bird-behavior-understanding-your-feathered-friend',
    species: 'Bird',
    category: 'behavior',
    excerpt: 'تفسیر حرکت تاج، لرزش بال، حالات مردمک چشم، خواب کافی و طراحی فعالیت‌های جست‌وجوی غذا برای طوطی‌سانان و پرندگان زینتی.',
    featured_image: '/media/landing/birds-exotic-03-960.webp',
    author_name: 'دکتر اولیور گرنت',
    reading_time_minutes: 11,
    tags: ['پرنده', 'طوطی', 'عروس هلندی', 'رفتارشناسی', 'بازی'],
    difficulty_level: 'intermediate',
    is_published: true,
    view_count: 64,
    save_count: 8,
    created_at: '2026-11-06T12:10:00.000Z',
    content: buildLongGuideMarkdown(
      'رفتارشناسی پرندگان خانگی: درک زبان طوطی و عروس هلندی',
      'پرندگان خانگی جانورانی فوق‌العاده اجتماعی و گله‌زی هستند که حرکت پرهای تاج، تنگی مردمک و وضعیت بال‌ها پیش از هر واکنشی داستان احساس آن‌ها را بیان می‌کند.',
      [
        {
          heading: 'شناخت دقیق سیگنال‌های پرنده',
          quote: 'هرگز دست را ناگهانی به گوشه خواب پرنده داخل قفس نبرید؛ انگشت را آرام کنار درِ باز نگه دارید و منتظر بالاآمدن داوطلبانه بمانید.',
          subheadings: [
            {
              title: 'نشانه‌های آرامش و اعتماد',
              body: 'پرهای پف‌کرده و آرام گونه‌ها، صدای ملایم ساییدن نوک پیش از خواب و ایستادن روی یک پا نشانه امنیت کامل است. چسباندن ناگهانی پرها به بدن و خیرگی چشم علامت ترس فوری است.',
              bullets: [
                '۱۲ ساعت خواب تاریک و ساکت: نور و بیداری شبانه تعادل هورمونی و آرامش را به هم می‌زند',
                'پرهیز کامل از بخار ظروف تفلون: گرم‌شدن تفلون در آشپزخانه گازهای مرگبار برای ریه پرنده آزاد می‌کند',
                'چوب نشیمنگاه طبیعی: ضخامت‌های متنوع شاخه درختان از زخم کف پای پرنده جلوگیری می‌کند',
              ],
            },
          ],
        },
        {
          heading: 'پیشگیری از جیغ‌کشیدن و پرکنی',
          subheadings: [
            {
              title: 'تلاش برای به‌دست‌آوردن خوراک',
              body: 'طوطی‌ها در طبیعت ساعت‌ها مشغول پوست‌کندن دانه و کاوش شاخه‌ها هستند؛ اسباب‌بازی‌های جویدنی کاغذی و پنهان‌کردن دانه، بی‌حوصلگی و پرکنی را به شدت کاهش می‌دهد.',
              bullets: [
                'تشویق صداهای ملایم: به جای فریادزدن از اتاق دیگر، به صوت‌ها و سوت‌های آرام واکنش نشان دهید',
              ],
            },
          ],
        },
      ],
      'احترام به روتین گله‌ای، خواب کامل شبانه و اسباب‌بازی‌های طبیعی، پرنده‌ای کنجکاو، شاد و صمیمی می‌پروراند.'
    ),
  },
  {
    id: 'guide-20',
    title: 'راه‌اندازی آکواریوم: راهنمای کامل مبتدیان',
    slug: 'aquarium-setup-complete-beginners-guide',
    species: 'Fish',
    category: 'care',
    excerpt: 'درک چرخه نیتروژن، کلرزدایی اصولی، نگهداری فیلتر زیستی، تنظیم بخاری و ریتم تدریجی اضافه کردن ماهی‌ها بدون شوک مخزن تازه.',
    featured_image: '/media/shop/aquarium-kit.jpg',
    author_name: 'دکتر ایتن بروکس',
    reading_time_minutes: 13,
    tags: ['ماهی', 'آکواریوم', 'چرخه نیتروژن', 'کیفیت آب', 'مبتدی'],
    difficulty_level: 'beginner',
    is_published: true,
    view_count: 91,
    save_count: 14,
    created_at: '2026-11-05T09:00:00.000Z',
    content: buildLongGuideMarkdown(
      'راه‌اندازی آکواریوم: راهنمای کامل مبتدیان',
      'نگهداری موفق از ماهی با پرورش باکتری‌های مفید نامرئی آغاز می‌شود نه با شست‌وشوی استریل همه‌چیز. شناخت شیمی آب اضطراب روزهای اول را به آرامش تبدیل می‌کند.',
      [
        {
          heading: 'چرخه نیتروژن به زبان ساده',
          quote: 'هرگز اسفنج و مدیای بیولوژیک فیلتر را زیر آب لوله‌کشی کلردار نشویید؛ آن را در سطلی از همان آب تعویضی آکواریوم به آرامی تمیز کنید.',
          subheadings: [
            {
              title: 'تبدیل آمونیاک سمی به نیترات ملایم',
              body: 'غذای باقی‌مانده و فضولات ماهی آمونیاک سمی تولید می‌کنند. طی ۳ تا ۵ هفته سیکل اولیه بدون ماهی، باکتری‌های مفید آمونیاک را به نیتریت و سپس نیترات کم‌خطر تبدیل می‌کنند.',
              bullets: [
                'کلرزدایی همیشگی: تمام آب تازه شیر را قبل از ورود به تانک با ضدکلر استاندارد تیمار کنید',
                'کیت تست قطره‌ای: سطح آمونیاک (۰)، نیتریت (۰) و نیترات (زیر ۲۰ ppm) را کنترل کنید',
                'افزودن تدریجی ماهی: هر دو هفته فقط چند ماهی مقاوم جدید اضافه کنید تا فشار ناگهانی ایجاد نشود',
              ],
            },
          ],
        },
        {
          heading: 'نگهداری هفتگی بدون برهم‌زدن تعادل زیستی',
          subheadings: [
            {
              title: 'تعویض ۲۵ درصد آب در هفته',
              body: 'تعویض هفتگی ۲۰ تا ۲۵ درصد آب هم‌دما، مواد معدنی را تازه کرده و کلنی باکتری‌های مفید بستر و فیلتر را دست‌نخورده نگه می‌دارد.',
              bullets: [
                'غذادهی دقیق: تنها به اندازه‌ای غذا بریزید که طی ۹۰ ثانیه کامل خورده شود',
                'گیاهان آبزی زنده: گیاهان مقاومی مثل آنوبیاس و سرخس جاوا به جذب طبیعی نیترات کمک می‌کنند',
              ],
            },
          ],
        },
      ],
      'صبر در طی‌کردن سیکل اولیه آکواریوم و تعویض منظم بخشی از آب در هفته، آبی شفاف و ماهیانی پرانرژی به ارمغان می‌آورد.'
    ),
  },
];
