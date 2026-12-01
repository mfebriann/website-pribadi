import {
  BookOpen,
  Code2,
  Folder,
  Palette,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { FolderIconKey } from "@/lib/bookmarks-utils";

const folderIcons = {
  palette: Palette,
  code: Code2,
  wrench: Wrench,
  book: BookOpen,
  sparkles: Sparkles,
  folder: Folder,
} as const;

export function FolderIcon({
  icon,
  className,
}: {
  icon: FolderIconKey;
  className?: string;
}) {
  const Icon = folderIcons[icon] ?? Folder;
  return <Icon className={className} />;
}
