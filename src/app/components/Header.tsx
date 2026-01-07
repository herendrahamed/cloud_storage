"use client";

import React from "react";

type HeaderProps = {
  onNewFolder: () => void;
  onUploadFile: () => void;
  onUploadFolder: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  folderInputRef: React.RefObject<HTMLInputElement | null>;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFolderChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onLogout: () => void;
  uploading: boolean;
  userName?: string; // Tambah prop untuk dynamic username
};

// Icons as separate components for better maintainability
const FolderIcon = () => (
  <svg
    className="w-4 h-4"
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
);

const UploadFileIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
    />
  </svg>
);

const UploadFolderIcon = () => (
  <svg
    className="w-4 h-4"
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
);

const LogoutIcon = () => (
  <svg
    className="w-3.5 h-3.5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
    />
  </svg>
);

const UserIcon = () => (
  <svg
    className="w-3 h-3"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
    />
  </svg>
);

// Button Component untuk consistency
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "success" | "danger";
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const Button = ({
  variant = "primary",
  icon,
  children,
  className = "",
  ...props
}: ButtonProps) => {
  const baseClasses =
    "px-3 py-1.5 text-sm rounded-md flex items-center gap-1.5 transition disabled:opacity-50 disabled:cursor-not-allowed";

  const variantClasses = {
    primary: "bg-[#1f6feb] hover:bg-[#388bfd] text-white",
    success: "bg-[#238636] hover:bg-[#2ea043] text-white",
    danger: "bg-[#da3633] hover:bg-[#f85149] text-white",
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
};

export default function Header({
  onNewFolder,
  onUploadFile,
  onUploadFolder,
  fileInputRef,
  folderInputRef,
  onFileChange,
  onFolderChange,
  onLogout,
  uploading,
  userName = "@herendrahamed",
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-[#0d1117] border-b border-[#30363d] shadow-lg">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-white truncate mr-2">
            MY CLOUD STORAGE
          </h1>

          <Button
            variant="danger"
            icon={<LogoutIcon />}
            onClick={onLogout}
            aria-label="Logout"
          >
            Logout
          </Button>
        </div>

        {/* Desktop Header */}
        <div className="hidden md:flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-white whitespace-nowrap">
              MY CLOUD STORAGE
            </h1>

            <Button
              variant="success"
              icon={<FolderIcon />}
              onClick={onNewFolder}
              disabled={uploading}
              aria-label="Create new folder"
            >
              New Folder
            </Button>

            <Button
              variant="primary"
              icon={<UploadFileIcon />}
              onClick={onUploadFile}
              disabled={uploading}
              aria-label="Upload files"
            >
              Upload File
            </Button>

            <Button
              variant="primary"
              icon={<UploadFolderIcon />}
              onClick={onUploadFolder}
              disabled={uploading}
              aria-label="Upload folder"
            >
              Upload Folder
            </Button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-[#8b949e]">
              <div
                className="w-5 h-5 rounded-full bg-[#58a6ff]/20 flex items-center justify-center"
                aria-hidden="true"
              >
                <UserIcon />
              </div>
              <span className="truncate max-w-[120px]" title={userName}>
                {userName}
              </span>
            </div>

            <Button
              variant="danger"
              icon={<LogoutIcon />}
              onClick={onLogout}
              aria-label="Logout"
            >
              Logout
            </Button>
          </div>
        </div>

        {/* Mobile Action Buttons */}
        <div className="md:hidden flex items-center gap-2 pt-3 border-t border-[#30363d]">
          <button
            onClick={onNewFolder}
            disabled={uploading}
            className="flex-1 py-2 text-sm bg-[#238636] hover:bg-[#2ea043] text-white rounded-md flex flex-col items-center gap-1 transition disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Create new folder"
          >
            <FolderIcon />
            <span className="text-xs">New Folder</span>
          </button>

          <button
            onClick={onUploadFile}
            disabled={uploading}
            className="flex-1 py-2 text-sm bg-[#1f6feb] hover:bg-[#388bfd] text-white rounded-md flex flex-col items-center gap-1 transition disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Upload files"
          >
            <UploadFileIcon />
            <span className="text-xs">Upload File</span>
          </button>

          <button
            onClick={onUploadFolder}
            disabled={uploading}
            className="flex-1 py-2 text-sm bg-[#1f6feb] hover:bg-[#388bfd] text-white rounded-md flex flex-col items-center gap-1 transition disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Upload folder"
          >
            <UploadFolderIcon />
            <span className="text-xs">Upload Folder</span>
          </button>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          multiple
          onChange={onFileChange}
          disabled={uploading}
          aria-label="File upload input"
        />
        <input
          ref={folderInputRef}
          type="file"
          className="hidden"
          // @ts-expect-error - webkitdirectory is non-standard
          webkitdirectory=""
          multiple
          onChange={onFolderChange}
          disabled={uploading}
          aria-label="Folder upload input"
        />
      </div>
    </header>
  );
}
