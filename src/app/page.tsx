"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Header from "@/app/components/Header";
import FileList from "@/app/components/FileList";
import UploadProgress from "@/app/components/UploadProgress";
import FolderInput from "@/app/components/FolderInput";
import DeleteModal from "@/app/components/DeleteModal";
import TrustPopup from "@/app/components/TrustPopup";

type Item = {
  name: string;
  type: "file" | "folder";
  size: number;
  uploaded: string;
};

type UploadState = {
  isUploading: boolean;
  progress: number;
  fileName: string;
  xhr: XMLHttpRequest | null;
  totalFiles: number;
  currentFileIndex: number;
  totalSize: number;
};

export default function HomePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  // State
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadState, setUploadState] = useState<UploadState>({
    isUploading: false,
    progress: 0,
    fileName: "",
    xhr: null,
    totalFiles: 0,
    currentFileIndex: 0,
    totalSize: 0,
  });
  const [currentFolder, setCurrentFolder] = useState("");
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [folderPath, setFolderPath] = useState<string[]>([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemsToDelete, setItemsToDelete] = useState<{
    names: string[];
    type: "single" | "multiple";
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showTrustPopup, setShowTrustPopup] = useState(false);
  const [folderUploadInfo, setFolderUploadInfo] = useState<{
    fileCount: number;
    totalSize: number;
    files: Array<{ file: File; relativePath: string }>;
  } | null>(null);

  // Helper: Get full path
  const getFullPath = useCallback(
    (itemName: string) => {
      return currentFolder ? `${currentFolder}/${itemName}` : itemName;
    },
    [currentFolder]
  );

  // Helper: Extract filename from full path for display
  const getDisplayName = useCallback((fullPath: string) => {
    return fullPath.split("/").pop() || fullPath;
  }, []);

  // API: Fetch items
  const fetchItems = useCallback(async (folder: string) => {
    setLoading(true);
    setCurrentFolder(folder);
    setFolderPath(folder ? folder.split("/").filter(Boolean) : []);

    try {
      const res = await fetch(
        folder
          ? `/api/files?folder=${encodeURIComponent(folder)}`
          : "/api/files"
      );
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching items:", error);
      setItems([]);
    } finally {
      setLoading(false);
      setSelectedItems(new Set());
      setIsSelectionMode(false);
    }
  }, []);

  // API: Auth check
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/me");
        const data = await res.json();
        if (!data.loggedIn) {
          router.replace("/login");
          return;
        }
        await fetchItems("");
      } catch (error) {
        console.error("Auth check failed:", error);
        router.replace("/login");
      }
    };
    checkAuth();
  }, [router, fetchItems]);

  // API: Upload file
  const uploadFile = useCallback(async () => {
    const files = fileInputRef.current?.files;
    if (!files || files.length === 0) return;

    setUploadState((prev) => ({
      ...prev,
      isUploading: true,
      progress: 0,
      fileName: files[0].name,
      totalFiles: files.length,
      currentFileIndex: 1,
      totalSize: Array.from(files).reduce((sum, file) => sum + file.size, 0),
    }));

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadState((prev) => ({
          ...prev,
          fileName: file.name,
          currentFileIndex: i + 1,
          progress: 0,
        }));
        await uploadSingleFile(file, file.name);
      }

      await fetchItems(currentFolder);
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload file(s)");
    } finally {
      setUploadState({
        isUploading: false,
        progress: 0,
        fileName: "",
        xhr: null,
        totalFiles: 0,
        currentFileIndex: 0,
        totalSize: 0,
      });
    }
  }, [currentFolder, fetchItems]);

  // API: Handle folder upload
  const handleFolderSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      const fileList: Array<{ file: File; relativePath: string }> = [];
      let totalSize = 0;

      for (let i = 0; i < files.length; i++) {
        const file = files[i] as File & { webkitRelativePath?: string };
        const relativePath = file.webkitRelativePath || file.name;
        if (file.size > 0) {
          fileList.push({ file, relativePath });
          totalSize += file.size;
        }
      }

      if (fileList.length === 0) {
        alert("Folder is empty or contains only empty files");
        return;
      }

      setFolderUploadInfo({
        fileCount: fileList.length,
        totalSize,
        files: fileList,
      });
      setShowTrustPopup(true);
      if (folderInputRef.current) folderInputRef.current.value = "";
    },
    []
  );

  // API: Start folder upload
  const startFolderUpload = useCallback(async () => {
    if (!folderUploadInfo) return;
    setShowTrustPopup(false);

    setUploadState({
      isUploading: true,
      progress: 0,
      fileName: `Uploading folder (${folderUploadInfo.fileCount} files)...`,
      xhr: null,
      totalFiles: folderUploadInfo.files.length,
      currentFileIndex: 1,
      totalSize: folderUploadInfo.totalSize,
    });

    try {
      for (let i = 0; i < folderUploadInfo.files.length; i++) {
        const item = folderUploadInfo.files[i];
        setUploadState((prev) => ({
          ...prev,
          fileName: `File ${i + 1}/${
            folderUploadInfo.files.length
          }: ${item.relativePath.split("/").pop()}`,
          currentFileIndex: i + 1,
          progress: 0,
        }));
        await uploadSingleFile(item.file, item.relativePath);
      }

      await fetchItems(currentFolder);
      setFolderUploadInfo(null);
    } catch (error) {
      console.error("Folder upload error:", error);
      alert("Failed to upload some files in the folder");
    } finally {
      setUploadState({
        isUploading: false,
        progress: 0,
        fileName: "",
        xhr: null,
        totalFiles: 0,
        currentFileIndex: 0,
        totalSize: 0,
      });
    }
  }, [currentFolder, folderUploadInfo, fetchItems]);

  // API: Upload single file
  const uploadSingleFile = useCallback(
    (file: File, relativePath: string): Promise<void> => {
      return new Promise((resolve, reject) => {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("relativePath", relativePath);
        if (currentFolder) fd.append("folder", currentFolder);

        const xhr = new XMLHttpRequest();
        xhr.upload.addEventListener("progress", (event) => {
          if (event.lengthComputable) {
            setUploadState((prev) => ({
              ...prev,
              progress: Math.round((event.loaded / event.total) * 100),
            }));
          }
        });

        xhr.addEventListener("load", () => {
          if (xhr.status >= 200 && xhr.status < 300) resolve();
          else reject(new Error(`Upload failed: ${xhr.statusText}`));
        });

        xhr.addEventListener("error", () => reject(new Error("Upload failed")));
        xhr.addEventListener("abort", () =>
          reject(new Error("Upload cancelled"))
        );
        xhr.open("POST", "/api/upload");
        xhr.send(fd);

        setUploadState((prev) => ({ ...prev, xhr }));
      });
    },
    [currentFolder]
  );

  // API: Cancel upload
  const cancelUpload = useCallback(() => {
    if (uploadState.xhr) uploadState.xhr.abort();
    setUploadState({
      isUploading: false,
      progress: 0,
      fileName: "",
      xhr: null,
      totalFiles: 0,
      currentFileIndex: 0,
      totalSize: 0,
    });
    setShowTrustPopup(false);
    setFolderUploadInfo(null);
  }, [uploadState.xhr]);

  // API: Create folder
  const createFolder = useCallback(async () => {
    if (!folderName.trim()) return;
    try {
      await fetch("/api/folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: currentFolder ? `${currentFolder}/${folderName}` : folderName,
        }),
      });
      setFolderName("");
      setShowFolderInput(false);
      await fetchItems(currentFolder);
    } catch (error) {
      console.error("Create folder error:", error);
      alert("Failed to create folder");
    }
  }, [folderName, currentFolder, fetchItems]);

  // API: Delete item
  const deleteItem = useCallback(async () => {
    if (!itemsToDelete) return;
    setDeleting(true);
    try {
      for (const fullPath of itemsToDelete.names) {
        await fetch("/api/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: fullPath }),
        });
      }
      await fetchItems(currentFolder);
      setShowDeleteModal(false);
      setItemsToDelete(null);
      setSelectedItems(new Set());
      setIsSelectionMode(false);
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete item(s)");
    } finally {
      setDeleting(false);
    }
  }, [itemsToDelete, currentFolder, fetchItems]);

  // API: Rename item
  const renameItem = useCallback(
    async (oldFullPath: string, newFullPath: string) => {
      try {
        const response = await fetch("/api/rename", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            oldName: oldFullPath,
            newName: newFullPath,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to rename item");
        }

        await fetchItems(currentFolder);
      } catch (error) {
        console.error("Rename error:", error);
        alert(error instanceof Error ? error.message : "Failed to rename item");
        throw error;
      }
    },
    [currentFolder, fetchItems]
  );

  // API: Logout
  const logout = useCallback(async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
      router.replace("/login");
    } catch (error) {
      console.error("Logout error:", error);
      router.replace("/login");
    }
  }, [router]);

  // Selection handlers
  const toggleSelectionMode = useCallback(() => {
    setIsSelectionMode(!isSelectionMode);
    if (isSelectionMode) {
      setSelectedItems(new Set());
    }
  }, [isSelectionMode]);

  const toggleItemSelection = useCallback(
    (fullPath: string) => {
      if (!isSelectionMode) return;
      const newSelected = new Set(selectedItems);
      if (newSelected.has(fullPath)) {
        newSelected.delete(fullPath);
      } else {
        newSelected.add(fullPath);
      }
      setSelectedItems(newSelected);
    },
    [isSelectionMode, selectedItems]
  );

  const handleDeleteSelected = useCallback(() => {
    if (selectedItems.size === 0) return;
    const fullPaths = Array.from(selectedItems);
    setItemsToDelete({ names: fullPaths, type: "multiple" });
    setShowDeleteModal(true);
  }, [selectedItems]);

  const handleDeleteSingle = useCallback((fullPath: string) => {
    setItemsToDelete({ names: [fullPath], type: "single" });
    setShowDeleteModal(true);
  }, []);

  // Navigation
  const navigateToFolder = useCallback(
    (index: number) => {
      const targetFolder = folderPath.slice(0, index + 1).join("/");
      fetchItems(targetFolder);
    },
    [folderPath, fetchItems]
  );

  const navigateToRoot = useCallback(() => fetchItems(""), [fetchItems]);

  const navigateToSubfolder = useCallback(
    (folderName: string) => {
      const newFolder = currentFolder
        ? `${currentFolder}/${folderName}`
        : folderName;
      fetchItems(newFolder);
    },
    [currentFolder, fetchItems]
  );

  // Formatting helpers
  const formatSize = useCallback((bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  }, []);

  const formatDate = useCallback((dateString: string) => {
    if (!dateString || dateString.trim() === "") return "-";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString.length > 15
        ? dateString.substring(0, 15) + "..."
        : dateString;
    }
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d1117] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#58a6ff]"></div>
          <p className="text-[#8b949e] text-sm">Loading files...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#0d1117] text-[#c9d1d9]">
      <Header
        onNewFolder={() => setShowFolderInput(true)}
        onUploadFile={() => fileInputRef.current?.click()}
        onUploadFolder={() => folderInputRef.current?.click()}
        fileInputRef={fileInputRef}
        folderInputRef={folderInputRef}
        onFileChange={uploadFile}
        onFolderChange={handleFolderSelect}
        onLogout={logout}
        uploading={uploadState.isUploading}
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4">
        <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
          <div className="flex-1 min-w-0">
            <nav className="flex items-center text-sm text-[#8b949e] gap-1 flex-wrap">
              <button
                onClick={navigateToRoot}
                className="hover:text-white hover:bg-[#21262d] px-3 py-1 rounded transition"
              >
                HOME
              </button>
              {folderPath.map((folder, index) => (
                <div key={index} className="flex items-center">
                  <svg
                    className="w-4 h-4 mx-1 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                  <button
                    onClick={() => navigateToFolder(index)}
                    className="hover:text-white hover:bg-[#21262d] px-3 py-1 rounded transition truncate max-w-[150px]"
                    title={folder}
                  >
                    {folder}
                  </button>
                </div>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            {isSelectionMode && selectedItems.size > 0 && (
              <button
                onClick={handleDeleteSelected}
                className="px-4 py-2 text-sm bg-[#da3633] hover:bg-[#f85149] text-white rounded-md flex items-center gap-2 transition"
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
                Delete ({selectedItems.size})
              </button>
            )}

            <button
              onClick={toggleSelectionMode}
              className={`p-2 rounded-full transition ${
                isSelectionMode
                  ? "bg-[#da3633] text-white hover:bg-[#f85149]"
                  : "bg-[#21262d] text-[#8b949e] hover:bg-[#30363d] hover:text-white"
              }`}
              title={
                isSelectionMode
                  ? "Exit selection mode"
                  : "Select multiple items"
              }
              aria-label={
                isSelectionMode
                  ? "Exit selection mode"
                  : "Select multiple items"
              }
            >
              {isSelectionMode ? (
                <svg
                  className="w-5 h-5"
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
              ) : (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {showFolderInput && (
          <FolderInput
            value={folderName}
            onChange={setFolderName}
            onCreate={createFolder}
            onCancel={() => setShowFolderInput(false)}
          />
        )}

        {uploadState.isUploading && (
          <UploadProgress
            fileName={uploadState.fileName}
            progress={uploadState.progress}
            current={uploadState.currentFileIndex}
            total={uploadState.totalFiles}
            onCancel={cancelUpload}
          />
        )}

        <FileList
          items={items}
          currentFolder={currentFolder}
          selectedItems={selectedItems}
          isSelectionMode={isSelectionMode}
          onToggleSelect={toggleItemSelection}
          onDelete={handleDeleteSingle}
          onRename={renameItem}
          onNavigateToFolder={navigateToSubfolder}
          formatSize={formatSize}
          formatDate={formatDate}
        />
      </div>

      {showDeleteModal && itemsToDelete && (
        <DeleteModal
          itemsToDelete={{
            names: itemsToDelete.names.map(getDisplayName),
            fullPaths: itemsToDelete.names,
            type: itemsToDelete.type,
          }}
          deleting={deleting}
          onCancel={() => {
            setShowDeleteModal(false);
            setItemsToDelete(null);
          }}
          onConfirm={deleteItem}
        />
      )}

      {showTrustPopup && folderUploadInfo && (
        <TrustPopup
          folderUploadInfo={folderUploadInfo}
          onCancel={cancelUpload}
          onConfirm={startFolderUpload}
          formatSize={formatSize}
        />
      )}
    </main>
  );
}
