/**
 * GSAP tek giriş noktası (spec §7.4, §14.3).
 *
 * GSAP ve eklentileri dinamik import ile yalnızca tarayıcıda, ilk ihtiyaç anında yüklenir
 * ve eklentiler bir kez kaydedilir. Sunucu/prerender tarafında ASLA çağrılmamalı
 * (çağıranlar afterNextRender içinde kullanır).
 */
export interface GsapBundle {
  gsap: typeof import('gsap').gsap;
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
  SplitText: typeof import('gsap/SplitText').SplitText;
}

let bundle: Promise<GsapBundle> | null = null;

export function loadGsap(): Promise<GsapBundle> {
  bundle ??= Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('gsap/SplitText'),
  ]).then(([{ gsap }, { ScrollTrigger }, { SplitText }]) => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    gsap.defaults({ duration: MOTION.duration.base, ease: MOTION.ease.out });
    return { gsap, ScrollTrigger, SplitText };
  });
  return bundle;
}

/** Hareket token'ları — tokens.css'teki easing'lerle aynı karakter. Süreler saniye. */
export const MOTION = {
  duration: { fast: 0.4, base: 0.7, slow: 0.9 },
  ease: { out: 'power3.out', expo: 'expo.out', inOut: 'power2.inOut' },
  stagger: 0.06,
} as const;

/** gsap.matchMedia koşulları (spec §7.4: reduced-motion'da animasyonlar anında son durumda). */
export const MEDIA = {
  motionOk: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 768px)',
  /** Ağır efektler: masaüstü + hassas işaretçi + hareket serbest (MotionPreferences.allowHeavyEffects ile aynı). */
  heavy: '(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
} as const;
