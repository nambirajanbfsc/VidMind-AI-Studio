
export enum InputType {
  REELS_CREATOR = "Reels Creator",
  IDEA_TO_SCRIPT = "Idea to Script",
  ENHANCE_VIDEO = "Enhance Video",
  PDF_TO_SCRIPT = "PDF to Script",
  TEXT_TO_SONG = "Text to Song",
  TEXT_TO_PROMPT = "Text to Prompt",
  TEXT_TO_IMAGE_GENERATOR = "Text to Image Generator",
  IMAGE_TO_AI_IMAGE = "Image to AI Image",
  IMAGE_TO_PROMPT = "Image to Prompt",
  AI_PROMPT_REVERSER_TRANSLATOR = "AI Prompt Reverser & Translator",
  VOICE_STYLE_SYNC = "VoiceStyleSync",
  AI_AGE_MORPH_GENERATOR = "AI Age Morph Generator",
  CONTENT_ANALYZER_RECOMMENDER = "Content Analyzer & Recommender",
  AVENGERS_AVATAR_GENERATOR = "Avengers Style Avatar",
  AI_PRODUCT_AD_CREATOR = "AI Product Ad Creator",
  AI_PRESENTATION_ASSISTANT = "AI Presentation Assistant",
  AI_BLOG_POST_WRITER = "AI Blog Post Writer",
  TEXT_TO_VIDEO_GENERATOR = "Text to Video Generator", 
  PIXEL_ART_GENERATOR = "Pixel Art Generator",
  SOCIAL_MEDIA_TEMPLATE_GENERATOR = "Social Media Template Generator",
  AUDIO_TRANSCRIBE = "Audio Transcribe",
  CHARACTER_STUDIO = "Character Studio",
}

export enum VideoRatio {
  NINE_SIXTEEN = "9:16", 
  SIXTEEN_NINE = "16:9", 
  ONE_ONE = "1:1",       
  FOUR_FIVE = "4:5",     
  TWO_THIRTY_FIVE_ONE = "2.35:1", 
  ONE_EIGHTY_FIVE_ONE = "1.85:1", 
}

export enum VideoStyle {
  CINEMATIC = "Cinematic",
  ANIMATED_2D = "Animated (2D)",
  ANIMATED_3D = "Animated (3D)",
  REALISTIC_LIVE_ACTION = "Realistic (Live Action)",
  DOCUMENTARY = "Documentary",
  VLOG = "Vlog",
  SURREAL_ABSTRACT = "Surreal / Abstract",
  VINTAGE_RETRO = "Vintage / Retro",
  SKETCH_ART = "Sketch / Hand-drawn Art",
  PIXEL_ART = "Pixel Art",
  MINIMALIST_CLEAN = "Minimalist / Clean",
  GRUNGY_URBAN = " grungy / Urban",
  FANTASY_EPIC = "Fantasy / Epic",
  SCI_FI_FUTURISTIC = "Sci-Fi / Futuristic",
  MODERN_SLEEK = "Modern & Sleek Ad",
  WARM_FRIENDLY = "Warm & Friendly Ad",
  ENERGETIC_YOUTHFUL = "Energetic & Youthful Ad",
  LUXURIOUS_ELEGANT = "Luxurious & Elegant Ad",
  HUMOROUS_QUIRKY = "Humorous & Quirky Ad",
  INFORMATIVE_DIRECT = "Informative & Direct Ad",
}

export enum VoiceGender {
  MALE = "Male",
  FEMALE = "Female",
  DUET = "Duet",
  ROBOTIC = "Robotic",
  CARTOON = "Cartoon",
  CHILD = "Child", 
  AGED = "Aged",   
  AUTO_DETECT_SCRIPT = "Auto (from script context)", 
  NONE = "None (Instrumental / No Voice)",
}

export enum VoiceEmotion { 
  NEUTRAL = "Neutral",
  HAPPY = "Happy",
  SAD = "Sad",
  ANGRY = "Angry",
  EXCITED = "Excited",
  CALM_SOOTHING = "Calm / Soothing",
  ROMANTIC = "Romantic",
  MOTIVATIONAL = "Motivational",
  ENERGETIC = "Energetic",
  SUSPENSEFUL = "Suspenseful",
  INSPIRATIONAL = "Inspirational",
  CINEMATIC_NARRATION = "Cinematic Narration",
  DIALOGUE = "Dialogue (Character)",
  INNER_THOUGHT = "Inner Thought",
  ANNOUNCEMENT = "Announcement",
}

export enum VocalStyle {
  SOFT = "Soft",
  BOLD = "Bold",
  ECHOED = "Echoed",
  WHISPERED = "Whispered",
  GROWLED = "Growled",
  CLEAR_ARTICULATE = "Clear & Articulate", 
  DYNAMIC_EXPRESSIVE = "Dynamic & Expressive", 
}

export enum SongStructure {
  POP_DEFAULT = "Verse-Chorus-Verse-Chorus-Bridge-Chorus",
  VERSE_CHORUS = "Verse-Chorus",
  CUSTOM = "Custom (Advanced)",
  JINGLE = "Jingle (Short & Catchy)",
  INSTRUMENTAL_WITH_SECTIONS = "Instrumental (with sections)", 
}

export enum MusicGenre {
  POP = "Pop",
  ROCK = "Rock",
  HIPHOP = "Hip Hop",
  ELECTRONIC_EDM = "Electronic / EDM",
  LOFI = "Lo-fi",
  ACOUSTIC_FOLK = "Acoustic / Folk",
  CINEMATIC_ORCHESTRAL = "Cinematic / Orchestral Score",
  JAZZ_BLUES = "Jazz / Blues",
  AMBIENT_CHILL = "Ambient / Chillout",
  FUNK_SOUL = "Funk / Soul",
  WORLD_MUSIC = "World Music",
  NONE = "None (No Music)",
}

export interface VideoPlatformPreset {
  id: string; 
  label: string; 
  ratio: VideoRatio;
  resolution: string;
}

export interface StyleSettingsData {
  videoRatio: VideoRatio;
  videoStyle: VideoStyle;
  voiceoverLanguage: string;
  voiceoverStyle: string;
  noVoiceover: boolean;
}

export interface SongStyleSettingsData {
  voiceGender: VoiceGender;
  voiceEmotion: VoiceEmotion;
  voiceLanguage: string;
  vocalStyle: VocalStyle;
  songStructure: SongStructure;
  customStructureDetails?: string;
  tempoBPM: number;
  keySignature: string;
  musicGenre: MusicGenre;
  introFade: boolean;
  outroFade: boolean;
}

// Form Data Interfaces
export interface ReelsCreatorFormData {
  script: string;
  template: string;
  brandColors?: string;
  logoFile: File | null;
  addCaptions: boolean;
}

export interface IdeaToScriptFormData {
  idea: string;
  tone: string;
  language: string;
  duration: number; 
}

export interface EnhanceVideoFormData {
  videoFile: File | null;
}

export interface PdfToScriptFormData {
  pdfFile: File | null;
  imageFile: File | null; 
}

export interface TextToSongFormData {
  lyrics: string;
  mood: string;
  language: string;
  aiLyricEnhancement: boolean;
}

export interface TextToPromptFormData {
  inputText: string;
  targetPromptLanguage: string;
}

export interface TextToImageFormData {
  prompt: string;
  aspectRatio: string;
  seed?: number;
  numVariations: number;
  stylePreset?: string;
}

export interface ImageToAiImageFormData {
  inputImageFile: File | null;
  prompt: string;
  aspectRatio: string;
  seed?: number;
  numVariations: number;
  stylePreset?: string;
}

export interface PixelArtGeneratorFormData {
  prompt: string;
  pixelStyle: string;
  resolution: string; // e.g., "32x32", "64x64"
  numVariations: number;
  seed?: number;
}

export interface SocialMediaTemplateFormData {
  logoFile: File | null; 
  posterFile: File | null;
  platform: string; // ID of the selected platform (e.g., 'instagram_post_1_1')
  labelType: string;
  visualStyle: string;
  customDate?: string; // New field for custom date/time
  customDetailPrompt?: string;
}

export interface ImageToPromptFormData {
  imageFile: File | null;
  targetPromptLanguage: string;
}

export interface AiPromptReverserTranslatorFormData {
  imageFile: File | null;
  targetIndianLanguage: string;
}

export interface VoiceStyleSyncFormData {
  voiceSampleFile: File | null;
  videoScript: string;
  targetLanguage: string;
  customVoiceStylePrompt: string;
  generateConceptImage: boolean;
}

export interface AiAgeMorphFormData {
  inputImageFile: File | null;
  targetAge: string;
  gender: string;
  photoStyle: string;
}

export interface ContentAnalyzerFormData {
  textToAnalyze: string;
  analysisType: string;
  specificInstructions?: string;
}

export interface AvengersAvatarFormData {
  inputImageFile: File | null;
  gender: string;
  superheroStyle: string;
  pose?: string;
  background?: string;
}

export interface AiProductAdFormData {
  productName: string;
  productCategory: string;
  keyFeaturesBenefits: string;
  targetAudience: string;
  adStyle: VideoStyle | string; 
  adDuration: string;
  productImageFile: File | null;
}

export interface PresentationSlideData {
  slideNumber: number;
  title: string;
  content: string;
  speakerNotes: string;
  conceptImageUrl?: string; 
}

export interface AiPresentationAssistantFormData {
  presentationTopic: string;
  keyThemesOutline: string;
  targetAudience: string;
  presentationStyle: string;
  numCoreSlides: number;
}

export interface AiBlogPostWriterFormData {
  blogTopic: string;
  keyPointsOutline?: string;
  targetKeywords?: string;
  tone: string;
  targetAudience: string;
  desiredLength: string;
  language: string;
  generateFeaturedImage: boolean;
}

// TextToVideoGenerator Types (formerly PromptToVideoGenerator)
export interface TextToVideoFormData {
  textPrompt: string;
  voicePromptTranscript?: string; 
  imagePromptFile: File | null; 
  emotionMood: VoiceEmotion; 
  numScenes?: number; 
  sceneDescriptions?: string; 
  
  applyLUTsColorGrading?: boolean;
  generateSubtitles?: boolean;
  subtitleLanguage?: string; 
  sceneScriptingWithCharacters?: string; 
  alignScriptToScene?: boolean; 
  motionSpeed?: string; 
  fps?: string;         
  aiActorFaceCustomization?: string; 
  useGreenScreenVirtualStudio?: boolean;

  // Music Generation Settings
  musicEnabled: boolean;
  musicGenre: MusicGenre;
  musicMood?: VoiceEmotion | string; 
  musicPrompt?: string; 
}

export interface TextToVideoVoiceoverSettings {
  language: string;
  speakerStyle: VoiceGender | string; 
  tone: VoiceEmotion;
  scriptForVoiceover?: string;
}
export interface TextToVideoMusicSettings {
  genre: MusicGenre;
  mood?: VoiceEmotion; 
  customInstructions?: string; 
}
export interface TextToVideoAudioSettings {
  voiceoverEnabled: boolean;
  voiceoverSettings?: TextToVideoVoiceoverSettings;
  musicEnabled: boolean;
  musicSettings?: TextToVideoMusicSettings;
  backgroundAmbianceEnabled: boolean;
  backgroundAmbianceType?: string; 
}

export interface VideoSettingsData {
  platformPresetId: string; 
  videoRatioOverride?: VideoRatio; 
  customArtStyle: VideoStyle | string; 
  cameraAngles?: string; 
  transitions?: string;  
  audioSettings: TextToVideoAudioSettings;
}

// Generation Result
export interface GroundingChunk {
  web?: { uri: string; title: string };
  retrievedContext?: { uri: string; title: string };
}

export type GeminiMessageContent =
  | string
  | ({
      parts: ({ text: string } | { inline_data: { mime_type: string; data: string } })[];
    } & { role?: string });


export interface GenerationResult {
  type: 'script' | 'video' | 'song' | 'aiGeneratedImage' | 'enhancementSuggestions' | 'prompt' | 'narrationPackage' | 'contentAnalysisReport' | 'presentationPackage' | 'blogPostPackage';
  title: string;
  description?: string;
  url: string; // Could be data URL for text/audio, or actual URL for video/image
  hashtags?: string[];
  scriptContent?: string; // For scripts
  storyboard?: string; // For video concepts / actual video storyboard
  albumArtUrl?: string; // For songs
  sourcePrompt?: string; // For AI images, to allow re-generation or PNG download
  voiceStylePrompt?: string; // For narration package
  originalScript?: string; // For narration package
  translatedScript?: string; // For narration package
  conceptImageUrl?: string; // For narration package, or individual presentation slides
  analysisContent?: string; // For content analyzer
  presentationPackage?: {
    presentationTitle: string;
    slides: PresentationSlideData[];
  };
  blogPostPackage?: {
    title: string;
    content: string; // HTML or Markdown
    featuredImageUrl?: string;
    seoKeywords?: string[];
    category?: string;
  };
  videoStyle?: VideoStyle | string; // For product ad video / prompt to video
  videoRatio?: VideoRatio | string; // For product ad video / prompt to video
  videoSettingsUsed?: VideoSettingsData; // For Text-to-Video Generator
  groundingChunks?: GroundingChunk[]; // For results using Google Search grounding
  assignedCharacters?: CharacterProfile[]; // Cast locked into this project
  sceneAssignments?: SceneCharacterAssignment[]; // Scene-by-scene avatar & voice mapping
}

export interface SceneDialogueLine {
  id: string;
  characterId: string;
  text: string;
}

export interface SceneCharacterAssignment {
  id: string;
  sceneNumber: number;
  sceneLabel: string;
  characterIds: string[];
  note?: string;
  dialogueLines?: SceneDialogueLine[];
}

export interface AudioTranscribeFormData {
  audioFile: File | null;
  recordedAudioBase64?: string | null;
  recordedAudioLabel?: string;
  instructions?: string;
}

export type CharacterVoiceName = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';

export type CharacterDeliveryStyle = 'default' | 'warm' | 'energetic' | 'calm' | 'news' | 'dramatic';

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  archetype: string;
  appearance: string;
  wardrobe: string;
  voiceStyle: string;
  preferredVoice: CharacterVoiceName;
  deliveryStyle?: CharacterDeliveryStyle;
  personality: string;
  catchphrase?: string;
  defaultLanguage: string;
  accentColor: string;
  avatarUrl?: string;
  avatarPresetId?: string;
  isCustom?: boolean;
}

export interface CharacterStudioFormData {
  activeCharacterId: string | null;
  sceneIdea: string;
  outputFocus: 'Full Character Bible' | 'Dialogue Samples' | 'Visual Prompt Sheet' | 'Voiceover Direction';
}

export interface SavedProject {
  id: string;
  title: string;
  inputType: InputType;
  snippet: string;
  createdAt: number;
  updatedAt: number;
  pinned?: boolean;
  result: GenerationResult;
}

// For SpeechRecognition API
interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}
interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}
export interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
  interpretation?: any;
  emma?: any;
}
interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}
export interface SpeechRecognitionStatic {
  new (): SpeechRecognition;
}
export interface SpeechRecognition extends EventTarget {
  grammars: any; // SpeechGrammarList
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  serviceURI: string;

  start(): void;
  stop(): void;
  abort(): void;

  onaudiostart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onsoundstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onspeechstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onspeechend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onsoundend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onaudioend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  onnomatch: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null;
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
}

export interface SpeechRecognitionErrorEvent extends Event {
  error: string; // Represents a SpeechRecognitionErrorCode
  message: string;
}

declare global {
  interface Window {
    SpeechRecognition: SpeechRecognitionStatic;
    webkitSpeechRecognition: SpeechRecognitionStatic;
  }
}
