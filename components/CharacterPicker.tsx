import React, { useState } from 'react';
import {
  CharacterProfile,
  CharacterVoiceName,
  SceneCharacterAssignment,
  SceneDialogueLine,
} from '../types';
import {
  CHARACTER_ACCENT_COLORS,
  CHARACTER_VOICE_OPTIONS,
  compressAvatarFile,
  createEmptyCharacter,
} from '../services/characterStorage';
import CharacterAvatar from './CharacterAvatar';
import {
  UsersIcon,
  ChevronDownIcon,
  XMarkIcon,
  PlusIcon,
  TrashIcon,
  CheckIcon,
  PhotoIcon,
} from './icons';

interface CharacterPickerProps {
  characters: CharacterProfile[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  onQuickCreateCharacter?: (profile: CharacterProfile) => void;
  onOpenStudio?: () => void;
  sceneAssignments?: SceneCharacterAssignment[];
  onSceneAssignmentsChange?: (scenes: SceneCharacterAssignment[]) => void;
  enableSceneAssignments?: boolean;
  onSyncDialogueToScript?: (formattedScript: string) => void;
  autoApplyVoice?: boolean;
  onToggleAutoApplyVoice?: (next: boolean) => void;
}

const CharacterPicker: React.FC<CharacterPickerProps> = ({
  characters,
  selectedIds,
  onChange,
  onQuickCreateCharacter,
  onOpenStudio,
  sceneAssignments = [],
  onSceneAssignmentsChange,
  enableSceneAssignments = false,
  onSyncDialogueToScript,
  autoApplyVoice = true,
  onToggleAutoApplyVoice,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showScenes, setShowScenes] = useState(false);
  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickRole, setQuickRole] = useState('Host / Narrator');
  const [quickVoice, setQuickVoice] = useState<CharacterVoiceName>('Kore');
  const [quickColor, setQuickColor] = useState(CHARACTER_ACCENT_COLORS[0]);
  const [quickAvatarUrl, setQuickAvatarUrl] = useState<string | undefined>(undefined);
  const [quickError, setQuickError] = useState<string | null>(null);

  const selectedCharacters = characters.filter((c) => selectedIds.includes(c.id));

  const toggleCharacter = (id: string) => {
    const nextIds = selectedIds.includes(id)
      ? selectedIds.filter((x) => x !== id)
      : [...selectedIds, id];
    onChange(nextIds);

    // If removing a character, also unassign them from scenes
    if (selectedIds.includes(id) && onSceneAssignmentsChange && sceneAssignments.length > 0) {
      onSceneAssignmentsChange(
        sceneAssignments.map((s) => ({
          ...s,
          characterIds: s.characterIds.filter((cid) => cid !== id),
        }))
      );
    }
  };

  const handleQuickAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setQuickError(null);
      const dataUrl = await compressAvatarFile(file, 160);
      setQuickAvatarUrl(dataUrl);
    } catch (err) {
      setQuickError(err instanceof Error ? err.message : 'Invalid image file.');
    }
  };

  const handleSaveQuickCharacter = () => {
    const trimmed = quickName.trim();
    if (!trimmed) {
      setQuickError('Enter a character name.');
      return;
    }
    const created: CharacterProfile = {
      ...createEmptyCharacter(trimmed),
      role: quickRole.trim() || 'Creator / Host',
      preferredVoice: quickVoice,
      accentColor: quickColor,
      avatarUrl: quickAvatarUrl,
      avatarPresetId: quickAvatarUrl ? 'photo' : 'creator',
    };
    onQuickCreateCharacter?.(created);
    if (!selectedIds.includes(created.id)) {
      onChange([...selectedIds, created.id]);
    }
    setQuickName('');
    setQuickRole('Host / Narrator');
    setQuickAvatarUrl(undefined);
    setQuickError(null);
    setShowQuickCreate(false);
  };

  const handleAddScene = () => {
    if (!onSceneAssignmentsChange) return;
    const nextNumber = sceneAssignments.length + 1;
    onSceneAssignmentsChange([
      ...sceneAssignments,
      {
        id: `scene_${nextNumber}_${Date.now()}`,
        sceneNumber: nextNumber,
        sceneLabel: `Scene ${nextNumber}`,
        characterIds: selectedIds.length > 0 ? [selectedIds[0]] : [],
      },
    ]);
  };

  const handleRemoveScene = (sceneId: string) => {
    if (!onSceneAssignmentsChange) return;
    const filtered = sceneAssignments
      .filter((s) => s.id !== sceneId)
      .map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
    onSceneAssignmentsChange(filtered);
  };

  const handleRenameScene = (sceneId: string, label: string) => {
    if (!onSceneAssignmentsChange) return;
    onSceneAssignmentsChange(
      sceneAssignments.map((s) => (s.id === sceneId ? { ...s, sceneLabel: label } : s))
    );
  };

  const handleToggleSceneCharacter = (sceneId: string, charId: string) => {
    if (!onSceneAssignmentsChange) return;
    // Automatically add character to active cast if assigned to a scene
    if (!selectedIds.includes(charId)) {
      onChange([...selectedIds, charId]);
    }
    onSceneAssignmentsChange(
      sceneAssignments.map((s) => {
        if (s.id !== sceneId) return s;
        const exists = s.characterIds.includes(charId);
        return {
          ...s,
          characterIds: exists
            ? s.characterIds.filter((x) => x !== charId)
            : [...s.characterIds, charId],
        };
      })
    );
  };

  const handleAutoAssignAllScenes = () => {
    if (!onSceneAssignmentsChange || selectedCharacters.length === 0) return;
    const baseScenes =
      sceneAssignments.length > 0
        ? sceneAssignments
        : [
            { id: `scene_1_${Date.now()}`, sceneNumber: 1, sceneLabel: 'Hook & Opening', characterIds: [] },
            { id: `scene_2_${Date.now()}`, sceneNumber: 2, sceneLabel: 'Main Content', characterIds: [] },
            { id: `scene_3_${Date.now()}`, sceneNumber: 3, sceneLabel: 'Call to Action', characterIds: [] },
          ];
    onSceneAssignmentsChange(
      baseScenes.map((s, idx) => ({
        ...s,
        sceneNumber: idx + 1,
        characterIds: [selectedCharacters[idx % selectedCharacters.length].id],
      }))
    );
  };

  const handleAddDialogueLine = (sceneId: string) => {
    if (!onSceneAssignmentsChange || characters.length === 0) return;
    onSceneAssignmentsChange(
      sceneAssignments.map((s) => {
        if (s.id !== sceneId) return s;
        const defaultCharId =
          s.characterIds[0] || selectedIds[0] || characters[0].id;
        if (!selectedIds.includes(defaultCharId)) {
          onChange([...selectedIds, defaultCharId]);
        }
        const nextLine: SceneDialogueLine = {
          id: `dl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          characterId: defaultCharId,
          text: '',
        };
        return {
          ...s,
          dialogueLines: [...(s.dialogueLines || []), nextLine],
        };
      })
    );
  };

  const handleUpdateDialogueLine = (
    sceneId: string,
    lineId: string,
    patch: Partial<SceneDialogueLine>
  ) => {
    if (!onSceneAssignmentsChange) return;
    if (patch.characterId && !selectedIds.includes(patch.characterId)) {
      onChange([...selectedIds, patch.characterId]);
    }
    onSceneAssignmentsChange(
      sceneAssignments.map((s) => {
        if (s.id !== sceneId) return s;
        return {
          ...s,
          dialogueLines: (s.dialogueLines || []).map((dl) =>
            dl.id === lineId ? { ...dl, ...patch } : dl
          ),
        };
      })
    );
  };

  const handleRemoveDialogueLine = (sceneId: string, lineId: string) => {
    if (!onSceneAssignmentsChange) return;
    onSceneAssignmentsChange(
      sceneAssignments.map((s) => {
        if (s.id !== sceneId) return s;
        return {
          ...s,
          dialogueLines: (s.dialogueLines || []).filter((dl) => dl.id !== lineId),
        };
      })
    );
  };

  const buildTaggedScriptText = (): string => {
    const byId = new Map<string, CharacterProfile>(characters.map((c) => [c.id, c]));
    return sceneAssignments
      .filter((s) => (s.dialogueLines || []).some((l) => l.text.trim()))
      .map((s) => {
        const lines = (s.dialogueLines || [])
          .filter((l) => l.text.trim())
          .map((l) => {
            const char = byId.get(l.characterId);
            return `${char ? `${char.name}` : 'Narrator'}: ${l.text.trim()}`;
          })
          .join('\n');
        return `[Scene ${s.sceneNumber}: ${s.sceneLabel}]\n${lines}`;
      })
      .join('\n\n');
  };

  const totalTaggedLines = sceneAssignments.reduce(
    (sum, s) => sum + (s.dialogueLines || []).filter((l) => l.text.trim()).length,
    0
  );

  const sceneCastPool = selectedCharacters.length > 0 ? selectedCharacters : characters;
  const assignedSceneCount = sceneAssignments.filter((s) => s.characterIds.length > 0).length;

  return (
    <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-2 text-xs font-medium text-zinc-200 hover:text-white transition-colors flex-1 text-left"
        >
          <UsersIcon className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>
            Character Picker{' '}
            <span className="text-zinc-500 font-normal">
              ({selectedCharacters.length} cast{enableSceneAssignments && assignedSceneCount > 0 ? ` · ${assignedSceneCount} scenes` : ''})
            </span>
          </span>
          <ChevronDownIcon
            className={`w-4 h-4 text-zinc-400 ml-auto transition-transform ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
        {onOpenStudio && (
          <button
            type="button"
            onClick={onOpenStudio}
            className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium shrink-0"
          >
            Studio
          </button>
        )}
      </div>

      {selectedCharacters.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedCharacters.map((c) => (
            <span
              key={c.id}
              className="inline-flex items-center gap-1.5 bg-zinc-900 border border-zinc-700 text-xs text-zinc-100 pl-1 pr-1 py-0.5 rounded-lg"
            >
              <CharacterAvatar character={c} size="xs" />
              <span className="max-w-[115px] truncate">{c.name}</span>
              <span className="text-[10px] text-zinc-400 hidden sm:inline">
                {c.preferredVoice}
              </span>
              <button
                type="button"
                onClick={() => toggleCharacter(c.id)}
                className="text-zinc-400 hover:text-white p-0.5 rounded"
                aria-label={`Remove ${c.name}`}
              >
                <XMarkIcon className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {isOpen && (
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
            {characters.map((c) => {
              const active = selectedIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCharacter(c.id)}
                  className={`p-2 rounded-lg border text-left flex items-center gap-2 transition-colors ${
                    active
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600 text-zinc-300'
                  }`}
                >
                  <CharacterAvatar character={c} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium truncate">{c.name}</div>
                    <div className="text-[10px] text-zinc-400 truncate">
                      {c.role} · {c.preferredVoice}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-zinc-800">
            <div className="flex items-center gap-2">
              {onQuickCreateCharacter && (
                <button
                  type="button"
                  onClick={() => setShowQuickCreate((prev) => !prev)}
                  className="text-[11px] text-emerald-400 hover:text-emerald-300 font-medium inline-flex items-center gap-1"
                >
                  <PlusIcon className="w-3.5 h-3.5" />
                  <span>Custom Character</span>
                </button>
              )}
              {enableSceneAssignments && onSceneAssignmentsChange && (
                <button
                  type="button"
                  onClick={() => setShowScenes((prev) => !prev)}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium"
                >
                  {showScenes ? 'Hide Scene Avatars' : 'Assign to Scenes'}
                </button>
              )}
            </div>

            {onToggleAutoApplyVoice && (
              <label className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoApplyVoice}
                  onChange={(e) => onToggleAutoApplyVoice(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-zinc-700 bg-zinc-900 text-indigo-500 focus:ring-indigo-500"
                />
                <span>Auto-sync voice</span>
              </label>
            )}
          </div>

          {showQuickCreate && onQuickCreateCharacter && (
            <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-white">
                  Quick Custom Character
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickCreate(false);
                    setQuickError(null);
                  }}
                  className="text-zinc-400 hover:text-white"
                  aria-label="Cancel custom character"
                >
                  <XMarkIcon className="w-3.5 h-3.5" />
                </button>
              </div>
              {quickError && (
                <p className="text-[11px] text-rose-300">{quickError}</p>
              )}
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  placeholder="Name (e.g., Alex)"
                  className="bg-zinc-950 border border-zinc-700 rounded-md px-2 py-1 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <input
                  type="text"
                  value={quickRole}
                  onChange={(e) => setQuickRole(e.target.value)}
                  placeholder="Role"
                  className="bg-zinc-950 border border-zinc-700 rounded-md px-2 py-1 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={quickVoice}
                  onChange={(e) => setQuickVoice(e.target.value as CharacterVoiceName)}
                  className="bg-zinc-950 border border-zinc-700 rounded-md px-2 py-1 text-[11px] text-white"
                >
                  {CHARACTER_VOICE_OPTIONS.map((v) => (
                    <option key={v.value} value={v.value}>
                      {v.label}
                    </option>
                  ))}
                </select>
                <label className="inline-flex items-center gap-1 text-[11px] bg-zinc-950 border border-zinc-700 hover:border-zinc-500 rounded-md px-2 py-1 text-zinc-200 cursor-pointer">
                  <PhotoIcon className="w-3 h-3 text-indigo-400" />
                  <span>{quickAvatarUrl ? 'Change' : 'Avatar'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleQuickAvatarUpload}
                    className="hidden"
                  />
                </label>
                {quickAvatarUrl && (
                  <img
                    src={quickAvatarUrl}
                    alt="Preview"
                    className="w-6 h-6 rounded-md object-cover border border-white/20"
                  />
                )}
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {CHARACTER_ACCENT_COLORS.slice(0, 6).map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setQuickColor(hex)}
                      className={`w-4 h-4 rounded-sm border ${
                        quickColor === hex ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Color ${hex}`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleSaveQuickCharacter}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-medium px-2.5 py-1 rounded-md inline-flex items-center gap-1"
                >
                  <CheckIcon className="w-3 h-3" />
                  <span>Add &amp; Select</span>
                </button>
              </div>
            </div>
          )}

          {enableSceneAssignments && showScenes && onSceneAssignmentsChange && (
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-lg p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-zinc-200">
                  Scene-by-Scene Avatar Cast
                </span>
                <div className="flex items-center gap-2">
                  {selectedCharacters.length > 0 && (
                    <button
                      type="button"
                      onClick={handleAutoAssignAllScenes}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-medium"
                    >
                      Auto-fill
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleAddScene}
                    className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-zinc-100 px-2 py-0.5 rounded inline-flex items-center gap-0.5"
                  >
                    <PlusIcon className="w-3 h-3" />
                    <span>Scene</span>
                  </button>
                </div>
              </div>

              {sceneAssignments.length === 0 ? (
                <p className="text-[11px] text-zinc-500">
                  Add scenes to lock consistent character avatars and voices to each part of your script.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
                  {sceneAssignments.map((scene) => (
                    <div
                      key={scene.id}
                      className="bg-zinc-950 border border-zinc-800 rounded-md p-2 space-y-1.5"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-indigo-300 shrink-0">
                          S{scene.sceneNumber}
                        </span>
                        <input
                          type="text"
                          value={scene.sceneLabel}
                          onChange={(e) => handleRenameScene(scene.id, e.target.value)}
                          className="flex-1 bg-transparent border-b border-transparent focus:border-indigo-500 text-[11px] text-zinc-200 focus:outline-none min-w-0"
                          placeholder="Scene label"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveScene(scene.id)}
                          className="text-zinc-500 hover:text-rose-400 p-0.5"
                          aria-label={`Remove Scene ${scene.sceneNumber}`}
                        >
                          <TrashIcon className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {sceneCastPool.map((c) => {
                          const assigned = scene.characterIds.includes(c.id);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => handleToggleSceneCharacter(scene.id, c.id)}
                              className={`inline-flex items-center gap-1 pl-0.5 pr-1.5 py-0.5 rounded-md border text-[10px] transition-colors ${
                                assigned
                                  ? 'bg-indigo-600/25 border-indigo-400 text-white'
                                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600'
                              }`}
                            >
                              <CharacterAvatar character={c} size="xs" />
                              <span className="max-w-[78px] truncate">{c.name.split(' ')[0]}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Dialogue Lines with Character Dropdown */}
                      <div className="space-y-1.5 pt-1 border-t border-zinc-800/80">
                        {(scene.dialogueLines || []).map((dl) => {
                          const speaker =
                            characters.find((c) => c.id === dl.characterId) ||
                            characters[0];
                          return (
                            <div
                              key={dl.id}
                              className="flex flex-col gap-1 bg-zinc-900/80 border border-zinc-800 rounded-md p-1.5"
                            >
                              <div className="flex items-center gap-1.5">
                                {speaker && <CharacterAvatar character={speaker} size="xs" />}
                                <select
                                  value={dl.characterId}
                                  onChange={(e) =>
                                    handleUpdateDialogueLine(scene.id, dl.id, {
                                      characterId: e.target.value,
                                    })
                                  }
                                  aria-label={`Select character for dialogue line in Scene ${scene.sceneNumber}`}
                                  className="flex-1 min-w-0 bg-zinc-950 border border-zinc-700 rounded px-1.5 py-0.5 text-[10px] text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                >
                                  {characters.map((c) => (
                                    <option key={c.id} value={c.id}>
                                      {c.name} ({c.preferredVoice})
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDialogueLine(scene.id, dl.id)}
                                  className="text-zinc-500 hover:text-rose-400 p-0.5 shrink-0"
                                  aria-label="Remove dialogue line"
                                >
                                  <XMarkIcon className="w-3 h-3" />
                                </button>
                              </div>
                              <input
                                type="text"
                                value={dl.text}
                                onChange={(e) =>
                                  handleUpdateDialogueLine(scene.id, dl.id, {
                                    text: e.target.value,
                                  })
                                }
                                placeholder="Dialogue line spoken by this avatar..."
                                className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-[11px] text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => handleAddDialogueLine(scene.id)}
                          className="text-[10px] text-indigo-300 hover:text-indigo-200 inline-flex items-center gap-0.5 pt-0.5"
                        >
                          <PlusIcon className="w-3 h-3" />
                          <span>Tag Dialogue Line</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {onSyncDialogueToScript && totalTaggedLines > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const formatted = buildTaggedScriptText();
                    if (formatted) onSyncDialogueToScript(formatted);
                  }}
                  className="w-full bg-indigo-600/20 hover:bg-indigo-600/35 border border-indigo-500/50 text-indigo-200 text-[11px] font-medium py-1.5 rounded-md transition-colors"
                >
                  Insert {totalTaggedLines} Tagged Line{totalTaggedLines === 1 ? '' : 's'} into Script
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CharacterPicker;
