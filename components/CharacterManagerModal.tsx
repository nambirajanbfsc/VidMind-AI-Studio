import React, { useEffect, useRef, useState } from 'react';
import {
  CharacterDeliveryStyle,
  CharacterProfile,
  CharacterVoiceName,
  InputType,
  SavedProject,
} from '../types';
import {
  AVATAR_PRESETS,
  CHARACTER_ACCENT_COLORS,
  CHARACTER_DELIVERY_OPTIONS,
  CHARACTER_VOICE_OPTIONS,
  compressAvatarFile,
  createEmptyCharacter,
  exportCharactersAsJson,
  languageToVoiceCode,
} from '../services/characterStorage';
import {
  generateTextContent,
  generateVoiceoverAudio,
  parseJsonResponse,
} from '../services/aiService';
import { ALL_CONTENT_LANGUAGES } from '../constants';
import CharacterAvatar from './CharacterAvatar';
import {
  XMarkIcon,
  PlusIcon,
  TrashIcon,
  Square2StackIcon,
  CheckIcon,
  PhotoIcon,
  SparklesIcon,
  SpeakerWaveIcon,
  ArrowDownTrayIcon,
  UploadIcon,
  UsersIcon,
} from './icons';

type ModalTab = 'profile' | 'voice' | 'projects';

interface CharacterManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  characters: CharacterProfile[];
  projects: SavedProject[];
  initialCharacterId?: string | null;
  focusProjectId?: string | null;
  onSaveCharacter: (profile: CharacterProfile) => void;
  onDuplicateCharacter: (id: string) => CharacterProfile | undefined;
  onDeleteCharacter: (id: string) => void;
  onImportCharacters: (jsonText: string) => number;
  onResetCharacters: () => void;
  onToggleProjectBinding: (projectId: string, character: CharacterProfile) => void;
  onOpenProject: (project: SavedProject) => void;
  onUseInTool: (characterId: string, tool: InputType) => void;
}

const CharacterManagerModal: React.FC<CharacterManagerModalProps> = ({
  isOpen,
  onClose,
  characters,
  projects,
  initialCharacterId,
  focusProjectId,
  onSaveCharacter,
  onDuplicateCharacter,
  onDeleteCharacter,
  onImportCharacters,
  onResetCharacters,
  onToggleProjectBinding,
  onOpenProject,
  onUseInTool,
}) => {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<ModalTab>(
    focusProjectId ? 'projects' : 'profile'
  );
  const [draft, setDraft] = useState<CharacterProfile | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [aiIdea, setAiIdea] = useState('');
  const [isAutoBuilding, setIsAutoBuilding] = useState(false);
  const [isPreviewingVoice, setIsPreviewingVoice] = useState(false);
  const [previewAudioUrl, setPreviewAudioUrl] = useState<string | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 3200);
  };

  useEffect(() => {
    if (!isOpen) return;
    const seed =
      characters.find((c) => c.id === initialCharacterId) || characters[0] || null;
    setDraft(seed ? { ...seed } : null);
    setActiveTab(focusProjectId ? 'projects' : 'profile');
    setConfirmDeleteId(null);
    setNotice(null);
  }, [isOpen, initialCharacterId, focusProjectId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
    };
  }, []);

  if (!isOpen) return null;

  const filteredCharacters = characters.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.role.toLowerCase().includes(q) ||
      c.preferredVoice.toLowerCase().includes(q) ||
      c.defaultLanguage.toLowerCase().includes(q)
    );
  });

  const focusProject = focusProjectId
    ? projects.find((p) => p.id === focusProjectId) || null
    : null;

  const countBoundProjects = (charId: string) =>
    projects.filter((p) =>
      (p.result.assignedCharacters || []).some((ac) => ac.id === charId)
    ).length;

  const handleSelectCharacter = (char: CharacterProfile) => {
    setDraft({ ...char });
    setConfirmDeleteId(null);
    setPreviewAudioUrl(null);
  };

  const handleCreateNew = () => {
    const created = createEmptyCharacter('Custom Avatar');
    setDraft(created);
    setActiveTab('profile');
  };

  const handleSaveDraft = () => {
    if (!draft || !draft.name.trim()) {
      showNotice('err', 'Character name is required.');
      return;
    }
    const clean = { ...draft, name: draft.name.trim() };
    onSaveCharacter(clean);
    setDraft(clean);
    showNotice('ok', `Saved "${clean.name}" to your avatar library.`);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !draft) return;
    try {
      const dataUrl = await compressAvatarFile(file, 180);
      setDraft({ ...draft, avatarUrl: dataUrl, avatarPresetId: 'photo' });
      showNotice('ok', 'Avatar photo updated. Click Save Avatar to persist.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to process image.');
    }
  };

  const handleAiBuild = async () => {
    if (!aiIdea.trim()) {
      showNotice('err', 'Enter a short description of your avatar first.');
      return;
    }
    setIsAutoBuilding(true);
    try {
      const response = await generateTextContent(
        `Create a reusable video host/character avatar profile from: "${aiIdea.trim()}".
Return ONLY valid JSON:
{
  "name": "string",
  "role": "string",
  "archetype": "string",
  "appearance": "visual look for consistent scenes",
  "wardrobe": "outfit, accessories, and backdrop",
  "personality": "traits and tone",
  "voiceStyle": "pace, energy, warmth",
  "preferredVoice": "Kore | Puck | Zephyr | Charon | Fenrir",
  "deliveryStyle": "default | warm | energetic | calm | news | dramatic",
  "catchphrase": "short signature line",
  "defaultLanguage": "e.g. English",
  "avatarPresetId": "creator | host | explorer | chef | scholar | bold"
}`,
        'You are a casting director. Return ONLY valid JSON.',
        null,
        'application/json'
      );
      const parsed = parseJsonResponse<Partial<CharacterProfile>>(response);
      if (!parsed?.name) throw new Error('Could not parse generated avatar.');
      const validVoice: CharacterVoiceName = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'].includes(
        String(parsed.preferredVoice)
      )
        ? (parsed.preferredVoice as CharacterVoiceName)
        : 'Kore';
      const validDelivery: CharacterDeliveryStyle = [
        'default',
        'warm',
        'energetic',
        'calm',
        'news',
        'dramatic',
      ].includes(String(parsed.deliveryStyle))
        ? (parsed.deliveryStyle as CharacterDeliveryStyle)
        : 'warm';
      const built: CharacterProfile = {
        ...(draft || createEmptyCharacter()),
        name: parsed.name.trim(),
        role: parsed.role || 'Creator / Host',
        archetype: parsed.archetype || 'Custom',
        appearance: parsed.appearance || '',
        wardrobe: parsed.wardrobe || '',
        personality: parsed.personality || '',
        voiceStyle: parsed.voiceStyle || 'Clear, engaging delivery',
        preferredVoice: validVoice,
        deliveryStyle: validDelivery,
        catchphrase: parsed.catchphrase || '',
        defaultLanguage: ALL_CONTENT_LANGUAGES.includes(String(parsed.defaultLanguage))
          ? String(parsed.defaultLanguage)
          : 'English',
        avatarPresetId: parsed.avatarPresetId || 'creator',
        isCustom: true,
      };
      onSaveCharacter(built);
      setDraft(built);
      setAiIdea('');
      showNotice('ok', `Created & saved "${built.name}".`);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'AI auto-create failed.');
    } finally {
      setIsAutoBuilding(false);
    }
  };

  const handleTestVoice = async () => {
    if (!draft) return;
    setIsPreviewingVoice(true);
    try {
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
      const line =
        draft.catchphrase?.trim() ||
        `Hi, I'm ${draft.name}. I'm your ${draft.role} ready for your next video script.`;
      const stylePrompt =
        CHARACTER_DELIVERY_OPTIONS.find((d) => d.value === draft.deliveryStyle)?.prompt ||
        draft.voiceStyle;
      const url = await generateVoiceoverAudio(line, {
        voice: draft.preferredVoice,
        mode: 'single',
        style: stylePrompt || undefined,
        language: languageToVoiceCode(draft.defaultLanguage),
      });
      audioUrlRef.current = url;
      setPreviewAudioUrl(url);
      showNotice('ok', `Voice sample ready for ${draft.name}.`);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Voice preview failed.');
    } finally {
      setIsPreviewingVoice(false);
    }
  };

  const handleExport = () => {
    try {
      const json = exportCharactersAsJson();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vidmind-avatars-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showNotice('ok', `Exported ${characters.length} character profiles.`);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Export failed.');
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const count = onImportCharacters(text);
      showNotice('ok', `Imported ${count} character${count === 1 ? '' : 's'}.`);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Invalid JSON file.');
    }
  };

  const draftExists = draft ? characters.some((c) => c.id === draft.id) : false;

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[110] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Character Manager"
    >
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center shrink-0">
              <UsersIcon className="w-5 h-5 text-indigo-400" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-white truncate">
                Character &amp; Avatar Manager
              </h2>
              <p className="text-xs text-zinc-400 truncate">
                {focusProject
                  ? `Binding cast to: ${focusProject.title}`
                  : 'Save custom avatars, tune consistent voice styles, and bind them to project scripts.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 px-3 py-1.5 rounded-lg"
            >
              <UploadIcon className="w-3.5 h-3.5" />
              <span>Import</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 px-3 py-1.5 rounded-lg"
            >
              <ArrowDownTrayIcon className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
              aria-label="Close Character Manager"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Sidebar Cast List */}
          <aside className="md:w-72 shrink-0 border-b md:border-b-0 md:border-r border-zinc-800 p-4 flex flex-col gap-3 bg-zinc-950/40 overflow-hidden max-h-60 md:max-h-none">
            <div className="flex items-center gap-1.5">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search avatars..."
                className="flex-1 min-w-0 bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={handleCreateNew}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 shrink-0"
              >
                <PlusIcon className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
              {filteredCharacters.map((c) => {
                const isSelected = draft?.id === c.id;
                const boundCount = countBoundProjects(c.id);
                const isBoundToFocus = focusProject
                  ? (focusProject.result.assignedCharacters || []).some(
                      (ac) => ac.id === c.id
                    )
                  : false;

                return (
                  <div
                    key={c.id}
                    className={`p-2 rounded-xl border transition-colors flex items-center gap-2 ${
                      isSelected
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700 text-zinc-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectCharacter(c)}
                      className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
                    >
                      <CharacterAvatar character={c} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold truncate">{c.name}</div>
                        <div className="text-[10px] text-zinc-400 truncate">
                          {c.preferredVoice} · {boundCount} proj
                        </div>
                      </div>
                    </button>

                    {focusProject && (
                      <button
                        type="button"
                        onClick={() => onToggleProjectBinding(focusProject.id, c)}
                        className={`text-[10px] px-2 py-1 rounded-md border shrink-0 transition-colors ${
                          isBoundToFocus
                            ? 'bg-emerald-600/25 border-emerald-500 text-emerald-300'
                            : 'bg-zinc-950 border-zinc-700 text-zinc-300 hover:border-indigo-400'
                        }`}
                      >
                        {isBoundToFocus ? 'Bound' : 'Bind'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                onResetCharacters();
                showNotice('ok', 'Restored default starter avatars.');
              }}
              className="text-[11px] text-zinc-500 hover:text-zinc-300 text-left pt-1"
            >
              Reset starter cast
            </button>
          </aside>

          {/* Main Editor / Binding Panel */}
          <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
            {/* Sub-bar with Tabs + AI Quick Build */}
            <div className="px-5 pt-4 pb-3 border-b border-zinc-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex bg-zinc-950 border border-zinc-800 rounded-xl p-1 text-xs">
                  {(
                    [
                      { id: 'profile', label: 'Profile & Avatar' },
                      { id: 'voice', label: 'Voice Style' },
                      { id: 'projects', label: `Bind to Projects (${projects.length})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                        activeTab === tab.id
                          ? 'bg-indigo-600 text-white'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {draft && (
                  <div className="flex items-center gap-1.5">
                    {draftExists && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            const copy = onDuplicateCharacter(draft.id);
                            if (copy) {
                              setDraft({ ...copy });
                              showNotice('ok', `Duplicated "${copy.name}".`);
                            }
                          }}
                          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
                          title="Duplicate character"
                        >
                          <Square2StackIcon className="w-4 h-4" />
                        </button>
                        {characters.length > 1 &&
                          (confirmDeleteId === draft.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteCharacter(draft.id);
                                const next = characters.find((c) => c.id !== draft.id) || null;
                                setDraft(next ? { ...next } : null);
                                setConfirmDeleteId(null);
                                showNotice('ok', 'Character deleted.');
                              }}
                              className="text-xs bg-rose-600 hover:bg-rose-500 text-white px-2.5 py-1.5 rounded-lg font-medium"
                            >
                              Confirm Delete
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(draft.id)}
                              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-rose-400"
                              title="Delete character"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          ))}
                      </>
                    )}
                    <button
                      type="button"
                      onClick={handleSaveDraft}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg inline-flex items-center gap-1"
                    >
                      <CheckIcon className="w-4 h-4" />
                      <span>Save Avatar</span>
                    </button>
                  </div>
                )}
              </div>

              {notice && (
                <div
                  className={`text-xs px-3 py-2 rounded-lg border ${
                    notice.type === 'ok'
                      ? 'bg-emerald-950/50 border-emerald-800 text-emerald-300'
                      : 'bg-rose-950/50 border-rose-900 text-rose-300'
                  }`}
                >
                  {notice.text}
                </div>
              )}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {!draft ? (
                <div className="text-center py-12 text-sm text-zinc-400">
                  Select a character or click New to create a custom AI avatar.
                </div>
              ) : activeTab === 'profile' ? (
                <>
                  {/* AI Auto-Create Strip */}
                  <div className="bg-zinc-950/80 border border-indigo-500/30 rounded-xl p-3 flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={aiIdea}
                      onChange={(e) => setAiIdea(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAiBuild();
                        }
                      }}
                      placeholder="Describe a custom AI avatar to auto-generate (e.g., Energetic gaming host in neon studio)..."
                      className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      disabled={isAutoBuilding}
                      onClick={handleAiBuild}
                      className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium px-3.5 py-2 rounded-lg inline-flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <SparklesIcon className="w-3.5 h-3.5" />
                      <span>{isAutoBuilding ? 'Building...' : 'Auto-Build Avatar'}</span>
                    </button>
                  </div>

                  {/* Avatar Visual Builder */}
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <CharacterAvatar character={draft} size="xl" />
                    <div className="flex-1 space-y-2.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="cursor-pointer bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-medium px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5">
                          <PhotoIcon className="w-4 h-4 text-indigo-400" />
                          <span>{draft.avatarUrl ? 'Replace Photo' : 'Upload Custom Photo'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarUpload}
                            className="hidden"
                          />
                        </label>
                        {draft.avatarUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({ ...draft, avatarUrl: undefined, avatarPresetId: 'creator' })
                            }
                            className="text-xs text-rose-400 hover:text-rose-300 px-2 py-1"
                          >
                            Remove Photo
                          </button>
                        )}
                      </div>

                      {!draft.avatarUrl && (
                        <div className="flex flex-wrap gap-1.5">
                          {AVATAR_PRESETS.map((preset) => {
                            const active = (draft.avatarPresetId || 'initials') === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => setDraft({ ...draft, avatarPresetId: preset.id })}
                                className={`text-[11px] px-2.5 py-1 rounded-md border transition-colors ${
                                  active
                                    ? 'bg-indigo-600/25 border-indigo-400 text-white'
                                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                                }`}
                              >
                                {preset.label}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {CHARACTER_ACCENT_COLORS.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => setDraft({ ...draft, accentColor: hex })}
                            className={`w-5 h-5 rounded-md border-2 transition-transform ${
                              draft.accentColor === hex
                                ? 'border-white scale-110'
                                : 'border-transparent'
                            }`}
                            style={{ backgroundColor: hex }}
                            aria-label={`Color ${hex}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Form Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="space-y-1">
                      <span className="text-xs text-zinc-400 block">Name</span>
                      <input
                        type="text"
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-xs text-zinc-400 block">Role</span>
                      <input
                        type="text"
                        value={draft.role}
                        onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-xs text-zinc-400 block">Archetype</span>
                      <input
                        type="text"
                        value={draft.archetype}
                        onChange={(e) => setDraft({ ...draft, archetype: e.target.value })}
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </label>
                  </div>

                  <label className="space-y-1 block">
                    <span className="text-xs text-zinc-400 block">Visual Appearance (for consistent scenes)</span>
                    <textarea
                      rows={2}
                      value={draft.appearance}
                      onChange={(e) => setDraft({ ...draft, appearance: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="space-y-1 block">
                      <span className="text-xs text-zinc-400 block">Wardrobe &amp; Setting</span>
                      <input
                        type="text"
                        value={draft.wardrobe}
                        onChange={(e) => setDraft({ ...draft, wardrobe: e.target.value })}
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-xs text-zinc-400 block">Personality &amp; Tone</span>
                      <input
                        type="text"
                        value={draft.personality}
                        onChange={(e) => setDraft({ ...draft, personality: e.target.value })}
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </label>
                  </div>

                  <label className="space-y-1 block">
                    <span className="text-xs text-zinc-400 block">Signature Catchphrase</span>
                    <input
                      type="text"
                      value={draft.catchphrase || ''}
                      onChange={(e) => setDraft({ ...draft, catchphrase: e.target.value })}
                      placeholder="Optional memorable intro or sign-off..."
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </label>

                  {draftExists && (
                    <div className="pt-2 border-t border-zinc-800 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-zinc-400">Start new project with {draft.name}:</span>
                      {(
                        [
                          { tool: InputType.IDEA_TO_SCRIPT, label: 'Script' },
                          { tool: InputType.REELS_CREATOR, label: '9:16 Reel' },
                          { tool: InputType.TEXT_TO_VIDEO_GENERATOR, label: 'Video Storyboard' },
                          { tool: InputType.AI_PRODUCT_AD_CREATOR, label: 'Product Ad' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.tool}
                          type="button"
                          onClick={() => {
                            onClose();
                            onUseInTool(draft.id, opt.tool);
                          }}
                          className="text-xs bg-zinc-800 hover:bg-indigo-600 text-zinc-100 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : activeTab === 'voice' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="space-y-1">
                      <span className="text-xs text-zinc-400 block">Voice Preset</span>
                      <select
                        value={draft.preferredVoice}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            preferredVoice: e.target.value as CharacterVoiceName,
                          })
                        }
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {CHARACTER_VOICE_OPTIONS.map((v) => (
                          <option key={v.value} value={v.value}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-xs text-zinc-400 block">Delivery Style</span>
                      <select
                        value={draft.deliveryStyle || 'default'}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            deliveryStyle: e.target.value as CharacterDeliveryStyle,
                          })
                        }
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {CHARACTER_DELIVERY_OPTIONS.map((d) => (
                          <option key={d.value} value={d.value}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-xs text-zinc-400 block">Default Language</span>
                      <select
                        value={draft.defaultLanguage}
                        onChange={(e) =>
                          setDraft({ ...draft, defaultLanguage: e.target.value })
                        }
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {ALL_CONTENT_LANGUAGES.map((lang) => (
                          <option key={lang} value={lang}>
                            {lang}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="space-y-1 block">
                    <span className="text-xs text-zinc-400 block">Consistent Voice Direction Notes</span>
                    <textarea
                      rows={4}
                      value={draft.voiceStyle}
                      onChange={(e) => setDraft({ ...draft, voiceStyle: e.target.value })}
                      placeholder="Describe pace, pauses, energy, warmth, and articulation so every script reads consistently..."
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </label>

                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-white">
                          Live Voice Sample Preview
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Uses Gemini Audio ({draft.preferredVoice} · {draft.defaultLanguage})
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isPreviewingVoice}
                        onClick={handleTestVoice}
                        className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5"
                      >
                        <SpeakerWaveIcon className="w-4 h-4" />
                        <span>{isPreviewingVoice ? 'Synthesizing...' : 'Test Voice'}</span>
                      </button>
                    </div>
                    {previewAudioUrl && (
                      <audio controls src={previewAudioUrl} className="w-full h-9" />
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-zinc-400">
                      Toggle which saved project scripts include{' '}
                      <span className="text-white font-medium">{draft.name}</span>.
                    </p>
                    <span className="text-[11px] text-indigo-300">
                      Bound to {countBoundProjects(draft.id)} project{countBoundProjects(draft.id) === 1 ? '' : 's'}
                    </span>
                  </div>

                  {projects.length === 0 ? (
                    <div className="bg-zinc-950 border border-dashed border-zinc-800 rounded-xl p-8 text-center text-xs text-zinc-400">
                      No saved projects yet. Generate a script or storyboard first to bind characters to it.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {projects.map((proj) => {
                        const isBound = (proj.result.assignedCharacters || []).some(
                          (c) => c.id === draft.id
                        );
                        const isFocused = proj.id === focusProjectId;
                        return (
                          <div
                            key={proj.id}
                            className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                              isFocused
                                ? 'bg-indigo-600/15 border-indigo-500'
                                : isBound
                                ? 'bg-emerald-950/20 border-emerald-800/70'
                                : 'bg-zinc-950 border-zinc-800'
                            }`}
                          >
                            <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isBound}
                                onChange={() => {
                                  if (!draftExists) onSaveCharacter(draft);
                                  onToggleProjectBinding(proj.id, draft);
                                }}
                                className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-indigo-500 focus:ring-indigo-500 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-white truncate">
                                  {proj.title}
                                </div>
                                <div className="text-[11px] text-zinc-400 truncate">
                                  {proj.inputType} ·{' '}
                                  {(proj.result.assignedCharacters || []).length} cast member
                                  {(proj.result.assignedCharacters || []).length === 1 ? '' : 's'}
                                </div>
                              </div>
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenProject(proj);
                              }}
                              className="text-xs bg-zinc-800 hover:bg-indigo-600 text-zinc-100 px-3 py-1.5 rounded-lg shrink-0 transition-colors"
                            >
                              Open
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CharacterManagerModal;
