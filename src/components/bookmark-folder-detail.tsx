"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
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
import { FolderIcon } from "@/components/folder-icon";
import { LinkFavicon } from "@/components/link-favicon";
import { ScrollRevealSection } from "@/components/motion/gsap-motion";
import {
  type BookmarkFolder,
  type BookmarkLink,
  FOLDER_ICON_OPTIONS,
  type FolderIconKey,
  extractDomain,
} from "@/lib/bookmarks-utils";
import {
  deleteLinkAction,
  saveFolderAction,
  saveLinkAction,
} from "@/app/bookmarks/actions";

export function BookmarkFolderDetail({
  initialFolder,
  allFolders,
}: {
  initialFolder: BookmarkFolder;
  allFolders: BookmarkFolder[];
}) {
  const router = useRouter();
  const [override, setOverride] = React.useState<{
    base: BookmarkFolder;
    folder: BookmarkFolder;
  } | null>(null);
  const folder =
    override?.base === initialFolder ? override.folder : initialFolder;
  const [query, setQuery] = React.useState("");

  // Link add/edit modal
  const [linkModalOpen, setLinkModalOpen] = React.useState(false);
  const [editingLinkId, setEditingLinkId] = React.useState<string | undefined>(
    undefined
  );
  const [targetFolderId, setTargetFolderId] = React.useState(folder.id);
  const [linkTitle, setLinkTitle] = React.useState("");
  const [linkUrl, setLinkUrl] = React.useState("");
  const [linkDesc, setLinkDesc] = React.useState("");
  const [linkSaving, setLinkSaving] = React.useState(false);
  const [linkError, setLinkError] = React.useState<string | null>(null);

  // Link delete modal
  const [deleteTarget, setDeleteTarget] = React.useState<BookmarkLink | null>(
    null
  );
  const [deletingLink, setDeletingLink] = React.useState(false);

  // Folder edit modal
  const [folderModalOpen, setFolderModalOpen] = React.useState(false);
  const [folderName, setFolderName] = React.useState(folder.name);
  const [folderDesc, setFolderDesc] = React.useState(folder.description);
  const [folderIcon, setFolderIcon] = React.useState<FolderIconKey>(
    folder.icon
  );
  const [folderSaving, setFolderSaving] = React.useState(false);
  const [folderError, setFolderError] = React.useState<string | null>(null);

  const visibleLinks = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return folder.links;
    return folder.links.filter(
      (link) =>
        link.title.toLowerCase().includes(q) ||
        link.url.toLowerCase().includes(q) ||
        link.description.toLowerCase().includes(q)
    );
  }, [folder.links, query]);

  const openCreateLink = () => {
    setEditingLinkId(undefined);
    setTargetFolderId(folder.id);
    setLinkTitle("");
    setLinkUrl("");
    setLinkDesc("");
    setLinkError(null);
    setLinkModalOpen(true);
  };

  const openEditLink = (link: BookmarkLink) => {
    setEditingLinkId(link.id);
    setTargetFolderId(folder.id);
    setLinkTitle(link.title);
    setLinkUrl(link.url);
    setLinkDesc(link.description);
    setLinkError(null);
    setLinkModalOpen(true);
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkError(null);
    setLinkSaving(true);

    try {
      const result = await saveLinkAction({
        folderId: folder.id,
        targetFolderId,
        linkId: editingLinkId,
        title: linkTitle,
        url: linkUrl,
        description: linkDesc,
      });

      if (!result.ok) {
        setLinkError(result.error);
        setLinkSaving(false);
        return;
      }

      if (result.folderId !== folder.id) {
        setOverride({
          base: initialFolder,
          folder: {
            ...folder,
            links: folder.links.filter((l) => l.id !== result.link.id),
          },
        });
      } else {
        const exists = folder.links.some((l) => l.id === result.link.id);
        setOverride({
          base: initialFolder,
          folder: {
            ...folder,
            links: exists
              ? folder.links.map((l) =>
                  l.id === result.link.id ? result.link : l
                )
              : [result.link, ...folder.links],
          },
        });
      }

      setLinkSaving(false);
      setLinkModalOpen(false);
      router.refresh();
    } catch {
      setLinkError("Could not save link. Please try again.");
      setLinkSaving(false);
    }
  };

  const handleDeleteLink = async () => {
    if (!deleteTarget) return;
    setDeletingLink(true);

    try {
      const result = await deleteLinkAction(folder.id, deleteTarget.id);
      if (result.ok) {
        setOverride({
          base: initialFolder,
          folder: {
            ...folder,
            links: folder.links.filter((l) => l.id !== deleteTarget.id),
          },
        });
        setDeleteTarget(null);
        router.refresh();
      }
    } finally {
      setDeletingLink(false);
    }
  };

  const openEditFolder = () => {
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
        id: folder.id,
        name: folderName,
        description: folderDesc,
        icon: folderIcon,
      });

      if (!result.ok) {
        setFolderError(result.error);
        setFolderSaving(false);
        return;
      }

      setOverride({
        base: initialFolder,
        folder: {
          ...folder,
          name: result.folder.name,
          description: result.folder.description,
          icon: result.folder.icon,
        },
      });
      setFolderSaving(false);
      setFolderModalOpen(false);
      router.refresh();
    } catch {
      setFolderError("Could not update folder.");
      setFolderSaving(false);
    }
  };

  return (
    <ScrollRevealSection immediate>
      <div>
        {/* Top Bar */}
        <div
          data-reveal-heading
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <Link
            href="/bookmarks"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Bookmarks</span>
          </Link>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openEditFolder}
              className="h-9 rounded-full px-4 text-xs font-medium"
            >
              <Pencil className="size-3.5" />
              <span>Edit Folder</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={openCreateLink}
              className="h-9 rounded-full px-4 text-xs font-medium"
            >
              <Plus className="size-3.5" />
              <span>Add Link</span>
            </Button>
          </div>
        </div>

        {/* Folder Header */}
        <header
          data-reveal-heading
          className="mt-8 flex flex-col justify-between gap-5 rounded-2xl border border-border bg-slate-50/70 p-6 sm:flex-row sm:items-center dark:bg-slate-900/40"
        >
          <div className="flex items-start gap-4 sm:items-center">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 dark:bg-blue-950/70 dark:text-blue-400 dark:ring-blue-900/60">
              <FolderIcon icon={folder.icon} className="size-6" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  {folder.name}
                </h1>
                <span className="rounded-full bg-background px-3 py-0.5 text-xs font-medium text-muted-foreground ring-1 ring-border">
                  {folder.links.length}{" "}
                  {folder.links.length === 1 ? "link" : "links"}
                </span>
              </div>

              {folder.description && (
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                  {folder.description}
                </p>
              )}
            </div>
          </div>

          {folder.links.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search in ${folder.name}...`}
                aria-label={`Search links in ${folder.name}`}
                className="h-9 rounded-full bg-background pl-9 text-sm"
              />
            </div>
          )}
        </header>

        {/* Links List */}
        {visibleLinks.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="text-sm font-medium text-foreground">
              {folder.links.length === 0
                ? `No links in ${folder.name} yet.`
                : "No links match your search."}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {folder.links.length === 0
                ? "Add your first link to start curating this folder."
                : "Try another keyword or clear the search input."}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {query ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setQuery("")}
                  className="rounded-full px-4"
                >
                  Clear Search
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  onClick={openCreateLink}
                  className="rounded-full px-4"
                >
                  Add Link
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div
            data-reveal-item
            className="mt-8 overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
          >
            <ul className="divide-y divide-border/60">
              {visibleLinks.map((link) => {
                const domain = extractDomain(link.url);
                return (
                  <li
                    key={link.id}
                    className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-50/80 sm:px-6 dark:hover:bg-slate-900/40"
                  >
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-w-0 flex-1 items-center gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                    >
                      <LinkFavicon
                        url={link.url}
                        title={link.title}
                        className="size-10 rounded-xl sm:size-11"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="truncate text-base font-semibold text-foreground transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
                            {link.title}
                          </span>
                          <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                            {domain}
                          </span>
                        </div>
                        {link.description && (
                          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                            {link.description}
                          </p>
                        )}
                      </div>

                      <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                    </a>

                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit ${link.title}`}
                        onClick={() => openEditLink(link)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${link.title}`}
                        onClick={() => setDeleteTarget(link)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Add / Edit Link Dialog */}
        <Dialog open={linkModalOpen} onOpenChange={setLinkModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingLinkId
                  ? "Edit Bookmark Link"
                  : `Add Link to ${folder.name}`}
              </DialogTitle>
              <DialogDescription>
                Add a website URL and description. Its site icon will appear
                automatically.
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

              {allFolders.length > 1 && (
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
                          allFolders.find((f) => f.id === value)?.name ??
                          folder.name
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {allFolders.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <Label
                  htmlFor="detail-link-title"
                  className="text-xs font-medium"
                >
                  Title
                </Label>
                <Input
                  id="detail-link-title"
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                  placeholder="e.g. Dribbble"
                  required
                  className="mt-1.5 h-9 text-sm"
                />
              </div>

              <div>
                <Label htmlFor="detail-link-url" className="text-xs font-medium">
                  URL
                </Label>
                <Input
                  id="detail-link-url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://dribbble.com"
                  required
                  className="mt-1.5 h-9 font-mono text-xs"
                />
              </div>

              <div>
                <Label
                  htmlFor="detail-link-desc"
                  className="text-xs font-medium"
                >
                  Short Description (Optional)
                </Label>
                <Textarea
                  id="detail-link-desc"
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
                  {linkSaving
                    ? "Saving..."
                    : editingLinkId
                      ? "Save Changes"
                      : "Save Link"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Link Dialog */}
        <Dialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Remove link?</DialogTitle>
              <DialogDescription>
                Remove{" "}
                <span className="font-medium text-foreground">
                  {deleteTarget?.title}
                </span>{" "}
                from {folder.name}?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={deletingLink}
                onClick={handleDeleteLink}
              >
                {deletingLink ? "Removing..." : "Remove"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Folder Dialog */}
        <Dialog open={folderModalOpen} onOpenChange={setFolderModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Folder</DialogTitle>
              <DialogDescription>
                Update folder name, icon, or description.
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
                <Label
                  htmlFor="edit-folder-name"
                  className="text-xs font-medium"
                >
                  Folder Name
                </Label>
                <Input
                  id="edit-folder-name"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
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
                <Label
                  htmlFor="edit-folder-desc"
                  className="text-xs font-medium"
                >
                  Short Description (Optional)
                </Label>
                <Textarea
                  id="edit-folder-desc"
                  rows={2}
                  value={folderDesc}
                  onChange={(e) => setFolderDesc(e.target.value)}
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
                  {folderSaving ? "Saving..." : "Save Folder"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </ScrollRevealSection>
  );
}
