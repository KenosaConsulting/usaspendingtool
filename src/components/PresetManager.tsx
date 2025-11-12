import { useState } from "react";
import { Star, Save, Edit2, Trash2, Loader2 } from "lucide-react";
import type { FilterConfig } from "../lib/analysisClient";
import {
  usePresets,
  useCreatePreset,
  useUpdatePreset,
  useDeletePreset,
} from "../hooks/usePresets";

interface PresetManagerProps {
  currentFilters: FilterConfig;
  onLoadPreset: (filters: FilterConfig) => void;
  onSaveSuccess?: () => void;
}

export const PresetManager: React.FC<PresetManagerProps> = ({
  currentFilters,
  onLoadPreset,
  onSaveSuccess,
}) => {
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [presetName, setPresetName] = useState("");
  const [setAsDefault, setSetAsDefault] = useState(false);

  const { data: presets, isLoading, error } = usePresets();
  const createPreset = useCreatePreset();
  const updatePreset = useUpdatePreset();
  const deletePreset = useDeletePreset();

  const handleSavePreset = async () => {
    if (!presetName.trim()) return;

    try {
      await createPreset.mutateAsync({
        name: presetName,
        filters: currentFilters,
        isDefault: setAsDefault,
      });
      setSaveDialogOpen(false);
      setPresetName("");
      setSetAsDefault(false);
      onSaveSuccess?.();
    } catch (error) {
      console.error("Failed to save preset:", error);
    }
  };

  const handleRenamePreset = async () => {
    if (!selectedPresetId || !presetName.trim()) return;

    try {
      await updatePreset.mutateAsync({
        id: selectedPresetId,
        data: { name: presetName },
      });
      setRenameDialogOpen(false);
      setPresetName("");
      setSelectedPresetId(null);
    } catch (error) {
      console.error("Failed to rename preset:", error);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await updatePreset.mutateAsync({
        id,
        data: { isDefault: true },
      });
    } catch (error) {
      console.error("Failed to set default preset:", error);
    }
  };

  const handleDeletePreset = async () => {
    if (!selectedPresetId) return;

    try {
      await deletePreset.mutateAsync(selectedPresetId);
      setDeleteDialogOpen(false);
      setSelectedPresetId(null);
    } catch (error) {
      console.error("Failed to delete preset:", error);
    }
  };

  const openRenameDialog = (id: string, currentName: string) => {
    setSelectedPresetId(id);
    setPresetName(currentName);
    setRenameDialogOpen(true);
  };

  const openDeleteDialog = (id: string) => {
    setSelectedPresetId(id);
    setDeleteDialogOpen(true);
  };

  if (error) {
    return (
      <div className="text-red-600 text-sm">
        Failed to load presets. Please try again.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setSaveDialogOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          aria-label="Save current filters as preset"
        >
          <Save className="w-4 h-4" />
          Save Preset
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading presets...
        </div>
      ) : (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-gray-700">Saved Presets</h3>
          {!presets || presets.length === 0 ? (
            <p className="text-sm text-gray-500">No presets saved yet.</p>
          ) : (
            <div className="space-y-2">
              {presets.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                >
                  <div className="flex items-center gap-2 flex-1">
                    {preset.isDefault && (
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    )}
                    <span className="text-sm font-medium text-gray-900">
                      {preset.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onLoadPreset(preset.filters)}
                      className="px-3 py-1 text-sm bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition-colors"
                      aria-label={`Load ${preset.name} preset`}
                    >
                      Load
                    </button>

                    {!preset.isDefault && (
                      <button
                        onClick={() => handleSetDefault(preset.id)}
                        className="p-1 text-gray-400 hover:text-yellow-500 transition-colors"
                        aria-label={`Set ${preset.name} as default`}
                        title="Set as default"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      onClick={() => openRenameDialog(preset.id, preset.name)}
                      className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                      aria-label={`Rename ${preset.name}`}
                      title="Rename"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => openDeleteDialog(preset.id)}
                      className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      aria-label={`Delete ${preset.name}`}
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {saveDialogOpen && (
        <Dialog
          title="Save Preset"
          onClose={() => {
            setSaveDialogOpen(false);
            setPresetName("");
            setSetAsDefault(false);
          }}
          onConfirm={handleSavePreset}
          confirmText="Save"
          confirmDisabled={!presetName.trim() || createPreset.isPending}
        >
          <div className="space-y-4">
            <div>
              <label
                htmlFor="preset-name"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Preset Name
              </label>
              <input
                id="preset-name"
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., My Analysis Preset"
                autoFocus
              />
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={setAsDefault}
                onChange={(e) => setSetAsDefault(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Set as default preset</span>
            </label>
          </div>
        </Dialog>
      )}

      {renameDialogOpen && (
        <Dialog
          title="Rename Preset"
          onClose={() => {
            setRenameDialogOpen(false);
            setPresetName("");
            setSelectedPresetId(null);
          }}
          onConfirm={handleRenamePreset}
          confirmText="Rename"
          confirmDisabled={!presetName.trim() || updatePreset.isPending}
        >
          <div>
            <label
              htmlFor="rename-preset"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              New Name
            </label>
            <input
              id="rename-preset"
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
            />
          </div>
        </Dialog>
      )}

      {deleteDialogOpen && (
        <Dialog
          title="Delete Preset"
          onClose={() => {
            setDeleteDialogOpen(false);
            setSelectedPresetId(null);
          }}
          onConfirm={handleDeletePreset}
          confirmText="Delete"
          confirmDisabled={deletePreset.isPending}
          destructive
        >
          <p className="text-sm text-gray-600">
            Are you sure you want to delete this preset? This action cannot be undone.
          </p>
        </Dialog>
      )}
    </div>
  );
};

interface DialogProps {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  onConfirm: () => void;
  confirmText: string;
  confirmDisabled?: boolean;
  destructive?: boolean;
}

const Dialog: React.FC<DialogProps> = ({
  title,
  children,
  onClose,
  onConfirm,
  confirmText,
  confirmDisabled = false,
  destructive = false,
}) => {
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <div
        className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="dialog-title" className="text-lg font-semibold text-gray-900 mb-4">
          {title}
        </h2>
        <div className="mb-6">{children}</div>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={confirmDisabled}
            className={`px-4 py-2 text-sm text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              destructive
                ? "bg-red-600 hover:bg-red-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
