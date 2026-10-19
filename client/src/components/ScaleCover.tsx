import {
  Heart,
  Brain,
  Smile,
  Baby,
  Shield,
  Cpu,
  Stethoscope,
  Users,
  HeartHandshake,
  MessageCircle,
  Sparkles,
  Briefcase,
  Home,
  Activity,
  Moon,
  Flame,
  Scale,
  Zap,
  Compass,
  Palette,
  Puzzle,
  Target,
  BookOpen,
  Star,
  CloudRain,
  Sun,
  Waves,
  Mountain,
  TreePine,
  Hexagon,
  Layers,
  Gem,
  Dna,
  Eye,
  Ear,
  HandHeart,
  Flower2,
  Leaf,
  Bird,
  Fish,
  Cat,
  Dog,
  Music,
  Camera,
  Palette as PaletteIcon,
  RotateCcw,
  GlassWater,
  Tablets,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ScaleConfig } from '@client/src/data/scales';

interface CategoryTheme {
  gradient: string;
  iconBg: string;
  iconColor: string;
  label: string;
  labelColor: string;
  accentIcon: LucideIcon;
  accentColor: string;
  patternColor: string;
}

const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  mood: {
    gradient: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 40%, #fef3c7 100%)',
    iconBg: 'rgba(59, 130, 246, 0.15)',
    iconColor: '#2563eb',
    label: '情绪',
    labelColor: '#1d4ed8',
    accentIcon: CloudRain,
    accentColor: 'rgba(59, 130, 246, 0.12)',
    patternColor: 'rgba(59, 130, 246, 0.06)',
  },
  psychotic: {
    gradient: 'linear-gradient(135deg, #ede9fe 0%, #f5f3ff 40%, #e0f2fe 100%)',
    iconBg: 'rgba(139, 92, 246, 0.15)',
    iconColor: '#7c3aed',
    label: '精神',
    labelColor: '#6d28d9',
    accentIcon: Brain,
    accentColor: 'rgba(139, 92, 246, 0.12)',
    patternColor: 'rgba(139, 92, 246, 0.06)',
  },
  personality: {
    gradient: 'linear-gradient(135deg, #fae8ff 0%, #fdf4ff 40%, #ecfdf5 100%)',
    iconBg: 'rgba(217, 70, 239, 0.15)',
    iconColor: '#c026d3',
    label: '人格',
    labelColor: '#a21caf',
    accentIcon: Hexagon,
    accentColor: 'rgba(217, 70, 239, 0.12)',
    patternColor: 'rgba(217, 70, 239, 0.06)',
  },
  children: {
    gradient: 'linear-gradient(135deg, #dcfce7 0%, #f0fdf4 40%, #fef9c3 100%)',
    iconBg: 'rgba(34, 197, 94, 0.15)',
    iconColor: '#16a34a',
    label: '儿童',
    labelColor: '#15803d',
    accentIcon: Smile,
    accentColor: 'rgba(34, 197, 94, 0.12)',
    patternColor: 'rgba(34, 197, 94, 0.06)',
  },
  stress: {
    gradient: 'linear-gradient(135deg, #ffedd5 0%, #fff7ed 40%, #fef3c7 100%)',
    iconBg: 'rgba(249, 115, 22, 0.15)',
    iconColor: '#ea580c',
    label: '应激',
    labelColor: '#c2410c',
    accentIcon: Shield,
    accentColor: 'rgba(249, 115, 22, 0.12)',
    patternColor: 'rgba(249, 115, 22, 0.06)',
  },
  cognitive: {
    gradient: 'linear-gradient(135deg, #dbeafe 0%, #eff6ff 40%, #f3e8ff 100%)',
    iconBg: 'rgba(37, 99, 235, 0.15)',
    iconColor: '#1d4ed8',
    label: '认知',
    labelColor: '#1e40af',
    accentIcon: Cpu,
    accentColor: 'rgba(37, 99, 235, 0.12)',
    patternColor: 'rgba(37, 99, 235, 0.06)',
  },
  symptom: {
    gradient: 'linear-gradient(135deg, #fee2e2 0%, #fef2f2 40%, #fef3c7 100%)',
    iconBg: 'rgba(239, 68, 68, 0.15)',
    iconColor: '#dc2626',
    label: '症状',
    labelColor: '#b91c1c',
    accentIcon: Stethoscope,
    accentColor: 'rgba(239, 68, 68, 0.12)',
    patternColor: 'rgba(239, 68, 68, 0.06)',
  },
  social: {
    gradient: 'linear-gradient(135deg, #d1fae5 0%, #ecfdf5 40%, #dbeafe 100%)',
    iconBg: 'rgba(16, 185, 129, 0.15)',
    iconColor: '#059669',
    label: '社会',
    labelColor: '#047857',
    accentIcon: Users,
    accentColor: 'rgba(16, 185, 129, 0.12)',
    patternColor: 'rgba(16, 185, 129, 0.06)',
  },
  marriage: {
    gradient: 'linear-gradient(135deg, #ffe4e6 0%, #fff1f2 40%, #fef3c7 100%)',
    iconBg: 'rgba(244, 63, 94, 0.15)',
    iconColor: '#e11d48',
    label: '婚恋',
    labelColor: '#be123c',
    accentIcon: HeartHandshake,
    accentColor: 'rgba(244, 63, 94, 0.12)',
    patternColor: 'rgba(244, 63, 94, 0.06)',
  },
  interpersonal: {
    gradient: 'linear-gradient(135deg, #e0e7ff 0%, #eef2ff 40%, #f0fdf4 100%)',
    iconBg: 'rgba(99, 102, 241, 0.15)',
    iconColor: '#4f46e5',
    label: '人际',
    labelColor: '#4338ca',
    accentIcon: MessageCircle,
    accentColor: 'rgba(99, 102, 241, 0.12)',
    patternColor: 'rgba(99, 102, 241, 0.06)',
  },
  sexual: {
    gradient: 'linear-gradient(135deg, #fce7f3 0%, #fdf2f8 40%, #f3e8ff 100%)',
    iconBg: 'rgba(236, 72, 153, 0.15)',
    iconColor: '#db2777',
    label: '性心理',
    labelColor: '#be185d',
    accentIcon: Flower2,
    accentColor: 'rgba(236, 72, 153, 0.12)',
    patternColor: 'rgba(236, 72, 153, 0.06)',
  },
  career: {
    gradient: 'linear-gradient(135deg, #cffafe 0%, #ecfeff 40%, #dbeafe 100%)',
    iconBg: 'rgba(6, 182, 212, 0.15)',
    iconColor: '#0891b2',
    label: '职场',
    labelColor: '#0e7490',
    accentIcon: Briefcase,
    accentColor: 'rgba(6, 182, 212, 0.12)',
    patternColor: 'rgba(6, 182, 212, 0.06)',
  },
  parenting: {
    gradient: 'linear-gradient(135deg, #fef3c7 0%, #fffbeb 40%, #dcfce7 100%)',
    iconBg: 'rgba(234, 179, 8, 0.15)',
    iconColor: '#ca8a04',
    label: '亲子',
    labelColor: '#a16207',
    accentIcon: Home,
    accentColor: 'rgba(234, 179, 8, 0.12)',
    patternColor: 'rgba(234, 179, 8, 0.06)',
  },
};

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  mood: Heart,
  psychotic: Brain,
  personality: Hexagon,
  children: Smile,
  stress: Shield,
  cognitive: Cpu,
  symptom: Stethoscope,
  social: Users,
  marriage: HeartHandshake,
  interpersonal: MessageCircle,
  sexual: Sparkles,
  career: Briefcase,
  parenting: Home,
};

const SCALE_ICON_OVERRIDES: Record<string, LucideIcon> = {
  psqi: Moon,
  isi: Moon,
  bss: Heart,
  ssi: Heart,
  mmse: Brain,
  moca: Brain,
  stroop: Eye,
  wcst: Layers,
  wais_rc: Brain,
  wisc_cr: Brain,
  iq: Brain,
  raven: Puzzle,
  attention: Zap,
  creativity: Sparkles,
  mbti: Compass,
  bigfive: Layers,
  disc: Target,
  enneagram: Star,
  temperament: Palette,
  type_a: Flame,
  defensive: Shield,
  sleep: Moon,
  suicide: Heart,
  alcohol: GlassWater,
  drug: Tablets,
  gaf: Activity,
  sdss: Users,
  whoqol_bref: Gem,
  pcl5: Shield,
  ctq: CloudRain,
  ssrs: HandHeart,
  les: Mountain,
  pss: Activity,
  iesr: CloudRain,
  tcsq: Compass,
  srs: Users,
  cbcl: Baby,
  ysr: BookOpen,
  mssmhs: Activity,
  conners: Activity,
  cdi: CloudRain,
  scared: CloudRain,
  rutter: Activity,
  saps: Brain,
  bprs: Brain,
  sans: Brain,
  panss: Brain,
  panss_sr: Brain,
  ybocs: RotateCcw,
  ocd: RotateCcw,
  madrs: CloudRain,
  ymrs: Sun,
  mdq: Sun,
  hcl32: Sun,
  brms: Sun,
  phq9: CloudRain,
  gad7: CloudRain,
  epds: CloudRain,
  sds: CloudRain,
  sas: CloudRain,
  hamd: CloudRain,
  hama: CloudRain,
  baidu_search_self_test: Activity,
};

function getScaleIcon(scale: ScaleConfig): LucideIcon {
  if (SCALE_ICON_OVERRIDES[scale.key]) {
    return SCALE_ICON_OVERRIDES[scale.key];
  }
  return CATEGORY_ICONS[scale.category] || Activity;
}

function getTheme(category: string): CategoryTheme {
  return CATEGORY_THEMES[category] || CATEGORY_THEMES.mood;
}

function getIconIndex(key: string, total: number): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = ((hash << 5) - hash) + key.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % total;
}

interface ScaleCoverProps {
  scale: ScaleConfig;
}

export function ScaleCover({ scale }: ScaleCoverProps) {
  const theme = getTheme(scale.category);
  const Icon = getScaleIcon(scale);
  const variant = getIconIndex(scale.key, 4);

  const decorPositions = [
    { top: '8px', right: '12px', size: 36, opacity: 0.5 },
    { bottom: '6px', left: '10px', size: 28, opacity: 0.4 },
    { top: '50%', right: '20%', size: 18, opacity: 0.3 },
  ];

  return (
    <div
      className="relative w-full h-[120px] overflow-hidden flex items-center px-5"
      style={{ background: theme.gradient }}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 80%, ${theme.patternColor} 0%, transparent 50%), radial-gradient(circle at 80% 20%, ${theme.patternColor} 0%, transparent 50%)`,
        }}
      />
      <div
        className="absolute rounded-full blur-2xl"
        style={{
          width: '80px',
          height: '80px',
          top: variant === 0 || variant === 2 ? '-20px' : 'auto',
          bottom: variant === 1 || variant === 3 ? '-20px' : 'auto',
          right: variant === 0 || variant === 3 ? '-10px' : 'auto',
          left: variant === 1 || variant === 2 ? '-10px' : 'auto',
          background: theme.accentColor,
        }}
      />
      <div className="relative flex items-center gap-3 z-10">
        <div
          className="flex items-center justify-center rounded-xl shrink-0"
          style={{
            width: '52px',
            height: '52px',
            background: theme.iconBg,
            backdropFilter: 'blur(8px)',
          }}
        >
          <Icon size={26} color={theme.iconColor} strokeWidth={1.8} />
        </div>
        <div className="flex flex-col gap-1">
          <span
            className="text-xs font-semibold px-2 py-0.5 rounded-full inline-block w-fit"
            style={{
              background: theme.iconBg,
              color: theme.labelColor,
            }}
          >
            {theme.label}
          </span>
          <span className="text-[13px] font-medium text-[#4a5568] leading-tight">
            {scale.total} 题
          </span>
        </div>
      </div>
      <div className="absolute right-4 bottom-3 opacity-20">
        <theme.accentIcon size={48} color={theme.iconColor} strokeWidth={1} />
      </div>
    </div>
  );
}
