/**
 * İkon sözlüğü — Lucide (ISC). İçerik dosyaları yalnızca anahtar kullanır, bileşen bilmez.
 * Kullanım: <svg [lucideIcon]="icons[name]" class="size-5" />  (aria-hidden varsayılan)
 */
import {
  LucideArrowRight,
  LucideBuilding2,
  LucideChartLine,
  LucideCheck,
  LucideChevronDown,
  LucideCode,
  LucideExternalLink,
  LucideFlaskConical,
  LucideLandmark,
  LucideMail,
  LucideMapPin,
  LucideNavigation,
  LucidePhone,
  LucideRadio,
  LucideRepeat,
  LucideShieldCheck,
  LucideSprout,
  LucideTarget,
  LucideTrendingUp,
  LucideTruck,
  LucideUsers,
  LucideWallet,
} from '@lucide/angular';

export const ICONS = {
  arrowRight: LucideArrowRight,
  building: LucideBuilding2,
  chart: LucideChartLine,
  check: LucideCheck,
  chevronDown: LucideChevronDown,
  code: LucideCode,
  external: LucideExternalLink,
  flask: LucideFlaskConical,
  landmark: LucideLandmark,
  mail: LucideMail,
  mapPin: LucideMapPin,
  navigation: LucideNavigation,
  phone: LucidePhone,
  radio: LucideRadio,
  repeat: LucideRepeat,
  shield: LucideShieldCheck,
  sprout: LucideSprout,
  target: LucideTarget,
  trending: LucideTrendingUp,
  truck: LucideTruck,
  users: LucideUsers,
  wallet: LucideWallet,
} as const;

export type IconName = keyof typeof ICONS;
