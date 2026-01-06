"use client";

type FolderInputProps = {
  value: string;
  onChange: (value: string) => void;
  onCreate: () => void;
  onCancel: () => void;
};

export default function FolderInput({
  value,
  onChange,
  onCreate,
  onCancel,
}: FolderInputProps) {
  return (
    <div className="mb-6 p-4 bg-[#161b22] rounded-lg border border-[#30363d]">
      <div className="flex items-center gap-3">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter folder name"
          className="flex-1 px-4 py-2 bg-[#0d1117] border border-[#30363d] rounded-md text-white placeholder-[#6e7681] focus:outline-none focus:ring-2 focus:ring-[#58a6ff]"
          autoFocus
          onKeyDown={(e) => e.key === "Enter" && onCreate()}
        />
        <div className="flex items-center gap-2">
          <button
            onClick={onCreate}
            className="px-4 py-2 bg-[#238636] hover:bg-[#2ea043] text-white rounded-md text-sm"
          >
            Create
          </button>
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-[#21262d] hover:bg-[#30363d] text-white rounded-md text-sm"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
