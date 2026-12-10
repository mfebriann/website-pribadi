import { ArrowDown, ArrowLeft, ArrowUpRight, ChevronDown, Menu, Plus, X } from "lucide-react";

const icons = {
  diagonal: ArrowUpRight,
  down: ArrowDown,
  back: ArrowLeft,
  plus: Plus,
  close: X,
  menu: Menu,
  chevron: ChevronDown,
};

export function Mark({ name }: { name: keyof typeof icons }) {
  const Icon = icons[name];
  return <Icon aria-hidden="true" size={20} strokeWidth={1.65} />;
}
