import {
  BarChart3,
  BookOpen,
  Calculator,
  Code2,
  Database,
  FileCheck2,
  Globe,
  LayoutDashboard,
  Layers,
  Monitor,
  PenTool,
  Receipt,
  TrendingUp,
  Workflow,
} from 'lucide-react';

export const SERVICE_ICON_MAP = {
  Code2,
  Globe,
  Layers,
  Monitor,
  Workflow,
  LayoutDashboard,
  Database,
  PenTool,
  FileCheck2,
  Receipt,
  BookOpen,
  BarChart3,
  Calculator,
  TrendingUp,
};

export const SERVICE_ICON_OPTIONS = Object.keys(SERVICE_ICON_MAP);

export function getServiceIcon(name) {
  return SERVICE_ICON_MAP[name] || Code2;
}
