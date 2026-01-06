"use client";

type TrustPopupProps = {
  folderUploadInfo: {
    fileCount: number;
    totalSize: number;
    files: Array<{ file: File; relativePath: string }>;
  };
  onCancel: () => void;
  onConfirm: () => void;
  formatSize: (bytes: number) => string;
};

export default function TrustPopup({
  folderUploadInfo,
  onCancel,
  onConfirm,
  formatSize,
}: TrustPopupProps) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#161b22] rounded-lg border border-[#30363d] w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-[#1f6feb]/10 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-[#1f6feb]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">
                Upload Folder
              </h3>
              <p className="text-sm text-[#8b949e]">
                Trust website access confirmation
              </p>
            </div>
          </div>

          <div className="mb-4 p-3 bg-[#0d1117] rounded border border-[#30363d]">
            <p className="text-sm text-[#c9d1d9]">
              You are uploading a folder with the following contents:
            </p>
            <div className="mt-2 space-y-1">
              <div className="flex justify-between">
                <span className="text-sm text-[#8b949e]">Total files:</span>
                <span className="text-sm text-white">
                  {folderUploadInfo.fileCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-[#8b949e]">Total size:</span>
                <span className="text-sm text-white">
                  {formatSize(folderUploadInfo.totalSize)}
                </span>
              </div>
            </div>
          </div>

          <p className="text-sm text-[#8b949e] mb-6">
            <span className="text-[#f85149] font-medium">Note:</span> This
            action will upload the entire folder structure including all
            subfolders and files.
          </p>

          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2 bg-[#21262d] hover:bg-[#30363d] text-white rounded-md border border-[#30363d] transition"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 px-4 py-2 bg-[#238636] hover:bg-[#2ea043] text-white rounded-md flex items-center justify-center gap-2 transition"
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
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Trust & Upload
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
