import { BookOpen, GraduationCap, Layers, RotateCcw, type LucideIcon } from 'lucide-react';
import { RoadmapCategory } from '../../types';

export const CATEGORY_STYLE: Record<
  RoadmapCategory,
  { label: string; hue: string; Icon: LucideIcon }
> = {
  vocab: { label: 'Từ vựng', hue: 'hue-blue', Icon: Layers },
  grammar: { label: 'Ngữ pháp', hue: 'hue-green', Icon: BookOpen },
  skills: { label: '4 Kỹ năng', hue: 'hue-amber', Icon: GraduationCap },
  review: { label: 'Ôn tập SRS', hue: 'hue-pink', Icon: RotateCcw },
};
