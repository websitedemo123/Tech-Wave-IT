import { useEffect, useState } from 'react';
import { Check, ExternalLink, Film, Image as ImageIcon, MessageCircle, Phone, Send, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  getSiteImages,
  getSiteVideos,
  getWhatsAppHref,
  type AgencyContact,
  type AgencyPackage,
  type WebsiteTemplate,
} from '../data/websitesData';
import { TemplatePreview } from './TemplatePreview';
import { VideoPlayer } from './VideoPlayer';

export type OrderSelection =
  | { kind: 'template'; item: WebsiteTemplate }
  | { kind: 'package'; item: AgencyPackage }
  | { kind: 'consultation' };

interface QuickOrderModalProps {
  selection: OrderSelection | null;
  onClose: () => void;
  contactInfo: AgencyContact;
}

export const TEMPLATE_FEATURES: Record<WebsiteTemplate['category'], string[]> = {
  'E-Commerce': [
    'রেসপনসিভ প্রোডাক্ট গ্রিড ও কার্ট ড্রয়ার',
    'ক্যাটাগরি ফিল্টার, সার্চ ও WhatsApp চেকআউট',
    'ক্লিন React + Tailwind সোর্স কোড',
    'ফ্রি Vercel / GitHub Pages ডিপ্লয়মেন্ট গাইড',
  ],
  Portfolio: [
    'হাই-কনট্রাস্ট এডিটোরিয়াল প্রজেক্ট গ্যালারি',
    'কেস স্টাডি সেকশন ও সিভি ডাউনলোড বাটন',
    'সব মোবাইল ও ডেস্কটপ স্ক্রিনে পারফেক্ট ফিট',
    'ফ্রি লোগো, ফন্ট ও কালার কাস্টমাইজেশন',
  ],
  Business: [
    'কনভার্সন-ফোকাসড সার্ভিস ও কেস স্টাডি সেকশন',
    'কন্ট্যাক্ট ফর্ম ও WhatsApp লিড বাটন',
    'SEO-ফ্রেন্ডলি কোড ও দ্রুত লোডিং স্পিড',
    'ফ্রি ডিপ্লয়মেন্ট ও হোস্টিং সেটআপ সহায়তা',
  ],
  Restaurant: [
    'ক্যাটাগরি অনুযায়ী মেনু ও প্রাইসিং লেআউট',
    'টেবিল রিজার্ভেশন ও WhatsApp অর্ডার ফ্লো',
    'মোবাইল-ফ্রেন্ডলি ট্যাপ বাটন ও ম্যাপ লোকেশন',
    'ফ্রি লোগো, মেনু ও ছবি পরিবর্তন সাপোর্ট',
  ],
  'Landing Page': [
    'হাই-কনভার্টিং হিরো, ফিচার ও লেআউট গ্রিড',
    'ভ্যালিডেটেড ইমেইল ও লিড ক্যাপচার ফর্ম',
    'আধুনিক মাইক্রো-অ্যানিমেশন ও ফাস্ট পারফরম্যান্স',
    'ফ্রি Vercel / GitHub Pages ডিপ্লয়মেন্ট গাইড',
  ],
};

export function QuickOrderModal({ selection, onClose, contactInfo }: QuickOrderModalProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [mediaMode, setMediaMode] = useState<'images' | 'videos'>('images');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);

  useEffect(() => {
    setName('');
    setContact('');
    setNotes('');
    setError('');
    setSubmitted(false);
    setActiveImageIdx(0);
    setActiveVideoIdx(0);
    if (selection?.kind === 'template') {
      const imgs = getSiteImages(selection.item);
      const vids = getSiteVideos(selection.item);
      setMediaMode(imgs.length === 0 && vids.length > 0 ? 'videos' : 'images');
    } else {
      setMediaMode('images');
    }
  }, [selection]);

  useEffect(() => {
    if (!selection) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selection, onClose]);

  const title = !selection
    ? ''
    : selection.kind === 'template'
    ? selection.item.title
    : selection.kind === 'package'
    ? `${selection.item.name} ওয়েবসাইট প্যাকেজ`
    : 'ফ্রি ওয়েবসাইট কনসালটেশন ও বিস্তারিত';

  const subtitle = !selection
    ? ''
    : selection.kind === 'template'
    ? `${selection.item.category} · টেমপ্লেট #${String(selection.item.id).padStart(2, '0')}${
        selection.item.deliveryTime ? ` · ${selection.item.deliveryTime}` : ''
      }`
    : selection.kind === 'package'
    ? `১ বছরের ডোমেইন ও হোস্টিং অন্তর্ভুক্ত · ${selection.item.delivery}`
    : 'আপনার ব্যবসার ধরন অনুযায়ী সঠিক প্যাকেজ ও বিস্তারিত জেনে নিন';

  const description =
    selection?.kind === 'template'
      ? selection.item.description
      : selection?.kind === 'package'
      ? selection.item.description?.trim() ||
        `এই প্যাকেজে ${selection.item.delivery} এবং প্রয়োজনীয় সব আধুনিক ফিচার অন্তর্ভুক্ত রয়েছে।`
      : 'আপনার ব্যবসার প্রয়োজন অনুযায়ী কাস্টম পরামর্শ ও সম্পূর্ণ প্রজেক্ট পরিকল্পনা পেতে কথা বলুন।';

  const extraDetails =
    selection?.kind === 'template' && selection.item.fullDetails?.trim()
      ? selection.item.fullDetails.trim()
      : '';

  const features = !selection
    ? []
    : selection.kind === 'template'
    ? selection.item.features && selection.item.features.length > 0
      ? selection.item.features
      : TEMPLATE_FEATURES[selection.item.category]
    : selection.kind === 'package'
    ? selection.item.features
    : [
        'ব্যবসার ধরন অনুযায়ী ফ্রি প্যাকেজ পরামর্শ',
        '১ বছরের ডোমেইন + VPS হোস্টিং গাইডলাইন',
        '২৪ ঘণ্টার মধ্যে স্পষ্ট পরিকল্পনা ও সময়সীমা',
        'বিকাশ, নগদ ও ব্যাংক ট্রান্সফার সুবিধা',
      ];

  const whatsappText = !selection
    ? ''
    : selection.kind === 'consultation'
    ? `আসসালামু আলাইকুম ${contactInfo.brandName}! আমি আমার ব্যবসার জন্য নতুন ওয়েবসাইট তৈরি করতে চাই। দয়া করে বিস্তারিত ও পরামর্শ দিন।`
    : `আসসালামু আলাইকুম ${contactInfo.brandName}! আমি "${title}" সম্পর্কে বিস্তারিত জানতে ও অর্ডার করতে চাই।`;

  const whatsappUrl = getWhatsAppHref(contactInfo, whatsappText);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedContact = contact.trim();

    if (trimmedName.length < 2) {
      setError('দয়া করে আপনার নাম লিখুন।');
      return;
    }

    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    const looksLikePhone = /^[+\d\s()-]{7,20}$/.test(trimmedContact);
    if (!looksLikeEmail && !looksLikePhone) {
      setError('সঠিক মোবাইল/WhatsApp নম্বর অথবা ইমেইল দিন।');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  return (
    <AnimatePresence>
      {selection && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200">
              <div className="min-w-0 pr-4">
                <div className="text-sm font-semibold text-sky-600">{subtitle}</div>
                <h2
                  id="order-modal-title"
                  className="font-display text-xl sm:text-2xl font-bold text-slate-900 truncate"
                >
                  {title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Preview + Description & Included Features (No Price) */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-5 items-start">
                {selection.kind === 'template' && (() => {
                  const templateImages = getSiteImages(selection.item);
                  const templateVideos = getSiteVideos(selection.item);
                  const hasVideos = templateVideos.length > 0;
                  const hasImages = templateImages.length > 0;

                  return (
                    <div className="sm:col-span-2 space-y-3">
                      {hasVideos && hasImages && (
                        <div className="grid grid-cols-2 gap-1 rounded-xl bg-sky-50 border border-sky-100 p-1">
                          <button
                            type="button"
                            onClick={() => setMediaMode('images')}
                            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition-colors ${
                              mediaMode === 'images'
                                ? 'bg-white text-sky-700 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            <ImageIcon className="h-3.5 w-3.5" />
                            ছবি ({templateImages.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setMediaMode('videos')}
                            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition-colors ${
                              mediaMode === 'videos'
                                ? 'bg-white text-sky-700 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            <Film className="h-3.5 w-3.5" />
                            ভিডিও ({templateVideos.length})
                          </button>
                        </div>
                      )}

                      <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-xs">
                        {mediaMode === 'videos' && hasVideos ? (
                          <VideoPlayer
                            url={templateVideos[activeVideoIdx] || templateVideos[0]}
                            title={`${selection.item.title} video demo`}
                          />
                        ) : (
                          <TemplatePreview
                            site={selection.item}
                            activeIndex={activeImageIdx}
                            onActiveIndexChange={setActiveImageIdx}
                          />
                        )}
                      </div>

                      {mediaMode === 'images' && templateImages.length > 1 && (
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                          {templateImages.map((imgUrl, idx) => (
                            <button
                              key={`${imgUrl}-${idx}`}
                              type="button"
                              onClick={() => setActiveImageIdx(idx)}
                              aria-label={`View image ${idx + 1}`}
                              className={`h-11 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                                activeImageIdx === idx
                                  ? 'border-sky-500 ring-2 ring-sky-500/25'
                                  : 'border-slate-200 opacity-75 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={imgUrl}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}

                      {mediaMode === 'videos' && templateVideos.length > 1 && (
                        <div className="flex flex-wrap gap-1.5">
                          {templateVideos.map((_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setActiveVideoIdx(idx)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold border transition-colors ${
                                activeVideoIdx === idx
                                  ? 'border-sky-500 bg-sky-50 text-sky-700'
                                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <Film className="h-3 w-3" />
                              ভিডিও {idx + 1}
                            </button>
                          ))}
                        </div>
                      )}

                      <a
                        href={selection.item.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50/80 px-4 py-2.5 text-sm sm:text-base font-bold text-sky-700 hover:bg-sky-600 hover:text-white hover:border-sky-600 transition-colors"
                      >
                        <span>Live Preview</span>
                        <ExternalLink className="h-4 w-4 shrink-0" />
                      </a>
                    </div>
                  );
                })()}

                <div
                  className={
                    selection.kind === 'template' ? 'sm:col-span-3 space-y-4' : 'sm:col-span-5 space-y-4'
                  }
                >
                  <div className="rounded-xl border border-sky-100 bg-sky-50/40 p-4 space-y-2">
                    <div className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-sky-600">
                      বিস্তারিত বিবরণ (Description)
                    </div>
                    <p className="text-base font-medium leading-relaxed text-slate-800">
                      {description}
                    </p>
                    {extraDetails && (
                      <p className="pt-2 border-t border-slate-200 text-sm sm:text-base leading-relaxed text-slate-700 whitespace-pre-line">
                        {extraDetails}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="text-sm font-bold text-slate-900 mb-2">
                      যা যা থাকছে:
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" aria-label="Included features">
                      {features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-base text-slate-700">
                          <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp & Call Box */}
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="text-base font-bold text-slate-900">
                    সরাসরি WhatsApp বা ফোনে বিস্তারিত জানুন
                  </div>
                  <p className="text-sm text-slate-600">
                    ফোন / WhatsApp:{' '}
                    <a
                      href={`tel:${contactInfo.displayPhone}`}
                      className="font-bold text-slate-800 hover:text-sky-600 hover:underline"
                    >
                      {contactInfo.displayPhone}
                    </a>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <a
                    href={`tel:${contactInfo.displayPhone}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm sm:text-base font-semibold text-slate-800 hover:border-sky-400 hover:text-sky-600 transition-colors whitespace-nowrap"
                  >
                    <Phone className="h-4 w-4 text-sky-600" />
                    কল করুন
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-5 py-2.5 text-sm sm:text-base font-semibold text-white hover:bg-[#15803D] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp করুন
                  </a>
                </div>
              </div>

              {/* Divider */}
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200" />
                <span className="mx-3 shrink-0 text-sm font-medium text-slate-500">
                  অথবা নিচের ফর্মটি পূরণ করুন
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              {/* Validated Inquiry Form */}
              {submitted ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
                    <Check className="h-5 w-5 text-emerald-600 shrink-0" />
                    আপনার অনুরোধ সফলভাবে জমা হয়েছে!
                  </div>
                  <p className="text-base text-slate-700">
                    ধন্যবাদ <span className="font-semibold text-slate-900">{name}</span>। আমরা খুব শীঘ্রই{' '}
                    <span className="font-semibold text-slate-900">{contact}</span> নম্বরে/ইমেইলে বিস্তারিতসহ আপনার সাথে যোগাযোগ করবো।
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-3">
                    <a
                      href={getWhatsAppHref(
                        contactInfo,
                        `আসসালামু আলাইকুম! আমি "${title}" সম্পর্কে বিস্তারিত জানতে ফর্ম পূরণ করেছি। নাম: ${name}, যোগাযোগ: ${contact}${notes ? `, তথ্য: ${notes}` : ''}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp-এ কথা বলুন
                    </a>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      বন্ধ করুন
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} noValidate className="space-y-4">
                  {error && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
                    >
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="buyer-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
                        আপনার নাম
                      </label>
                      <input
                        id="buyer-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="যেমন: তারেক রহমান"
                        required
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>
                    <div>
                      <label htmlFor="buyer-contact" className="block text-sm font-semibold text-slate-700 mb-1.5">
                        মোবাইল / WhatsApp নম্বর বা ইমেইল
                      </label>
                      <input
                        id="buyer-contact"
                        type="text"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="017xxxxxxxx বা email@domain.com"
                        required
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="buyer-notes" className="block text-sm font-semibold text-slate-700 mb-1.5">
                      ব্যবসার ধরন বা কাস্টমাইজেশন নোট (ঐচ্ছিক)
                    </label>
                    <textarea
                      id="buyer-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="আপনার ডোমেইন নাম, লোগো বা পছন্দের কালার সম্পর্কে লিখতে পারেন..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-1">
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-lg border border-slate-200 px-4 py-2.5 text-base font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      বাতিল
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-base font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Send className="h-4 w-4" />
                      বিস্তারিত জানতে পাঠান
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
