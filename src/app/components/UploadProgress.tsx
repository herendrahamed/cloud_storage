"use client";

type UploadProgressProps = {
  fileName: string;
  progress: number;
  current: number;
  total: number;
  onCancel: () => void;
};

export default function UploadProgress({
  fileName,
  progress,
  current,
  total,
  onCancel,
}: UploadProgressProps) {
  return (
    <div className="mb-4 p-4 bg-[#161b22] border border-[#30363d] rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-[#58a6ff]"></div>
          <span className="text-sm text-white truncate">{fileName}</span>
          {total > 1 && (
            <span className="text-sm text-[#8b949e]">
              ({current}/{total})
            </span>
          )}
          <span className="text-sm text-[#8b949e]">{progress}%</span>
        </div>
        <button
          onClick={onCancel}
          className="px-3 py-1 text-xs bg-red-600 hover:bg-red-700 text-white rounded-md"
        >
          Cancel
        </button>
      </div>
      <div className="w-full bg-[#0d1117] rounded-full h-2">
        <div
          className="bg-[#238636] h-2 rounded-full transition-all"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
}
