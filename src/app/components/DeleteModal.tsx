"use client";

type DeleteModalProps = {
  itemsToDelete: {
    names: string[];
    fullPaths?: string[]; // Tambahkan ini
    type: "single" | "multiple";
  };
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function DeleteModal({
  itemsToDelete,
  deleting,
  onCancel,
  onConfirm,
}: DeleteModalProps) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#161b22] rounded-lg border border-[#30363d] w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-[#f85149]/10 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-[#f85149]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">
                Delete{" "}
                {itemsToDelete.type === "multiple"
                  ? `${itemsToDelete.names.length} items`
                  : "item"}
              </h3>
              <p className="text-sm text-[#8b949e]">
                This action cannot be undone
              </p>
            </div>
          </div>

          <p className="text-[#c9d1d9] mb-6">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-white">
              {itemsToDelete.type === "multiple"
                ? `${itemsToDelete.names.length} items`
                : itemsToDelete.names[0]}
            </span>
            ?
            {itemsToDelete.type === "multiple" &&
              " All selected items will be deleted."}
          </p>

          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2 bg-[#21262d] hover:bg-[#30363d] text-white rounded-md border border-[#30363d] transition"
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={deleting}
              className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md flex items-center justify-center gap-2 transition"
            >
              {deleting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                  Deleting...
                </>
              ) : (
                `Delete ${
                  itemsToDelete.type === "multiple"
                    ? `${itemsToDelete.names.length} items`
                    : "item"
                }`
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
