import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  Film,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  LayoutGrid,
  Lock,
  Menu,
  MessageCircle,
  Package as PackageIcon,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  getSiteImages,
  getSiteVideos,
  normalizeExternalUrl,
  normalizeWhatsAppDigits,
  TEMPLATE_CATEGORIES,
  type AgencyContact,
  type AgencyPackage,
  type WebsiteTemplate,
} from '../data/websitesData';
import { saveLocalVideoFile } from '../utils/videoStore';
import { TEMPLATE_FEATURES } from './QuickOrderModal';
import { TemplatePreview } from './TemplatePreview';
import { VideoPlayer } from './VideoPlayer';

interface AdminPageProps {
  onBackToSite: () => void;
  websites: WebsiteTemplate[];
  onSaveWebsites: (next: WebsiteTemplate[]) => void;
  packages: AgencyPackage[];
  onSavePackages: (next: AgencyPackage[]) => void;
  contact: AgencyContact;
  onSaveContact: (next: AgencyContact) => void;
  onResetAll: () => void;
}

type AdminSection = 'overview' | 'websites' | 'packages' | 'contact' | 'settings';

const ADMIN_PIN_STORAGE_KEY = 'craftgrid_admin_pin_v1';
const ADMIN_SESSION_KEY = 'craftgrid_admin_unlocked_v1';
const DEFAULT_PIN = '1234';

const NAV_ITEMS: {
  id: AdminSection;
  label: string;
  hint: string;
  icon: typeof LayoutDashboard;
}[] = [
  {
    id: 'overview',
    label: 'ড্যাশবোর্ড',
    hint: 'একনজরে সব তথ্য ও নির্দেশিকা',
    icon: LayoutDashboard,
  },
  {
    id: 'websites',
    label: 'ওয়েবসাইট ম্যানেজার',
    hint: 'যোগ, রিমুভ, ছবি ও বিস্তারিত',
    icon: LayoutGrid,
  },
  {
    id: 'packages',
    label: 'প্যাকেজ ম্যানেজার',
    hint: 'প্যাকেজ ও ফিচার পরিবর্তন',
    icon: PackageIcon,
  },
  {
    id: 'contact',
    label: 'নম্বর ও সোশ্যাল লিংক',
    hint: 'ফোন, WhatsApp, FB, TikTok',
    icon: Share2,
  },
  {
    id: 'settings',
    label: 'পিন ও রিসেট',
    hint: 'পাসকোড বদল ও ডিফল্ট ডাটা',
    icon: Settings,
  },
];

function getStoredPin(): string {
  try {
    return localStorage.getItem(ADMIN_PIN_STORAGE_KEY) || DEFAULT_PIN;
  } catch {
    return DEFAULT_PIN;
  }
}

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 760;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function AdminPage({
  onBackToSite,
  websites,
  onSaveWebsites,
  packages,
  onSavePackages,
  contact,
  onSaveContact,
  onResetAll,
}: AdminPageProps) {
  const [storedPin, setStoredPin] = useState<string>(() => getStoredPin());
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [toastMessage, setToastMessage] = useState('');

  // Website Add/Edit Form State
  const [editingWebsiteId, setEditingWebsiteId] = useState<number | 'new' | null>(null);
  const [wTitle, setWTitle] = useState('');
  const [wCategory, setWCategory] = useState<WebsiteTemplate['category']>('Business');
  const [wDeliveryTime, setWDeliveryTime] = useState('');
  const [wLiveUrl, setWLiveUrl] = useState('');
  const [wImages, setWImages] = useState<string[]>([]);
  const [newImageUrlInput, setNewImageUrlInput] = useState('');
  const [wVideos, setWVideos] = useState<string[]>([]);
  const [newVideoUrlInput, setNewVideoUrlInput] = useState('');
  const [wDescription, setWDescription] = useState('');
  const [wFullDetails, setWFullDetails] = useState('');
  const [wFeatures, setWFeatures] = useState<string[]>([]);
  const [newFeatureInput, setNewFeatureInput] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmDeleteSiteId, setConfirmDeleteSiteId] = useState<number | null>(null);

  // Package Add/Edit Form State
  const [editingPackageId, setEditingPackageId] = useState<string | 'new' | null>(null);
  const [pName, setPName] = useState('');
  const [pDelivery, setPDelivery] = useState('');
  const [pBadge, setPBadge] = useState('');
  const [pDescription, setPDescription] = useState('');
  const [pFeatured, setPFeatured] = useState(false);
  const [pFeatures, setPFeatures] = useState<string[]>([]);
  const [newPkgFeature, setNewPkgFeature] = useState('');
  const [pkgError, setPkgError] = useState('');
  const [confirmDeletePkgId, setConfirmDeletePkgId] = useState<string | null>(null);

  // Contact & Social Links State
  const [cBrandName, setCBrandName] = useState(contact.brandName);
  const [cDisplayPhone, setCDisplayPhone] = useState(contact.displayPhone);
  const [cWhatsappUrl, setCWhatsappUrl] = useState(
    contact.whatsappUrl || `https://wa.me/${contact.whatsappNumber}`
  );
  const [cFacebookUrl, setCFacebookUrl] = useState(contact.facebookUrl);
  const [cMessengerUrl, setCMessengerUrl] = useState(contact.messengerUrl);
  const [cTiktokUrl, setCTiktokUrl] = useState(contact.tiktokUrl);
  const [cAddress, setCAddress] = useState(contact.address);

  // Settings State
  const [newPin, setNewPin] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    setCBrandName(contact.brandName);
    setCDisplayPhone(contact.displayPhone);
    setCWhatsappUrl(contact.whatsappUrl || `https://wa.me/${contact.whatsappNumber}`);
    setCFacebookUrl(contact.facebookUrl);
    setCMessengerUrl(contact.messengerUrl);
    setCTiktokUrl(contact.tiktokUrl);
    setCAddress(contact.address);
  }, [contact]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 3400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const filteredWebsites = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    return websites.filter((s) => {
      const matchesCat = categoryFilter === 'ALL' || s.category === categoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        String(s.id).includes(q)
      );
    });
  }, [websites, adminSearch, categoryFilter]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === storedPin) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      } catch {
        // ignore storage restrictions
      }
    } else {
      setPinError('ভুল পিন দিয়েছেন! সঠিক অ্যাডমিন পিন দিন।');
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    setPinInput('');
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const switchSection = (section: AdminSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openNewWebsiteForm = () => {
    setActiveSection('websites');
    setEditingWebsiteId('new');
    setWTitle('');
    setWCategory('Business');
    setWDeliveryTime('ডেলিভারি ২৪-৭২ ঘণ্টায়');
    setWLiveUrl('');
    setWImages([]);
    setNewImageUrlInput('');
    setWVideos([]);
    setNewVideoUrlInput('');
    setWDescription('');
    setWFullDetails('');
    setWFeatures([...TEMPLATE_FEATURES['Business']]);
    setNewFeatureInput('');
    setFormError('');
    setMobileMenuOpen(false);
  };

  const openEditWebsiteForm = (site: WebsiteTemplate) => {
    setActiveSection('websites');
    setEditingWebsiteId(site.id);
    setWTitle(site.title);
    setWCategory(site.category);
    setWDeliveryTime(site.deliveryTime || '');
    setWLiveUrl(site.liveUrl);
    setWImages(getSiteImages(site));
    setNewImageUrlInput('');
    setWVideos(getSiteVideos(site));
    setNewVideoUrlInput('');
    setWDescription(site.description);
    setWFullDetails(site.fullDetails || '');
    setWFeatures(
      site.features && site.features.length > 0
        ? [...site.features]
        : [...TEMPLATE_FEATURES[site.category]]
    );
    setNewFeatureInput('');
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddFeature = () => {
    const clean = newFeatureInput.trim();
    if (!clean) return;
    setWFeatures((prev) => [...prev, clean]);
    setNewFeatureInput('');
  };

  const handleAddImageUrl = () => {
    const clean = newImageUrlInput.trim();
    if (!clean) return;
    setWImages((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
    setNewImageUrlInput('');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    try {
      const encoded = await Promise.all(files.map((file) => compressImageFile(file)));
      setWImages((prev) => [...prev, ...encoded]);
      showToast(`${encoded.length}টি ছবি যোগ হয়েছে! নিচের "পরিবর্তন সেভ করুন" বাটনে ক্লিক করুন।`);
    } catch {
      setFormError('ছবি আপলোড করতে সমস্যা হয়েছে। সঠিক ইমেজ ফাইল বা URL ব্যবহার করুন।');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleMoveImage = (index: number, direction: -1 | 1) => {
    setWImages((prev) => {
      const targetIdx = index + direction;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  };

  const handleAddVideoUrl = () => {
    const clean = newVideoUrlInput.trim();
    if (!clean) return;
    setWVideos((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
    setNewVideoUrlInput('');
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    try {
      const storedUrls = await Promise.all(files.map((file) => saveLocalVideoFile(file)));
      setWVideos((prev) => [...prev, ...storedUrls]);
      showToast(`${storedUrls.length}টি ভিডিও যোগ হয়েছে! নিচের "পরিবর্তন সেভ করুন" বাটনে ক্লিক করুন।`);
    } catch {
      setFormError('ভিডিও আপলোড করতে সমস্যা হয়েছে। ভিডিও URL (YouTube/MP4) ব্যবহার করে দেখতে পারেন।');
    } finally {
      if (videoFileInputRef.current) videoFileInputRef.current.value = '';
    }
  };

  const handleSaveWebsite = (e: React.FormEvent) => {
    e.preventDefault();
    const title = wTitle.trim();
    const description = wDescription.trim();
    let liveUrl = wLiveUrl.trim();

    if (title.length < 2) {
      setFormError('ওয়েবসাইটের নাম লিখুন (কমপক্ষে ২ অক্ষর)।');
      return;
    }
    if (description.length < 5) {
      setFormError('কার্ডের সংক্ষিপ্ত বিবরণ লিখুন।');
      return;
    }
    if (!liveUrl || liveUrl === 'https://') {
      liveUrl = 'https://craftgrid-demos.vercel.app/custom-demo';
    } else if (!/^https?:\/\//i.test(liveUrl)) {
      liveUrl = `https://${liveUrl}`;
    }

    const cleanedFeatures = wFeatures.map((f) => f.trim()).filter(Boolean);
    const pendingImg = newImageUrlInput.trim();
    const cleanedImages = [...wImages, ...(pendingImg ? [pendingImg] : [])]
      .map((u) => u.trim())
      .filter(Boolean);
    const pendingVid = newVideoUrlInput.trim();
    const cleanedVideos = [...wVideos, ...(pendingVid ? [pendingVid] : [])]
      .map((u) => u.trim())
      .filter(Boolean);

    const primaryImage = cleanedImages[0] || '';

    if (editingWebsiteId === 'new') {
      const nextId = websites.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      const newSite: WebsiteTemplate = {
        id: nextId,
        title,
        category: wCategory,
        image: primaryImage,
        images: cleanedImages,
        videos: cleanedVideos,
        liveUrl,
        description,
        deliveryTime: wDeliveryTime.trim() || undefined,
        fullDetails: wFullDetails.trim() || undefined,
        features: cleanedFeatures.length > 0 ? cleanedFeatures : undefined,
      };
      onSaveWebsites([newSite, ...websites]);
      showToast(`"${title}" সফলভাবে ওয়েবসাইট তালিকায় যোগ হয়েছে!`);
    } else if (typeof editingWebsiteId === 'number') {
      const updated = websites.map((site) =>
        site.id === editingWebsiteId
          ? {
              ...site,
              title,
              category: wCategory,
              image: primaryImage,
              images: cleanedImages,
              videos: cleanedVideos,
              liveUrl,
              description,
              deliveryTime: wDeliveryTime.trim() || undefined,
              fullDetails: wFullDetails.trim() || undefined,
              features: cleanedFeatures.length > 0 ? cleanedFeatures : undefined,
            }
          : site
      );
      onSaveWebsites(updated);
      showToast(`"${title}" এর সব ছবি, ভিডিও ও বিস্তারিত আপডেট হয়েছে!`);
    }

    setEditingWebsiteId(null);
  };

  const handleDeleteWebsite = (id: number) => {
    const target = websites.find((w) => w.id === id);
    onSaveWebsites(websites.filter((w) => w.id !== id));
    setConfirmDeleteSiteId(null);
    if (editingWebsiteId === id) setEditingWebsiteId(null);
    showToast(`"${target?.title || 'ওয়েবসাইট'}" রিমুভ করা হয়েছে।`);
  };

  // Package handlers
  const openNewPackageForm = () => {
    setActiveSection('packages');
    setEditingPackageId('new');
    setPName('');
    setPDelivery('ডেলিভারি ৭ দিনে');
    setPBadge('');
    setPDescription('');
    setPFeatured(false);
    setPFeatures(['১০টি পেজ', '৫ GB VPS হোস্টিং', 'SSL সিকিউরিটি']);
    setNewPkgFeature('');
    setPkgError('');
    setMobileMenuOpen(false);
  };

  const openEditPackageForm = (pkg: AgencyPackage) => {
    setActiveSection('packages');
    setEditingPackageId(pkg.id);
    setPName(pkg.name);
    setPDelivery(pkg.delivery);
    setPBadge(pkg.badge || '');
    setPDescription(pkg.description || '');
    setPFeatured(Boolean(pkg.featured));
    setPFeatures([...pkg.features]);
    setNewPkgFeature('');
    setPkgError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSavePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) {
      setPkgError('প্যাকেজের নাম লিখুন।');
      return;
    }
    if (!pDelivery.trim()) {
      setPkgError('ডেলিভারি সময় লিখুন।');
      return;
    }
    const cleanFeatures = pFeatures.map((f) => f.trim()).filter(Boolean);
    if (cleanFeatures.length === 0) {
      setPkgError('কমপক্ষে ১টি ফিচার যোগ করুন।');
      return;
    }

    if (editingPackageId === 'new') {
      const created: AgencyPackage = {
        id: `pkg-${Date.now()}`,
        name: pName.trim(),
        delivery: pDelivery.trim(),
        featured: pFeatured,
        badge: pBadge.trim() || undefined,
        description: pDescription.trim() || undefined,
        features: cleanFeatures,
      };
      onSavePackages([...packages, created]);
      showToast(`"${created.name}" প্যাকেজ যোগ করা হয়েছে!`);
    } else if (editingPackageId) {
      onSavePackages(
        packages.map((p) =>
          p.id === editingPackageId
            ? {
                ...p,
                name: pName.trim(),
                delivery: pDelivery.trim(),
                featured: pFeatured,
                badge: pBadge.trim() || undefined,
                description: pDescription.trim() || undefined,
                features: cleanFeatures,
              }
            : p
        )
      );
      showToast(`"${pName.trim()}" প্যাকেজ আপডেট হয়েছে!`);
    }
    setEditingPackageId(null);
  };

  const handleDeletePackage = (id: string) => {
    onSavePackages(packages.filter((p) => p.id !== id));
    setConfirmDeletePkgId(null);
    if (editingPackageId === id) setEditingPackageId(null);
    showToast('প্যাকেজ রিমুভ করা হয়েছে।');
  };

  const handleUpdatePin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newPin.trim();
    if (cleaned.length < 4) {
      showToast('নতুন পিন কমপক্ষে ৪ অক্ষরের হতে হবে।');
      return;
    }
    try {
      localStorage.setItem(ADMIN_PIN_STORAGE_KEY, cleaned);
      setStoredPin(cleaned);
      setNewPin('');
      showToast('অ্যাডমিন পিন সফলভাবে পরিবর্তন হয়েছে!');
    } catch {
      showToast('পিন সেভ করতে সমস্যা হয়েছে।');
    }
  };

  const handleSaveContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = cDisplayPhone.trim();
    if (cleanedPhone.length < 5) {
      showToast('সঠিক ফোন / WhatsApp নম্বর লিখুন।');
      return;
    }
    const digits = normalizeWhatsAppDigits(cleanedPhone);
    const autoWaUrl = `https://wa.me/${digits}`;
    const finalWaUrl = cWhatsappUrl.trim()
      ? normalizeExternalUrl(cWhatsappUrl, autoWaUrl)
      : autoWaUrl;

    onSaveContact({
      ...contact,
      brandName: cBrandName.trim() || contact.brandName,
      displayPhone: cleanedPhone,
      whatsappNumber: digits,
      whatsappUrl: finalWaUrl,
      facebookUrl: normalizeExternalUrl(cFacebookUrl, contact.facebookUrl),
      messengerUrl: normalizeExternalUrl(cMessengerUrl, contact.messengerUrl),
      tiktokUrl: normalizeExternalUrl(cTiktokUrl, contact.tiktokUrl),
      address: cAddress.trim() || contact.address,
    });
    showToast('যোগাযোগের নম্বর ও সোশ্যাল লিংক সফলভাবে আপডেট হয়েছে!');
  };

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeSection) || NAV_ITEMS[0];

  /* ---------------- LOCKED FULL-PAGE LOGIN SCREEN ---------------- */
  if (!unlocked) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50 via-[#F0F9FF] to-white text-slate-900">
        <header className="border-b border-sky-100 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                {contact.brandName} অ্যাডমিন প্যানেল
              </span>
            </div>

            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:border-sky-400 hover:bg-sky-50 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4 text-sky-600" />
              মূল ওয়েবসাইটে ফিরে যান
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <motion.form
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleUnlock}
            className="w-full max-w-md rounded-2xl border border-sky-200 bg-white p-7 sm:p-8 shadow-xl shadow-sky-900/5 space-y-6"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                <KeyRound className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-extrabold text-slate-900">
                  অ্যাডমিন লগইন
                </h1>
                <p className="text-sm font-medium text-slate-600">
                  পুরো অ্যাডমিন ড্যাশবোর্ডে প্রবেশ করতে পিন দিন
                </p>
              </div>
            </div>

            {storedPin === DEFAULT_PIN && (
              <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-semibold text-slate-800 leading-relaxed">
                শুরুর ডিফল্ট পিন:{' '}
                <span className="font-mono font-extrabold text-sky-700">1234</span>। ভেতরে
                ঢুকে যেকোনো সময় নিজের পিন সেট করতে পারবেন।
              </div>
            )}

            {pinError && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-bold text-red-700"
              >
                {pinError}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-pin-page-input"
                className="block text-sm font-bold text-slate-800 mb-2"
              >
                অ্যাডমিন পিন / পাসকোড
              </label>
              <input
                id="admin-pin-page-input"
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="পিন লিখুন..."
                autoFocus
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base font-mono text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-base font-bold text-white shadow-md shadow-sky-600/20 hover:bg-sky-700 transition-colors"
              >
                <ShieldCheck className="h-5 w-5" />
                ড্যাশবোর্ডে প্রবেশ করুন
              </button>

              {storedPin === DEFAULT_PIN && (
                <button
                  type="button"
                  onClick={() => {
                    setUnlocked(true);
                    setPinError('');
                    try {
                      sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
                    } catch {
                      // ignore
                    }
                  }}
                  className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-bold text-sky-800 hover:bg-sky-100 transition-colors whitespace-nowrap"
                >
                  দ্রুত প্রবেশ (1234)
                </button>
              )}
            </div>
          </motion.form>
        </main>
      </div>
    );
  }

  /* ---------------- FULL-PAGE PROFESSIONAL ADMIN DASHBOARD ---------------- */
  return (
    <div className="min-h-screen flex bg-[#F4F8FB] text-slate-900">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="fixed top-5 right-5 z-50 flex items-center gap-2.5 rounded-xl bg-emerald-600 px-4 py-3 text-sm sm:text-base font-bold text-white shadow-xl"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-[#082F49] text-white border-r border-sky-900/70">
        {/* Sidebar Brand */}
        <div className="flex items-center gap-3 px-6 h-16 border-b border-sky-900/80 shrink-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-cyan-400 text-[#082F49] shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-lg font-extrabold text-white truncate">
              {contact.brandName} অ্যাডমিন
            </div>
            <div className="text-xs font-medium text-sky-300 truncate">
              সহজ কন্ট্রোল প্যানেল
            </div>
          </div>
        </div>

        {/* Sidebar Navigation Links */}
        <nav aria-label="Admin sidebar navigation" className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const countBadge =
              item.id === 'websites'
                ? websites.length
                : item.id === 'packages'
                  ? packages.length
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchSection(item.id)}
                className={`w-full flex items-start gap-3 rounded-xl px-3.5 py-3 text-left transition-colors ${
                  isActive
                    ? 'bg-sky-500/20 text-white border border-sky-400/40'
                    : 'text-sky-100/85 hover:bg-sky-900/60 hover:text-white border border-transparent'
                }`}
              >
                <Icon
                  className={`h-5 w-5 mt-0.5 shrink-0 ${
                    isActive ? 'text-sky-300' : 'text-sky-300/75'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold truncate">{item.label}</span>
                    {countBadge !== null && (
                      <span className="font-mono tabular-nums text-xs font-bold text-sky-300">
                        {countBadge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-sky-200/70 truncate">{item.hint}</p>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Actions */}
        <div className="p-4 border-t border-sky-900/80 space-y-2.5 shrink-0">
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#082F49] hover:bg-sky-50 transition-colors"
          >
            <Globe className="h-4 w-4 text-sky-600" />
            লাইভ ওয়েবসাইট দেখুন
          </button>

          <button
            type="button"
            onClick={handleLock}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-sky-800 bg-sky-950/60 px-4 py-2 text-xs font-bold text-sky-200 hover:bg-sky-900 hover:text-white transition-colors"
          >
            <Lock className="h-3.5 w-3.5" />
            অ্যাডমিন লক করুন
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col w-72 h-full bg-[#082F49] text-white shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 h-16 border-b border-sky-900">
                <span className="font-display text-lg font-extrabold">
                  {contact.brandName} অ্যাডমিন
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-lg text-sky-200 hover:bg-sky-900"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 p-4 space-y-1.5 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => switchSection(item.id)}
                      className={`w-full flex items-start gap-3 rounded-xl px-3.5 py-3 text-left ${
                        isActive ? 'bg-sky-500/25 text-white' : 'text-sky-100 hover:bg-sky-900/60'
                      }`}
                    >
                      <Icon className="h-5 w-5 mt-0.5 text-sky-300 shrink-0" />
                      <div>
                        <div className="text-sm font-bold">{item.label}</div>
                        <div className="text-xs text-sky-200/75">{item.hint}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="p-4 border-t border-sky-900 space-y-2">
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#082F49]"
                >
                  <ArrowLeft className="h-4 w-4 text-sky-600" />
                  মূল ওয়েবসাইটে ফিরুন
                </button>
                <button
                  type="button"
                  onClick={handleLock}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-sky-800 px-4 py-2 text-xs font-bold text-sky-200"
                >
                  <Lock className="h-3.5 w-3.5" />
                  লক করুন
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-sky-100 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-800"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <span>অ্যাডমিন প্যানেল</span>
                <span>/</span>
                <span className="text-sky-700 font-bold truncate">{activeNavMeta.label}</span>
              </div>
              <h1 className="font-display text-base sm:text-xl font-extrabold text-slate-900 truncate">
                {activeNavMeta.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeSection === 'websites' && editingWebsiteId === null && (
              <button
                type="button"
                onClick={openNewWebsiteForm}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-sky-700 transition-colors whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">নতুন ওয়েবসাইট যোগ করুন</span>
                <span className="sm:hidden">যোগ করুন</span>
              </button>
            )}

            {activeSection === 'packages' && editingPackageId === null && (
              <button
                type="button"
                onClick={openNewPackageForm}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-sky-700 transition-colors whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">নতুন প্যাকেজ যোগ করুন</span>
                <span className="sm:hidden">নতুন প্যাকেজ</span>
              </button>
            )}

            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/80 px-3.5 py-2 text-sm font-bold text-slate-800 hover:border-sky-400 hover:bg-sky-100 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4 text-sky-600" />
              <span className="hidden sm:inline">মূল সাইটে ফিরুন</span>
              <span className="sm:hidden">ফিরুন</span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-8">
          {/* ==================== SECTION 1: OVERVIEW ==================== */}
          {activeSection === 'overview' && (
            <div className="space-y-8">
              {/* Welcome Header Card */}
              <section className="rounded-2xl bg-gradient-to-r from-[#082F49] via-[#0C4A6E] to-[#0284C7] p-6 sm:p-8 text-white shadow-lg shadow-sky-900/10">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-2xl">
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                      স্বাগতম! এখান থেকে আপনার পুরো ওয়েবসাইট নিয়ন্ত্রণ করুন
                    </h2>
                    <p className="text-sm sm:text-base text-sky-100 leading-relaxed">
                      নতুন ওয়েবসাইট যোগ করা, পুরোনো ওয়েবসাইট মুছে ফেলা, View Details-এর ডিসক্রিপশন ও ছবি বদলানো এবং ফোন/WhatsApp/সোশ্যাল লিংক পরিবর্তন — সব কাজ এখান থেকেই কয়েক ক্লিকে করতে পারবেন।
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={openNewWebsiteForm}
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm sm:text-base font-extrabold text-[#082F49] shadow-md hover:bg-sky-50 transition-colors whitespace-nowrap"
                    >
                      <Plus className="h-4 w-4 text-sky-600" />
                      নতুন ওয়েবসাইট যোগ করুন
                    </button>
                    <button
                      type="button"
                      onClick={() => switchSection('contact')}
                      className="inline-flex items-center gap-2 rounded-xl border border-sky-300/60 bg-sky-500/25 px-5 py-3 text-sm sm:text-base font-bold text-white hover:bg-sky-500/40 transition-colors whitespace-nowrap"
                    >
                      <Phone className="h-4 w-4" />
                      নম্বর ও লিংক বদলান
                    </button>
                  </div>
                </div>
              </section>

              {/* 4 Clean Summary KPI Tiles */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => switchSection('websites')}
                  className="text-left rounded-2xl border border-sky-100 bg-white p-5 hover:border-sky-400 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-600">মোট ওয়েবসাইট</span>
                    <LayoutGrid className="h-5 w-5 text-sky-600" />
                  </div>
                  <div className="mt-2 font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                    {websites.length}টি
                  </div>
                  <p className="mt-1 text-xs font-semibold text-sky-700">
                    দেখতে ও এডিট করতে ক্লিক করুন →
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => switchSection('packages')}
                  className="text-left rounded-2xl border border-sky-100 bg-white p-5 hover:border-sky-400 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-600">সক্রিয় প্যাকেজ</span>
                    <PackageIcon className="h-5 w-5 text-sky-600" />
                  </div>
                  <div className="mt-2 font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                    {packages.length}টি
                  </div>
                  <p className="mt-1 text-xs font-semibold text-sky-700">
                    প্যাকেজ পরিবর্তন করতে ক্লিক করুন →
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => switchSection('contact')}
                  className="text-left rounded-2xl border border-sky-100 bg-white p-5 hover:border-sky-400 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-600">WhatsApp / ফোন</span>
                    <Phone className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div className="mt-2 font-mono text-xl font-extrabold text-slate-900 tabular-nums truncate">
                    {contact.displayPhone}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-sky-700">
                    নম্বর পরিবর্তন করতে ক্লিক করুন →
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => switchSection('contact')}
                  className="text-left rounded-2xl border border-sky-100 bg-white p-5 hover:border-sky-400 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-600">সোশ্যাল লিংক</span>
                    <Share2 className="h-5 w-5 text-sky-600" />
                  </div>
                  <div className="mt-2 font-display text-xl font-extrabold text-slate-900">
                    FB · Messenger · TikTok
                  </div>
                  <p className="mt-1 text-xs font-semibold text-sky-700">
                    সব লিংক একসাথে সেট করুন →
                  </p>
                </button>
              </section>

              {/* Step-by-Step Easy Bengali Guide */}
              <section className="rounded-2xl border border-sky-100 bg-white p-6 sm:p-7 space-y-5">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                  <HelpCircle className="h-5 w-5 text-sky-600 shrink-0" />
                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                      সহজ ব্যবহার নির্দেশিকা (কীভাবে কী করবেন)
                    </h3>
                    <p className="text-sm text-slate-600">
                      কোনো টেকনিক্যাল জ্ঞান ছাড়াই নিচের ৪টি কাজ সহজে করতে পারবেন
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <div className="font-display text-base font-extrabold text-slate-900">
                      ১. নতুন ওয়েবসাইট যোগ বা এডিট করা
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      বাম পাশের <span className="font-bold text-sky-700">ওয়েবসাইট ম্যানেজার</span>-এ যান। সেখান থেকে{' '}
                      <span className="font-bold">নতুন ওয়েবসাইট যোগ করুন</span> বাটনে ক্লিক করে নাম, Live Preview লিংক, ছবি, এবং View Details-এর বিস্তারিত ডিসক্রিপশন লিখলেই মূল সাইটে দেখাবে।
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-display text-base font-extrabold text-slate-900">
                      ২. যেকোনো ওয়েবসাইট মুছে ফেলা (Remove)
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      যে ওয়েবসাইটটি রাখতে চান না, তার কার্ডে থাকা লাল{' '}
                      <span className="font-bold text-red-700">রিমুভ</span> বাটনে ক্লিক করে "হ্যাঁ, মুছুন" চাপলেই সেটি তালিকা থেকে বাদ হয়ে যাবে।
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-display text-base font-extrabold text-slate-900">
                      ৩. ফোন নম্বর ও সোশ্যাল লিংক বদলানো
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      <span className="font-bold text-sky-700">নম্বর ও সোশ্যাল লিংক</span> মেনুতে গিয়ে আপনার নিজের ফোন নম্বর এবং Facebook, Messenger, WhatsApp ও TikTok লিংক বসিয়ে সেভ করুন। পুরো সাইটে সাথে সাথে আপডেট হয়ে যাবে।
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-display text-base font-extrabold text-slate-900">
                      ৪. অ্যাডমিন পিন নিরাপদ রাখা
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      <span className="font-bold text-sky-700">পিন ও রিসেট</span> মেনু থেকে আপনার পছন্দমতো নতুন গোপন পিন সেট করতে পারবেন। কাজ শেষে "অ্যাডমিন লক করুন" বাটনে ক্লিক করে বের হয়ে যান।
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* ==================== SECTION 2: WEBSITES MANAGER ==================== */}
          {activeSection === 'websites' && (
            <>
              {editingWebsiteId !== null ? (
                <motion.form
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleSaveWebsite}
                  className="rounded-2xl border border-sky-200 bg-white p-5 sm:p-8 shadow-sm space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                        {editingWebsiteId === 'new'
                          ? 'নতুন ওয়েবসাইট ও বিস্তারিত যোগ করুন'
                          : `ওয়েবসাইট এডিট করুন (#${String(editingWebsiteId).padStart(2, '0')})`}
                      </h2>
                      <p className="text-sm text-slate-600 mt-0.5">
                        এখানে দেওয়া সব তথ্য ওয়েবসাইট কার্ড, Live Preview বাটন এবং View Details পপআপে দেখাবে।
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingWebsiteId(null)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      তালিকায় ফিরে যান
                    </button>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Form Fields */}
                    <div className="lg:col-span-7 space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            ওয়েবসাইটের নাম *
                          </label>
                          <input
                            type="text"
                            value={wTitle}
                            onChange={(e) => setWTitle(e.target.value)}
                            placeholder="যেমন: Dhaka Fashion Store"
                            required
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base font-medium text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            ক্যাটাগরি *
                          </label>
                          <select
                            value={wCategory}
                            onChange={(e) =>
                              setWCategory(e.target.value as WebsiteTemplate['category'])
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base font-medium text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                          >
                            {TEMPLATE_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-sm font-bold text-slate-800">
                              Live Preview লিংক (URL)
                            </label>
                            {wLiveUrl.trim() && (
                              <a
                                href={
                                  /^https?:\/\//i.test(wLiveUrl.trim())
                                    ? wLiveUrl.trim()
                                    : `https://${wLiveUrl.trim()}`
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:underline"
                              >
                                <span>লিংক টেস্ট করুন</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                          <input
                            type="text"
                            value={wLiveUrl}
                            onChange={(e) => setWLiveUrl(e.target.value)}
                            placeholder="https://your-site.vercel.app"
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                          />
                          <p className="mt-1 text-xs text-slate-500">
                            "Live Preview" বাটনে ক্লিক করলে এই ওয়েবসাইটটি ওপেন হবে।
                          </p>
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            ডেলিভারি সময় (ঐচ্ছিক)
                          </label>
                          <input
                            type="text"
                            value={wDeliveryTime}
                            onChange={(e) => setWDeliveryTime(e.target.value)}
                            placeholder="যেমন: ডেলিভারি ২৪-৪৮ ঘণ্টায়"
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                          />
                        </div>
                      </div>

                      {/* Multi-Image Gallery Manager */}
                      <div className="rounded-2xl border border-sky-100 bg-sky-50/40 p-4 sm:p-5 space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <label className="block text-sm font-extrabold text-slate-900">
                              একাধিক ছবি যোগ করুন ({wImages.length}টি)
                            </label>
                            <p className="text-xs text-slate-600">
                              একাধিক ছবি দিলে কাস্টমারের সামনে একটার পর একটা অটোমেটিক পরিবর্তন হবে।
                            </p>
                          </div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-sky-800 hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0"
                          >
                            <Upload className="h-4 w-4 text-sky-600" />
                            একাধিক ছবি আপলোড
                          </button>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="relative flex-1">
                            <ImageIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sky-500" />
                            <input
                              type="text"
                              value={newImageUrlInput}
                              onChange={(e) => setNewImageUrlInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddImageUrl();
                                }
                              }}
                              placeholder="ছবির লিংক (https://...) লিখে যোগ করুন"
                              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleAddImageUrl}
                            className="inline-flex items-center justify-center gap-1 rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-700 shrink-0"
                          >
                            <Plus className="h-4 w-4" />
                            লিংক যোগ
                          </button>
                        </div>

                        {wImages.length > 0 ? (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                            {wImages.map((imgUrl, idx) => (
                              <div
                                key={`${imgUrl.slice(0, 24)}-${idx}`}
                                className="group relative rounded-xl border border-slate-200 bg-white overflow-hidden"
                              >
                                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                                  <img
                                    src={imgUrl}
                                    alt={`ছবি ${idx + 1}`}
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <div className="flex items-center justify-between gap-1 px-2 py-1.5 bg-white border-t border-slate-100 text-[11px] font-bold">
                                  <span className="text-sky-700">
                                    {idx === 0 ? 'প্রথম ছবি' : `ছবি #${idx + 1}`}
                                  </span>
                                  <div className="flex items-center gap-0.5">
                                    {idx > 0 && (
                                      <button
                                        type="button"
                                        onClick={() => handleMoveImage(idx, -1)}
                                        aria-label="Move image left"
                                        className="rounded p-1 text-slate-500 hover:bg-sky-50 hover:text-sky-700"
                                      >
                                        <ArrowLeft className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                    {idx < wImages.length - 1 && (
                                      <button
                                        type="button"
                                        onClick={() => handleMoveImage(idx, 1)}
                                        aria-label="Move image right"
                                        className="rounded p-1 text-slate-500 hover:bg-sky-50 hover:text-sky-700"
                                      >
                                        <ArrowRight className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setWImages((prev) => prev.filter((_, i) => i !== idx))
                                      }
                                      aria-label="Remove image"
                                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="rounded-xl border border-dashed border-sky-200 bg-white/80 py-4 text-center text-xs font-semibold text-slate-500">
                            এখনো কোনো ছবি যোগ করা হয়নি — ওপরে ফাইল আপলোড অথবা লিংক যোগ করুন।
                          </div>
                        )}
                      </div>

                      {/* Multi-Video Manager */}
                      <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <label className="block text-sm font-extrabold text-slate-900">
                              ভিডিও যোগ করুন ({wVideos.length}টি)
                            </label>
                            <p className="text-xs text-slate-600">
                              YouTube / Vimeo / সরাসরি MP4 লিংক অথবা কম্পিউটার থেকে ভিডিও ফাইল আপলোড করুন।
                            </p>
                          </div>
                          <input
                            ref={videoFileInputRef}
                            type="file"
                            accept="video/*"
                            multiple
                            onChange={handleVideoUpload}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => videoFileInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-sky-800 hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0"
                          >
                            <Film className="h-4 w-4 text-sky-600" />
                            ভিডিও আপলোড
                          </button>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="relative flex-1">
                            <Film className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sky-500" />
                            <input
                              type="text"
                              value={newVideoUrlInput}
                              onChange={(e) => setNewVideoUrlInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddVideoUrl();
                                }
                              }}
                              placeholder="YouTube, Vimeo বা MP4 ভিডিওর লিংক দিন..."
                              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleAddVideoUrl}
                            className="inline-flex items-center justify-center gap-1 rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-700 shrink-0"
                          >
                            <Plus className="h-4 w-4" />
                            ভিডিও যোগ
                          </button>
                        </div>

                        {wVideos.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            {wVideos.map((vidUrl, idx) => (
                              <div
                                key={`${vidUrl.slice(0, 24)}-${idx}`}
                                className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                              >
                                <div className="aspect-video bg-slate-950">
                                  <VideoPlayer url={vidUrl} title={`Video ${idx + 1}`} />
                                </div>
                                <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs font-bold">
                                  <span className="text-slate-700 truncate">
                                    ভিডিও #{idx + 1}{' '}
                                    {vidUrl.startsWith('idb://') ? '(আপলোড করা ফাইল)' : ''}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setWVideos((prev) => prev.filter((_, i) => i !== idx))
                                    }
                                    className="inline-flex items-center gap-1 text-red-600 hover:underline shrink-0"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    মুছুন
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-1.5">
                          কার্ডের সংক্ষিপ্ত বিবরণ *
                        </label>
                        <textarea
                          rows={2}
                          value={wDescription}
                          onChange={(e) => setWDescription(e.target.value)}
                          placeholder="ওয়েবসাইট কার্ডের নিচে ২ লাইনে কী লেখা দেখাবে..."
                          required
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-1.5">
                          View Details-এর সম্পূর্ণ ডিসক্রিপশন
                        </label>
                        <textarea
                          rows={4}
                          value={wFullDetails}
                          onChange={(e) => setWFullDetails(e.target.value)}
                          placeholder="কেউ 'View Details' বাটনে ক্লিক করলে যে বিস্তারিত বর্ণনা দেখতে পাবে তা এখানে লিখুন..."
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                        />
                      </div>
                    </div>

                    {/* Right Column: Live Thumbnail Preview + Features */}
                    <div className="lg:col-span-5 space-y-6">
                      <div className="rounded-2xl border border-sky-100 bg-sky-50/50 p-4 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-extrabold text-sky-700">
                          <span className="inline-flex items-center gap-1.5">
                            <Eye className="h-3.5 w-3.5" />
                            মূল সাইটে অটো স্লাইড যেমন দেখাবে
                          </span>
                          <span className="font-mono">
                            {wImages.length} ছবি · {wVideos.length} ভিডিও
                          </span>
                        </div>
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-sky-200 bg-white">
                          <TemplatePreview
                            site={{
                              id: typeof editingWebsiteId === 'number' ? editingWebsiteId : websites.length + 1,
                              title: wTitle || 'নতুন ওয়েবসাইট',
                              category: wCategory,
                              image: wImages[0] || '',
                              images: wImages,
                              videos: wVideos,
                              liveUrl: wLiveUrl || 'https://craftgrid.studio',
                              description: wDescription || 'বিবরণ...',
                            }}
                          />
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-sm font-extrabold text-slate-900">
                            বিস্তারিত ফিচারসমূহ ("যা যা থাকছে")
                          </label>
                          <button
                            type="button"
                            onClick={() => setWFeatures([...TEMPLATE_FEATURES[wCategory]])}
                            className="text-xs font-bold text-sky-600 hover:underline"
                          >
                            ক্যাটাগরি ডিফল্ট লোড
                          </button>
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newFeatureInput}
                            onChange={(e) => setNewFeatureInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddFeature();
                              }
                            }}
                            placeholder="নতুন ফিচার লিখুন..."
                            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleAddFeature}
                            className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-3.5 py-2 text-sm font-bold text-white hover:bg-sky-700 shrink-0"
                          >
                            <Plus className="h-4 w-4" />
                            যোগ
                          </button>
                        </div>

                        <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
                          {wFeatures.map((feat, idx) => (
                            <li
                              key={`${idx}-${feat.slice(0, 12)}`}
                              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2"
                            >
                              <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                              <input
                                type="text"
                                value={feat}
                                onChange={(e) =>
                                  setWFeatures((prev) =>
                                    prev.map((item, i) => (i === idx ? e.target.value : item))
                                  )
                                }
                                className="flex-1 bg-transparent text-sm font-medium text-slate-800 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setWFeatures((prev) => prev.filter((_, i) => i !== idx))
                                }
                                aria-label="Remove feature"
                                className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </li>
                          ))}
                          {wFeatures.length === 0 && (
                            <li className="text-xs text-slate-500 py-2 text-center">
                              কোনো ফিচার নেই — ওপরে লিখে যোগ করুন অথবা ডিফল্ট লোড করুন।
                            </li>
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
                    <button
                      type="button"
                      onClick={() => setEditingWebsiteId(null)}
                      className="rounded-xl border border-slate-200 px-5 py-2.5 text-base font-bold text-slate-700 hover:bg-slate-50"
                    >
                      বাতিল
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-2.5 text-base font-extrabold text-white shadow-md hover:bg-sky-700 transition-colors"
                    >
                      <Save className="h-4 w-4" />
                      পরিবর্তন সেভ করুন
                    </button>
                  </div>
                </motion.form>
              ) : (
                <div className="space-y-6">
                  {/* Search + Category Filter Bar */}
                  <div className="rounded-2xl border border-sky-100 bg-white p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="relative flex-1 max-w-md">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="search"
                          value={adminSearch}
                          onChange={(e) => setAdminSearch(e.target.value)}
                          placeholder="নাম, আইডি বা বিবরণ লিখে খুঁজুন..."
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm sm:text-base text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div className="text-sm font-bold text-slate-600 tabular-nums">
                        মোট পাওয়া গেছে: {filteredWebsites.length}টি / {websites.length}টি
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCategoryFilter('ALL')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                          categoryFilter === 'ALL'
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        সবগুলো
                      </button>
                      {TEMPLATE_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategoryFilter(cat)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                            categoryFilter === cat
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredWebsites.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-4">
                      <p className="text-lg font-bold text-slate-800">
                        এই ক্যাটাগরি বা সার্চে কোনো ওয়েবসাইট পাওয়া যায়নি
                      </p>
                      <div className="flex flex-wrap justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setAdminSearch('');
                            setCategoryFilter('ALL');
                          }}
                          className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                        >
                          সব ওয়েবসাইট দেখুন
                        </button>
                        <button
                          type="button"
                          onClick={openNewWebsiteForm}
                          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2 text-sm font-bold text-white hover:bg-sky-700"
                        >
                          <Plus className="h-4 w-4" />
                          নতুন ওয়েবসাইট যোগ করুন
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredWebsites.map((site) => {
                        const isDeleting = confirmDeleteSiteId === site.id;
                        const featureCount =
                          site.features?.length || TEMPLATE_FEATURES[site.category].length;
                        const imgCount = getSiteImages(site).length;
                        const vidCount = getSiteVideos(site).length;
                        return (
                          <div
                            key={site.id}
                            className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-slate-200 bg-white p-4 hover:border-sky-400 transition-colors"
                          >
                            <div className="w-full sm:w-40 aspect-[4/3] shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                              <TemplatePreview site={site} compact />
                            </div>

                            <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                              <div>
                                <div className="flex items-center justify-between gap-2 text-xs font-bold text-sky-700">
                                  <span>
                                    {site.category} · #{String(site.id).padStart(2, '0')}
                                  </span>
                                  <span className="text-slate-500 font-semibold tabular-nums">
                                    {imgCount} ছবি{vidCount > 0 ? ` · ${vidCount} ভিডিও` : ''} · {featureCount} ফিচার
                                  </span>
                                </div>
                                <h3 className="mt-1 font-display text-lg font-extrabold text-slate-900 truncate">
                                  {site.title}
                                </h3>
                                <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                                  {site.description}
                                </p>
                              </div>

                              {isDeleting ? (
                                <div className="flex items-center justify-between gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2">
                                  <span className="text-xs sm:text-sm font-bold text-red-700">
                                    সত্যিই রিমুভ করবেন?
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteWebsite(site.id)}
                                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                                    >
                                      হ্যাঁ, মুছুন
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteSiteId(null)}
                                      className="rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                                    >
                                      না
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => openEditWebsiteForm(site)}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-sky-700 transition-colors"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                    এডিট ও বিস্তারিত
                                  </button>
                                  <a
                                    href={site.liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                    ডেমো
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteSiteId(site.id)}
                                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50/70 px-3 py-2 text-xs sm:text-sm font-bold text-red-700 hover:bg-red-100 transition-colors ml-auto"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    রিমুভ
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* ==================== SECTION 3: PACKAGES MANAGER ==================== */}
          {activeSection === 'packages' && (
            <>
              {editingPackageId !== null ? (
                <motion.form
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleSavePackage}
                  className="rounded-2xl border border-sky-200 bg-white p-6 sm:p-8 space-y-5 max-w-3xl"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="font-display text-xl font-extrabold text-slate-900">
                        {editingPackageId === 'new' ? 'নতুন প্যাকেজ যোগ করুন' : 'প্যাকেজ এডিট করুন'}
                      </h2>
                      <p className="text-sm text-slate-600">
                        হোমপেজের প্যাকেজ সেকশনে এই তথ্যগুলো দেখাবে।
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingPackageId(null)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      ফিরে যান
                    </button>
                  </div>

                  {pkgError && (
                    <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-bold text-red-700">
                      {pkgError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">
                        প্যাকেজের নাম *
                      </label>
                      <input
                        type="text"
                        value={pName}
                        onChange={(e) => setPName(e.target.value)}
                        placeholder="যেমন: কর্পোরেট প্রো"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base font-medium focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">
                        ডেলিভারি সময় *
                      </label>
                      <input
                        type="text"
                        value={pDelivery}
                        onChange={(e) => setPDelivery(e.target.value)}
                        placeholder="যেমন: ডেলিভারি ৭ দিনে"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base font-medium focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">
                        ব্যাজ লেখা (ঐচ্ছিক)
                      </label>
                      <input
                        type="text"
                        value={pBadge}
                        onChange={(e) => setPBadge(e.target.value)}
                        placeholder="যেমন: সবচেয়ে জনপ্রিয়"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                    <label className="flex items-center gap-2.5 pt-5 cursor-pointer text-sm font-bold text-slate-800">
                      <input
                        type="checkbox"
                        checked={pFeatured}
                        onChange={(e) => setPFeatured(e.target.checked)}
                        className="h-4 w-4 accent-sky-600"
                      />
                      হাইলাইট (ডার্ক স্কাই) কার্ড হিসেবে দেখান
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">
                      View Details-এর বিস্তারিত ডিসক্রিপশন
                    </label>
                    <textarea
                      rows={3}
                      value={pDescription}
                      onChange={(e) => setPDescription(e.target.value)}
                      placeholder="প্যাকেজের View Details-এ ক্লিক করলে যে ডিসক্রিপশন দেখাবে..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="block text-sm font-bold text-slate-800">
                      প্যাকেজের ফিচারসমূহ
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newPkgFeature}
                        onChange={(e) => setNewPkgFeature(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newPkgFeature.trim()) {
                              setPFeatures((prev) => [...prev, newPkgFeature.trim()]);
                              setNewPkgFeature('');
                            }
                          }
                        }}
                        placeholder="নতুন ফিচার লিখুন..."
                        className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-sky-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newPkgFeature.trim()) {
                            setPFeatures((prev) => [...prev, newPkgFeature.trim()]);
                            setNewPkgFeature('');
                          }
                        }}
                        className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-700"
                      >
                        যোগ
                      </button>
                    </div>
                    <ul className="space-y-2">
                      {pFeatures.map((feat, i) => (
                        <li
                          key={`${i}-${feat.slice(0, 10)}`}
                          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2"
                        >
                          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                          <input
                            type="text"
                            value={feat}
                            onChange={(e) =>
                              setPFeatures((prev) =>
                                prev.map((x, idx) => (idx === i ? e.target.value : x))
                              )
                            }
                            className="flex-1 bg-transparent text-sm font-semibold text-slate-800 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setPFeatures((prev) => prev.filter((_, idx) => idx !== i))
                            }
                            className="text-slate-400 hover:text-red-600"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setEditingPackageId(null)}
                      className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700"
                    >
                      বাতিল
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-sky-700"
                    >
                      <Save className="h-4 w-4" />
                      সেভ করুন
                    </button>
                  </div>
                </motion.form>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {packages.map((pkg) => {
                    const isDeleting = confirmDeletePkgId === pkg.id;
                    return (
                      <div
                        key={pkg.id}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display text-xl font-extrabold text-slate-900">
                              {pkg.name}
                            </h3>
                            {pkg.badge && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-600">
                                <Sparkles className="h-3.5 w-3.5" />
                                {pkg.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-bold text-sky-600 mt-1">{pkg.delivery}</p>
                          <ul className="mt-4 space-y-2 text-sm font-semibold text-slate-700">
                            {pkg.features.map((f) => (
                              <li key={f} className="flex items-start gap-2">
                                <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {isDeleting ? (
                          <div className="flex items-center justify-between gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2">
                            <span className="text-xs font-bold text-red-700">রিমুভ করবেন?</span>
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeletePackage(pkg.id)}
                                className="rounded-lg bg-red-600 px-3 py-1 text-xs font-bold text-white"
                              >
                                হ্যাঁ
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePkgId(null)}
                                className="rounded-lg bg-white border border-slate-200 px-3 py-1 text-xs font-bold"
                              >
                                না
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                            <button
                              type="button"
                              onClick={() => openEditPackageForm(pkg)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-sky-700"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              এডিট করুন
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePkgId(pkg.id)}
                              className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs sm:text-sm font-bold text-red-700 hover:bg-red-100 ml-auto"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              রিমুভ
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* ==================== SECTION 4: CONTACT & SOCIAL LINKS ==================== */}
          {activeSection === 'contact' && (
            <form onSubmit={handleSaveContactSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                    <Phone className="h-5 w-5 text-sky-600" />
                    <div>
                      <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                        যোগাযোগের নম্বর ও ব্র্যান্ড তথ্য
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600">
                        এখানে নম্বর পরিবর্তন করলে হিরো বাটন, ব্যানার, ফুটার ও মডালে নতুন নম্বর দেখাবে।
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">
                        ফোন / WhatsApp নম্বর *
                      </label>
                      <input
                        type="text"
                        value={cDisplayPhone}
                        onChange={(e) => {
                          const nextPhone = e.target.value;
                          const prevAuto = `https://wa.me/${normalizeWhatsAppDigits(cDisplayPhone)}`;
                          setCDisplayPhone(nextPhone);
                          if (!cWhatsappUrl.trim() || cWhatsappUrl.trim() === prevAuto) {
                            setCWhatsappUrl(`https://wa.me/${normalizeWhatsAppDigits(nextPhone)}`);
                          }
                        }}
                        placeholder="01794000169"
                        required
                        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-base font-medium text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">
                        ব্র্যান্ড নাম
                      </label>
                      <input
                        type="text"
                        value={cBrandName}
                        onChange={(e) => setCBrandName(e.target.value)}
                        placeholder="CraftGrid"
                        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-base font-medium text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">
                      অফিস ঠিকানা (ফুটার)
                    </label>
                    <input
                      type="text"
                      value={cAddress}
                      onChange={(e) => setCAddress(e.target.value)}
                      placeholder="Green Road, Farmgate, Dhaka-1215, Bangladesh"
                      className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                    <Share2 className="h-5 w-5 text-sky-600" />
                    <div>
                      <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                        সোশ্যাল মিডিয়া লিংক (Facebook, Messenger, WhatsApp, TikTok)
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600">
                        ডান নিচের ফ্লোটিং বাটন ও ফুটারে এই লিংকগুলো সরাসরি কাজ করবে।
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-bold text-slate-800">
                          WhatsApp লিংক (URL)
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setCWhatsappUrl(
                              `https://wa.me/${normalizeWhatsAppDigits(cDisplayPhone)}`
                            )
                          }
                          className="text-xs font-bold text-sky-600 hover:underline"
                        >
                          নম্বর থেকে তৈরি করুন
                        </button>
                      </div>
                      <input
                        type="text"
                        value={cWhatsappUrl}
                        onChange={(e) => setCWhatsappUrl(e.target.value)}
                        placeholder="https://wa.me/8801794000169"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-bold text-slate-800">
                          Facebook লিংক
                        </label>
                        {cFacebookUrl.trim() && (
                          <a
                            href={normalizeExternalUrl(cFacebookUrl, '#')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:underline"
                          >
                            টেস্ট
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="text"
                        value={cFacebookUrl}
                        onChange={(e) => setCFacebookUrl(e.target.value)}
                        placeholder="https://facebook.com/yourpage"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-bold text-slate-800">
                          Messenger লিংক
                        </label>
                        {cMessengerUrl.trim() && (
                          <a
                            href={normalizeExternalUrl(cMessengerUrl, '#')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:underline"
                          >
                            টেস্ট
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="text"
                        value={cMessengerUrl}
                        onChange={(e) => setCMessengerUrl(e.target.value)}
                        placeholder="https://m.me/yourpage"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-bold text-slate-800">
                          TikTok লিংক
                        </label>
                        {cTiktokUrl.trim() && (
                          <a
                            href={normalizeExternalUrl(cTiktokUrl, '#')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:underline"
                          >
                            টেস্ট
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="text"
                        value={cTiktokUrl}
                        onChange={(e) => setCTiktokUrl(e.target.value)}
                        placeholder="https://tiktok.com/@yourprofile"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-3 border-t border-slate-100">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-2.5 text-base font-extrabold text-white shadow-md hover:bg-sky-700 transition-colors"
                    >
                      <Save className="h-4 w-4" />
                      নম্বর ও লিংক সেভ করুন
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Live Contact & Social Preview */}
              <div className="lg:col-span-5 rounded-2xl border border-sky-200 bg-white p-6 space-y-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
                  লাইভ প্রিভিউ — সাইটে যেমন দেখাবে
                </div>

                <div className="rounded-xl bg-[#082F49] p-5 text-white space-y-3">
                  <div className="font-display text-lg font-extrabold">
                    {cBrandName || 'CraftGrid'} Studio
                  </div>
                  <p className="text-xs text-sky-200/80">{cAddress}</p>
                  <div className="pt-2 border-t border-sky-800 text-sm font-semibold">
                    WhatsApp / ফোন: <span className="font-mono text-sky-300">{cDisplayPhone}</span>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
                    <span className="font-bold text-slate-700 inline-flex items-center gap-2">
                      <MessageCircle className="h-4 w-4 text-emerald-600" />
                      WhatsApp
                    </span>
                    <span className="text-xs text-slate-500 truncate max-w-[200px]">
                      {cWhatsappUrl}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
                    <span className="font-bold text-slate-700">Facebook</span>
                    <span className="text-xs text-slate-500 truncate max-w-[200px]">
                      {cFacebookUrl}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
                    <span className="font-bold text-slate-700">Messenger</span>
                    <span className="text-xs text-slate-500 truncate max-w-[200px]">
                      {cMessengerUrl}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
                    <span className="font-bold text-slate-700">TikTok</span>
                    <span className="text-xs text-slate-500 truncate max-w-[200px]">
                      {cTiktokUrl}
                    </span>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* ==================== SECTION 5: SETTINGS & RESET ==================== */}
          {activeSection === 'settings' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
              <form
                onSubmit={handleUpdatePin}
                className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <div className="flex items-center gap-2.5">
                  <KeyRound className="h-5 w-5 text-sky-600" />
                  <h2 className="font-display text-lg font-extrabold text-slate-900">
                    অ্যাডমিন পিন পরিবর্তন করুন
                  </h2>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  বর্তমান পিন দিয়ে আপনার অ্যাডমিন ড্যাশবোর্ড সুরক্ষিত আছে। নিরাপত্তার জন্য নিজের পছন্দমতো নতুন পিন সেট করতে পারেন।
                </p>
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <input
                    type="password"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    placeholder="নতুন পিন (কমপক্ষে ৪ অক্ষর)"
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-base focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-700 whitespace-nowrap"
                  >
                    পিন আপডেট করুন
                  </button>
                </div>
              </form>

              <div className="rounded-2xl border border-red-200 bg-white p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <RotateCcw className="h-5 w-5 text-red-600" />
                  <h2 className="font-display text-lg font-extrabold text-slate-900">
                    ডিফল্ট ডাটা রিস্টোর করুন
                  </h2>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  আপনি যদি সব পরিবর্তন বাতিল করে শুরুর ২০টি ওয়েবসাইট, প্যাকেজ এবং ডিফল্ট যোগাযোগের তথ্য ফিরিয়ে আনতে চান, নিচের বাটন ব্যবহার করুন।
                </p>
                {confirmReset ? (
                  <div className="flex flex-col gap-3 rounded-xl bg-red-50 border border-red-200 p-4">
                    <span className="text-sm font-bold text-red-800">
                      নিশ্চিত? কাস্টম পরিবর্তনগুলো মুছে ডিফল্ট ডাটা ফিরে আসবে।
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetAll();
                          setConfirmReset(false);
                          showToast('ডিফল্ট ওয়েবসাইট ও প্যাকেজ রিস্টোর করা হয়েছে!');
                        }}
                        className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
                      >
                        হ্যাঁ, রিস্টোর করুন
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700"
                      >
                        বাতিল
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-5 py-2.5 text-sm font-bold text-red-700 hover:bg-red-100 transition-colors"
                  >
                    <RotateCcw className="h-4 w-4" />
                    ডিফল্ট ডাটা রিস্টোর করুন
                  </button>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
