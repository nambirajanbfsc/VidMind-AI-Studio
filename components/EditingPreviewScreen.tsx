import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  SparklesIcon,
  SpeakerWaveIcon,
  ArrowDownTrayIcon,
  MusicalNoteIcon,
  DocumentTextIcon,
  LightBulbIcon,
  CommandLineIcon,
  DocumentDuplicateIcon,
  PaintBrushIcon,
  PlayCircleIcon,
  ChatBubbleLeftRightIcon,
  ClipboardDocumentListIcon,
  QueueListIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
  PlusIcon,
  TrashIcon,
  ArrowPathIcon,
} from './icons';
import {
  CharacterDeliveryStyle,
  CharacterProfile,
  CharacterVoiceName,
  GenerationResult,
  InputType,
  PresentationSlideData,
  SceneCharacterAssignment,
} from '../types';
import { SOCIAL_PLATFORMS } from '../constants';
import {
  CHARACTER_DELIVERY_OPTIONS,
  CHARACTER_VOICE_OPTIONS,
  languageToVoiceCode,
} from '../services/characterStorage';
import CharacterAvatar from './CharacterAvatar';
import {
  exportGeneratedContent,
  generateTextContent,
  generateVoiceoverAudio,
  parseJsonResponse,
} from '../services/aiService';

interface EditingPreviewScreenProps {
  item: GenerationResult;
  onExport: () => void;
  onChatError: (error: string) => void;
  onUpdateResult?: (updated: GenerationResult) => void;
  onRepurpose?: (targetTool: InputType, text: string, title?: string) => void;
  characters?: CharacterProfile[];
  defaultVoice?: CharacterVoiceName;
  defaultSecondaryVoice?: CharacterVoiceName;
  defaultDeliveryStyle?: CharacterDeliveryStyle;
  defaultLanguageCode?: string;
}

type VoiceName = CharacterVoiceName;

const VOICE_OPTIONS = CHARACTER_VOICE_OPTIONS;
const DELIVERY_STYLES = CHARACTER_DELIVERY_OPTIONS;

const VOICE_LANGUAGES: { value: string; label: string }[] = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-IN', label: 'English (India)' },
  { value: 'es-ES', label: 'Spanish' },
  { value: 'fr-FR', label: 'French' },
  { value: 'de-DE', label: 'German' },
  { value: 'hi-IN', label: 'Hindi' },
  { value: 'ta-IN', label: 'Tamil' },
  { value: 'ja-JP', label: 'Japanese' },
  { value: 'ko-KR', label: 'Korean' },
];

const REWRITE_ACTIONS: { id: string; label: string; instruction: string }[] = [
  {
    id: 'shorter',
    label: 'Shorter',
    instruction:
      'Make this text noticeably tighter and more concise (about 30-40% shorter) while keeping all key ideas and structure.',
  },
  {
    id: 'punchy',
    label: 'More Punchy',
    instruction:
      'Rewrite this text to be sharper, more engaging, and punchier with stronger hooks and vivid active language.',
  },
  {
    id: 'professional',
    label: 'Professional Tone',
    instruction:
      'Polish this text into a clear, confident, professional tone suitable for business or executive audiences.',
  },
  {
    id: 'expand',
    label: 'Expand',
    instruction:
      'Expand this text with richer details, concrete examples, and smoother transitions while preserving the original intent.',
  },
];

const REPURPOSE_TARGETS: { tool: InputType; label: string }[] = [
  { tool: InputType.REELS_CREATOR, label: '9:16 Reel' },
  { tool: InputType.TEXT_TO_VIDEO_GENERATOR, label: 'Video Storyboard' },
  { tool: InputType.AI_PRESENTATION_ASSISTANT, label: 'Slide Deck' },
  { tool: InputType.AI_BLOG_POST_WRITER, label: 'Blog Post' },
  { tool: InputType.VOICE_STYLE_SYNC, label: 'VoiceStyleSync' },
  { tool: InputType.CONTENT_ANALYZER_RECOMMENDER, label: 'Analyze' },
];

const EDITABLE_TYPES = [
  'script',
  'blogPostPackage',
  'contentAnalysisReport',
  'song',
  'enhancementSuggestions',
  'prompt',
];

const normalizeLegacyHtmlToMarkdown = (text: string): string => {
  if (!/<\/?(p|h[1-6]|br|ul|ol|li|strong|em|b|i)\b/i.test(text)) return text;
  return text
    .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '\n# $1\n')
    .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '\n## $1\n')
    .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '\n### $1\n')
    .replace(/<h[4-6][^>]*>(.*?)<\/h[4-6]>/gi, '\n#### $1\n')
    .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
    .replace(/<(strong|b)[^>]*>(.*?)<\/(strong|b)>/gi, '**$2**')
    .replace(/<(em|i)[^>]*>(.*?)<\/(em|i)>/gi, '*$2*')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

const renderInlineBold = (line: string): React.ReactNode[] => {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={idx} className="font-semibold text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
};

const SafeMarkdownView: React.FC<{ content: string }> = ({ content }) => {
  const normalized = normalizeLegacyHtmlToMarkdown(content);
  const lines = normalized.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyBase: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`ul-${keyBase}`} className="list-disc pl-5 space-y-1 text-sm text-zinc-200">
        {listItems.map((item, i) => (
          <li key={i} className="leading-relaxed">
            {renderInlineBold(item)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(String(idx));
      return;
    }
    if (line.startsWith('### ')) {
      flushList(String(idx));
      blocks.push(
        <h4 key={idx} className="text-sm font-semibold text-indigo-300 pt-2">
          {renderInlineBold(line.slice(4))}
        </h4>
      );
      return;
    }
    if (line.startsWith('## ')) {
      flushList(String(idx));
      blocks.push(
        <h3 key={idx} className="text-base font-semibold text-white pt-3">
          {renderInlineBold(line.slice(3))}
        </h3>
      );
      return;
    }
    if (line.startsWith('# ')) {
      flushList(String(idx));
      blocks.push(
        <h2 key={idx} className="text-lg font-bold text-white pt-2">
          {renderInlineBold(line.slice(2))}
        </h2>
      );
      return;
    }
    if (line.startsWith('- ') || line.startsWith('* ')) {
      listItems.push(line.slice(2));
      return;
    }
    flushList(String(idx));
    blocks.push(
      <p key={idx} className="text-sm text-zinc-200 leading-relaxed">
        {renderInlineBold(line)}
      </p>
    );
  });
  flushList('end');

  return <div className="space-y-2.5">{blocks}</div>;
};

const computeTextStats = (text: string) => {
  const cleaned = text.replace(/<[^>]+>/g, ' ').replace(/[#*`>]/g, ' ').trim();
  const words = cleaned ? cleaned.split(/\s+/).length : 0;
  const totalSec = Math.round((words / 140) * 60);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const durationLabel =
    words === 0 ? '0s' : mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  return { words, chars: cleaned.length, durationLabel };
};

const formatSrtTimestamp = (totalSeconds: number): string => {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  const ms = Math.round((totalSeconds - Math.floor(totalSeconds)) * 1000);
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)},${pad(Math.min(999, ms), 3)}`;
};

const buildSrtSubtitles = (rawText: string): string => {
  const cleaned = rawText
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*`>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  const words = cleaned.split(' ');
  const chunkSize = 11;
  const wordsPerSecond = 140 / 60;
  const cues: string[] = [];
  let cursorSec = 0;

  for (let i = 0; i < words.length; i += chunkSize) {
    const slice = words.slice(i, i + chunkSize);
    const duration = Math.max(1.8, slice.length / wordsPerSecond);
    const start = formatSrtTimestamp(cursorSec);
    const end = formatSrtTimestamp(cursorSec + duration);
    const line1 = slice.slice(0, 6).join(' ');
    const line2 = slice.slice(6).join(' ');
    cues.push(`${cues.length + 1}\n${start} --> ${end}\n${line2 ? `${line1}\n${line2}` : line1}`);
    cursorSec += duration;
  }
  return cues.join('\n\n') + '\n';
};

const EditingPreviewScreen: React.FC<EditingPreviewScreenProps> = ({
  item,
  onExport,
  onChatError,
  onUpdateResult,
  onRepurpose,
  characters = [],
  defaultVoice,
  defaultSecondaryVoice,
  defaultDeliveryStyle,
  defaultLanguageCode,
}) => {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [isRewriting, setIsRewriting] = useState<string | null>(null);
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);

  // Teleprompter state
  const [showTeleprompter, setShowTeleprompter] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(32);
  const [prompterFontSize, setPrompterFontSize] = useState(34);
  const [mirrorPrompter, setMirrorPrompter] = useState(false);
  const prompterRef = useRef<HTMLDivElement>(null);

  // Slideshow state
  const [showSlideshow, setShowSlideshow] = useState(false);
  const [slideshowIndex, setSlideshowIndex] = useState(0);
  const [showSlideNotes, setShowSlideNotes] = useState(true);

  // Slide editing state
  const [editingSlideIdx, setEditingSlideIdx] = useState<number | null>(null);
  const [slideDraft, setSlideDraft] = useState<PresentationSlideData | null>(null);

  // Narration package editing state
  const [editingNarrationField, setEditingNarrationField] = useState<
    'voiceStylePrompt' | 'originalScript' | 'translatedScript' | null
  >(null);
  const [narrationDraft, setNarrationDraft] = useState('');

  // Inline social post drafter
  const [socialPlatform, setSocialPlatform] = useState(SOCIAL_PLATFORMS[0]);
  const [socialDraft, setSocialDraft] = useState<{ post: string; hashtags: string[] } | null>(
    null
  );
  const [isDraftingSocial, setIsDraftingSocial] = useState(false);

  // Voiceover state
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [isGeneratingTts, setIsGeneratingTts] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [voiceMode, setVoiceMode] = useState<'single' | 'dialogue'>('single');
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>('Kore');
  const [secondaryVoice, setSecondaryVoice] = useState<VoiceName>('Puck');
  const [deliveryStyle, setDeliveryStyle] = useState<string>('default');
  const [voiceLanguage, setVoiceLanguage] = useState<string>('en-US');
  const ttsUrlRef = useRef<string | null>(null);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2600);
  };

  useEffect(() => {
    setTtsError(null);
    setIsEditing(false);
    setDraftText('');
    setEditingSlideIdx(null);
    setSlideDraft(null);
    setEditingNarrationField(null);
    setNarrationDraft('');
    setSocialDraft(null);
    setUndoStack([]);
    setRedoStack([]);
  }, [item.title, item.type]);

  useEffect(() => {
    if (defaultVoice) {
      setSelectedVoice(defaultVoice);
    }
    if (defaultSecondaryVoice) {
      setSecondaryVoice(defaultSecondaryVoice);
      setVoiceMode('dialogue');
    }
    if (defaultDeliveryStyle) {
      setDeliveryStyle(defaultDeliveryStyle);
    }
    if (defaultLanguageCode) {
      setVoiceLanguage(defaultLanguageCode);
    }
  }, [defaultVoice, defaultSecondaryVoice, defaultDeliveryStyle, defaultLanguageCode]);

  useEffect(() => {
    if (!showTeleprompter || !isScrolling) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (prompterRef.current) {
        prompterRef.current.scrollTop += scrollSpeed * dt;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [showTeleprompter, isScrolling, scrollSpeed]);

  useEffect(() => {
    if (!showSlideshow || !item.presentationPackage?.slides?.length) return;
    const total = item.presentationPackage.slides.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setSlideshowIndex((i) => Math.min(total - 1, i + 1));
      if (e.key === 'ArrowLeft') setSlideshowIndex((i) => Math.max(0, i - 1));
      if (e.key === 'Escape') setShowSlideshow(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showSlideshow, item.presentationPackage]);

  useEffect(() => {
    return () => {
      if (ttsUrlRef.current) {
        URL.revokeObjectURL(ttsUrlRef.current);
        ttsUrlRef.current = null;
      }
    };
  }, []);

  const getScriptContent = (): string | undefined => {
    if (item.scriptContent) return item.scriptContent;
    if (item.url && item.url.startsWith('data:text/plain')) {
      try {
        return decodeURIComponent(item.url.split(',')[1]);
      } catch {
        return item.description;
      }
    }
    return item.description;
  };

  const getEditableText = (): string => {
    switch (item.type) {
      case 'script':
        return getScriptContent() || '';
      case 'blogPostPackage':
        return normalizeLegacyHtmlToMarkdown(
          item.blogPostPackage?.content || item.description || ''
        );
      case 'contentAnalysisReport':
        return item.analysisContent || item.description || '';
      case 'song':
        return item.scriptContent || item.description || '';
      case 'enhancementSuggestions':
      case 'prompt':
        return item.description || '';
      default:
        return '';
    }
  };

  const getRepurposeSourceText = (): string => {
    if (EDITABLE_TYPES.includes(item.type)) return isEditing ? draftText : getEditableText();
    if (item.type === 'presentationPackage' && item.presentationPackage?.slides) {
      return item.presentationPackage.slides
        .map((s) => `${s.title}\n${s.content}\n${s.speakerNotes}`)
        .join('\n\n');
    }
    if (item.type === 'narrationPackage') {
      return item.translatedScript || item.originalScript || item.description || '';
    }
    return item.storyboard || item.description || item.sourcePrompt || '';
  };

  const statsSourceText = useMemo(() => {
    if (EDITABLE_TYPES.includes(item.type)) return isEditing ? draftText : getEditableText();
    if (item.type === 'presentationPackage' && item.presentationPackage?.slides) {
      return item.presentationPackage.slides
        .map((s) => `${s.title} ${s.content} ${s.speakerNotes}`)
        .join(' ');
    }
    if (item.type === 'narrationPackage') {
      return item.translatedScript || item.originalScript || '';
    }
    return '';
  }, [item, isEditing, draftText]);

  const textStats = useMemo(() => computeTextStats(statsSourceText), [statsSourceText]);

  const applyUpdatedText = (newText: string, feedback: string, trackHistory = true) => {
    const previousText = getEditableText();
    if (trackHistory && previousText !== newText) {
      setUndoStack((prev) => [...prev.slice(-19), previousText]);
      setRedoStack([]);
    }
    let updated: GenerationResult = { ...item };
    const encoded = `data:text/plain;charset=utf-8,${encodeURIComponent(newText)}`;

    switch (item.type) {
      case 'script':
        updated = {
          ...item,
          scriptContent: newText,
          url: encoded,
          ...(item.storyboard ? { storyboard: newText } : {}),
        };
        break;
      case 'blogPostPackage':
        updated = {
          ...item,
          description: newText,
          blogPostPackage: item.blogPostPackage
            ? { ...item.blogPostPackage, content: newText }
            : { title: item.title, content: newText, metaDescription: '', keywords: [] },
        };
        break;
      case 'contentAnalysisReport':
        updated = {
          ...item,
          analysisContent: newText,
          description: newText,
        };
        break;
      case 'song':
        updated = {
          ...item,
          scriptContent: newText,
          description: newText,
        };
        break;
      case 'enhancementSuggestions':
      case 'prompt':
        updated = {
          ...item,
          description: newText,
          url: encoded,
        };
        break;
      default:
        return;
    }

    onUpdateResult?.(updated);
    showToast(feedback);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    const current = getEditableText();
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s, current]);
    if (isEditing) setDraftText(prev);
    applyUpdatedText(prev, 'Undid last change.', false);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    const current = getEditableText();
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s, current]);
    if (isEditing) setDraftText(next);
    applyUpdatedText(next, 'Redid change.', false);
  };

  const handleDownloadSrt = async (text: string) => {
    const srt = buildSrtSubtitles(text);
    if (!srt) {
      showToast('No text available to export subtitles.');
      return;
    }
    const safeName = getTitle().replace(/[^a-z0-9_-]+/gi, '_').slice(0, 48) || 'captions';
    const dataUrl = `data:text/plain;charset=utf-8,${encodeURIComponent(srt)}`;
    await exportGeneratedContent(dataUrl, `${safeName}.srt`);
    showToast('SRT subtitles downloaded.');
  };

  const handleSaveSlide = () => {
    if (editingSlideIdx === null || !slideDraft || !item.presentationPackage) return;
    const nextSlides = item.presentationPackage.slides.map((s, idx) =>
      idx === editingSlideIdx ? { ...slideDraft } : s
    );
    onUpdateResult?.({
      ...item,
      presentationPackage: {
        ...item.presentationPackage,
        slides: nextSlides,
      },
    });
    setEditingSlideIdx(null);
    setSlideDraft(null);
    showToast(`Slide ${slideDraft.slideNumber} saved.`);
  };

  const handleAddSlide = () => {
    if (!item.presentationPackage) return;
    const nextNumber = item.presentationPackage.slides.length + 1;
    const newSlide: PresentationSlideData = {
      slideNumber: nextNumber,
      title: 'New Slide',
      content: 'Add key talking points here.',
      speakerNotes: '',
    };
    const nextSlides = [...item.presentationPackage.slides, newSlide];
    onUpdateResult?.({
      ...item,
      presentationPackage: {
        ...item.presentationPackage,
        slides: nextSlides,
      },
    });
    setEditingSlideIdx(nextSlides.length - 1);
    setSlideDraft(newSlide);
  };

  const handleDeleteSlide = (idxToDelete: number) => {
    if (!item.presentationPackage || item.presentationPackage.slides.length <= 1) return;
    const nextSlides = item.presentationPackage.slides
      .filter((_, idx) => idx !== idxToDelete)
      .map((s, i) => ({ ...s, slideNumber: i + 1 }));
    onUpdateResult?.({
      ...item,
      presentationPackage: {
        ...item.presentationPackage,
        slides: nextSlides,
      },
    });
    if (editingSlideIdx === idxToDelete) {
      setEditingSlideIdx(null);
      setSlideDraft(null);
    }
    showToast('Slide removed.');
  };

  const handleSaveNarrationField = () => {
    if (!editingNarrationField) return;
    onUpdateResult?.({
      ...item,
      [editingNarrationField]: narrationDraft,
    });
    setEditingNarrationField(null);
    setNarrationDraft('');
    showToast('Narration field saved.');
  };

  const handleStartEdit = () => {
    setDraftText(getEditableText());
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    applyUpdatedText(draftText, 'Changes saved to project.');
    setIsEditing(false);
  };

  const handleRewrite = async (action: (typeof REWRITE_ACTIONS)[number]) => {
    const sourceText = isEditing ? draftText : getEditableText();
    if (!sourceText.trim()) {
      showToast('Nothing to rewrite yet.');
      return;
    }
    setIsRewriting(action.id);
    try {
      const prompt = `${action.instruction}\nReturn ONLY the rewritten text without extra commentary or markdown code fences.\n\n---\n${sourceText}`;
      const rewritten = await generateTextContent(
        prompt,
        'You are a sharp editor. Preserve formatting intent and return only the improved text.'
      );
      const cleaned = rewritten.trim();
      if (!cleaned) {
        throw new Error('The rewrite returned empty text.');
      }
      if (isEditing) {
        setDraftText(cleaned);
        applyUpdatedText(cleaned, `Updated (${action.label}) & saved.`);
      } else {
        applyUpdatedText(cleaned, `Rewritten (${action.label}) & saved.`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to rewrite text.';
      onChatError(msg);
      showToast(msg);
    } finally {
      setIsRewriting(null);
    }
  };

  const handleDraftSocialPost = async () => {
    const source = getRepurposeSourceText().slice(0, 1200);
    if (!source.trim()) return;
    setIsDraftingSocial(true);
    try {
      const responseText = await generateTextContent(
        `Write a compelling social media post for ${socialPlatform} promoting this content titled "${getTitle()}".
Include 3-5 relevant hashtags.
Return ONLY valid JSON: {"post": "string", "hashtags": ["#tag1", "#tag2"]}.

Content:
${source}`,
        'You are a social media copywriter. Return ONLY valid JSON.',
        null,
        'application/json'
      );
      const parsed = parseJsonResponse<{ post: string; hashtags: string[] }>(responseText);
      if (parsed?.post) {
        setSocialDraft({
          post: parsed.post,
          hashtags: Array.isArray(parsed.hashtags)
            ? parsed.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`))
            : [],
        });
      } else {
        showToast('Could not parse social post draft.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to draft social post.';
      showToast(msg);
    } finally {
      setIsDraftingSocial(false);
    }
  };

  const handleGenerateVoiceover = async (textToSpeak: string | undefined) => {
    const cleaned = textToSpeak?.replace(/<[^>]+>/g, ' ').replace(/[#*`]/g, '').trim();
    if (!cleaned) {
      setTtsError('No text available to convert to voiceover audio.');
      return;
    }
    setIsGeneratingTts(true);
    setTtsError(null);
    try {
      if (ttsUrlRef.current) {
        URL.revokeObjectURL(ttsUrlRef.current);
        ttsUrlRef.current = null;
      }
      const presetPrompt =
        DELIVERY_STYLES.find((s) => s.value === deliveryStyle)?.prompt ||
        item.voiceStylePrompt;
      const url = await generateVoiceoverAudio(cleaned, {
        voice: selectedVoice,
        secondaryVoice: voiceMode === 'dialogue' ? secondaryVoice : undefined,
        mode: voiceMode,
        style: presetPrompt || undefined,
        language: voiceLanguage,
      });
      ttsUrlRef.current = url;
      setTtsAudioUrl(url);
      showToast('Voiceover ready.');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to generate voiceover audio.';
      setTtsError(msg);
      onChatError(msg);
    } finally {
      setIsGeneratingTts(false);
    }
  };

  const getItemSpecificIcon = () => {
    switch (item.type) {
      case 'script':
        return DocumentTextIcon;
      case 'video':
        return PlayCircleIcon;
      case 'song':
        return MusicalNoteIcon;
      case 'aiGeneratedImage':
        return PaintBrushIcon;
      case 'presentationPackage':
        return QueueListIcon;
      case 'blogPostPackage':
        return DocumentTextIcon;
      case 'enhancementSuggestions':
        return LightBulbIcon;
      case 'prompt':
        return CommandLineIcon;
      case 'narrationPackage':
        return ChatBubbleLeftRightIcon;
      case 'contentAnalysisReport':
        return ClipboardDocumentListIcon;
      default:
        return SparklesIcon;
    }
  };
  const ItemIcon = getItemSpecificIcon();

  const getTitle = () => {
    if (item.title) return item.title;
    switch (item.type) {
      case 'script':
        return 'Generated Script';
      case 'video':
        return 'Video Preview';
      case 'song':
        return 'Song Lyrics & Plan';
      case 'aiGeneratedImage':
        return 'AI Generated Image';
      case 'presentationPackage':
        return item.presentationPackage?.presentationTitle || 'AI Presentation';
      case 'blogPostPackage':
        return item.blogPostPackage?.title || 'AI Blog Post';
      case 'enhancementSuggestions':
        return 'Video Enhancement Suggestions';
      case 'prompt':
        return 'Generated Prompt';
      case 'narrationPackage':
        return 'Narration Package';
      case 'contentAnalysisReport':
        return 'Content Analysis Report';
      default:
        return 'Generated Content';
    }
  };

  const showExportButton = ['aiGeneratedImage', 'video', 'narrationPackage'].includes(
    item.type
  );
  const isEditableType = EDITABLE_TYPES.includes(item.type);

  const handleCopy = async (textToCopy: string | undefined, typeLabel: string) => {
    if (!textToCopy || textToCopy.trim() === '') {
      showToast(`No content to copy for ${typeLabel}.`);
      return;
    }
    try {
      await navigator.clipboard.writeText(textToCopy);
      showToast(`${typeLabel} copied.`);
    } catch {
      showToast(`Failed to copy ${typeLabel}.`);
    }
  };

  const handleDownloadFile = async (
    text: string | undefined,
    filenameBase: string,
    ext: 'txt' | 'md'
  ) => {
    if (!text || !text.trim()) return;
    const safeName =
      filenameBase.replace(/[^a-z0-9_-]+/gi, '_').slice(0, 48) || 'output';
    const content =
      ext === 'md'
        ? `# ${getTitle()}\n\n${text.trim()}\n${
            item.hashtags && item.hashtags.length > 0
              ? `\n---\n${item.hashtags.join(' ')}\n`
              : ''
          }`
        : text;
    const mime = ext === 'md' ? 'text/markdown' : 'text/plain';
    const dataUrl = `data:${mime};charset=utf-8,${encodeURIComponent(content)}`;
    await exportGeneratedContent(dataUrl, `${safeName}.${ext}`);
  };

  const buildPresentationMarkdown = () => {
    if (!item.presentationPackage?.slides) return '';
    return item.presentationPackage.slides
      .map(
        (s) =>
          `## Slide ${s.slideNumber}: ${s.title}\n\n${s.content}\n\n> **Speaker Notes:** ${
            s.speakerNotes || 'None'
          }`
      )
      .join('\n\n---\n\n');
  };

  const buildNarrationMarkdown = () => {
    const parts: string[] = [];
    if (item.voiceStylePrompt) parts.push(`## Voice Style\n\n${item.voiceStylePrompt}`);
    if (item.originalScript) parts.push(`## Original Script\n\n${item.originalScript}`);
    if (item.translatedScript)
      parts.push(`## Translated Script\n\n${item.translatedScript}`);
    return parts.join('\n\n');
  };

  const voiceoverSourceText =
    item.type === 'script'
      ? isEditing
        ? draftText
        : getScriptContent()
      : item.type === 'narrationPackage'
      ? item.translatedScript || item.originalScript
      : item.type === 'song'
      ? isEditing
        ? draftText
        : item.scriptContent || item.description
      : item.type === 'blogPostPackage'
      ? isEditing
        ? draftText
        : normalizeLegacyHtmlToMarkdown(
            item.blogPostPackage?.content || item.description || ''
          )
      : item.type === 'enhancementSuggestions'
      ? isEditing
        ? draftText
        : item.description
      : item.type === 'presentationPackage'
      ? item.presentationPackage?.slides
          .map((s) => `${s.title}. ${s.speakerNotes || s.content}`)
          .join('\n\n')
      : undefined;

  const canUseVoiceover = Boolean(
    voiceoverSourceText &&
      [
        'script',
        'narrationPackage',
        'song',
        'blogPostPackage',
        'presentationPackage',
        'enhancementSuggestions',
      ].includes(item.type)
  );

  const canRepurpose = Boolean(onRepurpose && getRepurposeSourceText().trim());

  const renderEditableToolbar = (copyLabel: string) => {
    const currentText = isEditing ? draftText : getEditableText();
    return (
      <div className="space-y-2.5">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <h3 className="text-sm font-semibold text-zinc-200">{copyLabel}</h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                >
                  <CheckIcon className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                >
                  <XMarkIcon className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
              </>
            ) : (
              onUpdateResult && (
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                >
                  <PencilIcon className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              )
            )}
            {onUpdateResult && (undoStack.length > 0 || redoStack.length > 0) && (
              <>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={undoStack.length === 0}
                  className="bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-100 text-xs px-2 py-1.5 rounded-lg transition-colors"
                  title="Undo"
                >
                  Undo
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={redoStack.length === 0}
                  className="bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-100 text-xs px-2 py-1.5 rounded-lg transition-colors"
                  title="Redo"
                >
                  Redo
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setShowTeleprompter(true);
                setIsScrolling(false);
              }}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <PlayCircleIcon className="w-3.5 h-3.5" />
              <span>Teleprompter</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadSrt(currentText)}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <ArrowDownTrayIcon className="w-3.5 h-3.5" />
              <span>SRT</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadFile(currentText, getTitle(), 'txt')}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <ArrowDownTrayIcon className="w-3.5 h-3.5" />
              <span>TXT</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadFile(currentText, getTitle(), 'md')}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <ArrowDownTrayIcon className="w-3.5 h-3.5" />
              <span>MD</span>
            </button>
            <button
              type="button"
              onClick={() => handleCopy(currentText, copyLabel)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <DocumentDuplicateIcon className="w-3.5 h-3.5" />
              <span>Copy</span>
            </button>
          </div>
        </div>

        {onUpdateResult && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-medium text-zinc-400 mr-1">AI Rewrite:</span>
            {REWRITE_ACTIONS.map((action) => (
              <button
                key={action.id}
                type="button"
                disabled={Boolean(isRewriting)}
                onClick={() => handleRewrite(action)}
                className="text-[11px] bg-zinc-950 hover:bg-zinc-800 disabled:opacity-50 border border-zinc-700 text-zinc-200 px-2.5 py-1 rounded-md transition-colors flex items-center gap-1"
              >
                <SparklesIcon className="w-3 h-3 text-indigo-400" />
                <span>{isRewriting === action.id ? 'Rewriting...' : action.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderEditableBody = (placeholder: string, isMarkdown = false) => {
    if (isEditing) {
      return (
        <textarea
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          rows={14}
          placeholder={placeholder}
          className="w-full bg-zinc-950 border border-indigo-500/70 rounded-lg p-3 text-sm text-zinc-100 font-sans leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      );
    }
    const content = getEditableText() || placeholder;
    if (isMarkdown) {
      return <SafeMarkdownView content={content} />;
    }
    return (
      <pre className="text-sm text-zinc-200 whitespace-pre-wrap font-sans leading-relaxed">
        {content}
      </pre>
    );
  };

  const renderNarrationFieldCard = (
    field: 'voiceStylePrompt' | 'originalScript' | 'translatedScript',
    label: string,
    value: string | undefined,
    maxHeightClass: string
  ) => {
    const isFieldEditing = editingNarrationField === field;
    return (
      <div className="bg-zinc-900 border border-zinc-800 p-3.5 rounded-xl space-y-2">
        <div className="flex justify-between items-center gap-2">
          <h4 className="text-xs font-semibold text-zinc-300">{label}</h4>
          <div className="flex items-center gap-1.5">
            {isFieldEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleSaveNarrationField}
                  className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded-md flex items-center gap-1"
                >
                  <CheckIcon className="w-3 h-3" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingNarrationField(null)}
                  className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-2 py-1 rounded-md"
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                {onUpdateResult && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNarrationField(field);
                      setNarrationDraft(value || '');
                    }}
                    className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-2 py-1 rounded-md"
                  >
                    Edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleCopy(value, label)}
                  className="text-xs bg-zinc-800 hover:bg-zinc-700 text-white px-2.5 py-1 rounded-md"
                >
                  Copy
                </button>
              </>
            )}
          </div>
        </div>
        {isFieldEditing ? (
          <textarea
            value={narrationDraft}
            onChange={(e) => setNarrationDraft(e.target.value)}
            rows={5}
            className="w-full bg-zinc-950 border border-indigo-500/70 rounded-lg p-2.5 text-xs text-zinc-100 font-sans leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        ) : (
          <pre
            className={`text-xs text-zinc-200 whitespace-pre-wrap font-sans ${maxHeightClass} overflow-y-auto`}
          >
            {value || 'Not available.'}
          </pre>
        )}
      </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col bg-zinc-950/60 border border-zinc-800 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-zinc-800 space-y-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ItemIcon className="w-5 h-5 text-indigo-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-semibold text-white truncate">
              {getTitle()}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {showExportButton && (
              <button
                type="button"
                onClick={onExport}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <ArrowDownTrayIcon className="w-4 h-4" />
                <span>Export</span>
              </button>
            )}
          </div>
        </div>

        {textStats.words > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-400">
            <span>{textStats.words.toLocaleString()} words</span>
            <span>{textStats.chars.toLocaleString()} chars</span>
            <span>Est. speaking time: ~{textStats.durationLabel}</span>
          </div>
        )}
      </div>

      <div className="flex-grow p-4 space-y-4 overflow-y-auto">
        {((item.assignedCharacters && item.assignedCharacters.length > 0) ||
          (item.sceneAssignments && item.sceneAssignments.length > 0)) && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 space-y-3">
            {item.assignedCharacters && item.assignedCharacters.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-zinc-200">
                    Assigned Cast &amp; Avatars
                  </h3>
                  <span className="text-[10px] text-zinc-500">
                    Click an avatar to load its voice
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.assignedCharacters.map((c) => {
                    const liveChar = characters.find((x) => x.id === c.id) || c;
                    const isVoiceActive = selectedVoice === liveChar.preferredVoice;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedVoice(liveChar.preferredVoice);
                          if (liveChar.deliveryStyle) setDeliveryStyle(liveChar.deliveryStyle);
                          setVoiceLanguage(languageToVoiceCode(liveChar.defaultLanguage));
                          showToast(`Voice set to ${liveChar.name} (${liveChar.preferredVoice}).`);
                        }}
                        className={`flex items-center gap-2 p-1.5 pr-2.5 rounded-lg border text-left transition-colors ${
                          isVoiceActive
                            ? 'bg-indigo-600/20 border-indigo-400 text-white'
                            : 'bg-zinc-950 border-zinc-800 hover:border-zinc-600 text-zinc-200'
                        }`}
                      >
                        <CharacterAvatar character={liveChar} size="sm" />
                        <div className="min-w-0">
                          <div className="text-xs font-medium truncate max-w-[120px]">
                            {liveChar.name}
                          </div>
                          <div className="text-[10px] text-zinc-400 truncate">
                            {liveChar.preferredVoice} · {liveChar.defaultLanguage}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {item.sceneAssignments && item.sceneAssignments.length > 0 && (
              <div className="pt-2 border-t border-zinc-800 space-y-2">
                <div className="text-[11px] font-medium text-zinc-400">
                  Scene Avatar Assignments
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {item.sceneAssignments.map((scene: SceneCharacterAssignment) => {
                    const castPool =
                      item.assignedCharacters && item.assignedCharacters.length > 0
                        ? item.assignedCharacters
                        : characters;
                    return (
                      <div
                        key={scene.id}
                        className="bg-zinc-950 border border-zinc-800 rounded-lg p-2 space-y-1.5"
                      >
                        <div className="text-[11px] font-medium text-zinc-200 truncate">
                          <span className="text-indigo-400 mr-1">S{scene.sceneNumber}</span>
                          {scene.sceneLabel}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {castPool.map((c) => {
                            const liveChar = characters.find((x) => x.id === c.id) || c;
                            const isAssigned = scene.characterIds.includes(c.id);
                            return (
                              <button
                                key={c.id}
                                type="button"
                                disabled={!onUpdateResult}
                                onClick={() => {
                                  if (!onUpdateResult || !item.sceneAssignments) return;
                                  const nextScenes = item.sceneAssignments.map((s) => {
                                    if (s.id !== scene.id) return s;
                                    const exists = s.characterIds.includes(c.id);
                                    return {
                                      ...s,
                                      characterIds: exists
                                        ? s.characterIds.filter((id) => id !== c.id)
                                        : [...s.characterIds, c.id],
                                    };
                                  });
                                  onUpdateResult({ ...item, sceneAssignments: nextScenes });
                                  showToast(`Updated Scene ${scene.sceneNumber} cast.`);
                                }}
                                className={`inline-flex items-center gap-1 pl-0.5 pr-1.5 py-0.5 rounded-md border text-[10px] transition-colors ${
                                  isAssigned
                                    ? 'bg-indigo-600/25 border-indigo-400 text-white'
                                    : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                                }`}
                              >
                                <CharacterAvatar character={liveChar} size="xs" />
                                <span className="max-w-[70px] truncate">
                                  {liveChar.name.split(' ')[0]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {scene.dialogueLines && scene.dialogueLines.length > 0 && (
                          <div className="space-y-1 pt-1.5 border-t border-zinc-800/80">
                            {scene.dialogueLines.map((dl) => {
                              const speaker =
                                characters.find((c) => c.id === dl.characterId) ||
                                castPool.find((c) => c.id === dl.characterId);
                              return (
                                <div
                                  key={dl.id}
                                  className="flex items-center gap-1.5 text-[10px] text-zinc-300 bg-zinc-900/70 rounded px-1.5 py-1"
                                >
                                  {speaker && <CharacterAvatar character={speaker} size="xs" />}
                                  <select
                                    value={dl.characterId}
                                    disabled={!onUpdateResult}
                                    onChange={(e) => {
                                      if (!onUpdateResult || !item.sceneAssignments) return;
                                      const nextScenes = item.sceneAssignments.map((s) =>
                                        s.id !== scene.id
                                          ? s
                                          : {
                                              ...s,
                                              dialogueLines: (s.dialogueLines || []).map((line) =>
                                                line.id === dl.id
                                                  ? { ...line, characterId: e.target.value }
                                                  : line
                                              ),
                                            }
                                      );
                                      onUpdateResult({ ...item, sceneAssignments: nextScenes });
                                      showToast('Dialogue speaker updated.');
                                    }}
                                    aria-label="Dialogue line character"
                                    className="bg-zinc-950 border border-zinc-700 rounded px-1 py-0.5 text-[10px] text-indigo-300 shrink-0 focus:outline-none"
                                  >
                                    {(characters.length > 0 ? characters : castPool).map((c) => (
                                      <option key={c.id} value={c.id}>
                                        {c.name.split(' ')[0]}
                                      </option>
                                    ))}
                                  </select>
                                  <span className="truncate text-zinc-200">{dl.text}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {isEditableType && item.type !== 'song' && (
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl space-y-3">
            {renderEditableToolbar(
              item.type === 'script'
                ? 'Script & Storyboard'
                : item.type === 'blogPostPackage'
                ? 'Blog Post'
                : item.type === 'contentAnalysisReport'
                ? 'Analysis Report'
                : item.type === 'enhancementSuggestions'
                ? 'Video Enhancement Recommendations'
                : 'Generated Prompt'
            )}
            {item.type === 'blogPostPackage' && item.blogPostPackage?.featuredImageUrl && (
              <img
                src={item.blogPostPackage.featuredImageUrl}
                alt="Featured Blog Visual"
                className="w-full max-w-md mx-auto aspect-video object-contain rounded-lg bg-black"
              />
            )}
            {renderEditableBody('No content available.', item.type === 'blogPostPackage')}
          </div>
        )}

        {item.type === 'song' && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              {item.albumArtUrl && (
                <img
                  src={item.albumArtUrl}
                  alt="Album Art"
                  className="w-36 h-36 object-cover rounded-lg shadow-md shrink-0"
                />
              )}
              <div className="flex-1 min-w-0 w-full space-y-3">
                {renderEditableToolbar('Lyrics & Arrangement')}
                <div className="bg-zinc-950 border border-zinc-800 p-3 rounded-lg max-h-80 overflow-y-auto">
                  {renderEditableBody('Song lyrics generated.')}
                </div>
                <p className="text-xs text-zinc-400">
                  Full musical track rendering requires Lyria 4 (billing-enabled API key). Use AI Voiceover below for a spoken read-through.
                </p>
              </div>
            </div>
          </div>
        )}

        {(item.type === 'video' || item.type === 'aiGeneratedImage') && (
          <div className="aspect-video bg-black rounded-xl overflow-hidden border border-zinc-800 flex items-center justify-center">
            {item.url && (item.url.startsWith('http') || item.url.startsWith('data:')) ? (
              item.type === 'video' ? (
                <video controls src={item.url} className="w-full h-full bg-black">
                  Your browser does not support the video tag.
                </video>
              ) : (
                <img
                  src={item.url}
                  alt={item.title || 'AI Generated Image'}
                  className="w-full h-full object-contain"
                />
              )
            ) : (
              <div className="text-zinc-400 p-4 text-sm text-center">
                {item.type === 'video'
                  ? 'Video preview unavailable'
                  : 'Image preview unavailable'}
              </div>
            )}
          </div>
        )}

        {item.type === 'narrationPackage' && (
          <div className="space-y-3">
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  handleDownloadFile(buildNarrationMarkdown(), getTitle(), 'md')
                }
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5"
              >
                <ArrowDownTrayIcon className="w-3.5 h-3.5" />
                <span>Download MD</span>
              </button>
            </div>
            {item.conceptImageUrl && (
              <div className="aspect-video bg-black rounded-xl overflow-hidden border border-zinc-800 flex items-center justify-center">
                <img
                  src={item.conceptImageUrl}
                  alt="Concept"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            {renderNarrationFieldCard(
              'voiceStylePrompt',
              'Voice Style Prompt',
              item.voiceStylePrompt,
              'max-h-28'
            )}
            {renderNarrationFieldCard(
              'originalScript',
              'Original Script',
              item.originalScript,
              'max-h-40'
            )}
            {(item.translatedScript !== undefined && item.translatedScript !== '') &&
              renderNarrationFieldCard(
                'translatedScript',
                'Translated Script',
                item.translatedScript,
                'max-h-40'
              )}
          </div>
        )}

        {item.type === 'presentationPackage' && item.presentationPackage?.slides && (
          <div className="space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <span className="text-xs text-zinc-400">
                {item.presentationPackage.slides.length} slides
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSlideshowIndex(0);
                    setShowSlideshow(true);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                >
                  <PlayCircleIcon className="w-3.5 h-3.5" />
                  <span>Slideshow</span>
                </button>
                {onUpdateResult && (
                  <button
                    type="button"
                    onClick={handleAddSlide}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                  >
                    <PlusIcon className="w-3.5 h-3.5" />
                    <span>Add Slide</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile(buildPresentationMarkdown(), getTitle(), 'md')
                  }
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                >
                  <ArrowDownTrayIcon className="w-3.5 h-3.5" />
                  <span>Download Deck (.md)</span>
                </button>
              </div>
            </div>
            {item.presentationPackage.slides.map((slide, index) => {
              const isSlideEditing = editingSlideIdx === index && slideDraft;
              return (
                <div
                  key={index}
                  className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    {isSlideEditing ? (
                      <input
                        type="text"
                        value={slideDraft.title}
                        onChange={(e) =>
                          setSlideDraft({ ...slideDraft, title: e.target.value })
                        }
                        className="flex-1 bg-zinc-950 border border-indigo-500/70 rounded-md px-2.5 py-1 text-sm font-semibold text-white focus:outline-none"
                      />
                    ) : (
                      <h4 className="text-sm font-semibold text-white">
                        Slide {slide.slideNumber}: {slide.title}
                      </h4>
                    )}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isSlideEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={handleSaveSlide}
                            className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded-md flex items-center gap-1"
                          >
                            <CheckIcon className="w-3 h-3" />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSlideIdx(null);
                              setSlideDraft(null);
                            }}
                            className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-2 py-1 rounded-md"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          {onUpdateResult && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSlideIdx(index);
                                setSlideDraft({ ...slide });
                              }}
                              className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-100 px-2.5 py-1 rounded-md"
                            >
                              Edit
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                `${slide.title}\n\n${slide.content}\n\nNotes: ${slide.speakerNotes}`,
                                `Slide ${slide.slideNumber}`
                              )
                            }
                            className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-100 px-2.5 py-1 rounded-md"
                          >
                            Copy
                          </button>
                          {onUpdateResult &&
                            item.presentationPackage!.slides.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleDeleteSlide(index)}
                                className="p-1 text-zinc-400 hover:text-rose-400 rounded-md hover:bg-zinc-800"
                                title="Delete slide"
                              >
                                <TrashIcon className="w-3.5 h-3.5" />
                              </button>
                            )}
                        </>
                      )}
                    </div>
                  </div>
                  {slide.conceptImageUrl && (
                    <img
                      src={slide.conceptImageUrl}
                      alt={`Concept for ${slide.title}`}
                      className="w-full max-w-sm aspect-video object-contain rounded-lg bg-black"
                    />
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="bg-zinc-950 border border-zinc-800 p-3 rounded-lg">
                      <div className="text-xs font-medium text-zinc-400 mb-1">
                        Slide Content
                      </div>
                      {isSlideEditing ? (
                        <textarea
                          value={slideDraft.content}
                          onChange={(e) =>
                            setSlideDraft({ ...slideDraft, content: e.target.value })
                          }
                          rows={5}
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-md p-2 text-xs text-zinc-100 font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      ) : (
                        <pre className="text-xs text-zinc-200 whitespace-pre-wrap font-sans">
                          {slide.content || 'No content.'}
                        </pre>
                      )}
                    </div>
                    <div className="bg-zinc-950 border border-zinc-800 p-3 rounded-lg">
                      <div className="text-xs font-medium text-zinc-400 mb-1">
                        Speaker Notes
                      </div>
                      {isSlideEditing ? (
                        <textarea
                          value={slideDraft.speakerNotes}
                          onChange={(e) =>
                            setSlideDraft({ ...slideDraft, speakerNotes: e.target.value })
                          }
                          rows={5}
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-md p-2 text-xs text-zinc-100 font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      ) : (
                        <pre className="text-xs text-zinc-300 whitespace-pre-wrap font-sans">
                          {slide.speakerNotes || 'No notes.'}
                        </pre>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {canRepurpose && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <ArrowPathIcon className="w-4 h-4 text-indigo-400" />
              <h4 className="text-xs font-semibold text-white">Repurpose in Another Tool</h4>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {REPURPOSE_TARGETS.map((target) => (
                <button
                  key={target.tool}
                  type="button"
                  onClick={() =>
                    onRepurpose?.(target.tool, getRepurposeSourceText(), getTitle())
                  }
                  className="text-xs bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 hover:border-indigo-500/70 text-zinc-200 px-3 py-1.5 rounded-lg transition-colors"
                >
                  &rarr; {target.label}
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-zinc-800 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-zinc-300">Quick Social Post:</span>
                <select
                  value={socialPlatform}
                  onChange={(e) => setSocialPlatform(e.target.value)}
                  className="bg-zinc-950 border border-zinc-700 text-xs text-zinc-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {SOCIAL_PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={isDraftingSocial}
                  onClick={handleDraftSocialPost}
                  className="text-xs bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                >
                  <SparklesIcon className="w-3.5 h-3.5" />
                  <span>{isDraftingSocial ? 'Drafting...' : 'Draft Caption'}</span>
                </button>
              </div>
              {socialDraft && (
                <div className="bg-zinc-950 border border-zinc-800 p-3 rounded-lg space-y-2">
                  <p className="text-xs text-zinc-200 whitespace-pre-wrap leading-relaxed">
                    {socialDraft.post}
                  </p>
                  {socialDraft.hashtags.length > 0 && (
                    <p className="text-xs text-indigo-300">
                      {socialDraft.hashtags.join(' ')}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        `${socialDraft.post}\n\n${socialDraft.hashtags.join(' ')}`.trim(),
                        'Social Post'
                      )
                    }
                    className="text-[11px] bg-zinc-800 hover:bg-zinc-700 text-white px-2.5 py-1 rounded-md flex items-center gap-1"
                  >
                    <DocumentDuplicateIcon className="w-3 h-3" />
                    <span>Copy Post</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {canUseVoiceover && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SpeakerWaveIcon className="w-5 h-5 text-indigo-400" />
                <h4 className="text-sm font-semibold text-white">AI Voiceover (Gemini Audio)</h4>
              </div>
              <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-lg p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setVoiceMode('single')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    voiceMode === 'single'
                      ? 'bg-indigo-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Single Voice
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceMode('dialogue')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    voiceMode === 'dialogue'
                      ? 'bg-indigo-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Dialogue (2 Speakers)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] text-zinc-400 block">
                  {voiceMode === 'dialogue' ? 'Speaker 1 Voice' : 'Voice'}
                </span>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value as VoiceName)}
                  className="w-full bg-zinc-950 border border-zinc-700 text-xs text-zinc-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.value} value={v.value}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </label>

              {voiceMode === 'dialogue' && (
                <label className="space-y-1">
                  <span className="text-[11px] text-zinc-400 block">Speaker 2 Voice</span>
                  <select
                    value={secondaryVoice}
                    onChange={(e) => setSecondaryVoice(e.target.value as VoiceName)}
                    className="w-full bg-zinc-950 border border-zinc-700 text-xs text-zinc-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {VOICE_OPTIONS.map((v) => (
                      <option key={v.value} value={v.value}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className="space-y-1">
                <span className="text-[11px] text-zinc-400 block">Delivery Style</span>
                <select
                  value={deliveryStyle}
                  onChange={(e) => setDeliveryStyle(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700 text-xs text-zinc-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {DELIVERY_STYLES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-zinc-400 block">Language</span>
                <select
                  value={voiceLanguage}
                  onChange={(e) => setVoiceLanguage(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700 text-xs text-zinc-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {VOICE_LANGUAGES.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {voiceMode === 'dialogue' && (
              <p className="text-[11px] text-zinc-400">
                Lines formatted as <span className="text-zinc-200 font-medium">Host: Hello...</span> and <span className="text-zinc-200 font-medium">Guest: Thanks...</span> will automatically alternate between Speaker 1 and Speaker 2.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleGenerateVoiceover(voiceoverSourceText)}
                disabled={isGeneratingTts}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <SpeakerWaveIcon className="w-4 h-4" />
                <span>
                  {isGeneratingTts
                    ? 'Synthesizing...'
                    : voiceMode === 'dialogue'
                    ? 'Generate Dialogue Audio'
                    : 'Generate Voiceover'}
                </span>
              </button>
            </div>

            {ttsError && (
              <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-900 px-3 py-2 rounded-lg">
                {ttsError}
              </p>
            )}
            {ttsAudioUrl && (
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <audio controls src={ttsAudioUrl} className="w-full" />
                <a
                  href={ttsAudioUrl}
                  download={`${getTitle().replace(/[^a-z0-9_-]+/gi, '_')}.wav`}
                  className="text-xs bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-2 rounded-lg whitespace-nowrap"
                >
                  Download WAV
                </a>
              </div>
            )}
          </div>
        )}
      </div>

      {showTeleprompter && (
        <div className="fixed inset-0 bg-black z-[120] flex flex-col">
          <div className="p-4 border-b border-zinc-800 bg-zinc-950 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsScrolling((s) => !s)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-4 py-2 rounded-lg"
              >
                {isScrolling ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsScrolling(false);
                  if (prompterRef.current) prompterRef.current.scrollTop = 0;
                }}
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-3 py-2 rounded-lg"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMirrorPrompter((m) => !m)}
                className={`text-xs px-3 py-2 rounded-lg border ${
                  mirrorPrompter
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200'
                    : 'bg-zinc-900 border-zinc-700 text-zinc-300'
                }`}
              >
                Mirror
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
              <label className="flex items-center gap-2">
                <span>Speed</span>
                <input
                  type="range"
                  min={12}
                  max={100}
                  value={scrollSpeed}
                  onChange={(e) => setScrollSpeed(Number(e.target.value))}
                  className="accent-indigo-500 w-24"
                />
              </label>
              <label className="flex items-center gap-2">
                <span>Size</span>
                <input
                  type="range"
                  min={22}
                  max={58}
                  value={prompterFontSize}
                  onChange={(e) => setPrompterFontSize(Number(e.target.value))}
                  className="accent-indigo-500 w-24"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setIsScrolling(false);
                  setShowTeleprompter(false);
                }}
                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white"
                aria-label="Close teleprompter"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            ref={prompterRef}
            className="flex-1 overflow-y-auto px-6 sm:px-16 py-24"
          >
            <p
              className={`max-w-4xl mx-auto whitespace-pre-wrap text-zinc-100 leading-relaxed font-medium ${
                mirrorPrompter ? 'scale-x-[-1]' : ''
              }`}
              style={{ fontSize: `${prompterFontSize}px` }}
            >
              {(isEditing ? draftText : getEditableText()) || 'No script content to display.'}
            </p>
            <div className="h-[60vh]" />
          </div>
        </div>
      )}

      {showSlideshow && item.presentationPackage?.slides && (
        <div className="fixed inset-0 bg-zinc-950 z-[120] flex flex-col">
          <div className="p-4 border-b border-zinc-800 flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-white truncate">
              {getTitle()} — Slide {slideshowIndex + 1} of{' '}
              {item.presentationPackage.slides.length}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSlideNotes((n) => !n)}
                className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-3 py-1.5 rounded-lg"
              >
                {showSlideNotes ? 'Hide Notes' : 'Show Notes'}
              </button>
              <button
                type="button"
                onClick={() => setShowSlideshow(false)}
                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white"
                aria-label="Close slideshow"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 overflow-y-auto">
            {(() => {
              const currentSlide = item.presentationPackage!.slides[slideshowIndex];
              if (!currentSlide) return null;
              return (
                <div className="w-full max-w-4xl bg-zinc-900 border border-zinc-800 rounded-2xl p-8 sm:p-12 shadow-2xl space-y-6">
                  <div className="text-xs font-medium text-indigo-400 uppercase tracking-wider">
                    Slide {currentSlide.slideNumber}
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-bold text-white">
                    {currentSlide.title}
                  </h2>
                  <div className="text-base sm:text-xl text-zinc-200 whitespace-pre-wrap leading-relaxed">
                    {currentSlide.content}
                  </div>
                  {showSlideNotes && currentSlide.speakerNotes && (
                    <div className="pt-4 border-t border-zinc-800 text-sm text-zinc-400">
                      <span className="font-semibold text-zinc-300">Speaker Notes: </span>
                      {currentSlide.speakerNotes}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          <div className="p-4 border-t border-zinc-800 flex items-center justify-center gap-4">
            <button
              type="button"
              disabled={slideshowIndex === 0}
              onClick={() => setSlideshowIndex((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-sm text-white"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={slideshowIndex >= item.presentationPackage.slides.length - 1}
              onClick={() =>
                setSlideshowIndex((i) =>
                  Math.min(item.presentationPackage!.slides.length - 1, i + 1)
                )
              }
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-sm text-white font-medium"
            >
              Next Slide
            </button>
          </div>
        </div>
      )}

      {statusMessage && (
        <div className="fixed bottom-4 right-4 bg-zinc-900 border border-indigo-500 text-white text-xs py-2 px-4 rounded-lg shadow-lg z-[130]">
          {statusMessage}
        </div>
      )}
    </div>
  );
};

export default EditingPreviewScreen;
