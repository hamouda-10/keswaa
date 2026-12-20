export type ProductCategory = 'all' | 'bottoms' | 'tops' | 'hoodies' | 'outerwear' | 'accessories';

export interface Product {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  priceEGP: number;
  compareAtEGP?: number;
  colorName: string;
  colorHex: string;
  sizes: string[];
  /** Either a CSS sprite class from --img-drop or a standalone image URL */
  imageUrl?: string;
  dropSpriteClass?: 'drop-card-jeans' | 'drop-card-tee' | 'drop-card-zip' | 'drop-card-jacket';
  thumbSpriteClass?: 'g-jeans' | 'g-tee' | 'g-zip' | 'g-jacket';
  isDrop01?: boolean;
  dropIndex?: string;
  fabric: string;
  gsm: string;
  fit: string;
  origin: string;
  description: string;
  care: string;
  stockNote: string;
}

export interface RunwayLook {
  id: number;
  lookNumber: string;
  modelIndex: 0 | 1 | 2;
  name: string;
  modelStats: string;
  wears: string;
  tag1: string;
  tag2: string;
  product1Id: string;
  product2Id: string;
}

export interface CartItem {
  key: string; // productId::size
  productId: string;
  size: string;
  quantity: number;
}

export type PaymentMethodId = 'vodafone_cash' | 'instapay' | 'card' | 'fawry' | 'cod';

export interface Governorate {
  name: string;
  shippingEGP: number;
  eta: string;
}

export interface SavedOrder {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  governorate: string;
  city: string;
  address: string;
  paymentMethod: PaymentMethodId;
  paymentLabel: string;
  paymentRef?: string;
  fawryCode?: string;
  items: Array<{
    name: string;
    size: string;
    quantity: number;
    unitPriceEGP: number;
    colorName: string;
  }>;
  subtotalEGP: number;
  discountEGP: number;
  shippingEGP: number;
  codFeeEGP: number;
  totalEGP: number;
  eta: string;
}

export const FREE_SHIPPING_THRESHOLD = 2500;
export const COD_FEE_EGP = 20;

export const CATEGORIES: Array<{ id: ProductCategory; label: string }> = [
  { id: 'all', label: 'الكل' },
  { id: 'bottoms', label: 'بناطيل وشورتات' },
  { id: 'tops', label: 'تيشيرتات' },
  { id: 'hoodies', label: 'هوديز' },
  { id: 'outerwear', label: 'جاكيتات' },
  { id: 'accessories', label: 'إكسسوارات' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'baggy-denim-jeans',
    code: 'KSW-01',
    name: 'باجي دينيم جينز',
    subtitle: 'أزرق متوسط · قصّة واسعة',
    category: 'bottoms',
    categoryLabel: 'بناطيل',
    priceEGP: 1850,
    colorName: 'أزرق متوسط مغسول',
    colorHex: '#4F7FAE',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    dropSpriteClass: 'drop-card-jeans',
    thumbSpriteClass: 'g-jeans',
    isDrop01: true,
    dropIndex: '١ / بناطيل',
    fabric: '١٠٠٪ قطن دينيم خام ياباني الغسيل',
    gsm: '١٤ أونصة',
    fit: 'واسعة مستقيمة (Baggy Skate Fit)',
    origin: 'تصنيع يدوي — القاهرة',
    description:
      'بنطلون جينز بقصّة سكيت واسعة مصمّم للحركة اليومية في شوارع المدينة. خياطة مزدوجة متينة عند الجيوب والأرجل مع غسيل حجري خفيف يمنحه ملمساً ناعماً ومظهراً خالداً.',
    care: 'يُغسل بارداً مقلوباً مع ألوان مشابهة. يُجفّف في الظل.',
    stockNote: 'متوفر · كمية محدودة',
  },
  {
    id: 'boxy-tee',
    code: 'KSW-02',
    name: 'تيشيرت بوكسي ثقيل',
    subtitle: 'رمادي مغسول · أكتاف ساقطة',
    category: 'tops',
    categoryLabel: 'تيشيرتات',
    priceEGP: 950,
    colorName: 'رمادي مغسول',
    colorHex: '#6F716F',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    dropSpriteClass: 'drop-card-tee',
    thumbSpriteClass: 'g-tee',
    isDrop01: true,
    dropIndex: '٢ / تيشيرتات',
    fabric: '١٠٠٪ قطن مصري طويل التيلة',
    gsm: '٢٨٠ جم/م²',
    fit: 'مربّعة واسعة (Boxy Oversized)',
    origin: 'مصنوع بالكامل في مصر',
    description:
      'تيشيرت يومي من القطن المصري الثقيل بياقة عريضة متماسكة لا ترتخي مع الغسيل. مصبوغ بتقنية الصبغ الحجري ليحافظ على درجة الرمادي الباهت المميّزة لكسوة.',
    care: 'غسيل يدوي أو غسالة على درجة ٣٠° بدون مبيّضات.',
    stockNote: 'الأكثر مبيعاً',
  },
  {
    id: 'archive-zip-hoodie',
    code: 'KSW-03',
    name: 'هودي أرشيف بسحاب',
    subtitle: 'رمادي داكن · سحاب معدني',
    category: 'hoodies',
    categoryLabel: 'هوديز',
    priceEGP: 1750,
    colorName: 'رمادي مغسول',
    colorHex: '#565957',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    dropSpriteClass: 'drop-card-zip',
    thumbSpriteClass: 'g-zip',
    isDrop01: true,
    dropIndex: '٣ / هوديز',
    fabric: 'ميلتون قطن مصري ثقيل مبطن',
    gsm: '٤٦٠ جم/م²',
    fit: 'واسع ومريح (Relaxed Boxy)',
    origin: 'تصنيع يدوي — القاهرة',
    description:
      'هودي بسحاب معدني ثقيل ثنائي الاتجاه مع قبعة مزدوجة الطبقات تحتفظ بشكلها. مثالي لطبقات الخريف والشتاء فوق التيشيرتات الأوفر سايز.',
    care: 'يُغسل مقلوباً على البارد، ويُمنع الكيّ المباشر على السحاب.',
    stockNote: 'متوفر',
  },
  {
    id: 'denim-trucker',
    code: 'KSW-04',
    name: 'جاكيت دينيم تراكر',
    subtitle: 'أزرق خام · أزرار معدنية',
    category: 'outerwear',
    categoryLabel: 'جاكيتات',
    priceEGP: 2250,
    colorName: 'أزرق متوسط',
    colorHex: '#3F658B',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    dropSpriteClass: 'drop-card-jacket',
    thumbSpriteClass: 'g-jacket',
    isDrop01: true,
    dropIndex: '٤ / جاكيتات',
    fabric: 'دينيم خام ١٠٠٪ قطن',
    gsm: '١٤.٥ أونصة',
    fit: 'قصير بوكسي (Cropped Boxy)',
    origin: 'تصنيع يدوي — القاهرة',
    description:
      'جاكيت دينيم بلمسة عصرية قصيرة قليلاً لتبرز شكل البنطلون الباجي أسفله. أزرار معدنية مطفية وجيوب صدر متناظرة مع خياطة متينة تدوم لسنوات.',
    care: 'يُنصح بالتنظيف الموضعي أو الغسيل البارد عند الحاجة فقط.',
    stockNote: 'آخر قطع',
  },
  {
    id: 'cargo-pants-charcoal',
    code: 'KSW-05',
    name: 'بنطلون كارغو سكيت',
    subtitle: 'فحمي مغسول · جيوب جانبية',
    category: 'bottoms',
    categoryLabel: 'بناطيل',
    priceEGP: 1650,
    colorName: 'فحمي مغسول',
    colorHex: '#3B3D3D',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    imageUrl: '/src/assets/images/prod_cargo_pants_1797795308120.jpg',
    fabric: 'تويل قطني ثقيل مع غسيل أنزيمي',
    gsm: '٣٤٠ جم/م²',
    fit: 'واسعة مستقيمة مع أربطة سفلية',
    origin: 'تصنيع يدوي — الإسكندرية',
    description:
      'بنطلون كارغو عملي بـ ٦ جيوب واسعة ومقفلة بأزرار مخفية. يجمع بين روح الشارع والراحة الكاملة أثناء التزلج أو التنقل الطويل داخل المدينة.',
    care: 'غسيل بارد ٣٠° مع ألوان داكنة.',
    stockNote: 'إصدار جديد',
  },
  {
    id: 'heavy-pullover-hoodie',
    code: 'KSW-06',
    name: 'هودي خام ثقيل',
    subtitle: 'أسود باهت · بدون سحاب',
    category: 'hoodies',
    categoryLabel: 'هوديز',
    priceEGP: 1550,
    compareAtEGP: 1800,
    colorName: 'أسود فحمي باهت',
    colorHex: '#2C2E30',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    imageUrl: '/src/assets/images/prod_heavy_hoodie_1797795309329.jpg',
    fabric: '١٠٠٪ قطن مصري ميلتون ممشط',
    gsm: '٥٠٠ جم/م²',
    fit: 'أوفر سايز بأكتاف ساقطة',
    origin: 'مصنوع بالكامل في مصر',
    description:
      'أثقل هودي في تشكيلة كسوة بوزن ٥٠٠ جرام. يمنح دفئاً مثالياً وهيكلية ثابتة عند الأكتاف والقبعة مع جيب كنغر واسع وخامة مصبوغة بتعتيق هادئ.',
    care: 'غسيل بارد مقلوب. يُجفّف مسطّحاً للحفاظ على القصّة.',
    stockNote: 'عرض لفترة محدودة',
  },
  {
    id: 'longsleeve-stone-tee',
    code: 'KSW-07',
    name: 'تيشيرت كم طويل خام',
    subtitle: 'أوف وايت حجري · ياقة سميكة',
    category: 'tops',
    categoryLabel: 'تيشيرتات',
    priceEGP: 1100,
    colorName: 'أبيض حجري مطفي',
    colorHex: '#DFDDD7',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    imageUrl: '/src/assets/images/prod_longsleeve_tee_1797795310741.jpg',
    fabric: '١٠٠٪ قطن مصري جيرسي ثقيل',
    gsm: '٢٩٥ جم/م²',
    fit: 'بوكسي مريح',
    origin: 'مصنوع بالكامل في مصر',
    description:
      'قطعة أساسية مثالية للارتداء منفردة أو أسفل الجاكيت الدينيم. ياقة عالية متماسكة وأطراف أكمام محاكة بدقة تضيف توازناً هندسياً للإطلالة.',
    care: 'غسيل لطيف مع ألوان فاتحة فقط.',
    stockNote: 'متوفر',
  },
  {
    id: 'baggy-denim-shorts',
    code: 'KSW-08',
    name: 'شورت جينز باجي',
    subtitle: 'أزرق خام · طول تحت الركبة',
    category: 'bottoms',
    categoryLabel: 'شورتات',
    priceEGP: 1200,
    colorName: 'أزرق دينيم كلاسيكي',
    colorHex: '#466A91',
    sizes: ['S', 'M', 'L', 'XL'],
    imageUrl: '/src/assets/images/prod_denim_shorts_1797795310735.jpg',
    fabric: 'دينيم خام قطن صافي',
    gsm: '١٣ أونصة',
    fit: 'واسع طويل (Baggy Jorts)',
    origin: 'تصنيع يدوي — القاهرة',
    description:
      'شورت دينيم سكيت بأرجل واسعة يصل إلى أسفل الركبة، مصمم خصيصاً لأجواء القاهرة الدافئة مع خياطة متباينة هادئة وتصميم جيوب كلاسيكي.',
    care: 'غسيل بارد مقلوب بدون مجفف حراري.',
    stockNote: 'متوفر',
  },
  {
    id: 'boxy-work-jacket',
    code: 'KSW-09',
    name: 'جاكيت كانفاس بوكسي',
    subtitle: 'رمادي صخري · سحاب فضي مطفي',
    category: 'outerwear',
    categoryLabel: 'جاكيتات',
    priceEGP: 2150,
    colorName: 'رمادي صخري داكن',
    colorHex: '#353A3C',
    sizes: ['S', 'M', 'L', 'XL'],
    imageUrl: '/src/assets/images/prod_work_jacket_1797795310988.jpg',
    fabric: 'قماش كانفاس قطني مقوّى ومبطن خفيف',
    gsm: '٣٨٠ جم/م²',
    fit: 'بوكسي قصير (Workwear Cropped)',
    origin: 'تصنيع يدوي — القاهرة',
    description:
      'جاكيت عمل يومي بتصميم بسيط خالٍ من الزخرفة، سحاب أمامي فضي مطفي وجيوب جانبية مائلة عميقة. قطعة تكتسب طابعاً أجمل مع كل موسم ارتداء.',
    care: 'غسيل بارد أو تنظيف جاف للحفاظ على قوام الكانفاس.',
    stockNote: 'إصدار محدود',
  },
  {
    id: 'beanie-cap-set',
    code: 'KSW-10',
    name: 'طقم بيني وكاب دينيم',
    subtitle: 'رمادي مضلّع + أزرق مغسول',
    category: 'accessories',
    categoryLabel: 'إكسسوارات',
    priceEGP: 680,
    compareAtEGP: 820,
    colorName: 'رمادي / أزرق دينيم',
    colorHex: '#5A7591',
    sizes: ['مقاس موحد'],
    imageUrl: '/src/assets/images/prod_beanie_cap_1797795310991.jpg',
    fabric: 'بيني تريكو صوف قطني + كاب دينيم مغسول',
    gsm: 'خامة متعددة المواسم',
    fit: 'قابل للتعديل بإبزيم معدني',
    origin: 'تصنيع مصري',
    description:
      'ثنائي الرأس الرسمي لإصدار كسوة ٠١: قبعة بيني مضلعة ناعمة بلون رمادي متناغم، وكاب ٦ بانلز من الدينيم الأزرق المغسول بدون بطانة صلبة لراحة قصوى.',
    care: 'غسيل يدوي بماء بارد ويُترك ليجف في الهواء.',
    stockNote: 'عرض الطقم',
  },
];

export const RUNWAY_LOOKS: RunwayLook[] = [
  {
    id: 0,
    lookNumber: 'إطلالة ١ / إصدار ٠١',
    modelIndex: 1,
    name: 'هودي الأرشيف',
    modelStats: 'العارض ١٨٥ سم · ٧٢ كجم',
    wears: 'يرتدي تيشيرت L · هودي XL',
    tag1: 'هودي أرشيف',
    tag2: 'بنطلون كارغو',
    product1Id: 'archive-zip-hoodie',
    product2Id: 'baggy-denim-jeans',
  },
  {
    id: 1,
    lookNumber: 'إطلالة ٢ / إصدار ٠١',
    modelIndex: 2,
    name: 'تيشيرت الشارع',
    modelStats: 'العارض ١٨٢ سم · ٧٠ كجم',
    wears: 'يرتدي تيشيرت L · جينز M',
    tag1: 'تيشيرت بوكسي',
    tag2: 'باجي دينيم',
    product1Id: 'boxy-tee',
    product2Id: 'baggy-denim-jeans',
  },
  {
    id: 2,
    lookNumber: 'إطلالة ٣ / إصدار ٠١',
    modelIndex: 0,
    name: 'جاكيت التراكر',
    modelStats: 'العارض ١٨٤ سم · ٧٤ كجم',
    wears: 'يرتدي جاكيت L · جينز M',
    tag1: 'جاكيت تراكر',
    tag2: 'باجي دينيم',
    product1Id: 'denim-trucker',
    product2Id: 'baggy-denim-jeans',
  },
];

export const GOVERNORATES: Governorate[] = [
  { name: 'القاهرة', shippingEGP: 60, eta: 'خلال ٢٤ – ٤٨ ساعة' },
  { name: 'الجيزة', shippingEGP: 60, eta: 'خلال ٢٤ – ٤٨ ساعة' },
  { name: 'القليوبية', shippingEGP: 65, eta: 'خلال ٢ – ٣ أيام' },
  { name: 'الإسكندرية', shippingEGP: 75, eta: 'خلال ٢ – ٣ أيام' },
  { name: 'الشرقية', shippingEGP: 75, eta: 'خلال ٣ أيام' },
  { name: 'الدقهلية', shippingEGP: 75, eta: 'خلال ٣ أيام' },
  { name: 'الغربية', shippingEGP: 75, eta: 'خلال ٣ أيام' },
  { name: 'المنوفية', shippingEGP: 75, eta: 'خلال ٣ أيام' },
  { name: 'البحيرة', shippingEGP: 75, eta: 'خلال ٣ أيام' },
  { name: 'كفر الشيخ', shippingEGP: 80, eta: 'خلال ٣ – ٤ أيام' },
  { name: 'دمياط', shippingEGP: 80, eta: 'خلال ٣ – ٤ أيام' },
  { name: 'بورسعيد', shippingEGP: 85, eta: 'خلال ٣ أيام' },
  { name: 'الإسماعيلية', shippingEGP: 85, eta: 'خلال ٣ أيام' },
  { name: 'السويس', shippingEGP: 85, eta: 'خلال ٣ أيام' },
  { name: 'الفيوم', shippingEGP: 85, eta: 'خلال ٣ – ٤ أيام' },
  { name: 'بني سويف', shippingEGP: 85, eta: 'خلال ٣ – ٤ أيام' },
  { name: 'المنيا', shippingEGP: 90, eta: 'خلال ٤ أيام' },
  { name: 'أسيوط', shippingEGP: 90, eta: 'خلال ٤ – ٥ أيام' },
  { name: 'سوهاج', shippingEGP: 95, eta: 'خلال ٤ – ٥ أيام' },
  { name: 'قنا', shippingEGP: 95, eta: 'خلال ٤ – ٥ أيام' },
  { name: 'الأقصر', shippingEGP: 95, eta: 'خلال ٤ – ٥ أيام' },
  { name: 'أسوان', shippingEGP: 95, eta: 'خلال ٥ أيام' },
  { name: 'البحر الأحمر', shippingEGP: 95, eta: 'خلال ٤ – ٥ أيام' },
  { name: 'مطروح', shippingEGP: 95, eta: 'خلال ٤ – ٥ أيام' },
  { name: 'شمال سيناء', shippingEGP: 105, eta: 'خلال ٥ أيام' },
  { name: 'جنوب سيناء', shippingEGP: 95, eta: 'خلال ٤ – ٥ أيام' },
  { name: 'الوادي الجديد', shippingEGP: 105, eta: 'خلال ٥ – ٦ أيام' },
];

export const PAYMENT_METHODS: Array<{
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  badgeText?: string;
}> = [
  {
    id: 'vodafone_cash',
    title: 'فودافون كاش / المحافظ الإلكترونية',
    subtitle: 'فودافون، أورانج، إي آند كاش أو WE Pay',
    badgeText: 'فوري',
  },
  {
    id: 'instapay',
    title: 'إنستاباي (InstaPay)',
    subtitle: 'تحويل بنكي لحظي بالجنيه المصري بدون عمولة',
    badgeText: '٠ عمولة',
  },
  {
    id: 'card',
    title: 'بطاقة بنكية أو ميزة',
    subtitle: 'Visa · Mastercard · Meeza',
  },
  {
    id: 'fawry',
    title: 'فوري باي (Fawry)',
    subtitle: 'كود دفع فوري في أي منفذ خلال ٤٨ ساعة',
  },
  {
    id: 'cod',
    title: 'الدفع عند الاستلام',
    subtitle: 'عاين طلبك وادفع كاش للمندوب (+٢٠ ج.م)',
  },
];

export const PROMO_CODES: Record<string, { type: 'percent' | 'shipping'; value: number; label: string }> = {
  KISWA10: { type: 'percent', value: 10, label: 'خصم ١٠٪ على الطلب' },
  CAIRO: { type: 'shipping', value: 0, label: 'شحن مجاني' },
};

export function formatEGP(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ج.م`;
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
