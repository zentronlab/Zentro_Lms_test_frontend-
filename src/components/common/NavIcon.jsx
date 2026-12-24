/* =============================================================================
 * FILE    : src/components/common/NavIcon.jsx
 * PURPOSE : Maps menuConfig `lucide` icon keys to crisp Lucide React icons.
 * ========================================================================== */
import {
  LayoutDashboard,
  BookOpen,
  BookMarked,
  Layers,
  Video,
  ClipboardCheck,
  FileCheck2,
  Users,
  Settings,
  Bell,
  User,
  GraduationCap,
} from "lucide-react";

const MAP = {
  LayoutDashboard,
  BookOpen,
  BookMarked,
  Layers,
  Video,
  ClipboardCheck,
  FileCheck2,
  Users,
  Settings,
  Bell,
  User,
  GraduationCap,
};

export default function NavIcon({ name, size = 17, strokeWidth = 1.85, className = "" }) {
  const Icon = MAP[name] || GraduationCap;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}
