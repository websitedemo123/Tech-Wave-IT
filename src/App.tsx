import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  animate,
  AnimatePresence,
  motion,
  MotionConfig,
  useInView,
  useScroll,
  useSpring,
} from 'motion/react';
import { AdminPage } from './components/AdminPage';
import { FloatingSocialMenu } from './components/FloatingSocialMenu';
import { HeroBrowserMockup } from './components/HeroBrowserMockup';
import { QuickOrderModal, type OrderSelection } from './components/QuickOrderModal';
import { TemplatePreview } from './components/TemplatePreview';
import {
  AGENCY_CONTACT,
  AGENCY_PACKAGES,
  getWhatsAppHref,
  normalizeExternalUrl,
  websitesData,
  type AgencyContact,
  type AgencyPackage,
  type WebsiteTemplate,
} from './data/websitesData';

const ESSENTIAL_FEATURES = [
  'রেসপনসিভ মোবাইল-ফ্রেন্ডলি ডিজাইন',
  'SSL সার্টিফিকেট',
  'দ্রুত লোডিং সেটআপ',
  'SEO-ফ্রেন্ডলি স্ট্রাকচার',
  'বিজনেস ইমেইল',
  'কন্ট্যাক্ট ফর্ম ও WhatsApp বাটন',
  'Google Analytics সেটআপ',
  'Search Console সেটআপ',
  'XML সাইটম্যাপ ও robots.txt',
  'বেসিক অন-পেজ SEO',
  'ডোমেইন ও হোস্টিং সাপোর্ট',
  'আধুনিক লেআউট ও অ্যানিমেশন',
];

const WHY_CHOOSE_CARDS = [
  {
    title: '২০ বছরের অভিজ্ঞতা',
    body: '৫০০+ ওয়েবসাইট, বাংলাদেশ, USA ও অস্ট্রেলিয়ার ক্লায়েন্টদের সফলভাবে ডেলিভারি।',
    tone: 'bg-slate-50 border-slate-200',
  },
  {
    title: 'স্পষ্ট পরিকল্পনা ও সময়',
    body: 'কাজ শুরুর আগেই প্রজেক্টের সম্পূর্ণ পরিকল্পনা ও ডেলিভারির নির্দিষ্ট তারিখ জানিয়ে দিই।',
    tone: 'bg-sky-50/70 border-sky-200/80',
  },
  {
    title: 'সহজ পেমেন্ট',
    body: 'বিকাশ, নগদ বা ব্যাংক ট্রান্সফারের মাধ্যমে ঝামেলাহীনভাবে পেমেন্ট করুন।',
    tone: 'bg-emerald-50/40 border-emerald-200/80',
  },
  {
    title: 'লঞ্চের পরেও সাপোর্ট',
    body: 'স্পিড, সিকিউরিটি ও আপডেটের জন্য ওয়েবসাইট লাইভ হওয়ার পরেও আমরা পাশে থাকি।',
    tone: 'bg-slate-50 border-slate-200',
  },
];

const PROCESS_STEPS = [
  { num: '১', title: 'প্রয়োজন নিয়ে আলোচনা' },
  { num: '২', title: 'ওয়েবসাইট পরিকল্পনা' },
  { num: '৩', title: 'ডিজাইন ও ডেভেলপমেন্ট' },
  { num: '৪', title: 'কন্টেন্ট ও SEO সেটআপ' },
  { num: '৫', title: 'টেস্টিং ও লঞ্চ' },
  { num: '৬', title: 'সাপোর্ট ও মেইন্টেন্যান্স' },
];

const FAQ_ITEMS = [
  {
    question: 'ওয়েবসাইট তৈরিতে কত খরচ হয়?',
    answer:
      'প্রজেক্টের ধরন, পেজ সংখ্যা এবং প্রয়োজনীয় ফিচারের ওপর ভিত্তি করে খরচ নির্ধারিত হয়। আপনার ব্যবসার চাহিদা জানালে আমরা ২৪ ঘণ্টার মধ্যে কাস্টম কোটেশন জানিয়ে দিই।',
  },
  {
    question: 'ডোমেইন ও হোস্টিং কি প্যাকেজের ভেতর অন্তর্ভুক্ত?',
    answer:
      'হ্যাঁ, আমাদের সব প্যাকেজে ১ বছরের ডোমেইন রেজিস্ট্রেশন ও হাই-স্পিড VPS হোস্টিং অন্তর্ভুক্ত রয়েছে। আর আপনি যদি রেডি-মেড টেমপ্লেট সোর্স কোড নেন, ফ্রি Vercel বা GitHub Pages-এ হোস্ট করার সম্পূর্ণ গাইড পাবেন।',
  },
  {
    question: 'কত দিনে ওয়েবসাইট ডেলিভারি পাবো?',
    answer:
      'রেডি-মেড টেমপ্লেট কাস্টমাইজেশনসহ ২৪ থেকে ৭২ ঘণ্টার মধ্যে ডেলিভারি দেওয়া হয়। প্যাকেজ অনুযায়ী স্টার্টার ওয়েবসাইট ৩ দিনে এবং বিজনেস ওয়েবসাইট ৭ দিনে সম্পূর্ণ লাইভ করা হয়।',
  },
  {
    question: 'কীভাবে পেমেন্ট করবো?',
    answer:
      'কাজ শুরু করার সময় ৫০% অ্যাডভান্স এবং ডেলিভারির পর বাকি ৫০% বিকাশ, নগদ অথবা ব্যাংক ট্রান্সফারের মাধ্যমে পরিশোধ করতে পারবেন।',
  },
  {
    question: 'ওয়েবসাইট কি মোবাইলে ঠিকমতো দেখাবে?',
    answer:
      'অবশ্যই। আমাদের তৈরি প্রতিটি ওয়েবসাইট এবং রেডি-মেড টেমপ্লেট ১০০% মোবাইল-ফ্রেন্ডলি ও রেসপনসিভ, যা স্মার্টফোন, ট্যাবলেট ও ডেস্কটপে দ্রুত লোড হয়।',
  },
  {
    question: 'পুরনো ওয়েবসাইট কি আধুনিক ডিজাইনে রিডিজাইন করা যাবে?',
    answer:
      'হ্যাঁ, আমরা আপনার পুরনো ওয়েবসাইট আধুনিক লেআউট, দ্রুতগতির কোড, অ্যানিমেশন এবং SEO-ফ্রেন্ডলি স্ট্রাকচারে সম্পূর্ণ নতুনভাবে রিডিজাইন করে দিতে পারি।',
  },
];

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBengaliNumber(num: number): string {
  return String(num)
    .split('')
    .map((ch) => BENGALI_DIGITS[Number(ch)] ?? ch)
    .join('');
}

function AnimatedBengaliStat({
  target,
  suffix = '',
}: {
  target: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: false, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(0, target, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [isInView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {toBengaliNumber(display)}
      {suffix}
    </span>
  );
}

/** Kinetic Section Heading that animates cleanly every time it enters the screen */
function KineticSectionHeader({
  kicker,
  title,
  subtitle,
  centered = false,
  dark = false,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  centered?: boolean;
  dark?: boolean;
}) {
  return (
    <div className={centered ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl'}>
      {kicker && (
        <motion.div
          initial={{ opacity: 0, x: centered ? 0 : -18, y: centered ? 12 : 0 }}
          whileInView={{ opacity: 1, x: 0, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className={`inline-flex items-center gap-2 text-sm sm:text-base font-bold ${
            dark ? 'text-sky-300' : 'text-sky-600'
          }`}
        >
          <motion.span
            animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.18, 1] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex"
          >
            <Sparkles className="h-4 w-4" />
          </motion.span>
          <span>{kicker}</span>
        </motion.div>
      )}

      <motion.h2
        initial={{ opacity: 0, y: 22, filter: 'blur(6px)' }}
        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        className={`mt-2 font-display text-3xl sm:text-4xl font-extrabold leading-tight [text-wrap:balance] ${
          dark ? 'text-white' : 'text-slate-900'
        }`}
      >
        {title}
      </motion.h2>

      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className={`mt-3 text-base sm:text-lg leading-relaxed ${
            dark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}

const WEBSITES_STORAGE_KEY = 'craftgrid_websites_v1';
const PACKAGES_STORAGE_KEY = 'craftgrid_packages_v1';
const CONTACT_STORAGE_KEY = 'craftgrid_contact_v1';

function loadStoredWebsites(): WebsiteTemplate[] {
  try {
    const raw = localStorage.getItem(WEBSITES_STORAGE_KEY);
    if (!raw) return websitesData;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : websitesData;
  } catch {
    return websitesData;
  }
}

function loadStoredPackages(): AgencyPackage[] {
  try {
    const raw = localStorage.getItem(PACKAGES_STORAGE_KEY);
    if (!raw) return AGENCY_PACKAGES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : AGENCY_PACKAGES;
  } catch {
    return AGENCY_PACKAGES;
  }
}

function loadStoredContact(): AgencyContact {
  try {
    const raw = localStorage.getItem(CONTACT_STORAGE_KEY);
    if (!raw) return AGENCY_CONTACT;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? { ...AGENCY_CONTACT, ...parsed } : AGENCY_CONTACT;
  } catch {
    return AGENCY_CONTACT;
  }
}

export default function App() {
  const [websites, setWebsites] = useState<WebsiteTemplate[]>(() => loadStoredWebsites());
  const [packages, setPackages] = useState<AgencyPackage[]>(() => loadStoredPackages());
  const [contact, setContact] = useState<AgencyContact>(() => loadStoredContact());
  const [orderSelection, setOrderSelection] = useState<OrderSelection | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(
    () => typeof window !== 'undefined' && window.location.hash === '#admin'
  );

  useEffect(() => {
    const onHashChange = () => {
      setIsAdminOpen(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openAdminPage = () => {
    setIsAdminOpen(true);
    if (window.location.hash !== '#admin') {
      window.history.pushState(null, '', '#admin');
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const closeAdminPage = () => {
    setIsAdminOpen(false);
    if (window.location.hash === '#admin') {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSaveWebsites = (next: WebsiteTemplate[]) => {
    setWebsites(next);
    try {
      localStorage.setItem(WEBSITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors gracefully
    }
  };

  const handleSavePackages = (next: AgencyPackage[]) => {
    setPackages(next);
    try {
      localStorage.setItem(PACKAGES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSaveContact = (next: AgencyContact) => {
    setContact(next);
    try {
      localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleResetAll = () => {
    setWebsites(websitesData);
    setPackages(AGENCY_PACKAGES);
    setContact(AGENCY_CONTACT);
    try {
      localStorage.removeItem(WEBSITES_STORAGE_KEY);
      localStorage.removeItem(PACKAGES_STORAGE_KEY);
      localStorage.removeItem(CONTACT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  if (isAdminOpen) {
    return (
      <MotionConfig reducedMotion="user">
        <AdminPage
          onBackToSite={closeAdminPage}
          websites={websites}
          onSaveWebsites={handleSaveWebsites}
          packages={packages}
          onSavePackages={handleSavePackages}
          contact={contact}
          onSaveContact={handleSaveContact}
          onResetAll={handleResetAll}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-white text-slate-900 overflow-x-clip">
        {/* Top Announcement Strip with Gentle Shimmer */}
        <div className="relative overflow-hidden bg-[#082F49] text-sky-100 text-sm sm:text-base font-medium py-2.5 px-4 text-center">
          <motion.div
            aria-hidden="true"
            animate={{ x: ['-120%', '220%'] }}
            transition={{ duration: 5, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 w-1/4 bg-gradient-to-r from-transparent via-sky-300/20 to-transparent skew-x-[-20deg]"
          />
          <span className="relative">
            প্রতিটি প্যাকেজে{' '}
            <span className="font-bold text-amber-300">১ বছরের ডোমেইন + হোস্টিং</span>{' '}
            অন্তর্ভুক্ত · ২৪ ঘণ্টায় কাস্টম কোটেশন
          </span>
        </div>

        {/* Sticky Top Bar — Clean 3-Zone Contract + Scroll Progress */}
        <header className="sticky top-0 z-40 border-b border-sky-100 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
            {/* Zone 1: Single-line Brand Wordmark */}
            <motion.a
              href="#"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
            >
              {contact.brandName}
              <span className="text-sky-500">.</span>
            </motion.a>

            {/* Zone 2: 4 Clean Single-line Nav Links */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-7 text-base font-semibold text-slate-700"
            >
              <a
                href="#packages"
                className="hover:text-sky-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                প্যাকেজ
              </a>
              <a
                href="#templates"
                className="hover:text-sky-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                রেডি টেমপ্লেট
              </a>
              <a
                href="#features"
                className="hover:text-sky-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                ফিচার
              </a>
              <a
                href="#faq"
                className="hover:text-sky-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                প্রশ্নোত্তর
              </a>
            </nav>

            {/* Zone 3: Primary CTA + Admin Button */}
            <div className="flex items-center gap-2.5 shrink-0">
              <motion.button
                type="button"
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={openAdminPage}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50/70 px-3.5 py-2 text-sm sm:text-base font-bold text-slate-800 hover:border-sky-400 hover:bg-sky-100/80 hover:text-sky-800 transition-colors whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="h-4 w-4 text-sky-600" />
                <span>অ্যাডমিন</span>
              </motion.button>

              <motion.a
                href={getWhatsAppHref(contact)}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#16A34A] px-4 py-2 text-sm sm:text-base font-semibold text-white shadow-sm shadow-emerald-600/20 hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0"
              >
                <motion.span
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 2 }}
                  className="inline-flex"
                >
                  <MessageCircle className="h-4 w-4" />
                </motion.span>
                WhatsApp করুন
              </motion.a>
            </div>
          </div>

          {/* Smooth Scroll Progress Bar */}
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
            className="h-[3px] w-full bg-gradient-to-r from-[#0284C7] via-sky-500 to-cyan-400"
          />
        </header>

        <main className="flex-1">
          {/* Hero Section */}
          <section className="relative overflow-hidden bg-gradient-to-b from-sky-50/90 via-[#F0F9FF] to-white pt-10 pb-16 sm:pt-14 sm:pb-20">
            {/* Subtle Sky Blue Ambient Glows */}
            <motion.div
              aria-hidden="true"
              animate={{
                x: [0, 20, -10, 0],
                y: [0, -14, 12, 0],
                scale: [1, 1.1, 0.98, 1],
                opacity: [0.3, 0.5, 0.35, 0.3],
              }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -top-28 -right-12 h-[440px] w-[440px] rounded-full bg-sky-300/35 blur-3xl"
            />
            <motion.div
              aria-hidden="true"
              animate={{
                x: [0, -18, 14, 0],
                y: [0, 16, -8, 0],
                scale: [1.05, 0.96, 1.04, 1.05],
                opacity: [0.2, 0.38, 0.24, 0.2],
              }}
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute top-36 -left-24 h-96 w-96 rounded-full bg-sky-200/35 blur-3xl"
            />

            <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Left Kinetic Copy */}
                <div className="lg:col-span-6">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: false, amount: 0.3 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-sky-600"
                  >
                    <motion.span
                      animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.2, 1] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <Sparkles className="h-4 w-4 text-sky-500" />
                    </motion.span>
                    <span>২০০৫ সাল থেকে অভিজ্ঞতা · ৫০০+ ওয়েবসাইট ডেলিভারি</span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    viewport={{ once: false, amount: 0.3 }}
                    transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-3 font-display text-[clamp(2.4rem,4.5vw,3.75rem)] font-extrabold leading-[1.18] tracking-tight text-slate-900 [text-wrap:balance]"
                  >
                    আপনার ব্যবসার জন্য{' '}
                    <span className="relative inline-block text-sky-600">
                      আধুনিক ও প্রফেশনাল
                      <motion.span
                        aria-hidden="true"
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: false, amount: 0.3 }}
                        transition={{ duration: 0.75, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        style={{ originX: 0 }}
                        className="absolute left-0 -bottom-0.5 h-1.5 w-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400"
                      />
                    </span>{' '}
                    ওয়েবসাইট
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.3 }}
                    transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-5 max-w-xl text-lg sm:text-xl leading-relaxed text-slate-600"
                  >
                    ডোমেইন, হোস্টিং, বিজনেস ইমেইল ও SEO সহ — সব এক জায়গায়। মোবাইল-ফ্রেন্ডলি, দ্রুত লোড হওয়া ওয়েবসাইট, ডেলিভারি মাত্র ৩ দিনে।
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.3 }}
                    transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-8 flex flex-wrap items-center gap-4"
                  >
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04, y: -3 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setOrderSelection({ kind: 'consultation' })}
                      className="relative overflow-hidden inline-flex items-center gap-2 rounded-xl bg-sky-600 px-7 py-4 text-base sm:text-lg font-bold text-white shadow-xl shadow-sky-600/25 hover:bg-sky-700 transition-all whitespace-nowrap shrink-0"
                    >
                      <motion.span
                        aria-hidden="true"
                        animate={{ x: ['-130%', '230%'] }}
                        transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
                        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-20deg]"
                      />
                      <span className="relative">ফ্রি কনসালটেশন নিন</span>
                      <motion.span
                        animate={{ x: [0, 4, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="relative inline-flex"
                      >
                        <ArrowRight className="h-5 w-5" />
                      </motion.span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => scrollToSection('packages')}
                      className="inline-flex items-center justify-center rounded-xl border border-sky-200 bg-white px-6 py-4 text-base sm:text-lg font-semibold text-slate-900 shadow-sm hover:border-sky-500 hover:bg-sky-50/50 transition-colors whitespace-nowrap shrink-0"
                    >
                      প্যাকেজ ও টেমপ্লেট দেখুন
                    </motion.button>
                  </motion.div>

                  {/* Clean Checkmark Strip */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.3 }}
                    transition={{ duration: 0.5, delay: 0.32 }}
                    className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm sm:text-base font-medium text-slate-700"
                  >
                    {['১ বছর ডোমেইন + হোস্টিং', 'SSL সিকিউরিটি', 'বিকাশ / নগদ পেমেন্ট'].map(
                      (item, idx) => (
                        <motion.span
                          key={item}
                          initial={{ opacity: 0, x: -8 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: false }}
                          transition={{ delay: 0.35 + idx * 0.08 }}
                          className="inline-flex items-center gap-1.5"
                        >
                          <Check className="h-4 w-4 text-emerald-600" />
                          {item}
                        </motion.span>
                      )
                    )}
                  </motion.div>
                </div>

                {/* Right Interactive Browser Preview */}
                <div className="lg:col-span-6">
                  <HeroBrowserMockup />
                </div>
              </div>

              {/* 4-Column Animated Stat Card Strip */}
              <motion.div
                initial={{ opacity: 0, y: 28, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="relative overflow-hidden mt-12 rounded-2xl bg-white border border-sky-100 shadow-[0_18px_50px_rgba(2,132,199,0.08)] px-6 py-8 sm:px-10"
              >
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ['-120%', '220%'] }}
                  transition={{ duration: 6, repeat: Infinity, repeatDelay: 4, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-y-0 w-1/4 bg-gradient-to-r from-transparent via-sky-50/90 to-transparent skew-x-[-20deg]"
                />
                <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
                  <motion.div
                    whileHover={{ y: -4, scale: 1.04 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <div className="font-display text-3xl sm:text-4xl font-extrabold text-sky-600">
                      <AnimatedBengaliStat target={20} suffix="+ বছর" />
                    </div>
                    <div className="mt-1.5 text-sm sm:text-base font-medium text-slate-600">
                      ওয়েবসাইট তৈরির অভিজ্ঞতা
                    </div>
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -4, scale: 1.04 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <div className="font-display text-3xl sm:text-4xl font-extrabold text-sky-600">
                      <AnimatedBengaliStat target={500} suffix="+" />
                    </div>
                    <div className="mt-1.5 text-sm sm:text-base font-medium text-slate-600">
                      ওয়েবসাইট ডেলিভারি
                    </div>
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -4, scale: 1.04 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <div className="font-display text-3xl sm:text-4xl font-extrabold text-sky-600">
                      <AnimatedBengaliStat target={3} suffix=" দিনে" />
                    </div>
                    <div className="mt-1.5 text-sm sm:text-base font-medium text-slate-600">
                      ওয়েবসাইট ডেলিভারি শুরু
                    </div>
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -4, scale: 1.04 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <div className="font-display text-3xl sm:text-4xl font-extrabold text-sky-600">
                      ঢাকা অফিস
                    </div>
                    <div className="mt-1.5 text-sm sm:text-base font-medium text-slate-600">
                      গ্রিন রোড, ফার্মগেট
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* 5-Tier Website Packages Section */}
          <section id="packages" className="py-16 sm:py-20 bg-white">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <KineticSectionHeader
                centered
                kicker="ওয়েবসাইট প্যাকেজ"
                title="আপনার ব্যবসার জন্য সেরা প্যাকেজ"
                subtitle="সব প্যাকেজে ১ বছরের ডোমেইন রেজিস্ট্রেশন ও VPS হোস্টিং অন্তর্ভুক্ত। আপনার প্রয়োজন অনুযায়ী কাস্টম কোটেশন ও সময়সীমা জানিয়ে দেওয়া হয়।"
              />

              <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 items-stretch">
                {packages.map((pkg, idx) => {
                  const isFeatured = Boolean(pkg.featured);
                  const colSpanClass =
                    packages.length === 5
                      ? idx < 3
                        ? 'lg:col-span-2'
                        : 'lg:col-span-3'
                      : 'lg:col-span-2';
                  return (
                    <motion.div
                      key={pkg.id}
                      initial={{ opacity: 0, y: 42, scale: 0.91 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: false, amount: 0.15 }}
                      transition={{
                        duration: 0.55,
                        delay: idx * 0.08,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      whileHover={{ y: -8, scale: 1.02 }}
                      className={`${colSpanClass} relative flex flex-col justify-between rounded-2xl p-7 sm:p-8 overflow-hidden transition-shadow duration-300 ${
                        isFeatured
                          ? 'bg-gradient-to-b from-[#0C4A6E] via-[#075985] to-[#082F49] text-white shadow-[0_28px_60px_-12px_rgba(8,47,73,0.45)] border-2 border-sky-400/70'
                          : 'bg-white text-slate-900 border-2 border-sky-100 shadow-sm hover:border-sky-500 hover:shadow-[0_24px_50px_-12px_rgba(14,165,233,0.18)]'
                      }`}
                    >
                      {isFeatured ? (
                        <>
                          <motion.div
                            aria-hidden="true"
                            animate={{ opacity: [0.2, 0.45, 0.2] }}
                            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                            className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-sky-400/25 blur-2xl"
                          />
                          <motion.div
                            aria-hidden="true"
                            animate={{ x: ['-120%', '220%'] }}
                            transition={{
                              duration: 4.5,
                              repeat: Infinity,
                              repeatDelay: 2.5,
                              ease: 'easeInOut',
                            }}
                            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-sky-300/15 to-transparent skew-x-[-20deg]"
                          />
                        </>
                      ) : (
                        <motion.div
                          aria-hidden="true"
                          animate={{ opacity: [0.2, 0.4, 0.2] }}
                          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.4 }}
                          className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-sky-100/80 blur-2xl"
                        />
                      )}

                      <div className="relative">
                        {pkg.badge && (
                          <motion.div
                            animate={{ scale: [1, 1.05, 1] }}
                            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                            className="mb-3 inline-flex items-center gap-1.5 text-sm sm:text-base font-extrabold text-amber-300"
                          >
                            <Sparkles className="h-4 w-4" />
                            <span>{pkg.badge}</span>
                          </motion.div>
                        )}
                        <motion.h3
                          initial={{ opacity: 0, x: -16 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: false, amount: 0.2 }}
                          transition={{ duration: 0.45, delay: 0.06 }}
                          className={`font-display text-2xl sm:text-3xl font-extrabold tracking-tight ${
                            isFeatured ? 'text-white' : 'text-slate-900'
                          }`}
                        >
                          {pkg.name}
                        </motion.h3>
                        <motion.p
                          initial={{ opacity: 0, x: -12 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: false, amount: 0.2 }}
                          transition={{ duration: 0.45, delay: 0.12 }}
                          className={`mt-2.5 inline-flex items-center gap-2 text-base sm:text-lg font-bold ${
                            isFeatured ? 'text-sky-200' : 'text-sky-600'
                          }`}
                        >
                          <Clock className="h-4 w-4 shrink-0" />
                          <span>{pkg.delivery}</span>
                        </motion.p>

                        <ul className="mt-6 space-y-3.5 text-base sm:text-lg font-bold leading-snug">
                          {pkg.features.map((feat, fIdx) => (
                            <motion.li
                              key={feat}
                              initial={{ opacity: 0, x: -22, scale: 0.95 }}
                              whileInView={{ opacity: 1, x: 0, scale: 1 }}
                              viewport={{ once: false, amount: 0.15 }}
                              transition={{
                                duration: 0.4,
                                delay: 0.1 + fIdx * 0.06,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              whileHover={{ x: 4 }}
                              className={`flex items-start gap-2.5 ${
                                isFeatured ? 'text-slate-100' : 'text-slate-800'
                              }`}
                            >
                              <CheckCircle2
                                aria-hidden="true"
                                className={`mt-0.5 h-5 w-5 shrink-0 ${
                                  isFeatured ? 'text-sky-300' : 'text-sky-500'
                                }`}
                              />
                              <span>{feat}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </div>

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03, y: -2 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setOrderSelection({ kind: 'package', item: pkg })}
                        className={`relative overflow-hidden mt-8 w-full inline-flex items-center justify-center gap-2 rounded-xl py-3.5 px-5 text-base sm:text-lg font-extrabold transition-all whitespace-nowrap shadow-md ${
                          isFeatured
                            ? 'bg-sky-500 text-white hover:bg-sky-400 shadow-sky-950/35'
                            : 'bg-sky-600 text-white hover:bg-sky-700 shadow-sky-600/20'
                        }`}
                      >
                        <Eye className="h-5 w-5 shrink-0" />
                        <span>View Details</span>
                      </motion.button>
                    </motion.div>
                  );
                })}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.45 }}
                className="mt-9 text-center text-base text-slate-700"
              >
                আরও বড় বা কাস্টম প্রজেক্ট?{' '}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  onClick={() => setOrderSelection({ kind: 'consultation' })}
                  className="font-bold text-sky-600 hover:underline underline-offset-4"
                >
                  ২৪ ঘণ্টার মধ্যে কোটেশন নিন →
                </motion.button>
              </motion.div>
            </div>
          </section>

          {/* Deep Ocean Sky Essential Features Band */}
          <section
            id="features"
            className="relative overflow-hidden bg-gradient-to-br from-[#082F49] via-[#0C4A6E] to-[#075985] py-16 sm:py-20 text-white"
          >
            {/* Subtle Ambient Sky Glows */}
            <motion.div
              aria-hidden="true"
              animate={{ x: [0, 30, -20, 0], opacity: [0.22, 0.42, 0.22], scale: [1, 1.12, 1] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl"
            />
            <motion.div
              aria-hidden="true"
              animate={{ x: [0, -25, 20, 0], opacity: [0.18, 0.32, 0.18], scale: [1.05, 0.95, 1.05] }}
              transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -bottom-24 right-1/4 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl"
            />

            <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <KineticSectionHeader
                dark
                kicker="প্রতিটি ওয়েবসাইটে যা পাচ্ছেন"
                title="আলাদা খরচ ছাড়াই সব জরুরি ফিচার"
              />

              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {ESSENTIAL_FEATURES.map((feat, idx) => (
                  <motion.div
                    key={feat}
                    initial={{ opacity: 0, y: 24, scale: 0.92 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: false, amount: 0.12 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.035,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ y: -5, x: 3, scale: 1.02 }}
                    className="group flex items-center gap-3 rounded-xl border border-slate-700/80 bg-[#131F3D]/95 px-5 py-4.5 hover:border-sky-400/60 hover:bg-[#1B2B52] hover:shadow-lg hover:shadow-slate-950/50 transition-all"
                  >
                    <motion.span
                      animate={{ scale: [1, 1.14, 1] }}
                      transition={{
                        duration: 2.8,
                        repeat: Infinity,
                        delay: (idx % 4) * 0.4,
                        ease: 'easeInOut',
                      }}
                      className="inline-flex shrink-0"
                    >
                      <Check className="h-5 w-5 text-emerald-400" />
                    </motion.span>
                    <span className="text-base sm:text-lg font-bold text-slate-100">{feat}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Ready-Made Websites & Live Portfolio Marketplace */}
          <section id="templates" className="py-16 sm:py-20 bg-[#F0F9FF]/70 border-y border-sky-100">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <div className="pb-9 border-b border-sky-200/80 max-w-3xl">
                <motion.div
                  initial={{ opacity: 0, x: -18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, amount: 0.35 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-flex items-center gap-2 text-base sm:text-lg font-extrabold text-sky-600"
                >
                  <motion.span
                    animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.18, 1] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="inline-flex"
                  >
                    <Sparkles className="h-5 w-5" />
                  </motion.span>
                  <span>রেডি-মেড ওয়েবসাইট কালেকশন</span>
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: false, amount: 0.3 }}
                  transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-3 font-display text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.15] tracking-tight text-slate-900 [text-wrap:balance]"
                >
                  আমাদের তৈরি কিছু রেডি-মেড ওয়েবসাইট
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-4 text-lg sm:text-xl font-semibold text-slate-600 leading-relaxed"
                >
                  যেকোনো টেমপ্লেটের লাইভ ডেমো দেখুন অথবা আপনার ব্র্যান্ড অনুযায়ী কাস্টমাইজ করে নিতে বিস্তারিত দেখুন।
                </motion.p>
              </div>

              {websites.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-10 rounded-2xl border border-sky-200 bg-white p-12 text-center"
                >
                  <p className="font-display text-xl font-bold text-slate-900">
                    এখনো কোনো ওয়েবসাইট যোগ করা হয়নি
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  layout
                  className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
                >
                  <AnimatePresence mode="popLayout">
                    {websites.map((site, idx) => (
                      <motion.article
                        key={site.id}
                        layout
                        initial={{ opacity: 0, y: 26, scale: 0.95 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.92 }}
                        viewport={{ once: false, amount: 0.1 }}
                        transition={{
                          duration: 0.45,
                          delay: (idx % 3) * 0.06,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        whileHover={{ y: -8 }}
                        className="group relative flex flex-col rounded-2xl border border-sky-100 bg-white overflow-hidden transition-shadow duration-300 hover:border-sky-400 hover:shadow-[0_24px_50px_-12px_rgba(14,165,233,0.16)]"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-sky-100 bg-sky-50/40">
                          <TemplatePreview site={site} />
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-sm font-bold text-sky-600">
                                {site.category} · #{String(site.id).padStart(2, '0')}
                              </span>
                            </div>

                            <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug group-hover:text-sky-600 transition-colors">
                              {site.title}
                            </h3>

                            <p
                              className="mt-2 text-base sm:text-lg font-semibold leading-relaxed text-slate-600 line-clamp-2"
                              title={site.description}
                            >
                              {site.description}
                            </p>
                          </div>

                          <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
                            <motion.a
                              href={site.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.96 }}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm sm:text-base font-semibold text-slate-700 hover:border-sky-500 hover:bg-sky-50/70 hover:text-sky-700 transition-colors whitespace-nowrap shrink-0"
                            >
                              Live Preview
                              <ExternalLink className="h-4 w-4 shrink-0" />
                            </motion.a>

                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={() => setOrderSelection({ kind: 'template', item: site })}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2.5 text-sm sm:text-base font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
                            >
                              <Eye className="h-4 w-4 shrink-0" />
                              View Details
                            </motion.button>
                          </div>
                        </div>
                      </motion.article>
                    ))}
                  </AnimatePresence>
                </motion.div>
              )}
            </div>
          </section>

          {/* Why Choose Us Section */}
          <section id="why-us" className="bg-white py-16 sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <motion.div
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-5 space-y-5"
                >
                  <KineticSectionHeader
                    kicker={`কেন ${contact.brandName} Studio?`}
                    title="ওয়েবসাইট, হোস্টিং, SEO আর মার্কেটিং — এক টিমে"
                    subtitle="২০০৫ সাল থেকে ছোট ব্যবসা, কর্পোরেট, ই-কমার্স, স্কুল ও সার্ভিস প্রোভাইডারদের জন্য আধুনিক ওয়েবসাইট তৈরি করছি। ঢাকায় আমাদের নিজস্ব অফিস — চাইলে সরাসরি এসে অথবা অনলাইনে কথা বলতে পারেন।"
                  />
                  <div className="pt-1">
                    <motion.a
                      href={getWhatsAppHref(contact)}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.04, y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3.5 text-base font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="h-5 w-5" />
                      WhatsApp-এ কথা বলুন
                    </motion.a>
                  </div>
                </motion.div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {WHY_CHOOSE_CARDS.map((card, idx) => (
                    <motion.div
                      key={card.title}
                      initial={{ opacity: 0, y: 24, scale: 0.95 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: false, amount: 0.15 }}
                      transition={{
                        duration: 0.5,
                        delay: idx * 0.08,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      whileHover={{ y: -6, scale: 1.02 }}
                      className={`relative overflow-hidden rounded-2xl border p-6 space-y-2.5 transition-shadow hover:shadow-xl hover:shadow-slate-900/10 ${card.tone}`}
                    >
                      <motion.div
                        aria-hidden="true"
                        animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.35, 0.15] }}
                        transition={{ duration: 4 + idx, repeat: Infinity, ease: 'easeInOut' }}
                        className="pointer-events-none -right-6 -top-6 absolute h-20 w-20 rounded-full bg-sky-200/50 blur-xl"
                      />
                      <h3 className="relative font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                        {card.title}
                      </h3>
                      <p className="relative text-base sm:text-lg font-semibold leading-relaxed text-slate-700">
                        {card.body}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 6-Step Launch Process */}
          <section className="relative overflow-hidden bg-[#F0F9FF] py-16 sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <KineticSectionHeader
                centered
                kicker="সহজ ও দ্রুত প্রক্রিয়া"
                title="মাত্র ৬টি ধাপে আপনার ওয়েবসাইট লাইভ"
              />

              <div className="relative mt-12">
                {/* Animated Horizontal Flow Line on Desktop */}
                <motion.div
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  style={{ originX: 0 }}
                  className="hidden lg:block absolute top-11 left-12 right-12 h-0.5 bg-gradient-to-r from-sky-200 via-sky-500 to-sky-200"
                />

                <div className="relative grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {PROCESS_STEPS.map((step, idx) => (
                    <motion.div
                      key={step.num}
                      initial={{ opacity: 0, y: 26, scale: 0.93 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: false, amount: 0.15 }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.07,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      whileHover={{ y: -8, scale: 1.03 }}
                      className="group rounded-2xl bg-white border border-sky-100 p-5 shadow-xs hover:border-sky-400 hover:shadow-xl hover:shadow-sky-900/10 transition-all"
                    >
                      <motion.div
                        animate={{ y: [0, -3, 0] }}
                        transition={{
                          duration: 3,
                          repeat: Infinity,
                          delay: idx * 0.25,
                          ease: 'easeInOut',
                        }}
                        whileHover={{ scale: 1.15, rotate: 8 }}
                        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#0284C7] to-[#38BDF8] font-display text-xl font-extrabold text-white shadow-md shadow-sky-600/25"
                      >
                        {step.num}
                      </motion.div>
                      <h3 className="mt-4 font-display text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                        {step.title}
                      </h3>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Interactive FAQ Section */}
          <section id="faq" className="bg-white py-16 sm:py-20">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
              <KineticSectionHeader
                centered
                kicker="জিজ্ঞাসা"
                title="সাধারণ প্রশ্ন ও উত্তর"
              />

              <div className="mt-10 space-y-3.5">
                {FAQ_ITEMS.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <motion.div
                      key={faq.question}
                      initial={{ opacity: 0, y: 18, x: idx % 2 === 0 ? -12 : 12 }}
                      whileInView={{ opacity: 1, y: 0, x: 0 }}
                      viewport={{ once: false, amount: 0.15 }}
                      transition={{ duration: 0.45, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                      whileHover={{ scale: 1.01 }}
                      className={`rounded-2xl border overflow-hidden transition-colors ${
                        isOpen
                          ? 'border-sky-300 bg-sky-50/60 shadow-sm shadow-sky-900/5'
                          : 'border-slate-200 bg-slate-50/70'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-sky-50/80"
                      >
                        <span className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                          {faq.question}
                        </span>
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.22 }}
                          className="shrink-0 text-sky-600"
                        >
                          {isOpen ? <Minus className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                        </motion.span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.2 }}
                            className="px-6 pb-5 text-base sm:text-lg font-medium leading-relaxed text-slate-700"
                          >
                            {faq.answer}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Bottom Luminous Sky Blue Conversion Banner */}
          <section className="bg-white pb-16 sm:pb-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 26, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0C4A6E] via-[#0284C7] to-[#38BDF8] p-8 sm:p-12 text-white shadow-2xl shadow-sky-900/25"
              >
                <motion.div
                  aria-hidden="true"
                  animate={{ scale: [1, 1.15, 1], opacity: [0.22, 0.45, 0.22] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute -top-20 -right-12 h-72 w-72 rounded-full bg-white/20 blur-3xl"
                />
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ['-120%', '220%'] }}
                  transition={{
                    duration: 4.5,
                    repeat: Infinity,
                    repeatDelay: 2.8,
                    ease: 'easeInOut',
                  }}
                  className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent skew-x-[-20deg]"
                />

                <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-3">
                    <motion.h2
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: false, amount: 0.3 }}
                      transition={{ duration: 0.5 }}
                      className="font-display text-3xl sm:text-4xl font-extrabold leading-tight [text-wrap:balance]"
                    >
                      আজই আপনার ওয়েবসাইটের কাজ শুরু করুন
                    </motion.h2>
                    <motion.p
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: false, amount: 0.3 }}
                      transition={{ duration: 0.5, delay: 0.08 }}
                      className="text-base sm:text-lg text-sky-50 max-w-xl leading-relaxed"
                    >
                      একটি মেসেজ পাঠান — আমরা আপনার ব্যবসা বুঝে সঠিক প্যাকেজ ও সম্পূর্ণ বিস্তারিত জানিয়ে দেব। কনসালটেশন সম্পূর্ণ ফ্রি।
                    </motion.p>
                  </div>

                  <div className="lg:col-span-5 flex flex-col gap-3">
                    <motion.a
                      href={getWhatsAppHref(contact)}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.03, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#22C55E] px-6 py-4 text-base sm:text-lg font-bold text-[#052E16] shadow-lg shadow-emerald-950/20 hover:bg-[#16A34A] hover:text-white transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="h-5 w-5" />
                      WhatsApp: {contact.displayPhone}
                    </motion.a>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setOrderSelection({ kind: 'consultation' })}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-4 text-base sm:text-lg font-bold text-slate-900 hover:bg-sky-50 transition-colors whitespace-nowrap"
                    >
                      <Phone className="h-5 w-5 text-sky-600" />
                      এখনই কল / কোটেশন নিন
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        </main>

        {/* Deep Ocean Sky Footer */}
        <footer id="contact" className="bg-[#082F49] text-sky-100 border-t border-sky-900">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1.5">
                <div className="font-display text-xl font-extrabold text-white">
                  {contact.brandName} Studio
                </div>
                <p className="text-sm sm:text-base text-slate-400">
                  {contact.address}
                </p>
              </div>

              <div className="space-y-1.5 md:text-right text-sm sm:text-base">
                <div className="text-slate-100 font-medium">
                  WhatsApp / ফোন:{' '}
                  <a
                    href={getWhatsAppHref(contact)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white underline-offset-4 hover:underline"
                  >
                    {contact.displayPhone}
                  </a>
                  {' · '}
                  <a
                    href={normalizeExternalUrl(contact.facebookUrl, AGENCY_CONTACT.facebookUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white underline-offset-4 hover:underline"
                  >
                    Facebook
                  </a>
                </div>
                  <p className="text-slate-400 flex flex-wrap md:justify-end items-center gap-2">
                    <span>
                      {contact.paymentNote} · © {new Date().getFullYear()} {contact.brandName} Studio
                    </span>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={openAdminPage}
                      className="inline-flex items-center gap-1 font-bold text-sky-400 hover:text-white underline-offset-4 hover:underline"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      অ্যাডমিন প্যানেল
                    </button>
                  </p>
                </div>
              </div>
            </motion.div>
          </footer>

          {/* Animated Expandable Bottom-Right Social Hub (Facebook, Messenger, WhatsApp, TikTok) */}
          <FloatingSocialMenu contact={contact} />

          {/* Quick Order / Consultation Modal */}
          <QuickOrderModal
            selection={orderSelection}
            onClose={() => setOrderSelection(null)}
            contactInfo={contact}
          />
        </div>
      </MotionConfig>
    );
  }
