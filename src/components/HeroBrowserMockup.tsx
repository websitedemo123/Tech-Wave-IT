import { motion } from 'motion/react';
import { ShieldCheck, Sparkles, TrendingUp, Zap } from 'lucide-react';

export function HeroBrowserMockup() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="relative mx-auto w-full max-w-[560px] lg:max-w-none pt-7 pb-9 px-3 sm:px-6"
    >
      {/* Rotating Subtle Orbital Ring */}
      <motion.div
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute inset-4 rounded-full border border-dashed border-sky-300/80"
      />

      {/* Ambient Breathing Sky Blue Glow */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.35, 0.65, 0.35], scale: [0.96, 1.04, 0.96] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-6 rounded-3xl bg-gradient-to-tr from-sky-500/25 via-cyan-400/20 to-sky-300/25 blur-2xl"
      />

      {/* Main Deep Ocean Sky Browser Frame */}
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ y: -8, scale: 1.01 }}
        className="relative rounded-2xl bg-[#082F49] p-3 sm:p-4 shadow-[0_32px_70px_-15px_rgba(8,47,73,0.4)] border border-sky-800/80"
      >
        {/* Browser Chrome */}
        <div className="flex items-center justify-between px-3 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </div>
          <span className="font-mono text-xs text-slate-300 tracking-wide">
            www.apnar-business.com
          </span>
          <motion.span
            animate={{ opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-[11px] font-mono text-sky-400"
          >
            LIVE
          </motion.span>
        </div>

        {/* Inner Browser Viewport */}
        <div className="mt-2 overflow-hidden rounded-xl bg-white">
          {/* Executive Navy-to-Cobalt Hero Preview Area */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#0C4A6E] via-[#0284C7] to-[#38BDF8] p-6 sm:p-7 space-y-4">
            {/* Continuous Light Sheen Sweep */}
            <motion.div
              aria-hidden="true"
              animate={{ x: ['-130%', '230%'] }}
              transition={{ duration: 3.8, repeat: Infinity, repeatDelay: 1.8, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent skew-x-[-20deg]"
            />

            <motion.div
              animate={{ opacity: [0.6, 1, 0.6], scaleX: [0.96, 1, 0.96] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              style={{ originX: 0 }}
              className="h-2.5 w-28 rounded-full bg-sky-300/65"
            />
            <div className="space-y-2.5 pt-1">
              <motion.div
                animate={{ scaleX: [0.97, 1, 0.97] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ originX: 0 }}
                className="h-3.5 w-4/5 rounded-md bg-white/95"
              />
              <motion.div
                animate={{ scaleX: [0.95, 1, 0.95] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                style={{ originX: 0 }}
                className="h-3.5 w-3/5 rounded-md bg-white/80"
              />
            </div>
            <div className="pt-2 flex items-center gap-3">
              <motion.div
                animate={{ scale: [1, 1.04, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="h-9 w-28 rounded-lg bg-[#F97316] shadow-md shadow-slate-950/35"
              />
              <div className="h-9 w-20 rounded-lg border border-white/35 bg-white/15" />
            </div>
          </div>

          {/* Animated 3-Card Preview Strip */}
          <div className="grid grid-cols-3 gap-3 p-4 sm:p-5 bg-slate-50">
            <motion.div
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              className="h-16 rounded-lg bg-sky-50 border border-sky-200/80 p-2.5 flex flex-col justify-between"
            >
              <Zap className="h-3.5 w-3.5 text-sky-600" />
              <div className="space-y-1">
                <div className="h-1.5 w-10 rounded-full bg-sky-500/80" />
                <div className="h-1 w-14 rounded-full bg-sky-300" />
              </div>
            </motion.div>
            <motion.div
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.35 }}
              className="h-16 rounded-lg bg-amber-50 border border-amber-200/80 p-2.5 flex flex-col justify-between"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              <div className="space-y-1">
                <div className="h-1.5 w-10 rounded-full bg-amber-500/80" />
                <div className="h-1 w-14 rounded-full bg-amber-300" />
              </div>
            </motion.div>
            <motion.div
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
              className="h-16 rounded-lg bg-emerald-50 border border-emerald-200/80 p-2.5 flex flex-col justify-between"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <div className="space-y-1">
                <div className="h-1.5 w-10 rounded-full bg-emerald-600/75" />
                <div className="h-1 w-14 rounded-full bg-emerald-300" />
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Top-Right Floating Metric Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: -14 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        animate={{ y: [0, -7, 0] }}
        transition={{
          y: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
        }}
        whileHover={{ scale: 1.08 }}
        className="absolute top-0 right-0 sm:right-2 rounded-2xl bg-white px-5 py-3.5 shadow-[0_18px_40px_rgba(15,23,42,0.14)] border border-slate-200 text-center"
      >
        <div className="flex items-center justify-center gap-1 font-display text-3xl font-extrabold text-sky-600 tabular-nums leading-none">
          <span>৫০০+</span>
          <motion.span
            animate={{ rotate: [0, 14, -14, 0], scale: [1, 1.15, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Sparkles className="h-4 w-4 text-amber-500" />
          </motion.span>
        </div>
        <div className="mt-1.5 text-sm font-bold text-slate-700 whitespace-nowrap">
          সফল ওয়েবসাইট
        </div>
      </motion.div>

      {/* Bottom-Left Floating SEO Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 14 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        animate={{ y: [0, 7, 0] }}
        transition={{
          y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 },
        }}
        whileHover={{ scale: 1.06 }}
        className="absolute bottom-0 left-0 sm:left-1 flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-[0_18px_40px_rgba(15,23,42,0.14)] border border-slate-200"
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 shadow-xs"
        >
          <TrendingUp className="h-5 w-5" />
        </motion.div>
        <div>
          <div className="font-display text-base font-extrabold text-slate-900 leading-tight whitespace-nowrap">
            SEO-ফ্রেন্ডলি
          </div>
          <div className="text-xs sm:text-sm font-semibold text-slate-600 whitespace-nowrap">
            গুগলে র‍্যাংক করার জন্য তৈরি
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
