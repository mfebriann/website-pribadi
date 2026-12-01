"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FolderPlus, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BookmarkFolderCard } from "@/components/bookmark-folder-card";
import { ScrollRevealSection } from "@/components/motion/gsap-motion";
import {
  type BookmarkFolder,
  FOLDER_ICON_OPTIONS,
  type FolderIconKey,
} from "@/lib/bookmarks-utils";
import {
  deleteFolderAction,
  saveFolderAction,
  saveLinkAction,
} from "@/app/bookmarks/actions";

export function BookmarksBrowser({
  initialFolders,
}: {
  initialFolders: BookmarkFolder[];
}) {
  const router = useRouter();
  const [override, setOverride] = React.useState<{
    base: BookmarkFolder[];
    folders: BookmarkFolder[];
  } | null>(null);
  const folders =
    override?.base === initialFolders ? override.folders : initialFolders;
  const [query, setQuery] = React.useState("");

  // Folder modal state
  const [folderModalOpen, setFolderModalOpen] = React.useState(false);
  const [editingFolderId, setEditingFolderId] = React.useState<
    string | undefined
  >(undefined);
  const [folderName, setFolderName] = React.useState("");
  const [folderDesc, setFolderDesc] = React.useState("");
  const [folderIcon, setFolderIcon] = React.useState<FolderIconKey>("palette");
  const [folderSaving, setFolderSaving] = React.useState(false);
  const [folderError, setFolderError] = React.useState<string | null>(null);

  // Delete folder modal state
  const [deleteFolderTarget, setDeleteFolderTarget] =
    React.useState<BookmarkFolder | null>(null);
  const [deletingFolder, setDeletingFolder] = React.useState(false);

  // Quick Add Link modal state
  const [linkModalOpen, setLinkModalOpen] = React.useState(false);
  const [targetFolderId, setTargetFolderId] = React.useState<string>("");
  const [linkTitle, setLinkTitle] = React.useState("");
  const [linkUrl, setLinkUrl] = React.useState("");
  const [linkDesc, setLinkDesc] = React.useState("");
  const [linkSaving, setLinkSaving] = React.useState(false);
  const [linkError, setLinkError] = React.useState<string | null>(null);

  const visibleFolders = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return folders;
    return folders.filter(
      (folder) =>
        folder.name.toLowerCase().includes(q) ||
        folder.description.toLowerCase().includes(q)
    );
  }, [folders, query]);

  const openCreateFolder = () => {
    setEditingFolderId(undefined);
    setFolderName("");
    setFolderDesc("");
    setFolderIcon("palette");
    setFolderError(null);
    setFolderModalOpen(true);
  };

  const openEditFolder = (folder: BookmarkFolder) => {
    setEditingFolderId(folder.id);
    setFolderName(folder.name);
    setFolderDesc(folder.description);
    setFolderIcon(folder.icon);
    setFolderError(null);
    setFolderModalOpen(true);
  };

  const handleSaveFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFolderError(null);
    setFolderSaving(true);

    try {
      const result = await saveFolderAction({
        id: editingFolderId,
        name: folderName,
        description: folderDesc,
        icon: folderIcon,
      });

      if (!result.ok) {
        setFolderError(result.error);
        setFolderSaving(false);
        return;
      }

      const exists = folders.some((f) => f.id === result.folder.id);
      const nextFolders = exists
        ? folders.map((f) => (f.id === result.folder.id ? result.folder : f))
        : [...folders, result.folder];
      setOverride({ base: initialFolders, folders: nextFolders });

      setFolderSaving(false);
      setFolderModalOpen(false);
      router.refresh();
    } catch {
      setFolderError("Could not save folder. Please try again.");
      setFolderSaving(false);
    }
  };

  const handleDeleteFolder = async () => {
    if (!deleteFolderTarget) return;
    setDeletingFolder(true);

    try {
      const result = await deleteFolderAction(deleteFolderTarget.id);
      if (result.ok) {
        const nextFolders = folders.filter(
          (f) => f.id !== deleteFolderTarget.id
        );
        setOverride({ base: initialFolders, folders: nextFolders });
        setDeleteFolderTarget(null);
        router.refresh();
      }
    } finally {
      setDeletingFolder(false);
    }
  };

  const openCreateLink = () => {
    setTargetFolderId(folders[0]?.id ?? "");
    setLinkTitle("");
    setLinkUrl("");
    setLinkDesc("");
    setLinkError(null);
    setLinkModalOpen(true);
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkError(null);
    setLinkSaving(true);

    try {
      const result = await saveLinkAction({
        folderId: targetFolderId,
        targetFolderId,
        title: linkTitle,
        url: linkUrl,
        description: linkDesc,
      });

      if (!result.ok) {
        setLinkError(result.error);
        setLinkSaving(false);
        return;
      }

      const nextFolders = folders.map((folder) =>
        folder.id === result.folderId
          ? { ...folder, links: [result.link, ...folder.links] }
          : folder
      );
      setOverride({ base: initialFolders, folders: nextFolders });
      setLinkSaving(false);
      setLinkModalOpen(false);
      router.refresh();
    } catch {
      setLinkError("Could not save link. Please try again.");
      setLinkSaving(false);
    }
  };

  return (
    <ScrollRevealSection immediate>
      <div>
        {/* Header */}
        <div
          data-reveal-heading
          className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
        >
          <header className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-600 dark:text-blue-400">
              BOOKMARKS
            </p>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Bookmark Folders
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              Choose a folder to browse the curated links inside it.
            </p>
          </header>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={folders.length === 0}
              onClick={openCreateLink}
              className="h-10 rounded-full px-4 text-sm font-medium"
            >
              <Plus className="size-4" />
              <span>Add Link</span>
            </Button>

            <Button
              type="button"
              size="lg"
              onClick={openCreateFolder}
              className="h-10 rounded-full px-5 text-sm font-medium"
            >
              <FolderPlus className="size-4" />
              <span>New Folder</span>
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-8 flex flex-col justify-between gap-3 border-y border-border/70 py-4 sm:flex-row sm:items-center">
          <p className="text-xs font-medium text-muted-foreground sm:text-sm">
            {folders.length} {folders.length === 1 ? "folder" : "folders"}
          </p>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search folders..."
              aria-label="Search folders"
              className="h-9 rounded-full pl-9 text-sm"
            />
          </div>
        </div>

        {/* Folder Cards Grid */}
        {visibleFolders.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="text-sm font-medium text-foreground">
              No folders found.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Reset your search or create a new bookmark folder.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {query && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setQuery("")}
                  className="rounded-full px-4"
                >
                  Reset Search
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                onClick={openCreateFolder}
                className="rounded-full px-4"
              >
                New Folder
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleFolders.map((folder) => (
              <BookmarkFolderCard
                key={folder.id}
                folder={folder}
                actions={
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`Edit folder ${folder.name}`}
                      onClick={() => openEditFolder(folder)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`Delete folder ${folder.name}`}
                      onClick={() => setDeleteFolderTarget(folder)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </>
                }
              />
            ))}
          </div>
        )}

        {/* Create / Edit Folder Dialog */}
        <Dialog open={folderModalOpen} onOpenChange={setFolderModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingFolderId ? "Edit Folder" : "Create Bookmark Folder"}
              </DialogTitle>
              <DialogDescription>
                Group related links inside a folder such as Design, Tech, or
                Reading.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSaveFolder} className="space-y-4">
              {folderError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                >
                  {folderError}
                </div>
              )}

              <div>
                <Label htmlFor="folder-name" className="text-xs font-medium">
                  Folder Name
                </Label>
                <Input
                  id="folder-name"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder="e.g. Design, AI Tools, Inspiration"
                  required
                  className="mt-1.5 h-9 text-sm"
                />
              </div>

              <div>
                <Label className="text-xs font-medium">Folder Icon</Label>
                <Select
                  value={folderIcon}
                  onValueChange={(val) => {
                    if (val) setFolderIcon(val as FolderIconKey);
                  }}
                >
                  <SelectTrigger className="mt-1.5 h-9 w-full text-sm">
                    <SelectValue placeholder="Choose icon">
                      {(value) =>
                        FOLDER_ICON_OPTIONS.find((item) => item.value === value)
                          ?.label ?? "Design / Palette"
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {FOLDER_ICON_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="folder-desc" className="text-xs font-medium">
                  Short Description (Optional)
                </Label>
                <Textarea
                  id="folder-desc"
                  rows={2}
                  value={folderDesc}
                  onChange={(e) => setFolderDesc(e.target.value)}
                  placeholder="What kind of links live inside this folder..."
                  className="mt-1.5 resize-none text-sm"
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setFolderModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={folderSaving}>
                  {folderSaving
                    ? "Saving..."
                    : editingFolderId
                      ? "Save Folder"
                      : "Create Folder"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Folder Dialog */}
        <Dialog
          open={Boolean(deleteFolderTarget)}
          onOpenChange={(open) => {
            if (!open) setDeleteFolderTarget(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete folder?</DialogTitle>
              <DialogDescription>
                This deletes{" "}
                <span className="font-medium text-foreground">
                  {deleteFolderTarget?.name}
                </span>{" "}
                and all {deleteFolderTarget?.links.length ?? 0} link(s) inside
                it.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteFolderTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={deletingFolder}
                onClick={handleDeleteFolder}
              >
                {deletingFolder ? "Deleting..." : "Delete Folder"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Quick Add Link Dialog */}
        <Dialog open={linkModalOpen} onOpenChange={setLinkModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Bookmark Link</DialogTitle>
              <DialogDescription>
                Add a new link into one of your folders.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSaveLink} className="space-y-4">
              {linkError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                >
                  {linkError}
                </div>
              )}

              <div>
                <Label className="text-xs font-medium">Folder</Label>
                <Select
                  value={targetFolderId}
                  onValueChange={(val) => {
                    if (val) setTargetFolderId(val);
                  }}
                >
                  <SelectTrigger className="mt-1.5 h-9 w-full text-sm">
                    <SelectValue placeholder="Choose folder">
                      {(value) =>
                        folders.find((f) => f.id === value)?.name ??
                        "Choose folder"
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {folders.map((folder) => (
                      <SelectItem key={folder.id} value={folder.id}>
                        {folder.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="quick-link-title" className="text-xs font-medium">
                  Title
                </Label>
                <Input
                  id="quick-link-title"
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                  placeholder="e.g. Dribbble"
                  required
                  className="mt-1.5 h-9 text-sm"
                />
              </div>

              <div>
                <Label htmlFor="quick-link-url" className="text-xs font-medium">
                  URL
                </Label>
                <Input
                  id="quick-link-url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://dribbble.com"
                  required
                  className="mt-1.5 h-9 font-mono text-xs"
                />
              </div>

              <div>
                <Label htmlFor="quick-link-desc" className="text-xs font-medium">
                  Short Description (Optional)
                </Label>
                <Textarea
                  id="quick-link-desc"
                  rows={2}
                  value={linkDesc}
                  onChange={(e) => setLinkDesc(e.target.value)}
                  placeholder="Why this link is worth visiting..."
                  className="mt-1.5 resize-none text-sm"
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLinkModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={linkSaving}>
                  {linkSaving ? "Saving..." : "Save Link"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </ScrollRevealSection>
  );
}
