'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ContractShieldIcon } from '@/components/brand/ContractShieldIcon';

let hasShownIntro = false;

const EASE = [0.22, 1, 0.36, 1] as const;

export function IntroSplash() {
  const [visible, setVisible] = useState(!hasShownIntro);

  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [visible]);

  useEffect(() => {
    if (hasShownIntro) return;
    const timer = window.setTimeout(() => {
      hasShownIntro = true;
      setVisible(false);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, []);

  const skip = () => {
    hasShownIntro = true;
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="presentation"
          onClick={skip}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-[#FAF9F5] px-6 select-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(36, 59, 49, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(36, 59, 49, 0.045) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        >
          {/* Aksen tanda + tipis di sudut kanan seperti di video */}
          <span
            aria-hidden="true"
            className="pointer-events-none fixed right-6 top-6 text-small font-light text-[#243B31]/30"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none fixed bottom-6 right-6 text-small font-light text-[#243B31]/30"
          >
            +
          </span>

          <div className="flex flex-col items-center">
            {/* Baris logo: Perisai muncul duluan, lalu teks ContractShield masuk dari kiri */}
            <div className="flex items-center gap-4 sm:gap-5">
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
              >
                <ContractShieldIcon className="h-14 w-14 sm:h-16 sm:w-16" />
              </motion.div>

              <motion.span
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.65, delay: 0.55, ease: EASE }}
                className="text-3xl font-semibold tracking-[-0.03em] text-[#243B31] sm:text-4xl"
              >
                ContractShield
              </motion.span>
            </div>

            {/* Garis emas tipis memanjang dari tengah */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.95, ease: EASE }}
              className="mt-7 h-[1.5px] w-28 origin-center bg-[#C9AE74]"
            />

            {/* Subjudul serif miring */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.25, ease: EASE }}
              className="mt-5 text-center font-serif text-lg italic tracking-[-0.01em] text-[#243B31]/85 sm:text-xl"
            >
              AI-Powered Contract Risk Analysis &amp; Smart Generation
            </motion.p>
          </div>

          {/* Keterangan tim & event di bagian bawah */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.55, ease: EASE }}
            className="absolute bottom-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-caption tracking-wider text-[#243B31]/55"
          >
            <span>IT26 Kecil Cabe Rawit</span>
            <span aria-hidden="true">·</span>
            <span>Telkom University Surabaya</span>
            <span aria-hidden="true">·</span>
            <span>STACK 2026 - GDGOC ITB</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}