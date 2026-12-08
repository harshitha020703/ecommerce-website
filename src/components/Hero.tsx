import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../data/siteConfig';

interface HeroSlide {
  id: string;
  src: string;
  alt: string;
  eyebrow: string;
  headline: string;
  subline: string;
  to: string;
  ctaLabel: string;
  objectPosition: string;
  panFrom: { scale: number; x: string };
  panTo: { scale: number; x: string };
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-genz-western',
    src: '/src/assets/images/hero_genz_streetwear_1796725185918.jpg',
    alt: 'BHAGAWAN DRESSES — Gen-Z oversized t-shirts, baggy pants & Western dresses',
    eyebrow: 'Gen-Z & Western Streetwear',
    headline: 'Baggy Pants, Oversized Tees & Western Dresses',
    subline: 'Heavyweight drop-shoulder tees, wide-leg cargos, draped satin dresses, and contemporary silhouettes.',
    to: '/shop',
    ctaLabel: 'Explore Gen-Z & Western',
    objectPosition: '50% 15%',
    panFrom: { scale: 1.01, x: '0%' },
    panTo: { scale: 1.07, x: '-1%' },
  },
  {
    id: 'slide-men-tailoring',
    src: '/src/assets/images/hero_formal_shirts_1796667993391.jpg',
    alt: "BHAGAWAN DRESSES — Men's shirting & tailoring",
    eyebrow: "Men's Formal, Baggy & Casual Edit",
    headline: 'Refined Shirts & Tailored Trousers',
    subline: 'Crisp Giza poplin, relaxed baggy fits, botanical florals, and structured pleats.',
    to: '/shop?category=men',
    ctaLabel: 'Explore Men',
    objectPosition: '50% 18%',
    panFrom: { scale: 1.06, x: '-1%' },
    panTo: { scale: 1.01, x: '1%' },
  },
  {
    id: 'slide-indian-tradition',
    src: '/src/assets/images/hero_bhagawan_couture_1796666603872.jpg',
    alt: 'BHAGAWAN DRESSES — Indian festive & bridal heritage wear',
    eyebrow: 'Indian Heritage & Festive Couture',
    headline: 'Lehengas, Silk Sarees & Royal Sherwanis',
    subline: 'Handcrafted zari lehengas, Anarkalis, Kanjeevaram drapes, and classic Indian ethnic sets.',
    to: '/shop?category=women',
    ctaLabel: 'Explore Indian Wear',
    objectPosition: '58% 20%',
    panFrom: { scale: 1.01, x: '1%' },
    panTo: { scale: 1.07, x: '-1%' },
  },
  {
    id: 'slide-kids-collection',
    src: '/src/assets/images/hero_kids_fashion_1796669178217.jpg',
    alt: "BHAGAWAN DRESSES — Kids' streetwear, blazers & party frocks",
    eyebrow: "Kids' Complete Wardrobe",
    headline: 'Gen-Z Streetwear & Party Couture',
    subline: 'Oversized tees, olive baggy cargos, tailored blazers, and celebration frocks for every occasion.',
    to: '/shop?category=kids',
    ctaLabel: 'Explore Kids',
    objectPosition: '60% 22%',
    panFrom: { scale: 1.06, x: '0.5%' },
    panTo: { scale: 1.01, x: '-1%' },
  },
];

const SLIDE_DURATION_MS = 5600;

export function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion]);

  const currentSlide = HERO_SLIDES[activeIndex];

  return (
    <section className="relative h-[85svh] min-h-[560px] w-full overflow-hidden bg-[#0B1312]">
      <AnimatePresence mode="sync">
        <motion.div
          key={currentSlide.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <motion.img
            src={currentSlide.src}
            alt={currentSlide.alt}
            referrerPolicy="no-referrer"
            style={{ objectPosition: currentSlide.objectPosition }}
            initial={shouldReduceMotion ? { scale: 1, x: '0%' } : currentSlide.panFrom}
            animate={shouldReduceMotion ? { scale: 1, x: '0%' } : currentSlide.panTo}
            transition={{ duration: 5.8, ease: 'easeInOut' }}
            className="h-full w-full object-cover will-change-transform"
          />
        </motion.div>
      </AnimatePresence>

      {/* Atmospheric emerald gradient scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1312] via-[#0B1312]/45 to-[#0B1312]/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B1312]/85 via-[#0B1312]/35 to-transparent"
      />

      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-5 pb-12 sm:px-8 sm:pb-14 lg:px-12 lg:pb-16">
        <div className="max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#D9B26F]">
                {SITE_CONFIG.brandName} · {currentSlide.eyebrow}
              </p>
              <h1 className="mt-3 font-editorial text-4xl leading-[1.06] text-[#F5EFE4] text-balance sm:text-5xl lg:text-6xl">
                {currentSlide.headline}
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#A6B5B0] sm:text-base">
                {currentSlide.subline}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <motion.a
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              href="#catalogue"
              className="inline-flex min-h-[46px] items-center gap-2 border border-[#D9B26F] bg-[#D9B26F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B1312] transition-colors hover:bg-[#E8CB92] whitespace-nowrap"
            >
              <span>Browse Collection</span>
              <ArrowRight className="h-4 w-4" />
            </motion.a>
            <Link
              to={currentSlide.to}
              className="inline-flex min-h-[46px] items-center border border-[#F5EFE4]/35 bg-[#0B1312]/60 px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F5EFE4] backdrop-blur-sm transition-colors hover:border-[#D9B26F] hover:text-[#D9B26F] whitespace-nowrap"
            >
              {currentSlide.ctaLabel}
            </Link>
          </div>
        </div>

        {/* Animated Slide Progress Selector */}
        <div
          className="mt-8 flex items-center gap-4 border-t border-white/10 pt-5"
          role="tablist"
          aria-label="Featured looks"
        >
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                className="group flex flex-1 max-w-[120px] flex-col items-start text-left"
              >
                <span
                  className={`text-[11px] font-medium tabular-nums tracking-[0.16em] transition-colors ${
                    isActive ? 'text-[#D9B26F]' : 'text-[#A6B5B0]/70 group-hover:text-[#F5EFE4]'
                  }`}
                >
                  0{idx + 1}
                </span>
                <span className="relative mt-2 block h-0.5 w-full overflow-hidden bg-white/15">
                  {isActive && (
                    <motion.span
                      key={`${slide.id}-bar-${activeIndex}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.2 }
                          : { duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }
                      }
                      style={{ transformOrigin: 'left center' }}
                      className="absolute inset-0 block bg-[#D9B26F]"
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
