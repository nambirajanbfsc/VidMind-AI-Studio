import { CharacterDeliveryStyle, CharacterProfile, CharacterVoiceName, SceneCharacterAssignment } from '../types';

const CHARACTER_STORAGE_KEY = 'vidmind_ai_studio_characters_v1';

export const CHARACTER_VOICE_OPTIONS: { value: CharacterVoiceName; label: string }[] = [
  { value: 'Kore', label: 'Kore (Balanced)' },
  { value: 'Puck', label: 'Puck (Upbeat)' },
  { value: 'Zephyr', label: 'Zephyr (Bright)' },
  { value: 'Charon', label: 'Charon (Deep)' },
  { value: 'Fenrir', label: 'Fenrir (Bold)' },
];

export const CHARACTER_DELIVERY_OPTIONS: { value: CharacterDeliveryStyle; label: string; prompt: string }[] = [
  { value: 'default', label: 'Default', prompt: '' },
  { value: 'warm', label: 'Warm & Inspiring', prompt: 'Warm, inspiring, and genuinely encouraging delivery with natural pauses.' },
  { value: 'energetic', label: 'Energetic Host', prompt: 'Upbeat, energetic, enthusiastic host delivery with crisp pacing.' },
  { value: 'calm', label: 'Calm Narrator', prompt: 'Calm, steady, thoughtful documentary narrator tone.' },
  { value: 'news', label: 'News Anchor', prompt: 'Clear, authoritative, well-paced broadcast news anchor delivery.' },
  { value: 'dramatic', label: 'Dramatic Storyteller', prompt: 'Expressive, cinematic storytelling with dynamic emphasis and suspense.' },
];

export interface AvatarPresetOption {
  id: string;
  label: string;
}

export const AVATAR_PRESETS: AvatarPresetOption[] = [
  { id: 'initials', label: 'Initials' },
  { id: 'creator', label: 'Creator' },
  { id: 'host', label: 'Studio Host' },
  { id: 'explorer', label: 'Explorer' },
  { id: 'chef', label: 'Lifestyle' },
  { id: 'scholar', label: 'Educator' },
  { id: 'bold', label: 'Presenter' },
];

export const DEFAULT_CHARACTERS: CharacterProfile[] = [
  {
    id: 'char_maya_tech',
    name: 'Maya Lin',
    role: 'Tech Reviewer & Explainer',
    archetype: 'Modern Creator',
    appearance: 'Late 20s East Asian woman, shoulder-length dark bob, expressive eyes, warm confident smile',
    wardrobe: 'Minimalist slate turtleneck, subtle silver watch, studio desk lighting',
    voiceStyle: 'Crisp, upbeat, conversational pace with clear emphasis on product takeaways',
    preferredVoice: 'Kore',
    deliveryStyle: 'energetic',
    personality: 'Curious, sharp, honest, makes complex tech feel simple and exciting',
    catchphrase: 'Let’s see if it actually holds up in real life.',
    defaultLanguage: 'English',
    accentColor: '#6366f1',
    avatarPresetId: 'creator',
  },
  {
    id: 'char_vikram_doc',
    name: 'Vikram Rao',
    role: 'Documentary Host',
    archetype: 'Storyteller',
    appearance: 'Mid-30s South Asian man, neat short beard, calm focused gaze, warm natural skin tone',
    wardrobe: 'Olive field jacket over charcoal crew tee, classic leather-strap watch',
    voiceStyle: 'Rich, calm, grounded documentary narrator with deliberate dramatic pauses',
    preferredVoice: 'Charon',
    deliveryStyle: 'calm',
    personality: 'Thoughtful, empathetic, authoritative, draws viewers into every story',
    catchphrase: 'Behind every headline is a human story worth hearing.',
    defaultLanguage: 'English',
    accentColor: '#f59e0b',
    avatarPresetId: 'host',
  },
  {
    id: 'char_luna_anim',
    name: 'Luna Sparks',
    role: 'Animated Explorer',
    archetype: '3D Stylized Hero',
    appearance: 'Stylized 3D animated young adventurer with bright teal streak in dark hair and oversized goggles',
    wardrobe: 'Cobalt utility hoodie, glowing wrist compass, canvas crossbody pack',
    voiceStyle: 'Bright, playful, energetic delivery ideal for tutorials and kids/sci-fi stories',
    preferredVoice: 'Zephyr',
    deliveryStyle: 'energetic',
    personality: 'Optimistic, inventive, fast-thinking, loves discovering hidden tricks',
    catchphrase: 'Ready to unlock the next clue?',
    defaultLanguage: 'English',
    accentColor: '#06b6d4',
    avatarPresetId: 'explorer',
  },
  {
    id: 'char_arjun_chef',
    name: 'Chef Arjun',
    role: 'Culinary Creator',
    archetype: 'Lifestyle Host',
    appearance: 'Early 30s Indian chef with rolled sleeves, warm approachable grin, energetic hand gestures',
    wardrobe: 'Matte black linen apron over crisp cream cotton shirt',
    voiceStyle: 'Warm, lively, sensory-rich storytelling that builds excitement step by step',
    preferredVoice: 'Puck',
    deliveryStyle: 'warm',
    personality: 'Passionate, generous, playful with flavor twists, encouraging for beginners',
    catchphrase: 'Wait until you hear that sizzle.',
    defaultLanguage: 'English',
    accentColor: '#f97316',
    avatarPresetId: 'chef',
  },
  {
    id: 'char_elena_sci',
    name: 'Dr. Elena Vance',
    role: 'Science & AI Educator',
    archetype: 'Expert Guide',
    appearance: 'Early 40s European woman, sleek glasses, warm poised posture, neatly tied auburn hair',
    wardrobe: 'Tailored dark navy blazer over white tee, clean modern lab or library backdrop',
    voiceStyle: 'Measured, articulate, reassuring educator tone with crisp analogies',
    preferredVoice: 'Kore',
    deliveryStyle: 'news',
    personality: 'Analytical yet warm, patient, loves turning hard concepts into aha moments',
    catchphrase: 'Think of it like this.',
    defaultLanguage: 'English',
    accentColor: '#10b981',
    avatarPresetId: 'scholar',
  },
  {
    id: 'char_zack_pitch',
    name: 'Zack Brooks',
    role: 'Commercial & Ad Pitchman',
    archetype: 'High-Energy Host',
    appearance: 'Late 20s athletic presenter, big charismatic grin, dynamic posture',
    wardrobe: 'Clean white sneaker vibe, dark bomber jacket, bright accent tee',
    voiceStyle: 'Punchy, bold, fast-hook commercial announcer with crisp call-to-action energy',
    preferredVoice: 'Fenrir',
    deliveryStyle: 'dramatic',
    personality: 'Confident, witty, persuasive, keeps retention high from the first second',
    catchphrase: 'Stop scrolling — you need to see this.',
    defaultLanguage: 'English',
    accentColor: '#ec4899',
    avatarPresetId: 'bold',
  },
];

export const CHARACTER_ACCENT_COLORS = [
  '#6366f1',
  '#06b6d4',
  '#10b981',
  '#f59e0b',
  '#f97316',
  '#ef4444',
  '#a855f7',
  '#3b82f6',
  '#ec4899',
];

const safeRead = (): CharacterProfile[] => {
  try {
    const raw = localStorage.getItem(CHARACTER_STORAGE_KEY);
    if (!raw) return DEFAULT_CHARACTERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_CHARACTERS;
    return parsed;
  } catch {
    return DEFAULT_CHARACTERS;
  }
};

const safeWrite = (characters: CharacterProfile[]) => {
  try {
    localStorage.setItem(CHARACTER_STORAGE_KEY, JSON.stringify(characters));
  } catch (err) {
    console.warn('Failed to persist characters:', err);
  }
};

export const getCharacters = (): CharacterProfile[] => safeRead();

export const saveCharacter = (profile: CharacterProfile): CharacterProfile[] => {
  const list = safeRead();
  const idx = list.findIndex((c) => c.id === profile.id);
  const next =
    idx >= 0
      ? list.map((c, i) => (i === idx ? profile : c))
      : [{ ...profile, isCustom: true }, ...list];
  safeWrite(next);
  return next;
};

export const createEmptyCharacter = (name = 'New Character'): CharacterProfile => ({
  id: `char_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  name,
  role: 'Creator / Host',
  archetype: 'Custom',
  appearance: '',
  wardrobe: '',
  voiceStyle: 'Warm, clear, engaging conversational delivery',
  preferredVoice: 'Kore',
  deliveryStyle: 'warm',
  personality: '',
  catchphrase: '',
  defaultLanguage: 'English',
  accentColor: CHARACTER_ACCENT_COLORS[Math.floor(Math.random() * CHARACTER_ACCENT_COLORS.length)],
  avatarPresetId: 'creator',
  isCustom: true,
});

export const duplicateCharacter = (id: string): { list: CharacterProfile[]; created?: CharacterProfile } => {
  const list = safeRead();
  const src = list.find((c) => c.id === id);
  if (!src) return { list };
  const copy: CharacterProfile = {
    ...src,
    id: `char_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: `${src.name} (Copy)`,
    isCustom: true,
  };
  const next = [copy, ...list];
  safeWrite(next);
  return { list: next, created: copy };
};

export const deleteCharacter = (id: string): CharacterProfile[] => {
  const next = safeRead().filter((c) => c.id !== id);
  const final = next.length > 0 ? next : DEFAULT_CHARACTERS;
  safeWrite(final);
  return final;
};

export const resetCharactersToDefaults = (): CharacterProfile[] => {
  safeWrite(DEFAULT_CHARACTERS);
  return DEFAULT_CHARACTERS;
};

export const exportCharactersAsJson = (): string => {
  const list = safeRead();
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      characters: list,
    },
    null,
    2
  );
};

export const importCharactersFromJson = (
  raw: string
): { characters: CharacterProfile[]; imported: number } => {
  const parsed = JSON.parse(raw);
  const incoming: unknown = Array.isArray(parsed) ? parsed : parsed?.characters;
  if (!Array.isArray(incoming) || incoming.length === 0) {
    throw new Error('No character profiles found in the JSON file.');
  }
  const existing = safeRead();
  const byId = new Map(existing.map((c) => [c.id, c]));
  let imported = 0;

  for (const item of incoming) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<CharacterProfile>;
    if (!obj.name || typeof obj.name !== 'string') continue;
    const id =
      typeof obj.id === 'string' && obj.id.trim()
        ? obj.id
        : `char_import_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const normalized: CharacterProfile = {
      id,
      name: obj.name.trim(),
      role: typeof obj.role === 'string' ? obj.role : 'Creator / Host',
      archetype: typeof obj.archetype === 'string' ? obj.archetype : 'Custom',
      appearance: typeof obj.appearance === 'string' ? obj.appearance : '',
      wardrobe: typeof obj.wardrobe === 'string' ? obj.wardrobe : '',
      voiceStyle: typeof obj.voiceStyle === 'string' ? obj.voiceStyle : 'Clear, engaging delivery',
      preferredVoice: (['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'].includes(
        String(obj.preferredVoice)
      )
        ? obj.preferredVoice
        : 'Kore') as CharacterVoiceName,
      deliveryStyle: (['default', 'warm', 'energetic', 'calm', 'news', 'dramatic'].includes(
        String(obj.deliveryStyle)
      )
        ? obj.deliveryStyle
        : 'default') as CharacterDeliveryStyle,
      personality: typeof obj.personality === 'string' ? obj.personality : '',
      catchphrase: typeof obj.catchphrase === 'string' ? obj.catchphrase : '',
      defaultLanguage: typeof obj.defaultLanguage === 'string' ? obj.defaultLanguage : 'English',
      accentColor: typeof obj.accentColor === 'string' ? obj.accentColor : CHARACTER_ACCENT_COLORS[0],
      avatarUrl: typeof obj.avatarUrl === 'string' ? obj.avatarUrl : undefined,
      avatarPresetId: typeof obj.avatarPresetId === 'string' ? obj.avatarPresetId : 'initials',
      isCustom: true,
    };
    byId.set(id, normalized);
    imported += 1;
  }

  if (imported === 0) {
    throw new Error('JSON file did not contain any valid character entries.');
  }
  const merged = Array.from(byId.values());
  safeWrite(merged);
  return { characters: merged, imported };
};

export const compressAvatarFile = (file: File, maxSize = 180): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose a valid image file (PNG, JPG, WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode uploaded image.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        // Center square crop for crisp avatars
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const target = Math.max(64, Math.min(maxSize, Math.max(w, h)));
        canvas.width = target;
        canvas.height = target;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable for avatar resizing.'));
          return;
        }
        ctx.drawImage(img, sx, sy, side, side, 0, 0, target, target);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
};

export const createDefaultSceneAssignments = (
  count = 3,
  initialCharacterIds: string[] = []
): SceneCharacterAssignment[] => {
  const defaultLabels = ['Hook & Opening', 'Main Content', 'Call to Action'];
  return Array.from({ length: Math.max(1, count) }, (_, idx) => ({
    id: `scene_${idx + 1}_${Date.now()}`,
    sceneNumber: idx + 1,
    sceneLabel: defaultLabels[idx] || `Scene ${idx + 1}`,
    characterIds: initialCharacterIds.length > 0 ? [initialCharacterIds[idx % initialCharacterIds.length]] : [],
  }));
};

export const buildCharacterPromptBlock = (
  characters: CharacterProfile[],
  sceneAssignments?: SceneCharacterAssignment[]
): string => {
  if (!characters.length) return '';
  const descriptions = characters
    .map(
      (c, i) =>
        `Character ${i + 1}: ${c.name} (${c.role} — ${c.archetype})
- Visual Appearance / Avatar: ${c.appearance || 'Not specified'}
- Wardrobe & Setting: ${c.wardrobe || 'Not specified'}
- Personality: ${c.personality || 'Not specified'}
- Voice & Delivery: ${c.voiceStyle} (Preferred Voice: ${c.preferredVoice}, Delivery: ${c.deliveryStyle || 'default'})
- Language: ${c.defaultLanguage}${c.catchphrase ? `\n- Signature Catchphrase: "${c.catchphrase}"` : ''}`
    )
    .join('\n\n');

  let sceneBlock = '';
  const populatedScenes = (sceneAssignments || []).filter(
    (s) => s.characterIds.length > 0 || (s.dialogueLines && s.dialogueLines.some((l) => l.text.trim()))
  );
  if (populatedScenes.length > 0) {
    const byId = new Map(characters.map((c) => [c.id, c]));
    const lines = populatedScenes.map((s) => {
      const assignedNames = s.characterIds
        .map((id) => byId.get(id))
        .filter((c): c is CharacterProfile => Boolean(c))
        .map((c) => `${c.name} [${c.preferredVoice} voice]`)
        .join(', ');
      const dialogueBlock = (s.dialogueLines || [])
        .filter((dl) => dl.text.trim())
        .map((dl) => {
          const speaker = byId.get(dl.characterId);
          const speakerLabel = speaker
            ? `${speaker.name} (${speaker.preferredVoice} voice)`
            : 'Narrator';
          return `    * ${speakerLabel}: "${dl.text.trim()}"`;
        })
        .join('\n');
      return `- Scene ${s.sceneNumber} (${s.sceneLabel}): ${assignedNames || 'Unassigned'}${s.note?.trim() ? ` — Direction: ${s.note.trim()}` : ''}${dialogueBlock ? `\n  Tagged Dialogue Lines:\n${dialogueBlock}` : ''}`;
    });
    sceneBlock = `\n\nSCENE-BY-SCENE AVATAR & DIALOGUE ASSIGNMENT (keep each character's look, wardrobe, and voice strictly consistent in their assigned scenes and dialogue lines):\n${lines.join('\n')}`;
  }

  return `\n\nCAST / CHARACTERS TO FEATURE (stay visually and vocally consistent throughout):\n${descriptions}${sceneBlock}`;
};

export const languageToVoiceCode = (language: string): string => {
  const lower = language.toLowerCase();
  if (lower.includes('hindi')) return 'hi-IN';
  if (lower.includes('tamil')) return 'ta-IN';
  if (lower.includes('spanish')) return 'es-ES';
  if (lower.includes('french')) return 'fr-FR';
  if (lower.includes('german')) return 'de-DE';
  if (lower.includes('japanese')) return 'ja-JP';
  if (lower.includes('korean')) return 'ko-KR';
  return 'en-US';
};

export const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};
