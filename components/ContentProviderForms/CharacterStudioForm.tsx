import React, { useRef, useState } from 'react';
import {
  CharacterDeliveryStyle,
  CharacterProfile,
  CharacterStudioFormData,
  CharacterVoiceName,
  InputType,
} from '../../types';
import {
  AVATAR_PRESETS,
  CHARACTER_ACCENT_COLORS,
  CHARACTER_DELIVERY_OPTIONS,
  CHARACTER_VOICE_OPTIONS,
  compressAvatarFile,
  createEmptyCharacter,
  exportCharactersAsJson,
  languageToVoiceCode,
} from '../../services/characterStorage';
import {
  generateTextContent,
  generateVoiceoverAudio,
  parseJsonResponse,
} from '../../services/aiService';
import { ALL_CONTENT_LANGUAGES } from '../../constants';
import CharacterAvatar from '../CharacterAvatar';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  Square2StackIcon,
  CheckIcon,
  XMarkIcon,
  PhotoIcon,
  SparklesIcon,
  SpeakerWaveIcon,
  ArrowDownTrayIcon,
  UploadIcon,
} from '../icons';

interface CharacterStudioFormProps {
  characters: CharacterProfile[];
  data: CharacterStudioFormData;
  onChange: (data: CharacterStudioFormData) => void;
  onSaveCharacter: (profile: CharacterProfile) => void;
  onDuplicateCharacter: (id: string) => CharacterProfile | undefined;
  onDeleteCharacter: (id: string) => void;
  onImportCharacters?: (jsonText: string) => number;
  onResetCharacters?: () => void;
  onUseCharacterInTool?: (characterId: string, tool: InputType) => void;
}

const FOCUS_OPTIONS: CharacterStudioFormData['outputFocus'][] = [
  'Full Character Bible',
  'Dialogue Samples',
  'Visual Prompt Sheet',
  'Voiceover Direction',
];

const CharacterStudioForm: React.FC<CharacterStudioFormProps> = ({
  characters,
  data,
  onChange,
  onSaveCharacter,
  onDuplicateCharacter,
  onDeleteCharacter,
  onImportCharacters,
  onResetCharacters,
  onUseCharacterInTool,
}) => {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<CharacterProfile | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [aiIdea, setAiIdea] = useState('');
  const [isAutoBuilding, setIsAutoBuilding] = useState(false);
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [previewAudioUrl, setPreviewAudioUrl] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 3000);
  };

  const filtered = characters.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.role.toLowerCase().includes(q) ||
      c.archetype.toLowerCase().includes(q) ||
      c.preferredVoice.toLowerCase().includes(q)
    );
  });

  const activeCharacter =
    characters.find((c) => c.id === data.activeCharacterId) || characters[0] || null;

  const handleCreateNew = () => {
    setAvatarError(null);
    setEditing(createEmptyCharacter());
  };

  const handleSaveEdit = () => {
    if (!editing || !editing.name.trim()) {
      setAvatarError('Character name is required.');
      return;
    }
    setAvatarError(null);
    onSaveCharacter({ ...editing, name: editing.name.trim() });
    onChange({ ...data, activeCharacterId: editing.id });
    setEditing(null);
    showNotice('Character saved to your cast library.');
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editing) return;
    try {
      setAvatarError(null);
      const dataUrl = await compressAvatarFile(file, 180);
      setEditing({ ...editing, avatarUrl: dataUrl, avatarPresetId: 'photo' });
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Failed to load avatar image.');
    }
  };

  const handleAiAutoBuild = async () => {
    const promptIdea = aiIdea.trim();
    if (!promptIdea) {
      setAvatarError('Describe your character idea first.');
      return;
    }
    setAvatarError(null);
    setIsAutoBuilding(true);
    try {
      const response = await generateTextContent(
        `Create a reusable video host/character profile from this idea: "${promptIdea}".
Return ONLY valid JSON with these exact keys:
{
  "name": "string",
  "role": "string",
  "archetype": "string",
  "appearance": "concise visual description for consistent scenes",
  "wardrobe": "outfit, accessories, and typical setting",
  "personality": "3-5 personality traits",
  "voiceStyle": "pace, warmth, and vocal delivery cues",
  "preferredVoice": "one of Kore | Puck | Zephyr | Charon | Fenrir",
  "deliveryStyle": "one of default | warm | energetic | calm | news | dramatic",
  "catchphrase": "short memorable line",
  "defaultLanguage": "e.g. English",
  "avatarPresetId": "one of creator | host | explorer | chef | scholar | bold"
}`,
        'You are a casting director. Output ONLY valid JSON matching the schema.',
        null,
        'application/json'
      );
      const parsed = parseJsonResponse<Partial<CharacterProfile>>(response);
      if (!parsed?.name) {
        throw new Error('Could not parse generated character profile. Try a clearer description.');
      }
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

      const base = editing || createEmptyCharacter();
      const built: CharacterProfile = {
        ...base,
        name: parsed.name.trim(),
        role: parsed.role || 'Creator / Host',
        archetype: parsed.archetype || 'Custom',
        appearance: parsed.appearance || '',
        wardrobe: parsed.wardrobe || '',
        personality: parsed.personality || '',
        voiceStyle: parsed.voiceStyle || 'Clear, warm conversational delivery',
        preferredVoice: validVoice,
        deliveryStyle: validDelivery,
        catchphrase: parsed.catchphrase || '',
        defaultLanguage: ALL_CONTENT_LANGUAGES.includes(String(parsed.defaultLanguage))
          ? String(parsed.defaultLanguage)
          : 'English',
        avatarPresetId: parsed.avatarPresetId || 'creator',
        isCustom: true,
      };
      setEditing(built);
      setAiIdea('');
      showNotice(`Drafted "${built.name}" — review and save.`);
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Failed to auto-build character.');
    } finally {
      setIsAutoBuilding(false);
    }
  };

  const handlePreviewVoice = async (char: CharacterProfile) => {
    setPreviewingId(char.id);
    setAvatarError(null);
    try {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
      const sampleLine =
        char.catchphrase?.trim() ||
        `Hi, I'm ${char.name}, your ${char.role}. Let's jump straight into today's story.`;
      const stylePrompt =
        CHARACTER_DELIVERY_OPTIONS.find((d) => d.value === char.deliveryStyle)?.prompt ||
        char.voiceStyle;
      const url = await generateVoiceoverAudio(sampleLine, {
        voice: char.preferredVoice,
        mode: 'single',
        style: stylePrompt || undefined,
        language: languageToVoiceCode(char.defaultLanguage),
      });
      previewUrlRef.current = url;
      setPreviewAudioUrl(url);
      showNotice(`Playing voice sample for ${char.name}.`);
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Could not preview voice.');
    } finally {
      setPreviewingId(null);
    }
  };

  const handleExportCharacters = () => {
    try {
      const json = exportCharactersAsJson();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vidmind-characters-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showNotice(`Exported ${characters.length} characters.`);
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Failed to export characters.');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onImportCharacters) return;
    try {
      setAvatarError(null);
      const text = await file.text();
      const count = onImportCharacters(text);
      showNotice(`Imported ${count} character${count === 1 ? '' : 's'}.`);
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Invalid characters JSON file.');
    }
  };

  return (
    <div className="space-y-4">
      {/* AI Quick Build Character */}
      <div className="bg-zinc-950/80 border border-indigo-500/30 rounded-xl p-3 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-indigo-300">
          <SparklesIcon className="w-3.5 h-3.5" />
          <span>Auto-Create Character with AI</span>
        </div>
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={aiIdea}
            onChange={(e) => setAiIdea(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAiAutoBuild();
              }
            }}
            placeholder="e.g., Upbeat sneaker reviewer in London..."
            className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="button"
            disabled={isAutoBuilding}
            onClick={handleAiAutoBuild}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg shrink-0 transition-colors"
          >
            {isAutoBuilding ? 'Building...' : 'Build'}
          </button>
        </div>
      </div>

      {/* Search + Actions */}
      <div className="flex flex-wrap items-center gap-1.5">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search cast..."
          className="flex-1 min-w-[120px] bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="button"
          onClick={handleCreateNew}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg flex items-center gap-1 shrink-0 transition-colors"
        >
          <PlusIcon className="w-3.5 h-3.5" />
          <span>New</span>
        </button>
        <button
          type="button"
          onClick={handleExportCharacters}
          className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs px-2 py-1.5 rounded-lg"
          title="Export cast JSON"
          aria-label="Export characters JSON"
        >
          <ArrowDownTrayIcon className="w-3.5 h-3.5" />
        </button>
        {onImportCharacters && (
          <>
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs px-2 py-1.5 rounded-lg"
              title="Import cast JSON"
              aria-label="Import characters JSON"
            >
              <UploadIcon className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {avatarError && (
        <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-900 px-3 py-2 rounded-lg">
          {avatarError}
        </p>
      )}
      {statusNotice && (
        <p className="text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-900/70 px-3 py-2 rounded-lg">
          {statusNotice}
        </p>
      )}

      {previewAudioUrl && (
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 flex items-center gap-2">
          <audio controls src={previewAudioUrl} className="w-full h-8" />
          <button
            type="button"
            onClick={() => setPreviewAudioUrl(null)}
            className="text-zinc-400 hover:text-white p-1"
            aria-label="Close voice preview"
          >
            <XMarkIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {editing ? (
        <div className="bg-zinc-950 border border-indigo-500/60 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-white">
              {characters.some((c) => c.id === editing.id)
                ? 'Edit Character'
                : 'New Character'}
            </h4>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-zinc-400 hover:text-white p-0.5"
              aria-label="Close editor"
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Avatar Builder */}
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-lg p-2.5 space-y-2">
            <div className="flex items-center gap-3">
              <CharacterAvatar character={editing} size="lg" />
              <div className="space-y-1.5 flex-1 min-w-0">
                <span className="text-[11px] font-medium text-zinc-200 block">
                  Character Avatar
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <label className="cursor-pointer bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-[11px] px-2.5 py-1 rounded-md inline-flex items-center gap-1">
                    <PhotoIcon className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{editing.avatarUrl ? 'Replace Photo' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>
                  {editing.avatarUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          avatarUrl: undefined,
                          avatarPresetId: 'creator',
                        })
                      }
                      className="text-[11px] text-rose-400 hover:text-rose-300 px-1.5 py-1"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            {!editing.avatarUrl && (
              <div className="flex flex-wrap gap-1 pt-1">
                {AVATAR_PRESETS.map((preset) => {
                  const selected = (editing.avatarPresetId || 'initials') === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        setEditing({ ...editing, avatarPresetId: preset.id })
                      }
                      className={`text-[10px] px-2 py-1 rounded-md border transition-colors ${
                        selected
                          ? 'bg-indigo-600/25 border-indigo-400 text-white'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              {CHARACTER_ACCENT_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setEditing({ ...editing, accentColor: hex })}
                  className={`w-5 h-5 rounded-md border-2 transition-transform ${
                    editing.accentColor === hex
                      ? 'border-white scale-110'
                      : 'border-transparent'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Select color ${hex}`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="space-y-1">
              <span className="text-[11px] text-zinc-400 block">Name</span>
              <input
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-zinc-400 block">Role</span>
              <input
                type="text"
                value={editing.role}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-zinc-400 block">Archetype</span>
              <input
                type="text"
                value={editing.archetype}
                onChange={(e) => setEditing({ ...editing, archetype: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-zinc-400 block">Voice Preset</span>
              <select
                value={editing.preferredVoice}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    preferredVoice: e.target.value as CharacterVoiceName,
                  })
                }
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CHARACTER_VOICE_OPTIONS.map((v) => (
                  <option key={v.value} value={v.value}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-zinc-400 block">Delivery Style</span>
              <select
                value={editing.deliveryStyle || 'default'}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    deliveryStyle: e.target.value as CharacterDeliveryStyle,
                  })
                }
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CHARACTER_DELIVERY_OPTIONS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-zinc-400 block">Default Language</span>
              <select
                value={editing.defaultLanguage}
                onChange={(e) =>
                  setEditing({ ...editing, defaultLanguage: e.target.value })
                }
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
            <span className="text-[11px] text-zinc-400 block">Visual Appearance</span>
            <textarea
              rows={2}
              value={editing.appearance}
              onChange={(e) => setEditing({ ...editing, appearance: e.target.value })}
              placeholder="Age, features, expression, style..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-[11px] text-zinc-400 block">Wardrobe &amp; Setting</span>
            <input
              type="text"
              value={editing.wardrobe}
              onChange={(e) => setEditing({ ...editing, wardrobe: e.target.value })}
              placeholder="Outfits, props, background..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-[11px] text-zinc-400 block">Personality &amp; Tone</span>
            <input
              type="text"
              value={editing.personality}
              onChange={(e) => setEditing({ ...editing, personality: e.target.value })}
              placeholder="Traits, energy, humor..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-[11px] text-zinc-400 block">Voice Delivery Notes</span>
            <input
              type="text"
              value={editing.voiceStyle}
              onChange={(e) => setEditing({ ...editing, voiceStyle: e.target.value })}
              placeholder="Pace, warmth, articulation..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-[11px] text-zinc-400 block">Catchphrase (Optional)</span>
            <input
              type="text"
              value={editing.catchphrase || ''}
              onChange={(e) => setEditing({ ...editing, catchphrase: e.target.value })}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <div className="flex justify-between items-center gap-2 pt-1">
            <button
              type="button"
              disabled={previewingId === editing.id}
              onClick={() => handlePreviewVoice(editing)}
              className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-[11px] text-indigo-300 inline-flex items-center gap-1"
            >
              <SpeakerWaveIcon className="w-3.5 h-3.5" />
              <span>{previewingId === editing.id ? 'Synthesizing...' : 'Test Voice'}</span>
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white flex items-center gap-1"
              >
                <CheckIcon className="w-3.5 h-3.5" />
                <span>Save Character</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
          {filtered.map((c) => {
            const isActive = activeCharacter?.id === c.id;
            return (
              <div
                key={c.id}
                className={`p-2.5 rounded-xl border transition-colors ${
                  isActive
                    ? 'bg-indigo-600/15 border-indigo-500'
                    : 'bg-zinc-950 border-zinc-800 hover:border-zinc-600'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => onChange({ ...data, activeCharacterId: c.id })}
                    className="flex items-start gap-2.5 flex-1 min-w-0 text-left"
                  >
                    <CharacterAvatar character={c} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-white truncate">
                        {c.name}
                      </div>
                      <div className="text-[11px] text-zinc-400 truncate">
                        {c.role} · {c.preferredVoice}
                      </div>
                      {c.catchphrase && (
                        <div className="text-[10px] text-indigo-300 truncate mt-0.5">
                          &ldquo;{c.catchphrase}&rdquo;
                        </div>
                      )}
                    </div>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={previewingId === c.id}
                      onClick={() => handlePreviewVoice(c)}
                      className="p-1 text-zinc-400 hover:text-indigo-300 disabled:opacity-40 rounded hover:bg-zinc-800"
                      title="Preview voice"
                    >
                      <SpeakerWaveIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...c })}
                      className="p-1 text-zinc-400 hover:text-white rounded hover:bg-zinc-800"
                      title="Edit character"
                    >
                      <PencilIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const created = onDuplicateCharacter(c.id);
                        if (created) {
                          onChange({ ...data, activeCharacterId: created.id });
                        }
                      }}
                      className="p-1 text-zinc-400 hover:text-white rounded hover:bg-zinc-800"
                      title="Duplicate character"
                    >
                      <Square2StackIcon className="w-3.5 h-3.5" />
                    </button>
                    {characters.length > 1 &&
                      (confirmDeleteId === c.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCharacter(c.id);
                            setConfirmDeleteId(null);
                          }}
                          className="text-[10px] bg-rose-600 text-white px-1.5 py-0.5 rounded"
                        >
                          Del
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(c.id)}
                          className="p-1 text-zinc-400 hover:text-rose-400 rounded hover:bg-zinc-800"
                          title="Delete character"
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                        </button>
                      ))}
                  </div>
                </div>

                {isActive && onUseCharacterInTool && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-2 pt-2 border-t border-zinc-800/80">
                    <span className="text-[10px] text-zinc-400 mr-0.5">Use in:</span>
                    <button
                      type="button"
                      onClick={() => onUseCharacterInTool(c.id, InputType.IDEA_TO_SCRIPT)}
                      className="text-[10px] bg-zinc-900 hover:bg-indigo-600/30 border border-zinc-700 hover:border-indigo-400 text-zinc-200 px-2 py-0.5 rounded"
                    >
                      Script
                    </button>
                    <button
                      type="button"
                      onClick={() => onUseCharacterInTool(c.id, InputType.REELS_CREATOR)}
                      className="text-[10px] bg-zinc-900 hover:bg-indigo-600/30 border border-zinc-700 hover:border-indigo-400 text-zinc-200 px-2 py-0.5 rounded"
                    >
                      9:16 Reel
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUseCharacterInTool(c.id, InputType.TEXT_TO_VIDEO_GENERATOR)
                      }
                      className="text-[10px] bg-zinc-900 hover:bg-indigo-600/30 border border-zinc-700 hover:border-indigo-400 text-zinc-200 px-2 py-0.5 rounded"
                    >
                      Video
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUseCharacterInTool(c.id, InputType.AI_PRODUCT_AD_CREATOR)
                      }
                      className="text-[10px] bg-zinc-900 hover:bg-indigo-600/30 border border-zinc-700 hover:border-indigo-400 text-zinc-200 px-2 py-0.5 rounded"
                    >
                      Ad
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {onResetCharacters && !editing && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              onResetCharacters();
              showNotice('Restored starter characters.');
            }}
            className="text-[10px] text-zinc-500 hover:text-zinc-300"
          >
            Reset starter cast
          </button>
        </div>
      )}

      <div className="space-y-3 pt-2 border-t border-zinc-800">
        <div>
          <label
            htmlFor="char-focus"
            className="block text-xs font-medium text-zinc-200 mb-1"
          >
            Sheet Output Type
          </label>
          <select
            id="char-focus"
            value={data.outputFocus}
            onChange={(e) =>
              onChange({
                ...data,
                outputFocus: e.target.value as CharacterStudioFormData['outputFocus'],
              })
            }
            className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {FOCUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="char-scene-idea"
            className="block text-xs font-medium text-zinc-200 mb-1"
          >
            Scene / Context (Optional)
          </label>
          <textarea
            id="char-scene-idea"
            rows={3}
            value={data.sceneIdea}
            onChange={(e) => onChange({ ...data, sceneIdea: e.target.value })}
            placeholder="e.g., Hosting a 60-second product launch video introducing a sleek solar charger..."
            className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>
    </div>
  );
};

export default CharacterStudioForm;
