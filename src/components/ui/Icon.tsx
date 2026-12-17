import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  CircleDot,
  FileText,
  Mail,
  MapPin,
  Moon,
  Network,
  Pin,
  Search,
  Sun,
  type LucideIcon,
} from "lucide-react";
import type { IconType } from "react-icons";
import { RiOpenaiLine } from "react-icons/ri";
import {
  SiClaude,
  SiDart,
  SiEspressif,
  SiFastapi,
  SiFirebase,
  SiFlutter,
  SiGooglegemini,
  SiHuggingface,
  SiLangchain,
  SiLanggraph,
  SiNumpy,
  SiOnnx,
  SiOpencv,
  SiOpenjdk,
  SiPandas,
  SiPydantic,
  SiPytorch,
  SiRazorpay,
  SiScikitlearn,
  SiSqlalchemy,
  SiSqlite,
  SiSupabase,
  SiTensorflow,
  SiUltralytics,
} from "react-icons/si";

const techIcons: Record<string, IconType> = {
  claude: SiClaude,
  dart: SiDart,
  espressif: SiEspressif,
  fastapi: SiFastapi,
  firebase: SiFirebase,
  flutter: SiFlutter,
  gemini: SiGooglegemini,
  "hugging-face": SiHuggingface,
  java: SiOpenjdk,
  langchain: SiLangchain,
  langgraph: SiLanggraph,
  numpy: SiNumpy,
  onnx: SiOnnx,
  openai: RiOpenaiLine,
  opencv: SiOpencv,
  pandas: SiPandas,
  pydantic: SiPydantic,
  pytorch: SiPytorch,
  razorpay: SiRazorpay,
  "scikit-learn": SiScikitlearn,
  sqlalchemy: SiSqlalchemy,
  sqlite: SiSqlite,
  supabase: SiSupabase,
  tensorflow: SiTensorflow,
  ultralytics: SiUltralytics,
};

// Plain interface icons come from Lucide, the open-source set. Brand marks
// and technology logos have no Lucide version, so they stay as they are.
const uiIcons: Record<string, LucideIcon> = {
  "arrow-right": ArrowRight,
  "arrow-up-right": ArrowUpRight,
  calendar: Calendar,
  "chevron-down": ChevronDown,
  "circle-dot": CircleDot,
  "file-text": FileText,
  mail: Mail,
  "map-pin": MapPin,
  moon: Moon,
  network: Network,
  pin: Pin,
  search: Search,
  sun: Sun,
};

type IconProps = { name: string; size?: number; className?: string };

export function Icon({ name, size = 14, className = "" }: IconProps) {
  const UiIcon = uiIcons[name];
  if (UiIcon) {
    return (
      <UiIcon
        size={size}
        className={`icon ${className}`}
        strokeWidth={2}
        aria-hidden="true"
      />
    );
  }
  const TechIcon = techIcons[name];
  if (TechIcon) {
    return (
      <TechIcon
        size={size}
        className={`icon ${className}`}
        aria-hidden="true"
      />
    );
  }
  return (
    <svg
      width={size}
      height={size}
      className={`icon ${className}`}
      aria-hidden="true"
    >
      <use href={`/icons/portfolio-icons.svg#${name}`} />
    </svg>
  );
}
