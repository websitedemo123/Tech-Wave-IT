import { useEffect, useRef, useState } from 'react';
import { MessagesSquare, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AGENCY_CONTACT,
  getWhatsAppHref,
  normalizeExternalUrl,
  type AgencyContact,
} from '../data/websitesData';

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
    </svg>
  );
}

function MessengerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.145 2 11.259c0 2.912 1.454 5.512 3.726 7.21V22l3.405-1.869c.909.251 1.872.387 2.869.387 5.523 0 10-4.145 10-9.259C22 6.145 17.523 2 12 2zm.993 12.463-2.546-2.716-4.967 2.716 5.465-5.802 2.608 2.716 4.904-2.716-5.464 5.802z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.79 14.07c-.24.68-1.42 1.31-1.97 1.39-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.38.79-.38.2 0 .39.01.56.01.18 0 .42-.07.66.5.24.59.82 2.02.89 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.31.4-.44.53-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.02 2.1 1.33 2.4 1.48.3.15.48.13.66-.07.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.07.12.07.7-.17 1.38z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.23 8.23 0 0 0 4.76 1.5v-3.4a4.85 4.85 0 0 1-1-.22z" />
    </svg>
  );
}

export function FloatingSocialMenu({ contact }: { contact: AgencyContact }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const socialItems = [
    {
      name: 'TikTok',
      href: normalizeExternalUrl(contact.tiktokUrl, AGENCY_CONTACT.tiktokUrl),
      icon: <TikTokIcon />,
      bgClass: 'bg-[#111116] hover:bg-black text-white border border-fuchsia-400/50 shadow-slate-950/40',
      labelClass: 'text-slate-900',
    },
    {
      name: 'WhatsApp',
      href: getWhatsAppHref(contact),
      icon: <WhatsAppIcon />,
      bgClass: 'bg-[#16A34A] hover:bg-[#15803D] text-white shadow-emerald-900/30',
      labelClass: 'text-emerald-800',
    },
    {
      name: 'Messenger',
      href: normalizeExternalUrl(contact.messengerUrl, AGENCY_CONTACT.messengerUrl),
      icon: <MessengerIcon />,
      bgClass:
        'bg-gradient-to-tr from-[#0084FF] via-[#9333EA] to-[#FF4D8D] hover:brightness-110 text-white shadow-sky-900/30',
      labelClass: 'text-sky-700',
    },
    {
      name: 'Facebook',
      href: normalizeExternalUrl(contact.facebookUrl, AGENCY_CONTACT.facebookUrl),
      icon: <FacebookIcon />,
      bgClass: 'bg-[#1877F2] hover:bg-[#1465D1] text-white shadow-sky-900/30',
      labelClass: 'text-sky-800',
    },
  ];

  return (
    <div
      ref={containerRef}
      className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3"
    >
      {/* Expanding Social Action Icons */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-end gap-2.5 pb-1"
            role="menu"
            aria-label="Social media contact options"
          >
            {socialItems.map((item, idx) => {
              const reverseDelay = (socialItems.length - 1 - idx) * 0.055;
              const exitDelay = idx * 0.04;
              return (
                <motion.a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setIsOpen(false)}
                  initial={{ opacity: 0, y: 24, scale: 0.45, x: 12 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    x: 0,
                    transition: {
                      type: 'spring',
                      stiffness: 420,
                      damping: 24,
                      delay: reverseDelay,
                    },
                  }}
                  exit={{
                    opacity: 0,
                    y: 18,
                    scale: 0.45,
                    transition: { duration: 0.16, delay: exitDelay },
                  }}
                  whileHover={{ scale: 1.07, x: -4 }}
                  whileTap={{ scale: 0.94 }}
                  className="group flex items-center gap-2.5"
                >
                  <span
                    className={`rounded-xl border border-slate-200 bg-white/95 backdrop-blur-md px-3.5 py-1.5 text-sm font-extrabold shadow-lg shadow-slate-950/10 transition-transform ${item.labelClass}`}
                  >
                    {item.name}
                  </span>
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-all ${item.bgClass}`}
                  >
                    {item.icon}
                  </span>
                </motion.a>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Floating Hub Toggle Button */}
      <div className="relative">
        {!isOpen && (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.48], opacity: [0.5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 rounded-full bg-sky-400"
          />
        )}
        <motion.button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close social links menu' : 'Open social links menu'}
          animate={isOpen ? { y: 0 } : { y: [0, -3, 0] }}
          transition={
            isOpen
              ? { duration: 0.2 }
              : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
          }
          whileHover={{ scale: 1.09 }}
          whileTap={{ scale: 0.93 }}
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] text-white shadow-xl shadow-sky-900/30 ring-2 ring-white/95 hover:brightness-110 transition-all"
        >
          <AnimatePresence mode="wait" initial={false}>
            {isOpen ? (
              <motion.span
                key="close"
                initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.18 }}
                className="inline-flex"
              >
                <X className="h-6 w-6" />
              </motion.span>
            ) : (
              <motion.span
                key="open"
                initial={{ rotate: 90, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: -90, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.18 }}
                className="inline-flex"
              >
                <MessagesSquare className="h-6 w-6" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}
