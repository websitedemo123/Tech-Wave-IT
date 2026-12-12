export type TemplateCategory =
  | 'All'
  | 'E-Commerce'
  | 'Portfolio'
  | 'Business'
  | 'Restaurant'
  | 'Landing Page';

export const TEMPLATE_CATEGORIES: Exclude<TemplateCategory, 'All'>[] = [
  'E-Commerce',
  'Portfolio',
  'Business',
  'Restaurant',
  'Landing Page',
];

export interface WebsiteTemplate {
  id: number;
  title: string;
  category: Exclude<TemplateCategory, 'All'>;
  price?: string;
  image: string;
  images?: string[];
  videos?: string[];
  liveUrl: string;
  description: string;
  deliveryTime?: string;
  fullDetails?: string;
  features?: string[];
}

export function getSiteImages(site: Pick<WebsiteTemplate, 'image' | 'images'>): string[] {
  const list: string[] = [];
  const seen = new Set<string>();

  if (Array.isArray(site.images)) {
    for (const raw of site.images) {
      const cleaned = (raw || '').trim();
      if (cleaned && !seen.has(cleaned)) {
        seen.add(cleaned);
        list.push(cleaned);
      }
    }
  }

  const primary = (site.image || '').trim();
  if (primary && !seen.has(primary)) {
    list.unshift(primary);
  }

  return list;
}

export function getSiteVideos(site: Pick<WebsiteTemplate, 'videos'>): string[] {
  if (!Array.isArray(site.videos)) return [];
  const list: string[] = [];
  const seen = new Set<string>();
  for (const raw of site.videos) {
    const cleaned = (raw || '').trim();
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      list.push(cleaned);
    }
  }
  return list;
}

export type ParsedVideoSource =
  | { kind: 'youtube'; embedUrl: string; originalUrl: string }
  | { kind: 'vimeo'; embedUrl: string; originalUrl: string }
  | { kind: 'direct'; srcUrl: string; originalUrl: string };

export function parseVideoSource(rawUrl: string): ParsedVideoSource {
  const trimmed = rawUrl.trim();

  // YouTube (watch, youtu.be, shorts, embed)
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,15})/i
  );
  if (ytMatch?.[1]) {
    return {
      kind: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
      originalUrl: trimmed,
    };
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch?.[1]) {
    return {
      kind: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      originalUrl: trimmed,
    };
  }

  return {
    kind: 'direct',
    srcUrl: trimmed,
    originalUrl: trimmed,
  };
}

export interface AgencyPackage {
  id: string;
  name: string;
  delivery: string;
  featured?: boolean;
  badge?: string;
  description?: string;
  features: string[];
}

export interface AgencyContact {
  brandName: string;
  whatsappNumber: string;
  displayPhone: string;
  whatsappUrl?: string;
  email: string;
  facebookUrl: string;
  messengerUrl: string;
  tiktokUrl: string;
  address: string;
  paymentNote: string;
}

/**
 * Default agency contact details (can be updated live from Admin Panel).
 * WhatsApp number should include country code without "+" or spaces (e.g., "8801794000169").
 */
export const AGENCY_CONTACT: AgencyContact = {
  brandName: 'CraftGrid',
  whatsappNumber: '8801794000169',
  displayPhone: '01794000169',
  whatsappUrl: 'https://wa.me/8801794000169',
  email: 'hello@craftgrid.studio',
  facebookUrl: 'https://facebook.com/craftgridstudio',
  messengerUrl: 'https://m.me/craftgridstudio',
  tiktokUrl: 'https://tiktok.com/@craftgridstudio',
  address: 'Green Road, Farmgate, Dhaka-1215, Bangladesh',
  paymentNote: 'পেমেন্ট: বিকাশ · নগদ · ব্যাংক ট্রান্সফার',
};

export function normalizeExternalUrl(raw: string | undefined, fallback: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return fallback;
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function normalizeWhatsAppDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return AGENCY_CONTACT.whatsappNumber;
  if (digits.startsWith('01') && digits.length === 11) {
    return `88${digits}`;
  }
  return digits;
}

export function getWhatsAppHref(contact: AgencyContact, message?: string): string {
  const customUrl = (contact.whatsappUrl || '').trim();
  const base = customUrl
    ? normalizeExternalUrl(customUrl, `https://wa.me/${normalizeWhatsAppDigits(contact.displayPhone)}`)
    : `https://wa.me/${normalizeWhatsAppDigits(contact.whatsappNumber || contact.displayPhone)}`;

  if (!message) return base;
  if (/wa\.me\/|api\.whatsapp\.com/i.test(base) && !/[?&]text=/i.test(base)) {
    const separator = base.includes('?') ? '&' : '?';
    return `${base}${separator}text=${encodeURIComponent(message)}`;
  }
  return base;
}

/**
 * 20 Ready-Made Websites Array
 * Replace `image` / `images` / `videos` and `liveUrl` anytime via Admin Page.
 * Leaving `image` & `images` empty renders a custom interactive browser-frame preview.
 */
export const websitesData: WebsiteTemplate[] = [
  {
    id: 1,
    title: 'Terra & Form Homeware',
    category: 'E-Commerce',
    image: '/src/assets/images/tpl_ecommerce_preview_1797019679476.jpg',
    liveUrl: 'https://craftgrid-demos.vercel.app/terra-form',
    description: 'মিনিমালিস্ট হোমওয়্যার ও লাইফস্টাইল ই-কমার্স স্টোর, কুইক-ভিউ কার্ট ও ক্যাটাগরি ফিল্টারসহ।',
  },
  {
    id: 2,
    title: 'Forma Architecture Studio',
    category: 'Portfolio',
    image: '/src/assets/images/tpl_portfolio_preview_1797019678848.jpg',
    liveUrl: 'https://craftgrid-demos.vercel.app/forma-architecture',
    description: 'আর্কিটেকচার, ইন্টেরিয়র ও ক্রিয়েটিভ স্টুডিওর জন্য প্রিমিয়াম এডিটোরিয়াল পোর্টফোলিও।',
  },
  {
    id: 3,
    title: 'Strategix Advisory Group',
    category: 'Business',
    image: '/src/assets/images/tpl_business_preview_1797019678893.jpg',
    liveUrl: 'https://craftgrid-demos.vercel.app/strategix-advisory',
    description: 'কর্পোরেট ও B2B কনসালটিং ফার্মের জন্য সার্ভিস সেকশন ও লিড ক্যাপচার ওয়েবসাইট।',
  },
  {
    id: 4,
    title: 'Nourish & Stone Bistro',
    category: 'Restaurant',
    image: '/src/assets/images/tpl_restaurant_preview_1797019680317.jpg',
    liveUrl: 'https://craftgrid-demos.vercel.app/nourish-stone',
    description: 'রেস্টুরেন্ট ও ক্যাফের জন্য ইন্টারঅ্যাক্টিভ মেনু, টেবিল বুকিং ও অর্ডারিং সিস্টেম।',
  },
  {
    id: 5,
    title: 'FinFlo Analytics Launch',
    category: 'Landing Page',
    image: '/src/assets/images/tpl_landing_preview_1797019681082.jpg',
    liveUrl: 'https://craftgrid-demos.vercel.app/finflo-launch',
    description: 'SaaS ও ডিজিটাল প্রোডাক্ট লঞ্চের জন্য হাই-কনভার্টিং ল্যান্ডিং পেজ ও ফিচার সেকশন।',
  },
  {
    id: 6,
    title: 'Thread & Loom Apparel',
    category: 'E-Commerce',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/thread-loom',
    description: 'ক্লদিং ও ফ্যাশন ব্র্যান্ডের জন্য সাইজ সিলেক্টর এবং সরাসরি WhatsApp চেকআউট স্টোর।',
  },
  {
    id: 7,
    title: 'Kinetix Gadget Store',
    category: 'E-Commerce',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/kinetix-gadgets',
    description: 'ইলেকট্রনিক্স ও গ্যাজেট শপের জন্য স্পেসিফিকেশন কার্ড, সার্চ ও ডিল সেকশন।',
  },
  {
    id: 8,
    title: 'Botanica Skincare Shop',
    category: 'E-Commerce',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/botanica-skin',
    description: 'স্কিনকেয়ার ও বিউটি ব্র্যান্ডের জন্য প্রোডাক্ট বান্ডেল ও স্লাইড-আউট শপিং ব্যাগ।',
  },
  {
    id: 9,
    title: 'Nadia Karim Creative',
    category: 'Portfolio',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/nadia-creative',
    description: 'ডিজাইনার ও ডেভেলপারদের জন্য কেস স্টাডি এবং রিজিউমে ডাউনলোডসহ পার্সোনাল সাইট।',
  },
  {
    id: 10,
    title: 'Monolith Film & Reel',
    category: 'Portfolio',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/monolith-reel',
    description: 'ভিডিওগ্রাফার ও এজেন্সির জন্য ডার্ক-থিম শোরিল এবং ক্লায়েন্ট পোর্টফোলিও।',
  },
  {
    id: 11,
    title: 'Atelier Copy & Editorial',
    category: 'Portfolio',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/atelier-editorial',
    description: 'কপিরাইটার ও ব্র্যান্ড কনসালটেন্টদের জন্য আর্টিকেল ও বুকিং-রেডি ওয়েবসাইট।',
  },
  {
    id: 12,
    title: 'Harbor Logistics Corp',
    category: 'Business',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/harbor-logistics',
    description: 'কার্গো, সাপ্লাই চেইন ও লজিস্টিক্স কোম্পানির জন্য কোটেশন রিকোয়েস্ট ওয়েবসাইট।',
  },
  {
    id: 13,
    title: 'Vertex Dental Clinic',
    category: 'Business',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/vertex-dental',
    description: 'ক্লিনিক, ডক্টর প্রোফাইল ও অনলাইন অ্যাপয়েন্টমেন্ট বুকিংসহ মেডিকেল ওয়েবসাইট।',
  },
  {
    id: 14,
    title: 'Crestline Real Estate',
    category: 'Business',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/crestline-realty',
    description: 'রিয়েল এস্টেট এজেন্সির জন্য প্রপার্টি ফিল্টার, ফ্লোর প্ল্যান ও ভিজিট শিডিউলার।',
  },
  {
    id: 15,
    title: 'Saffron & Ember Grill',
    category: 'Restaurant',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/saffron-ember',
    description: 'স্টেকহাউস ও ফ্যামিলি রেস্টুরেন্টের জন্য শেফ স্পেশাল মেনু ও প্রাইভেট ইভেন্ট ফর্ম।',
  },
  {
    id: 16,
    title: 'Kissa Matcha & Roastery',
    category: 'Restaurant',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/kissa-roastery',
    description: 'কফি শপ ও বেকারির জন্য ড্রিংক মেনু, কম্বো অফার এবং স্টোর লোকেটর।',
  },
  {
    id: 17,
    title: 'Lagos Spice Kitchen',
    category: 'Restaurant',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/lagos-spice',
    description: 'টেকঅ্যাওয়ে ও ক্যাটারিং ব্যবসার জন্য সরাসরি WhatsApp ফুড অর্ডারিং টেমপ্লেট।',
  },
  {
    id: 18,
    title: 'PulseFlow AI Waitlist',
    category: 'Landing Page',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/pulseflow-waitlist',
    description: 'সফটওয়্যার ও স্টার্টআপ প্রি-লঞ্চের জন্য ফিচার ট্যাব ও ইমেইল ওয়েটলিস্ট ফানেল।',
  },
  {
    id: 19,
    title: 'Cohort Design Bootcamp',
    category: 'Landing Page',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/cohort-bootcamp',
    description: 'অনলাইন কোর্স ও কোচিং প্রোগ্রামের জন্য কারিকুলাম ও এনরোলমেন্ট ল্যান্ডিং পেজ।',
  },
  {
    id: 20,
    title: 'Summit Tech Conference',
    category: 'Landing Page',
    image: '',
    liveUrl: 'https://craftgrid-demos.vercel.app/summit-conference',
    description: 'ইভেন্ট, ওয়ার্কশপ ও টিকিট রেজিস্ট্রেশনের জন্য স্পিকার শিডিউলসহ ল্যান্ডিং পেজ।',
  },
];

export const AGENCY_PACKAGES: AgencyPackage[] = [
  {
    id: 'starter',
    name: 'স্টার্টার',
    delivery: 'ডেলিভারি ৩ দিনে',
    features: [
      '৬টি পেজ',
      '৩,০০০ MB VPS হোস্টিং',
      '৫টি বিজনেস ইমেইল',
      'হোম স্লাইডার',
      '২ বার রিভিশন',
    ],
  },
  {
    id: 'standard',
    name: 'স্ট্যান্ডার্ড',
    delivery: 'ডেলিভারি ৫ দিনে',
    features: [
      '৯টি পেজ',
      '৫,০০০ MB VPS হোস্টিং',
      '১০টি বিজনেস ইমেইল',
      'আকর্ষণীয় হোম পেজ',
      '২ বার রিভিশন',
    ],
  },
  {
    id: 'business',
    name: 'বিজনেস',
    delivery: 'ডেলিভারি ৭ দিনে',
    featured: true,
    badge: 'সবচেয়ে জনপ্রিয়',
    features: [
      '১৬টি পেজ',
      '১০ GB VPS হোস্টিং',
      '২০টি বিজনেস ইমেইল',
      'ফিডব্যাক ফর্ম ও SEO',
      '২ বার রিভিশন',
    ],
  },
  {
    id: 'premium',
    name: 'প্রিমিয়াম',
    delivery: 'ডেলিভারি ১০ দিনে',
    features: [
      '২৫টি পেজ',
      '১৫ GB VPS হোস্টিং',
      '৩০টি বিজনেস ইমেইল',
      'অ্যাডমিন প্যানেল (CMS)',
      '৩ বার রিভিশন',
    ],
  },
  {
    id: 'ecommerce',
    name: 'ই-কমার্স',
    delivery: 'ডেলিভারি ১৫ দিনে',
    features: [
      '২০ GB VPS হোস্টিং',
      'প্রোডাক্ট ইনভেন্টরি',
      'বিকাশ / SSLCommerz পেমেন্ট',
      'অর্ডার ও শিপিং মডিউল',
      '৩ বার রিভিশন',
    ],
  },
];
