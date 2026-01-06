"use client";

import { useState, useRef, useEffect, useMemo, useCallback } from "react";

// Constants untuk i18n
const TEXT = {
  SEARCH_PLACEHOLDER: "Nyari apa hayooo...",
  SORT_BY: "Sort by:",
  NAME: "Name",
  SIZE: "Size",
  MODIFIED: "Modified",
  SHOWING: "Showing",
  OF: "of",
  ITEMS: "items",
  FOR: "for",
  FOLDERS: "Folders",
  FILES: "Files",
  ITEMS_TOTAL: "Items",
  NO_ITEMS_TITLE: "This folder is empty",
  NO_ITEMS_DESC: "Add files or create a new folder to get started",
  NO_MATCH_TITLE: "No matching items found",
  NO_MATCH_DESC: "Try adjusting your search terms",
  SELECTED: "Selected",
  RENAME_CANCEL: "Cancel",
  RENAME_SAVE: "Save",
  RENAME_SAVING: "Saving...",
  RENAME_INSTRUCTIONS: "Press Enter to save, Esc to cancel",
  RENAME_FOLDER: "Renaming folder",
  DELETE_TITLE: "Delete",
  DOWNLOAD_TITLE: "Download",
  RENAME_TITLE: "Rename",
  SEARCH_LABEL: "Search files and folders",
  FOLDER: "Folder",
  FILE: "File",
  SIZE_UNKNOWN: "-",
} as const;

type Item = {
  name: string;
  type: "file" | "folder";
  size: number;
  uploaded: string;
};

type FileListProps = {
  items: Item[];
  currentFolder: string;
  selectedItems: Set<string>;
  isSelectionMode: boolean;
  onToggleSelect: (fullPath: string) => void;
  onDelete: (fullPath: string) => void;
  onRename: (oldFullPath: string, newFullPath: string) => Promise<void>;
  onNavigateToFolder: (name: string) => void;
  formatSize: (bytes: number) => string;
  formatDate: (dateString: string) => string;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  sortField?: "name" | "size" | "uploaded";
  onSortChange?: (field: "name" | "size" | "uploaded") => void;
  sortDirection?: "asc" | "desc";
  onSortDirectionChange?: (direction: "asc" | "desc") => void;
};

export default function FileList({
  items,
  currentFolder,
  selectedItems,
  isSelectionMode,
  onToggleSelect,
  onDelete,
  onRename,
  onNavigateToFolder,
  formatSize,
  formatDate,
  searchQuery: externalSearchQuery = "",
  onSearchChange,
  sortField: externalSortField = "name",
  onSortChange,
  sortDirection: externalSortDirection = "asc",
  onSortDirectionChange,
}: FileListProps) {
  // State internal untuk search & sort
  const [internalSearchQuery, setInternalSearchQuery] =
    useState(externalSearchQuery);
  const [internalSortField, setInternalSortField] = useState<
    "name" | "size" | "uploaded"
  >(externalSortField);
  const [internalSortDirection, setInternalSortDirection] = useState<
    "asc" | "desc"
  >(externalSortDirection);

  // State untuk rename
  const [renamingItem, setRenamingItem] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [isRenaming, setIsRenaming] = useState(false);
  const renameInputRef = useRef<HTMLInputElement>(null);

  // Ref untuk mencegah double click pada rename
  const isSubmittingRef = useRef(false);

  // Gunakan external atau internal state berdasarkan props yang diberikan
  const searchQuery = onSearchChange
    ? externalSearchQuery
    : internalSearchQuery;
  const sortField = onSortChange ? externalSortField : internalSortField;
  const sortDirection = onSortDirectionChange
    ? externalSortDirection
    : internalSortDirection;

  // Handler untuk search - FIXED: Tidak reset saat mengetik
  const handleSearchChange = useCallback(
    (query: string) => {
      if (onSearchChange) {
        onSearchChange(query);
      } else {
        setInternalSearchQuery(query);
      }
    },
    [onSearchChange]
  );

  // Handler untuk sort - FIXED: Tidak stuck di nama
  const handleSortChange = useCallback(
    (field: "name" | "size" | "uploaded") => {
      if (onSortChange && onSortDirectionChange) {
        if (field === sortField) {
          // Toggle direction jika field sama
          const newDirection = sortDirection === "asc" ? "desc" : "asc";
          onSortDirectionChange(newDirection);
        } else {
          // Set field baru dengan default direction "asc"
          onSortChange(field);
          onSortDirectionChange("asc");
        }
      } else {
        // Internal state management
        if (field === internalSortField) {
          // Toggle direction jika field sama
          setInternalSortDirection((current) =>
            current === "asc" ? "desc" : "asc"
          );
        } else {
          // Set field baru dengan default direction "asc"
          setInternalSortField(field);
          setInternalSortDirection("asc");
        }
      }
    },
    [
      sortField,
      sortDirection,
      internalSortField,
      onSortChange,
      onSortDirectionChange,
    ]
  );

  // Filter dan sort items menggunakan useMemo untuk optimasi
  const filteredAndSortedItems = useMemo(() => {
    const filtered = items.filter((item) => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(query) ||
        (item.type === "folder" && "folder".includes(query)) ||
        (item.type === "file" && "file".includes(query))
      );
    });

    return filtered.sort((a, b) => {
      let aValue: string | number | Date;
      let bValue: string | number | Date;

      switch (sortField) {
        case "name":
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case "size":
          aValue = a.size;
          bValue = b.size;
          break;
        case "uploaded":
          aValue = new Date(a.uploaded).getTime();
          bValue = new Date(b.uploaded).getTime();
          if (isNaN(aValue as number)) aValue = 0;
          if (isNaN(bValue as number)) bValue = 0;
          break;
        default:
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [items, searchQuery, sortField, sortDirection]);

  // Statistics menggunakan useMemo untuk optimasi
  const { totalFiles, totalFolders } = useMemo(() => {
    const totalFiles = items.filter((item) => item.type === "file").length;
    const totalFolders = items.filter((item) => item.type === "folder").length;
    return { totalFiles, totalFolders };
  }, [items]);

  const getFullPath = useCallback(
    (itemName: string) => {
      return currentFolder ? `${currentFolder}/${itemName}` : itemName;
    },
    [currentFolder]
  );

  // Focus input when renaming starts
  useEffect(() => {
    if (renamingItem && renameInputRef.current) {
      renameInputRef.current.focus();
      const nameWithoutExt = renamingItem.includes(".")
        ? renamingItem.substring(0, renamingItem.lastIndexOf("."))
        : renamingItem;
      renameInputRef.current.setSelectionRange(0, nameWithoutExt.length);
    }
  }, [renamingItem]);

  // Handle Escape key to cancel renaming
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && renamingItem) {
        e.preventDefault();
        e.stopPropagation();
        handleRenameCancel();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [renamingItem]);

  const handleDownload = useCallback(
    (e: React.MouseEvent, name: string) => {
      e.stopPropagation();
      e.preventDefault();
      const fullPath = getFullPath(name);
      const encodedPath = encodeURIComponent(fullPath);
      window.open(`/api/download?name=${encodedPath}`, "_blank");
    },
    [getFullPath]
  );

  const handleDelete = useCallback(
    (e: React.MouseEvent, name: string) => {
      e.stopPropagation();
      e.preventDefault();
      const fullPath = getFullPath(name);
      onDelete(fullPath);
    },
    [getFullPath, onDelete]
  );

  const handleRenameStart = useCallback((e: React.MouseEvent, name: string) => {
    e.stopPropagation();
    e.preventDefault();
    setRenamingItem(name);
    setNewName(name);
    isSubmittingRef.current = false;
  }, []);

  const handleRenameCancel = useCallback((e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setRenamingItem(null);
    setNewName("");
    isSubmittingRef.current = false;
  }, []);

  const handleRenameSubmit = useCallback(
    async (
      e: React.FormEvent,
      oldName: string,
      itemType: "file" | "folder"
    ) => {
      e.preventDefault();
      e.stopPropagation();

      // FIXED: Mencegah double submission
      if (isSubmittingRef.current) return;
      isSubmittingRef.current = true;

      if (!newName.trim() || newName === oldName || isRenaming) {
        handleRenameCancel();
        return;
      }

      // Validasi nama
      if (newName.trim() === "") {
        alert("Nama tidak boleh kosong");
        isSubmittingRef.current = false;
        return;
      }

      const illegalChars = /[<>:"/\\|?*\x00-\x1F]/;
      if (illegalChars.test(newName)) {
        alert('Nama tidak boleh mengandung karakter: < > : " / \\ | ? *');
        isSubmittingRef.current = false;
        return;
      }

      // Untuk file, cek perubahan ekstensi
      if (itemType === "file") {
        const oldExt = oldName.includes(".")
          ? oldName.substring(oldName.lastIndexOf("."))
          : "";
        const newExt = newName.includes(".")
          ? newName.substring(newName.lastIndexOf("."))
          : "";

        // Jika file punya ekstensi dan di rename tanpa ekstensi
        if (oldExt && !newExt) {
          const confirmChange = window.confirm(
            "File akan kehilangan ekstensi. Lanjutkan?"
          );
          if (!confirmChange) {
            isSubmittingRef.current = false;
            return;
          }
        }
      }

      try {
        setIsRenaming(true);
        const oldFullPath = getFullPath(oldName);
        const newFullPath = getFullPath(newName);
        await onRename(oldFullPath, newFullPath);
        setRenamingItem(null);
        setNewName("");
      } catch (error) {
        console.error("Failed to rename:", error);
        alert("Gagal mengganti nama. Pastikan nama tidak duplikat.");
      } finally {
        setIsRenaming(false);
        isSubmittingRef.current = false;
      }
    },
    [newName, getFullPath, onRename, handleRenameCancel, isRenaming]
  );

  // FIXED: Mencegah Enter saat rename membuka folder
  const handleKeyDownOnItem = useCallback(
    (e: React.KeyboardEvent, item: Item) => {
      if (renamingItem === item.name) {
        // Jika sedang rename, biarkan form menangani
        return;
      }

      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        const fullPath = getFullPath(item.name);

        if (isSelectionMode) {
          onToggleSelect(fullPath);
        } else if (item.type === "folder" && e.key === "Enter") {
          onNavigateToFolder(item.name);
        }
      }
    },
    [
      renamingItem,
      getFullPath,
      isSelectionMode,
      onToggleSelect,
      onNavigateToFolder,
    ]
  );

  const handleItemClick = useCallback(
    (e: React.MouseEvent, item: Item) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "BUTTON" ||
        target.tagName === "INPUT" ||
        target.closest("button") ||
        target.closest("form") ||
        target.closest("a")
      ) {
        return;
      }

      if (renamingItem === item.name) {
        return;
      }

      const fullPath = getFullPath(item.name);

      if (isSelectionMode) {
        onToggleSelect(fullPath);
      }
    },
    [renamingItem, getFullPath, isSelectionMode, onToggleSelect]
  );

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent, item: Item) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "BUTTON" ||
        target.tagName === "INPUT" ||
        target.closest("button") ||
        target.closest("form") ||
        target.closest("a")
      ) {
        return;
      }

      if (renamingItem === item.name) {
        return;
      }

      if (item.type === "folder") {
        onNavigateToFolder(item.name);
      }
    },
    [renamingItem, onNavigateToFolder]
  );

  // FIXED: Handle keydown pada form rename untuk mencegah Enter membuka folder
  const handleFormKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.stopPropagation();
    }
  }, []);

  // FIXED: Handle input change pada rename
  const handleNewNameChange = useCallback((value: string) => {
    // Hapus karakter berbahaya
    const sanitized = value.replace(/[<>:"/\\|?*\x00-\x1F]/g, "");
    setNewName(sanitized);
  }, []);

  return (
    <div className="space-y-3 md:space-y-3">
      {/* Search and Sort Controls */}
      <div className="space-y-3">
        {/* Search Bar - FIXED: Padding kiri yang cukup */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <svg
              className="w-4 h-4 text-[#8b949e]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={TEXT.SEARCH_PLACEHOLDER}
            className="w-full px-6 py-2.5 pl-10 pr-10 items-center bg-[#161b22] border border-[#30363d] rounded-lg text-white placeholder-[#8b949e] focus:outline-none focus:border-[#58a6ff] focus:ring-1 focus:ring-[#58a6ff] transition-colors"
            aria-label={TEXT.SEARCH_LABEL}
          />
          {searchQuery && (
            <button
              onClick={() => handleSearchChange("")}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#8b949e] hover:text-white transition-colors"
              aria-label="Clear search"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>

        {/* Sort Controls and Stats */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1">
          <div className="text-sm text-[#8b949e] py-2.5 px-2">
            {TEXT.SHOWING} {filteredAndSortedItems.length} {TEXT.OF}{" "}
            {items.length} {TEXT.ITEMS}
            {searchQuery && (
              <span className="text-white ml-1 px-2">
                {TEXT.FOR} {searchQuery}
              </span>
            )}
          </div>

          <div className="flex items-center py-1.5 px-2 gap-3">
            <span className="text-sm text-[#8b949e]">{TEXT.SORT_BY}</span>
            <div className="flex bg-[#161b22] border border-[#30363d] rounded-lg overflow-hidden">
              {(["name", "size", "uploaded"] as const).map((field) => (
                <button
                  key={field}
                  onClick={() => handleSortChange(field)}
                  className={`px-4 py-2.5 text-sm flex items-center gap-1.5 transition-colors ${
                    sortField === field
                      ? "bg-[#30363d] text-white"
                      : "text-[#8b949e] hover:text-white hover:bg-[#21262d]"
                  }`}
                  aria-label={`Sort by ${field} ${
                    sortField === field ? sortDirection : ""
                  }`}
                  aria-pressed={sortField === field}
                >
                  {field === "name" && TEXT.NAME}
                  {field === "size" && TEXT.SIZE}
                  {field === "uploaded" && TEXT.MODIFIED}
                  {sortField === field && (
                    <svg
                      className={`w-3.5 h-3.5 transition-transform ${
                        sortDirection === "asc" ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Statistics - Responsive Layout */}
      <div className="flex justify-end gap-4 md:gap-3 px-3 md:px-4 py-3 md:py-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 md:p-2 rounded bg-[#1a7f37]/10">
            <svg
              className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#3fb950]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
              />
            </svg>
          </div>
          <div className="flex flex-col min-w-[60px]">
            <span className="text-sm md:text-base font-semibold text-white">
              {totalFolders} {TEXT.FOLDERS}
            </span>
          </div>
        </div>

        <div className="w-px h-6 bg-[#30363d] hidden sm:block"></div>

        <div className="flex items-center gap-2">
          <div className="p-1.5 md:p-2 rounded bg-[#1f6feb]/10">
            <svg
              className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#58a6ff]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <div className="flex flex-col min-w-[60px]">
            <span className="text-sm md:text-base font-semibold text-white">
              {totalFiles} {TEXT.FILES}
            </span>
          </div>
        </div>

        <div className="w-px h-6 bg-[#30363d] hidden sm:block"></div>

        <div className="flex items-center gap-2">
          <div className="p-1.5 md:p-2 rounded bg-[#6e7681]/10">
            <svg
              className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#8b949e]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
              />
            </svg>
          </div>
          <div className="flex flex-col min-w-[60px]">
            <span className="text-sm md:text-base font-semibold text-white">
              {items.length} {TEXT.ITEMS_TOTAL}
            </span>
          </div>
        </div>
      </div>

      {/* File List */}
      <div className="bg-[#161b22] rounded-lg border border-[#30363d] overflow-hidden h-120">
        {/* Header - Hidden on mobile */}
        <div className="hidden md:grid px-4 lg:px-6 py-3 border-b border-[#30363d] bg-[#21262d]">
          <div className="grid grid-cols-12 gap-3 text-sm font-medium text-[#8b949e]">
            <div className="col-span-6 lg:col-span-7">{TEXT.NAME}</div>
            <div className="col-span-3 lg:col-span-2">{TEXT.SIZE}</div>
            <div className="col-span-2 lg:col-span-2">{TEXT.MODIFIED}</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>
        </div>

        {filteredAndSortedItems.length === 0 ? (
          <div className="px-4 md:px-6 py-12 md:py-16 text-center p-20">
            <div className="mx-auto w-12 h-12 md:w-16 md:h-16 rounded-full bg-[#21262d] flex items-center justify-center mb-3">
              <svg
                className="w-6 h-6 md:w-8 md:h-8 text-[#6e7681]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-base md:text-lg font-semibold text-white mb-2">
              {searchQuery ? TEXT.NO_MATCH_TITLE : TEXT.NO_ITEMS_TITLE}
            </h3>
            <p className="text-sm text-[#8b949e] max-w-md mx-auto">
              {searchQuery ? TEXT.NO_MATCH_DESC : TEXT.NO_ITEMS_DESC}
            </p>
          </div>
        ) : (
          filteredAndSortedItems.map((item, index) => {
            const fullPath = getFullPath(item.name);
            const isSelected = selectedItems.has(fullPath);

            return (
              <div
                key={`${fullPath}-${index}`}
                className={`px-4 md:px-6 py-3 md:py-4 border-b border-[#30363d] hover:bg-[#21262d] cursor-pointer transition ${
                  index === filteredAndSortedItems.length - 1
                    ? "border-b-0"
                    : ""
                } ${
                  isSelected ? "bg-red-900/20 border-l-4 border-l-red-600" : ""
                }`}
                onClick={(e) => handleItemClick(e, item)}
                onDoubleClick={(e) => handleDoubleClick(e, item)}
                role="button"
                tabIndex={0}
                aria-label={`${item.name}, ${
                  item.type === "file" ? TEXT.FILE : TEXT.FOLDER
                }, ${isSelected ? TEXT.SELECTED : "not selected"}`}
                onKeyDown={(e) => handleKeyDownOnItem(e, item)}
              >
                {renamingItem === item.name ? (
                  // Rename Form - FIXED: Mencegah Enter membuka folder
                  <form
                    onSubmit={(e) =>
                      handleRenameSubmit(e, item.name, item.type)
                    }
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={handleFormKeyDown}
                    className="flex flex-col md:flex-row gap-3 md:gap-4 items-start md:items-center"
                  >
                    <div className="flex-1 flex gap-3 md:gap-4 items-center">
                      <div
                        className={`p-2 rounded shrink-0 ${
                          item.type === "folder"
                            ? "bg-[#1a7f37]/10 text-[#3fb950]"
                            : "bg-[#58a6ff]/10 text-[#58a6ff]"
                        }`}
                        aria-hidden="true"
                      >
                        {item.type === "folder" ? (
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                        )}
                      </div>

                      <div className="flex-1">
                        <input
                          ref={renameInputRef}
                          type="text"
                          value={newName}
                          onChange={(e) => handleNewNameChange(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") {
                              e.preventDefault();
                              e.stopPropagation();
                              handleRenameCancel();
                            } else if (e.key === "Enter") {
                              e.stopPropagation();
                            }
                          }}
                          className="w-full px-3 py-2 bg-[#0d1117] border border-[#30363d] rounded-md text-white text-sm focus:outline-none focus:border-[#58a6ff] focus:ring-1 focus:ring-[#58a6ff]"
                          autoFocus
                          disabled={isRenaming}
                          aria-label="Rename input"
                        />
                        <div className="text-xs text-[#8b949e] mt-1">
                          {item.type === "file"
                            ? TEXT.RENAME_INSTRUCTIONS
                            : TEXT.RENAME_FOLDER}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 self-end md:self-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          handleRenameCancel();
                        }}
                        className="px-3 py-1.5 text-sm text-[#8b949e] hover:text-white hover:bg-[#30363d] rounded-md transition"
                        disabled={isRenaming}
                        aria-label="Cancel rename"
                      >
                        {TEXT.RENAME_CANCEL}
                      </button>
                      <button
                        type="submit"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                        }}
                        className="px-3 py-1.5 text-sm bg-[#238636] text-white hover:bg-[#2ea043] rounded-md transition disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={
                          isRenaming || !newName.trim() || newName === item.name
                        }
                        aria-label="Save new name"
                      >
                        {isRenaming ? TEXT.RENAME_SAVING : TEXT.RENAME_SAVE}
                      </button>
                    </div>
                  </form>
                ) : (
                  // Normal Item Display
                  <>
                    {/* Mobile Layout */}
                    <div className="md:hidden flex flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <div
                            className={`px-3 py-4 rounded flex-shrink-0 ${
                              item.type === "folder"
                                ? "bg-[#1a7f37]/10 text-[#3fb950]"
                                : "bg-[#58a6ff]/10 text-[#58a6ff]"
                            }`}
                            aria-hidden="true"
                          >
                            {item.type === "folder" ? (
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                                />
                              </svg>
                            ) : (
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                              </svg>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate text-white text-sm px-2">
                              {item.name}
                            </div>
                            <div className="text-xs text-[#707375] px-2 mt-2">
                              {item.type === "file"
                                ? `${formatSize(item.size)} ~ ${formatDate(
                                    item.uploaded
                                  )}`
                                : TEXT.FOLDER}
                            </div>
                          </div>
                        </div>

                        {!isSelectionMode && (
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={(e) => handleRenameStart(e, item.name)}
                              className="p-3 text-[#8b949e]"
                              title={TEXT.RENAME_TITLE}
                              aria-label={`Rename ${item.name}`}
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                            </button>
                            {item.type === "file" && (
                              <button
                                onClick={(e) => handleDownload(e, item.name)}
                                className="p-3 text-[#58a6ff] hover:bg-[#1f6feb] hover:bg-opacity-20 rounded transition"
                                title={TEXT.DOWNLOAD_TITLE}
                                aria-label={`Download ${item.name}`}
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                  />
                                </svg>
                              </button>
                            )}
                            <button
                              onClick={(e) => handleDelete(e, item.name)}
                              className="p-2 text-[#f85149]  rounded transition"
                              title={TEXT.DELETE_TITLE}
                              aria-label={`Delete ${item.name}`}
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </button>
                          </div>
                        )}
                      </div>
                      {isSelected && (
                        <div className="mt-2 text-xs text-red-400 font-medium">
                          ✓ {TEXT.SELECTED}
                        </div>
                      )}
                    </div>

                    {/* Desktop Layout */}
                    <div className="hidden md:grid grid-cols-12 gap-3 lg:gap-4 items-center">
                      <div className="col-span-6 lg:col-span-7 flex items-center gap-3">
                        <div
                          className={`p-2 rounded shrink-0 ${
                            item.type === "folder"
                              ? "bg-[#1a7f37]/10 text-[#3fb950]"
                              : "bg-[#58a6ff]/10 text-[#58a6ff]"
                          }`}
                          aria-hidden="true"
                        >
                          {item.type === "folder" ? (
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                              />
                            </svg>
                          ) : (
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                              />
                            </svg>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate text-white text-sm">
                            {item.name}
                          </div>
                          <div className="text-xs text-[#8b949e] mt-0.5">
                            {isSelected && `${TEXT.SELECTED} • `}
                            {item.type === "file"
                              ? formatSize(item.size)
                              : TEXT.FOLDER}
                          </div>
                        </div>
                      </div>

                      <div className="col-span-3 lg:col-span-2">
                        <div className="text-sm text-[#8b949e]">
                          {item.type === "file"
                            ? formatSize(item.size)
                            : TEXT.SIZE_UNKNOWN}
                        </div>
                      </div>

                      <div className="col-span-2 lg:col-span-2">
                        <div className="text-sm text-[#8b949e]">
                          {formatDate(item.uploaded)}
                        </div>
                      </div>

                      <div className="col-span-1 flex justify-end">
                        {!isSelectionMode && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => handleRenameStart(e, item.name)}
                              className="p-4 text-[#8b949e] hover:bg-[#30363d] hover:bg-opacity-20 rounded-md transition"
                              title={TEXT.RENAME_TITLE}
                              aria-label={`Rename ${item.name}`}
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                            </button>
                            {item.type === "file" && (
                              <button
                                onClick={(e) => handleDownload(e, item.name)}
                                className="p-2 text-[#58a6ff] hover:bg-[#1f6feb] hover:bg-opacity-20 rounded-md transition"
                                title={TEXT.DOWNLOAD_TITLE}
                                aria-label={`Download ${item.name}`}
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                  />
                                </svg>
                              </button>
                            )}
                            <button
                              onClick={(e) => handleDelete(e, item.name)}
                              className="p-2 text-[#f85149] hover:bg-[#f85149] hover:bg-opacity-20 rounded-md transition"
                              title={TEXT.DELETE_TITLE}
                              aria-label={`Delete ${item.name}`}
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
