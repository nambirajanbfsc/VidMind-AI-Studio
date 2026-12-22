
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { 
    InputType, VideoRatio, VideoStyle, IdeaToScriptFormData, 
    StyleSettingsData, EnhanceVideoFormData, PdfToScriptFormData, 
    TextToSongFormData, SongStyleSettingsData, GenerationResult, 
    TextToPromptFormData, TextToImageFormData, ImageToAiImageFormData, 
    ImageToPromptFormData, AiPromptReverserTranslatorFormData, VoiceStyleSyncFormData,
    AiAgeMorphFormData, PixelArtGeneratorFormData, SocialMediaTemplateFormData, 
    ContentAnalyzerFormData, AvengersAvatarFormData, AiProductAdFormData, AiPresentationAssistantFormData,
    AiBlogPostWriterFormData, 
    PresentationSlideData,
    TextToVideoFormData, VideoSettingsData, VoiceEmotion, MusicGenre, 
    SpeechRecognition, SpeechRecognitionEvent, SpeechRecognitionErrorEvent,
    ReelsCreatorFormData, AudioTranscribeFormData, SavedProject, CharacterProfile, CharacterStudioFormData, SceneCharacterAssignment
} from '../types';
import { 
    INPUT_TYPE_OPTIONS, TONE_OPTIONS, LANGUAGE_OPTIONS, DURATION_OPTIONS, 
    VIDEO_RATIO_OPTIONS, VIDEO_STYLE_OPTIONS, VOICEOVER_LANGUAGES, VOICEOVER_STYLES, 
    GENERATION_STEPS_MAPPING, 
    DEFAULT_SONG_STYLE_SETTINGS, SONG_MOOD_OPTIONS, 
    INDIAN_LANGUAGE_OPTIONS, DEFAULT_VOICE_STYLE_PROMPT,
    TARGET_AGE_OPTIONS, GENDER_OPTIONS, PHOTO_STYLE_OPTIONS, ANALYSIS_TYPE_OPTIONS,
    ASPECT_RATIO_OPTIONS_IMAGEN, IMAGE_STYLE_PRESET_OPTIONS, NUM_VARIATIONS_OPTIONS_IMAGEN,
    PIXEL_ART_RESOLUTION_OPTIONS, PIXEL_ART_STYLE_OPTIONS, 
    SOCIAL_MEDIA_TEMPLATE_PLATFORM_OPTIONS, SOCIAL_MEDIA_TEMPLATE_LABEL_OPTIONS, SOCIAL_MEDIA_TEMPLATE_VISUAL_STYLE_OPTIONS, 
    AVATAR_GENDER_OPTIONS, SUPERHERO_STYLE_OPTIONS, AVATAR_POSE_OPTIONS, AVATAR_BACKGROUND_OPTIONS,
    PRODUCT_CATEGORY_OPTIONS, TARGET_AUDIENCE_OPTIONS, AD_STYLE_OPTIONS, AD_DURATION_OPTIONS,
    PRESENTATION_AUDIENCE_OPTIONS, PRESENTATION_STYLE_OPTIONS, NUM_CORE_SLIDES_OPTIONS,
    BLOG_LENGTH_OPTIONS, ALL_CONTENT_LANGUAGES, 
    VIDEO_PLATFORM_PRESETS, AI_VOICEOVER_SPEAKER_STYLES, AI_VOICEOVER_TONES, AI_MUSIC_GENRES, AI_BACKGROUND_AMBIANCE_TYPES, CUSTOM_ART_STYLE_OPTIONS,
    AI_CAMERA_ANGLES_SUGGESTIONS, AI_TRANSITIONS_SUGGESTIONS, AI_MOTION_SPEED_OPTIONS, AI_FPS_OPTIONS, AI_ACTOR_FACE_CUSTOMIZATION_OPTIONS,
    REELS_TEMPLATE_OPTIONS
} from '../constants';
import InputSelector from './InputSelector';
import IdeaToScriptForm from './ContentProviderForms/IdeaToScriptForm';
import EnhanceVideoForm from './ContentProviderForms/EnhanceVideoForm';
import PdfToScriptForm from './ContentProviderForms/PdfToScriptForm';
import TextToSongForm from './ContentProviderForms/TextToSongForm'; 
import TextToPromptForm from './ContentProviderForms/TextToPromptForm';
import TextToImageForm from './ContentProviderForms/TextToImageForm';
import ImageToPromptForm from './ContentProviderForms/ImageToPromptForm'; 
import ImageToAiImageForm from './ContentProviderForms/ImageToAiImageForm';
import PixelArtGeneratorForm from './ContentProviderForms/PixelArtGeneratorForm'; 
import SocialMediaTemplateForm from './ContentProviderForms/SocialMediaTemplateForm'; 
import AiPromptReverserTranslatorForm from './ContentProviderForms/AiPromptReverserTranslatorForm';
import VoiceStyleSyncForm from './ContentProviderForms/VoiceStyleSyncForm';
import AiAgeMorphForm from './ContentProviderForms/AiAgeMorphForm'; 
import ContentAnalyzerForm from './ContentProviderForms/ContentAnalyzerForm'; 
import AvengersAvatarForm from './ContentProviderForms/AvengersAvatarForm'; 
import AiProductAdForm from './ContentProviderForms/AiProductAdForm'; 
import AiPresentationAssistantForm from './ContentProviderForms/AiPresentationAssistantForm';
import AiBlogPostWriterForm from './ContentProviderForms/AiBlogPostWriterForm'; 
import PromptToVideoForm from './ContentProviderForms/PromptToVideoForm'; 
import ReelsCreatorForm from './ContentProviderForms/ReelsCreatorForm';
import AudioTranscribeForm from './ContentProviderForms/AudioTranscribeForm';
import CharacterStudioForm from './ContentProviderForms/CharacterStudioForm';
import CharacterPicker from './CharacterPicker';
import SongStyleDefiner from './SongStyleDefiner'; 
import StyleDefiner from './StyleDefiner';
import VideoStyleDefiner from './VideoStyleDefiner'; 
import PreviewArea from './PreviewArea';
import EditingPreviewScreen from './EditingPreviewScreen'; 
import ExportModal from './ExportModal'; 
import { generateTextContent, generateAiImage, generateImageModification, parseJsonResponse, generateFacialDescription, constructAvengersImagenPrompt, transcribeAudio } from '../services/aiService';
import { saveProject } from '../services/projectStorage';
import {
  buildCharacterPromptBlock,
  createDefaultSceneAssignments,
  deleteCharacter,
  duplicateCharacter,
  getCharacters,
  importCharactersFromJson,
  languageToVoiceCode,
  resetCharactersToDefaults,
  saveCharacter,
} from '../services/characterStorage';
import { SparklesIcon } from './icons';


// Helper to read file as base64
const readFileAsBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};


const CreationWorkflow: React.FC = () => {
  const location = useLocation();
  const [selectedInputType, setSelectedInputType] = useState<InputType>(InputType.IDEA_TO_SCRIPT);
  const [currentProjectId, setCurrentProjectId] = useState<string | undefined>(undefined);
  
  // Form data states
  const initialReelsCreatorFormData: ReelsCreatorFormData = {
    script: '',
    template: REELS_TEMPLATE_OPTIONS[0],
    brandColors: '',
    logoFile: null,
    addCaptions: true,
  };
  const initialIdeaFormData: IdeaToScriptFormData = { idea: '', tone: TONE_OPTIONS[0], language: ALL_CONTENT_LANGUAGES[0], duration: DURATION_OPTIONS[0].value };
  const initialTextToImageFormData: TextToImageFormData = {
    prompt: '',
    aspectRatio: ASPECT_RATIO_OPTIONS_IMAGEN[0].id,
    seed: undefined,
    numVariations: NUM_VARIATIONS_OPTIONS_IMAGEN[0].value,
    stylePreset: IMAGE_STYLE_PRESET_OPTIONS[0],
  };
  const initialImageToAiImageFormData: ImageToAiImageFormData = { 
    inputImageFile: null, 
    prompt: '',
    aspectRatio: ASPECT_RATIO_OPTIONS_IMAGEN[0].id,
    seed: undefined,
    numVariations: NUM_VARIATIONS_OPTIONS_IMAGEN[0].value,
    stylePreset: IMAGE_STYLE_PRESET_OPTIONS[0],
  };
  const initialPixelArtGeneratorFormData: PixelArtGeneratorFormData = { 
    prompt: '',
    pixelStyle: PIXEL_ART_STYLE_OPTIONS[0],
    resolution: PIXEL_ART_RESOLUTION_OPTIONS[1].id, 
    numVariations: NUM_VARIATIONS_OPTIONS_IMAGEN[0].value,
    seed: undefined,
  };
  const initialSocialMediaTemplateFormData: SocialMediaTemplateFormData = { 
    logoFile: null,
    posterFile: null,
    platform: SOCIAL_MEDIA_TEMPLATE_PLATFORM_OPTIONS[0].id,
    labelType: SOCIAL_MEDIA_TEMPLATE_LABEL_OPTIONS[0],
    visualStyle: SOCIAL_MEDIA_TEMPLATE_VISUAL_STYLE_OPTIONS[0],
    customDate: '', 
    customDetailPrompt: '',
  };
  const initialAvengersAvatarFormData: AvengersAvatarFormData = { 
    inputImageFile: null,
    gender: AVATAR_GENDER_OPTIONS[0],
    superheroStyle: SUPERHERO_STYLE_OPTIONS[0],
    pose: AVATAR_POSE_OPTIONS[0],
    background: AVATAR_BACKGROUND_OPTIONS[0],
  };
  const initialAiProductAdFormData: AiProductAdFormData = { 
    productName: '',
    productCategory: PRODUCT_CATEGORY_OPTIONS[0],
    keyFeaturesBenefits: '',
    targetAudience: TARGET_AUDIENCE_OPTIONS[0],
    adStyle: AD_STYLE_OPTIONS[0],
    adDuration: AD_DURATION_OPTIONS[0].value,
    productImageFile: null,
  };
  const initialAiPresentationAssistantFormData: AiPresentationAssistantFormData = {
    presentationTopic: '',
    keyThemesOutline: '',
    targetAudience: PRESENTATION_AUDIENCE_OPTIONS[0],
    presentationStyle: PRESENTATION_STYLE_OPTIONS[0],
    numCoreSlides: NUM_CORE_SLIDES_OPTIONS[1].value, 
  };
  const initialAiBlogPostWriterFormData: AiBlogPostWriterFormData = { 
    blogTopic: '',
    keyPointsOutline: '',
    targetKeywords: '',
    tone: TONE_OPTIONS[0],
    targetAudience: TARGET_AUDIENCE_OPTIONS[0],
    desiredLength: BLOG_LENGTH_OPTIONS[1].value, 
    language: ALL_CONTENT_LANGUAGES[0], 
    generateFeaturedImage: false,
  };
  const initialEnhanceVideoFormData: EnhanceVideoFormData = { videoFile: null };
  const initialPdfFormData: PdfToScriptFormData = { pdfFile: null, imageFile: null }; 
  const initialTextToSongFormData: TextToSongFormData = { 
    lyrics: '', 
    mood: SONG_MOOD_OPTIONS[0], 
    language: ALL_CONTENT_LANGUAGES[0],
    aiLyricEnhancement: false 
  };
  const initialTextToPromptFormData: TextToPromptFormData = {
    inputText: '',
    targetPromptLanguage: ALL_CONTENT_LANGUAGES[0],
  };
  const initialImageToPromptFormData: ImageToPromptFormData = { 
    imageFile: null,
    targetPromptLanguage: ALL_CONTENT_LANGUAGES[0],
  };
  const initialAiPromptReverserTranslatorFormData: AiPromptReverserTranslatorFormData = {
    imageFile: null,
    targetIndianLanguage: INDIAN_LANGUAGE_OPTIONS[0],
  };
  const initialVoiceStyleSyncFormData: VoiceStyleSyncFormData = {
    voiceSampleFile: null,
    videoScript: '',
    targetLanguage: INDIAN_LANGUAGE_OPTIONS[0],
    customVoiceStylePrompt: '',
    generateConceptImage: false,
  };
  const initialAiAgeMorphFormData: AiAgeMorphFormData = {
    inputImageFile: null,
    targetAge: TARGET_AGE_OPTIONS[2], 
    gender: GENDER_OPTIONS[0], 
    photoStyle: PHOTO_STYLE_OPTIONS[0], 
  };
  const initialContentAnalyzerFormData: ContentAnalyzerFormData = { 
    textToAnalyze: '',
    analysisType: ANALYSIS_TYPE_OPTIONS[0],
    specificInstructions: '',
  };
  const initialAudioTranscribeFormData: AudioTranscribeFormData = {
    audioFile: null,
    recordedAudioBase64: null,
    recordedAudioLabel: undefined,
    instructions: '',
  };
  
  const initialTextToVideoFormData: TextToVideoFormData = { 
    textPrompt: '',
    voicePromptTranscript: '',
    imagePromptFile: null,
    emotionMood: VoiceEmotion.NEUTRAL,
    numScenes: undefined,
    sceneDescriptions: '',
    applyLUTsColorGrading: false,
    generateSubtitles: false,
    subtitleLanguage: ALL_CONTENT_LANGUAGES[0],
    sceneScriptingWithCharacters: '',
    alignScriptToScene: false,
    motionSpeed: AI_MOTION_SPEED_OPTIONS[0],
    fps: AI_FPS_OPTIONS[1], 
    aiActorFaceCustomization: AI_ACTOR_FACE_CUSTOMIZATION_OPTIONS[0],
    useGreenScreenVirtualStudio: false,
    
    // Music settings initialized
    musicEnabled: true,
    musicGenre: MusicGenre.CINEMATIC_ORCHESTRAL,
    musicMood: VoiceEmotion.NEUTRAL,
    musicPrompt: '',
  };

  const initialVideoSettingsData: VideoSettingsData = {
    platformPresetId: VIDEO_PLATFORM_PRESETS[1].id, 
    customArtStyle: VideoStyle.CINEMATIC,
    cameraAngles: AI_CAMERA_ANGLES_SUGGESTIONS[0],
    transitions: AI_TRANSITIONS_SUGGESTIONS[0],
    audioSettings: {
      voiceoverEnabled: true,
      voiceoverSettings: {
        language: ALL_CONTENT_LANGUAGES[0],
        speakerStyle: AI_VOICEOVER_SPEAKER_STYLES[1], 
        tone: VoiceEmotion.NEUTRAL,
        scriptForVoiceover: '',
      },
      musicEnabled: true,
      musicSettings: {
        genre: MusicGenre.CINEMATIC_ORCHESTRAL,
        mood: VoiceEmotion.NEUTRAL,
        customInstructions: '',
      },
      backgroundAmbianceEnabled: false,
      backgroundAmbianceType: AI_BACKGROUND_AMBIANCE_TYPES[0], 
    },
  };


  const [reelsCreatorFormData, setReelsCreatorFormData] = useState<ReelsCreatorFormData>(initialReelsCreatorFormData);
  const [ideaFormData, setIdeaFormData] = useState<IdeaToScriptFormData>(initialIdeaFormData);
  const [textToImageFormData, setTextToImageFormData] = useState<TextToImageFormData>(initialTextToImageFormData);
  const [imageToAiImageFormData, setImageToAiImageFormData] = useState<ImageToAiImageFormData>(initialImageToAiImageFormData);
  const [pixelArtGeneratorFormData, setPixelArtGeneratorFormData] = useState<PixelArtGeneratorFormData>(initialPixelArtGeneratorFormData); 
  const [socialMediaTemplateFormData, setSocialMediaTemplateFormData] = useState<SocialMediaTemplateFormData>(initialSocialMediaTemplateFormData); 
  const [avengersAvatarFormData, setAvengersAvatarFormData] = useState<AvengersAvatarFormData>(initialAvengersAvatarFormData); 
  const [aiProductAdFormData, setAiProductAdFormData] = useState<AiProductAdFormData>(initialAiProductAdFormData); 
  const [aiPresentationAssistantFormData, setAiPresentationAssistantFormData] = useState<AiPresentationAssistantFormData>(initialAiPresentationAssistantFormData);
  const [aiBlogPostWriterFormData, setAiBlogPostWriterFormData] = useState<AiBlogPostWriterFormData>(initialAiBlogPostWriterFormData); 
  const [enhanceVideoFormData, setEnhanceVideoFormData] = useState<EnhanceVideoFormData>(initialEnhanceVideoFormData);
  const [pdfFormData, setPdfFormData] = useState<PdfToScriptFormData>(initialPdfFormData);
  const [textToSongFormData, setTextToSongFormData] = useState<TextToSongFormData>(initialTextToSongFormData);
  const [textToPromptFormData, setTextToPromptFormData] = useState<TextToPromptFormData>(initialTextToPromptFormData);
  const [imageToPromptFormData, setImageToPromptFormData] = useState<ImageToPromptFormData>(initialImageToPromptFormData);
  const [aiPromptReverserTranslatorFormData, setAiPromptReverserTranslatorFormData] = useState<AiPromptReverserTranslatorFormData>(initialAiPromptReverserTranslatorFormData);
  const [voiceStyleSyncFormData, setVoiceStyleSyncFormData] = useState<VoiceStyleSyncFormData>(initialVoiceStyleSyncFormData);
  const [aiAgeMorphFormData, setAiAgeMorphFormData] = useState<AiAgeMorphFormData>(initialAiAgeMorphFormData);
  const [contentAnalyzerFormData, setContentAnalyzerFormData] = useState<ContentAnalyzerFormData>(initialContentAnalyzerFormData);
  const [audioTranscribeFormData, setAudioTranscribeFormData] = useState<AudioTranscribeFormData>(initialAudioTranscribeFormData);
  const [characters, setCharacters] = useState<CharacterProfile[]>(() => getCharacters());
  const [selectedCharacterIds, setSelectedCharacterIds] = useState<string[]>([]);
  const [sceneAssignments, setSceneAssignments] = useState<SceneCharacterAssignment[]>(() =>
    createDefaultSceneAssignments(3)
  );
  const [autoApplyVoice, setAutoApplyVoice] = useState(true);
  const [characterStudioFormData, setCharacterStudioFormData] = useState<CharacterStudioFormData>(() => ({
    activeCharacterId: getCharacters()[0]?.id || null,
    sceneIdea: '',
    outputFocus: 'Full Character Bible',
  }));
  const [textToVideoFormData, setTextToVideoFormData] = useState<TextToVideoFormData>(initialTextToVideoFormData); 
  const [videoSettings, setVideoSettings] = useState<VideoSettingsData>(initialVideoSettingsData);


  const [styleSettings, setStyleSettings] = useState<StyleSettingsData>({ 
    videoRatio: VideoRatio.SIXTEEN_NINE,
    videoStyle: VideoStyle.CINEMATIC,
    voiceoverLanguage: VOICEOVER_LANGUAGES[0],
    voiceoverStyle: VOICEOVER_STYLES[0],
    noVoiceover: false,
  });
  const [songStyleSettings, setSongStyleSettings] = useState<SongStyleSettingsData>(DEFAULT_SONG_STYLE_SETTINGS);


  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0); 
  const [generationMessage, setGenerationMessage] = useState('');
  const [generatedItem, setGeneratedItem] = useState<GenerationResult | null>(null);
  const [storyboardText, setStoryboardText] = useState<string | null>(null); 
  const [conceptImageUrl, setConceptImageUrl] = useState<string | null>(null); 
  const [showExportModal, setShowExportModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);


  const resetGenerationState = useCallback(() => {
    setIsGenerating(false);
    setGenerationProgress(0);
    setGenerationMessage('');
    setStoryboardText(null);
    setConceptImageUrl(null);
    setError(null);
  }, []);

  useEffect(() => {
    const state = location.state as {
      savedProject?: SavedProject;
      initialTool?: InputType;
      initialCharacterId?: string;
    } | null;
    if (state?.savedProject) {
      const proj = state.savedProject;
      setSelectedInputType(proj.inputType);
      setGeneratedItem(proj.result);
      setCurrentProjectId(proj.id);
      setStoryboardText(proj.result.storyboard || proj.result.scriptContent || null);
      setConceptImageUrl(proj.result.conceptImageUrl || proj.result.albumArtUrl || null);
      if (proj.result.assignedCharacters?.length) {
        setSelectedCharacterIds(proj.result.assignedCharacters.map((c) => c.id));
      }
      if (proj.result.sceneAssignments?.length) {
        setSceneAssignments(proj.result.sceneAssignments);
      }
      setError(null);
    } else if (state?.initialTool) {
      setSelectedInputType(state.initialTool);
      setGeneratedItem(null);
      setCurrentProjectId(undefined);
      if (state.initialCharacterId) {
        setSelectedCharacterIds([state.initialCharacterId]);
        setSceneAssignments(createDefaultSceneAssignments(3, [state.initialCharacterId]));
      }
      resetGenerationState();
    }
  }, [location.state, resetGenerationState]);

  useEffect(() => {
    if (!autoApplyVoice || selectedCharacterIds.length === 0) return;
    const primary = characters.find((c) => c.id === selectedCharacterIds[0]);
    if (!primary) return;
    if (VOICEOVER_LANGUAGES.includes(primary.defaultLanguage)) {
      setStyleSettings((prev) =>
        prev.voiceoverLanguage === primary.defaultLanguage
          ? prev
          : { ...prev, voiceoverLanguage: primary.defaultLanguage }
      );
      setVideoSettings((prev) =>
        prev.audioSettings.voiceoverSettings &&
        prev.audioSettings.voiceoverSettings.language !== primary.defaultLanguage
          ? {
              ...prev,
              audioSettings: {
                ...prev.audioSettings,
                voiceoverSettings: {
                  ...prev.audioSettings.voiceoverSettings,
                  language: primary.defaultLanguage,
                },
              },
            }
          : prev
      );
    }
  }, [autoApplyVoice, selectedCharacterIds, characters]);

  const resetAllForms = () => {
    setReelsCreatorFormData(initialReelsCreatorFormData);
    setIdeaFormData(initialIdeaFormData);
    setTextToImageFormData(initialTextToImageFormData);
    setImageToAiImageFormData(initialImageToAiImageFormData);
    setPixelArtGeneratorFormData(initialPixelArtGeneratorFormData); 
    setSocialMediaTemplateFormData(initialSocialMediaTemplateFormData); 
    setAvengersAvatarFormData(initialAvengersAvatarFormData);
    setAiProductAdFormData(initialAiProductAdFormData);
    setAiPresentationAssistantFormData(initialAiPresentationAssistantFormData);
    setAiBlogPostWriterFormData(initialAiBlogPostWriterFormData);
    setEnhanceVideoFormData(initialEnhanceVideoFormData);
    setPdfFormData(initialPdfFormData);
    setTextToSongFormData(initialTextToSongFormData);
    setTextToPromptFormData(initialTextToPromptFormData);
    setImageToPromptFormData(initialImageToPromptFormData);
    setAiPromptReverserTranslatorFormData(initialAiPromptReverserTranslatorFormData);
    setVoiceStyleSyncFormData(initialVoiceStyleSyncFormData);
    setAiAgeMorphFormData(initialAiAgeMorphFormData);
    setContentAnalyzerFormData(initialContentAnalyzerFormData);
    setAudioTranscribeFormData(initialAudioTranscribeFormData);
    setTextToVideoFormData(initialTextToVideoFormData);
    setCurrentProjectId(undefined);
    setVideoSettings(initialVideoSettingsData);
    setStyleSettings({ 
      videoRatio: VideoRatio.SIXTEEN_NINE,
      videoStyle: VideoStyle.CINEMATIC,
      voiceoverLanguage: VOICEOVER_LANGUAGES[0],
      voiceoverStyle: VOICEOVER_STYLES[0],
      noVoiceover: false,
    });
    setSongStyleSettings(DEFAULT_SONG_STYLE_SETTINGS);
  };


  const handleUpdateGeneratedItem = useCallback((updated: GenerationResult) => {
    setGeneratedItem(updated);
    const saved = saveProject(selectedInputType, updated, currentProjectId);
    setCurrentProjectId(saved.id);
  }, [selectedInputType, currentProjectId]);

  const handleRepurpose = useCallback((targetTool: InputType, text: string, title?: string) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    resetGenerationState();
    setGeneratedItem(null);
    setCurrentProjectId(undefined);
    setSelectedInputType(targetTool);
    const shortTitle = title?.trim() || cleaned.slice(0, 80);

    switch (targetTool) {
      case InputType.REELS_CREATOR:
        setReelsCreatorFormData((prev) => ({ ...prev, script: cleaned }));
        setVideoSettings((prev) => ({ ...prev, platformPresetId: 'instagram_reel' }));
        break;
      case InputType.TEXT_TO_VIDEO_GENERATOR:
        setTextToVideoFormData((prev) => ({ ...prev, textPrompt: cleaned.slice(0, 2000) }));
        break;
      case InputType.IDEA_TO_SCRIPT:
        setIdeaFormData((prev) => ({ ...prev, idea: cleaned.slice(0, 2000) }));
        break;
      case InputType.AI_PRESENTATION_ASSISTANT:
        setAiPresentationAssistantFormData((prev) => ({
          ...prev,
          presentationTopic: shortTitle.slice(0, 120),
          keyThemesOutline: cleaned.slice(0, 2500),
        }));
        break;
      case InputType.AI_BLOG_POST_WRITER:
        setAiBlogPostWriterFormData((prev) => ({
          ...prev,
          blogTopic: shortTitle.slice(0, 120),
          keyPointsOutline: cleaned.slice(0, 2500),
        }));
        break;
      case InputType.CONTENT_ANALYZER_RECOMMENDER:
        setContentAnalyzerFormData((prev) => ({ ...prev, textToAnalyze: cleaned }));
        break;
      case InputType.VOICE_STYLE_SYNC:
        setVoiceStyleSyncFormData((prev) => ({ ...prev, videoScript: cleaned }));
        break;
      default:
        break;
    }
  }, [resetGenerationState]);

  const handleInputTypeChange = useCallback((inputType: InputType) => {
    resetAllForms();
    resetGenerationState(); 
    setGeneratedItem(null);
    setSelectedInputType(inputType);
    if (inputType === InputType.REELS_CREATOR) {
      // Lock to a 9:16 preset for Reels
      setVideoSettings(prev => ({
        ...initialVideoSettingsData, // Reset to default video settings
        platformPresetId: 'instagram_reel',
      }));
    } else {
      setVideoSettings(initialVideoSettingsData);
    }
  }, [resetGenerationState]);

  useEffect(() => {
    if (selectedInputType === InputType.AI_PRODUCT_AD_CREATOR) {
        const adStyleAsVideoStyle = aiProductAdFormData.adStyle as VideoStyle;
        if (Object.values(VideoStyle).includes(adStyleAsVideoStyle)) {
             setStyleSettings(prev => ({...prev, videoStyle: adStyleAsVideoStyle }));
        } else {
            const knownAdStyle = AD_STYLE_OPTIONS.find(s => s === aiProductAdFormData.adStyle);
            if (knownAdStyle && Object.values(VideoStyle).includes(knownAdStyle as VideoStyle)) {
                 setStyleSettings(prev => ({...prev, videoStyle: knownAdStyle as VideoStyle }));
            } else {
                 setStyleSettings(prev => ({...prev, videoStyle: VideoStyle.CINEMATIC })); 
            }
        }
    }
  }, [aiProductAdFormData.adStyle, selectedInputType]);


  const handleGenerate = useCallback(async () => {
    resetGenerationState(); 
    setIsGenerating(true);
    setGeneratedItem(null); 
    
    let baseGenerationSteps = [...(GENERATION_STEPS_MAPPING[selectedInputType] || [])];
    let currentGenerationSteps = [...baseGenerationSteps]; 

    if (currentGenerationSteps.length === 0) { 
      setError(`Generation steps not defined for ${selectedInputType}`);
      setIsGenerating(false);
      return;
    }
    
    setGenerationMessage(currentGenerationSteps[0]); 
    
    let tempGeneratedItem: Partial<GenerationResult> = {};
    let constructedVideoPromptFromAdData: string | null = null;
    let avengerInternalPrompt: string | null = null;
    let mainPromptForVideoGenerator: string | null = null; 
    const selectedCharacters = characters.filter((c) => selectedCharacterIds.includes(c.id));
    const activeSceneAssignments = sceneAssignments.filter(
      (s) => s.characterIds.length > 0 || (s.dialogueLines && s.dialogueLines.some((l) => l.text.trim()))
    );
    const characterContextBlock = buildCharacterPromptBlock(
      selectedCharacters,
      activeSceneAssignments
    );

    try {
      for (let i = 0; i < currentGenerationSteps.length; i++) {
          setGenerationProgress(Math.round(((i + 1) / currentGenerationSteps.length) * 100));
          setGenerationMessage(currentGenerationSteps[i]);
          
          const delayDuration = [InputType.AI_PRODUCT_AD_CREATOR, InputType.AI_PRESENTATION_ASSISTANT, InputType.AI_BLOG_POST_WRITER, InputType.TEXT_TO_VIDEO_GENERATOR, InputType.REELS_CREATOR, InputType.PIXEL_ART_GENERATOR, InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR].includes(selectedInputType) ? 200 : 120;
          await new Promise(resolve => setTimeout(resolve, delayDuration));
          
          if (selectedInputType === InputType.CHARACTER_STUDIO && currentGenerationSteps[i].includes("Building character sheet")) {
            const activeChar =
              characters.find((c) => c.id === characterStudioFormData.activeCharacterId) ||
              characters[0];
            if (!activeChar) throw new Error('Please select or create a character first.');
            const sheetPrompt = `Create a thorough, production-ready ${characterStudioFormData.outputFocus} for the following character:
${buildCharacterPromptBlock([activeChar])}
${characterStudioFormData.sceneIdea.trim() ? `\nSpecific Scene / Context: ${characterStudioFormData.sceneIdea.trim()}` : ''}

Format with clear headings covering visual consistency cues, voice & pacing instructions, personality guardrails, sample lines/hooks, and camera framing recommendations.`;
            const sheet = await generateTextContent(
              sheetPrompt,
              'You are a creative director and character showrunner crafting reusable studio character guides.'
            );
            tempGeneratedItem = {
              type: 'script',
              url: `data:text/plain;charset=utf-8,${encodeURIComponent(sheet)}`,
              title: `Character Sheet: ${activeChar.name}`,
              scriptContent: sheet,
              hashtags: ['#CharacterStudio', `#${activeChar.name.replace(/\s+/g, '')}`],
            };
            setStoryboardText(sheet);
          } else if (selectedInputType === InputType.REELS_CREATOR) {
            if (currentGenerationSteps[i].includes("Generating cinematic video scenes")) {
                const { script, template, brandColors, logoFile, addCaptions } = reelsCreatorFormData;
                
                const reelPrompt = `Create a complete, production-ready 9:16 vertical Reel script and scene-by-scene storyboard (under 60 seconds).
Script/Concept: "${script}"
Template/Theme: ${template}
Visual Style: ${videoSettings.customArtStyle}
Voiceover: ${videoSettings.audioSettings.voiceoverEnabled && videoSettings.audioSettings.voiceoverSettings ? `${videoSettings.audioSettings.voiceoverSettings.speakerStyle}, ${videoSettings.audioSettings.voiceoverSettings.tone}, ${videoSettings.audioSettings.voiceoverSettings.language}` : 'None'}
Music Mood: ${videoSettings.audioSettings.musicEnabled && videoSettings.audioSettings.musicSettings ? `${videoSettings.audioSettings.musicSettings.genre}, ${videoSettings.audioSettings.musicSettings.mood}` : 'None'}
${brandColors ? `Brand Colors: ${brandColors}` : ''}
${logoFile ? `Brand Watermark Note: Incorporate logo placement concept.` : ''}
${addCaptions ? `Include timed on-screen caption cues.` : ''}${characterContextBlock}

Format with:
1. Hook (0-3s)
2. Scene-by-Scene Visual Directions, Camera Moves & Timing
3. Spoken Voiceover Script
4. Caption Overlay Text & Call to Action`;

                const storyboard = await generateTextContent(
                  reelPrompt,
                  "You are a viral short-form video director and scriptwriter. Create clear, punchy, ready-to-shoot 9:16 Reel storyboards."
                );
                mainPromptForVideoGenerator = storyboard;
                setStoryboardText(storyboard);
                
                tempGeneratedItem = { 
                    type: 'script', 
                    url: `data:text/plain;charset=utf-8,${encodeURIComponent(storyboard)}`, 
                    title: `Reel Storyboard: ${script.substring(0,30) || 'AI Reel'}`, 
                    scriptContent: storyboard,
                    storyboard, 
                    videoStyle: videoSettings.customArtStyle, 
                    videoRatio: VideoRatio.NINE_SIXTEEN,
                    videoSettingsUsed: videoSettings, 
                    hashtags: ["#AIReel", "#Storyboard", `#${template.replace(/\s+/g, '')}`] 
                };
            }
          } else if (selectedInputType === InputType.AUDIO_TRANSCRIBE && currentGenerationSteps[i].includes("Transcribing speech")) {
            let audioBase64 = audioTranscribeFormData.recordedAudioBase64 || null;
            let sourceLabel = audioTranscribeFormData.recordedAudioLabel || 'Recording';
            if (!audioBase64 && audioTranscribeFormData.audioFile) {
              if (audioTranscribeFormData.audioFile.size > 18 * 1024 * 1024) {
                throw new Error('Audio file exceeds the 18 MB upload limit. Please trim or compress the clip.');
              }
              audioBase64 = await readFileAsBase64(audioTranscribeFormData.audioFile);
              sourceLabel = audioTranscribeFormData.audioFile.name;
            }
            if (!audioBase64) {
              throw new Error('Please upload an audio file or record from your microphone first.');
            }
            const instructions = audioTranscribeFormData.instructions?.trim()
              ? `Transcribe this audio accurately. Additional instructions: ${audioTranscribeFormData.instructions.trim()}`
              : 'Transcribe this audio accurately with clean punctuation and paragraph breaks.';
            const transcript = await transcribeAudio(audioBase64, instructions);
            if (!transcript.trim()) {
              throw new Error('No speech was detected in the audio clip.');
            }
            tempGeneratedItem = {
              type: 'script',
              url: `data:text/plain;charset=utf-8,${encodeURIComponent(transcript)}`,
              title: `Transcript: ${sourceLabel}`,
              scriptContent: transcript,
              hashtags: ['#AudioTranscript', '#GeminiAudio'],
            };
            setStoryboardText(transcript);
          } else if (selectedInputType === InputType.IMAGE_TO_PROMPT && currentGenerationSteps[i].includes("Generating descriptive prompt")) {
            if (!imageToPromptFormData.imageFile) throw new Error("Image file is required for Image to Prompt.");
            const base64Image = await readFileAsBase64(imageToPromptFormData.imageFile);
            
            const geminiPrompt = `Analyze this image in detail and generate a descriptive text prompt in ${imageToPromptFormData.targetPromptLanguage}. This prompt should be suitable for use with an AI image generation model (like Imagen or Midjourney) to recreate a similar image or concept. Describe the subject, style, colors, composition, and any notable elements.`;
            
            const generatedPromptText = await generateTextContent(geminiPrompt, "You are an AI assistant skilled at analyzing images and creating descriptive prompts for AI image generators.", base64Image);
            
            console.log("[DEBUG] Image to Prompt - Generated Text from API:", generatedPromptText);

            if (!generatedPromptText || generatedPromptText.trim() === "") {
                throw new Error("Image to Prompt Error: AI failed to generate a prompt for the image. The response was empty or only whitespace.");
            }
        
            tempGeneratedItem = { 
                type: 'prompt', 
                url: `data:text/plain;charset=utf-8,${encodeURIComponent(generatedPromptText)}`, 
                title: `Prompt for ${imageToPromptFormData.imageFile.name}`, 
                description: generatedPromptText, 
                hashtags: ["#ImageToPrompt", "#AIvision"] 
            };
            setStoryboardText(generatedPromptText);
          } else if (selectedInputType === InputType.PIXEL_ART_GENERATOR && currentGenerationSteps[i].includes("Generating image with AI")) {
            const { prompt, pixelStyle, resolution, numVariations, seed } = pixelArtGeneratorFormData;
            const finalPrompt = `${prompt}, ${pixelStyle} pixel art, visually appearing as ${resolution} resolution, detailed sprites, blocky, 1:1 aspect ratio`;
            
            const imageUrl = await generateAiImage(
                finalPrompt, 
                'image/png', 
                "1:1", 
                seed, 
                numVariations
            );
            tempGeneratedItem = { 
                type: 'aiGeneratedImage', 
                url: imageUrl, 
                title: `Pixel Art: ${prompt.substring(0,20)}`, 
                sourcePrompt: finalPrompt, 
                hashtags: ["#PixelArt", "#AIArt", `#${pixelStyle.replace(/\s+/g, '')}`] 
            };
          } else if (selectedInputType === InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR && currentGenerationSteps[i].includes("Generating social media image template")) {
            const { logoFile, posterFile, platform, labelType, visualStyle, customDate, customDetailPrompt } = socialMediaTemplateFormData;
            const selectedPlatformConfig = SOCIAL_MEDIA_TEMPLATE_PLATFORM_OPTIONS.find(p => p.id === platform);
            if (!selectedPlatformConfig) throw new Error("Selected platform configuration not found for social media template.");

            const aspectRatio = selectedPlatformConfig.ratio;
            const platformName = selectedPlatformConfig.name;

            let prompt = `Create a visually striking social media graphic template for ${platformName} (aspect ratio ${aspectRatio}).
Theme: Movie promotion, event announcement, or general advertisement.
Key Design Elements to Include (AI will GENERATE these elements, NOT embed uploaded files):
IMPORTANT: The AI does NOT see the content of any uploaded files. It generates new visuals based on this text prompt.`;

            if (logoFile) { 
                prompt += `
1.  **AI-Generated Logo Area:** At a professional location (e.g., top-center, top-left), design a clean, distinct area. Within this area, **GENERATE a visual element that clearly represents a placeholder for a brand logo.** For instance, if a user *might typically have* a circular red logo with a white initial, the AI should generate a subtle circular red shape or a sophisticated graphic emblem there. This area MUST look intentionally designed to hold a logo. If the user provided custom details describing their logo, try to incorporate those stylistic cues into the generated placeholder.`;
            } else {
                prompt += `
1.  **General Header/Brand Area:** Design a stylish header area. (No specific logo placeholder generation as no logo file was notionally provided).`;
            }

            if (posterFile) { 
                prompt += `
2.  **AI-Generated Main Image/Poster Area:** In the main central part of the template, design a large, prominent, rectangular area. Within this area, **GENERATE a rich, detailed visual that clearly represents a placeholder for a movie poster or main promotional image.** For example, if a user *might typically have* a poster for an action movie, the AI should generate an exciting, dynamic image (e.g., abstract explosion of color, thematic silhouette) within this rectangle. This area must look like a deliberately designed space for a poster and be filled with AI-generated content that suggests a poster is there. If the user provided custom details describing their poster, try to incorporate those stylistic cues into the generated placeholder content.`;
            } else {
                prompt += `
2.  **Main Visual Content Area:** Design a captivating central visual area relevant to the label and style. (No specific poster placeholder generation as no poster file was notionally provided).`;
            }

            prompt += `
3.  **Label Text:** Prominently display the text "${labelType}". This text must be part of the AI-generated image.
4.  **Label Style:** The label "${labelType}" MUST be presented in a dynamic, eye-catching "${visualStyle}" style (e.g., a 3D glowing box, a sleek shadow frame, a pop-art comic burst). This style must be very apparent and attractive, generated by the AI.`;

            if (customDate && customDate.trim() !== "") {
                prompt += `
5.  **Event Date/Time (AI-Generated):** Visibly include the date/time: "${customDate}". This text must be part of the AI-generated image.
    -   **Cinema-Style Graphic for Date:** This date MUST be presented with a distinct "cinema style graphic design," generated by the AI. Think classic movie premiere announcements, film reel motifs, marquee lettering, or a stylized date block that feels like it's part of a film promotion. It should be eye-catching and integrated elegantly with the label and overall design.`;
            }

            prompt += `
Overall Design Principles:
- Aesthetic: Modern, professional, engaging, high contrast, and designed for maximum audience attraction on social media.
- Color Palette: Use a vibrant and professional color palette. (e.g., If a logo description in custom details suggests blues and golds, incorporate that).
- Typography: Use bold, readable fonts for the AI-generated label and date.
- Composition: Ensure a balanced and professional layout. The AI-generated label, date (if any), and AI-generated placeholder areas for logo/poster (if instructed) must be clearly defined, well-integrated, and easily readable.
- If AI-generated placeholders for logo and poster are requested, ensure they are distinct and don't visually clash.
- The placeholder areas generated by the AI should appear as if the original items were placed there without visual alteration *by the AI's generation process itself*, meaning the AI should create a clean representation within these designated zones.
Custom Details (User Provided): ${customDetailPrompt || "Ensure a polished, professional, and high-quality look."}
The final image should be a complete, ready-to-use template where the AI has generated specific areas and visual content within them to strongly suggest the presence and style of a logo and/or poster as described.`;
            
            setStoryboardText(prompt); 

            const imageUrl = await generateAiImage(
                prompt, 
                'image/jpeg', 
                aspectRatio, 
                undefined, 
                1 
            );
            tempGeneratedItem = { 
                type: 'aiGeneratedImage', 
                url: imageUrl, 
                title: `Social Template: ${platformName} - ${labelType}`, 
                sourcePrompt: prompt, 
                hashtags: ["#SocialMediaTemplate", "#AIgraphic", `#${labelType.replace(/\s+/g, "")}`, `#${platformName.replace(/\s+/g, "")}`] 
            };

          } else if (selectedInputType === InputType.TEXT_TO_VIDEO_GENERATOR) {
            if (currentGenerationSteps[i].includes("Constructing detailed multi-modal prompt")) {
                let comprehensivePrompt = `Video Topic/Text Prompt: ${textToVideoFormData.textPrompt || "Not specified."}`;
                if (textToVideoFormData.voicePromptTranscript) comprehensivePrompt += `\nVoice Prompt Summary: ${textToVideoFormData.voicePromptTranscript}`;
                if (textToVideoFormData.imagePromptFile) comprehensivePrompt += `\nImage Prompt Influence: Visual style reference provided (file: ${textToVideoFormData.imagePromptFile.name}).`;
                comprehensivePrompt += `\nOverall Emotion/Mood: ${textToVideoFormData.emotionMood}.`;
                if (textToVideoFormData.numScenes) comprehensivePrompt += `\nTarget Number of Scenes: ${textToVideoFormData.numScenes}.`;
                if (textToVideoFormData.sceneDescriptions) comprehensivePrompt += `\nScene Ideas/Scripts: ${textToVideoFormData.sceneDescriptions}.`;
                
                const currentPreset = VIDEO_PLATFORM_PRESETS.find(p => p.id === videoSettings.platformPresetId) || VIDEO_PLATFORM_PRESETS[1];
                comprehensivePrompt += `\nPlatform/Format: ${currentPreset.label} (${currentPreset.id === 'custom' && videoSettings.videoRatioOverride ? videoSettings.videoRatioOverride : currentPreset.ratio}, ${currentPreset.resolution}).`;
                comprehensivePrompt += `\nArt Style: ${videoSettings.customArtStyle}.`;
                if(videoSettings.cameraAngles) comprehensivePrompt += `\nCamera Angles: ${videoSettings.cameraAngles}.`;
                if(videoSettings.transitions) comprehensivePrompt += `\nTransitions: ${videoSettings.transitions}.`;

                if (videoSettings.audioSettings.voiceoverEnabled && videoSettings.audioSettings.voiceoverSettings) {
                    const vo = videoSettings.audioSettings.voiceoverSettings;
                    comprehensivePrompt += `\nVoiceover: Enabled - Lang: ${vo.language}, Style: ${vo.speakerStyle}, Tone: ${vo.tone}. Script: ${vo.scriptForVoiceover ? `"${vo.scriptForVoiceover.substring(0,50)}..."` : "(derived from prompt)"}.`;
                } else {
                    comprehensivePrompt += `\nVoiceover: Disabled.`;
                }
                
                // Using new explicit music settings from textToVideoFormData
                if (textToVideoFormData.musicEnabled) {
                    comprehensivePrompt += `\nMusic: Enabled - Genre: ${textToVideoFormData.musicGenre}, Mood: ${textToVideoFormData.musicMood || "(match video mood)"}. Custom: ${textToVideoFormData.musicPrompt || "None"}.`;
                } else {
                    comprehensivePrompt += `\nMusic: Disabled.`;
                }

                 if (videoSettings.audioSettings.backgroundAmbianceEnabled && videoSettings.audioSettings.backgroundAmbianceType) {
                    comprehensivePrompt += `\nBackground Ambiance: ${videoSettings.audioSettings.backgroundAmbianceType}.`;
                }

                if(textToVideoFormData.applyLUTsColorGrading) comprehensivePrompt += `\nColor Grading: Apply LUTs.`;
                if(textToVideoFormData.generateSubtitles && textToVideoFormData.subtitleLanguage) comprehensivePrompt += `\nSubtitles: Generate in ${textToVideoFormData.subtitleLanguage}.`;
                if(textToVideoFormData.motionSpeed) comprehensivePrompt += `\nMotion Speed: ${textToVideoFormData.motionSpeed}.`;
                if(textToVideoFormData.fps) comprehensivePrompt += `\nFPS: ${textToVideoFormData.fps}.`;
                if(textToVideoFormData.aiActorFaceCustomization) comprehensivePrompt += `\nAI Actor/Face Style: ${textToVideoFormData.aiActorFaceCustomization}.`;
                
                mainPromptForVideoGenerator = comprehensivePrompt;
                setStoryboardText(mainPromptForVideoGenerator);
            } else if (currentGenerationSteps[i].includes("Building scene-by-scene video storyboard")) {
                if (!mainPromptForVideoGenerator) throw new Error("Main prompt for video generator not created.");
                
                const currentPreset = VIDEO_PLATFORM_PRESETS.find(p => p.id === videoSettings.platformPresetId) || VIDEO_PLATFORM_PRESETS[1];
                const finalVideoRatio = currentPreset.id === 'custom' && videoSettings.videoRatioOverride ? videoSettings.videoRatioOverride : currentPreset.ratio;
                
                const storyboard = await generateTextContent(
                  `Expand the following video brief into a detailed, production-ready shot-by-shot storyboard, voiceover script, camera direction, lighting notes, and sound cues:\n\n${mainPromptForVideoGenerator}${characterContextBlock}`,
                  "You are an award-winning commercial film director and storyboard artist."
                );
                setStoryboardText(storyboard);
                
                tempGeneratedItem = { 
                    type: 'script', 
                    url: `data:text/plain;charset=utf-8,${encodeURIComponent(storyboard)}`, 
                    title: `Video Storyboard: ${textToVideoFormData.textPrompt.substring(0,30) || 'AI Video'}`, 
                    scriptContent: storyboard,
                    storyboard, 
                    videoStyle: videoSettings.customArtStyle, 
                    videoRatio: finalVideoRatio,
                    videoSettingsUsed: videoSettings, 
                    hashtags: ["#VideoStoryboard", "#TextToVideo", `#${(videoSettings.customArtStyle as string).replace(/\s+/g, '')}`] 
                };
                setConceptImageUrl(null); 
            }
          }
          else if (selectedInputType === InputType.IDEA_TO_SCRIPT && currentGenerationSteps[i].includes("Drafting scenes")) {
            const prompt = `Generate a video script based on the idea: "${ideaFormData.idea}". Tone: ${ideaFormData.tone}. Language: ${ideaFormData.language}. Approximate duration: ${ideaFormData.duration} minutes. Style: ${styleSettings.videoStyle}. Voiceover: ${styleSettings.noVoiceover ? 'None' : `${styleSettings.voiceoverLanguage}, ${styleSettings.voiceoverStyle}`}.${characterContextBlock}`;
            const script = await generateTextContent(prompt, "You are a professional screenwriter.");
            tempGeneratedItem = { type: 'script', url: `data:text/plain;charset=utf-8,${encodeURIComponent(script)}`, title: `Script for ${ideaFormData.idea.substring(0,20)}`, scriptContent: script, hashtags: ["#AIScript", "#Screenwriting"] };
            setStoryboardText(script);
          } else if (selectedInputType === InputType.PDF_TO_SCRIPT && currentGenerationSteps[i].includes("Structuring video script")) {
            let pdfBase64: string | null = null;
            if (pdfFormData.pdfFile) {
              if (pdfFormData.pdfFile.size > 18 * 1024 * 1024) {
                throw new Error('PDF file exceeds the 18 MB upload limit. Please use a smaller PDF.');
              }
              pdfBase64 = await readFileAsBase64(pdfFormData.pdfFile);
            }
            const imageBase64 = pdfFormData.imageFile ? await readFileAsBase64(pdfFormData.imageFile) : null;
            const prompt = `Read the attached PDF document${pdfFormData.pdfFile ? ` ("${pdfFormData.pdfFile.name}")` : ''}${imageBase64 ? ' and context image' : ''}, extract the key takeaways, and convert them into a well-structured, ready-to-record video script.
Desired video style: ${styleSettings.videoStyle}.
Voiceover: ${styleSettings.noVoiceover ? 'None (on-screen text and visuals only)' : `${styleSettings.voiceoverLanguage}, ${styleSettings.voiceoverStyle}`}.
Include clear scene headings, visual cues, and spoken narration lines.${characterContextBlock}`;
            const script = await generateTextContent(
              prompt,
              "You are an expert video producer who converts real documents and PDFs into engaging, accurate video scripts.",
              imageBase64,
              undefined,
              pdfBase64,
              pdfBase64 ? 'document' : undefined
            );
            tempGeneratedItem = { type: 'script', url: `data:text/plain;charset=utf-8,${encodeURIComponent(script)}`, title: `Script from ${pdfFormData.pdfFile?.name || 'PDF'}`, scriptContent: script, hashtags: ["#PDFtoScript", "#VideoProduction"] };
            setStoryboardText(script);
          } else if (selectedInputType === InputType.TEXT_TO_SONG && currentGenerationSteps[i].includes("Generating themed album art")) {
            const songPrompt = `Write complete song lyrics and a concise musical arrangement guide based on:
Prompt/Lyrics Seed: "${textToSongFormData.lyrics}"
Mood: ${textToSongFormData.mood}
Language: ${textToSongFormData.language}
Genre & Style: ${songStyleSettings.musicGenre}, ${songStyleSettings.vocalStyle}, ${songStyleSettings.voiceGender}
Enhance Lyrics: ${textToSongFormData.aiLyricEnhancement ? 'Yes' : 'No'}${characterContextBlock}`;
            const songSheet = await generateTextContent(
              songPrompt,
              "You are a professional songwriter and music producer. Output structured song lyrics with verse/chorus labels plus a brief arrangement note."
            );
            const albumArtPrompt = `Album art for a ${songStyleSettings.musicGenre} song titled "${textToSongFormData.lyrics.substring(0,20) || 'Untitled Song'}" with a ${textToSongFormData.mood} mood. Style: ${songStyleSettings.vocalStyle}, ${songStyleSettings.voiceGender}.`;
            let albumArtUrl = '';
            try {
              albumArtUrl = await generateAiImage(albumArtPrompt, 'image/jpeg');
            } catch (imgErr) {
              console.warn("Optional album art generation skipped:", imgErr);
            }
            tempGeneratedItem = {
              type: 'song',
              url: '',
              title: textToSongFormData.lyrics.substring(0,32) || "AI Song",
              description: songSheet,
              scriptContent: songSheet,
              albumArtUrl,
              hashtags: ["#AISong", `#${songStyleSettings.musicGenre}`]
            };
            setStoryboardText(songSheet);
            setConceptImageUrl(albumArtUrl || null);
          } else if (selectedInputType === InputType.TEXT_TO_IMAGE_GENERATOR && currentGenerationSteps[i].includes("Generating image with AI")) {
            const { prompt, aspectRatio, seed, numVariations, stylePreset } = textToImageFormData;
            const imageUrl = await generateAiImage(prompt, 'image/jpeg', aspectRatio, seed, numVariations, stylePreset);
            tempGeneratedItem = { 
                type: 'aiGeneratedImage', 
                url: imageUrl, 
                title: `AI Image: ${prompt.substring(0,20)}`, 
                sourcePrompt: prompt, 
                hashtags: ["#AIArt", "#TextToImage", "#Imagen"] 
            };
          } else if (selectedInputType === InputType.IMAGE_TO_AI_IMAGE && currentGenerationSteps[i].includes("Generating new image")) {
            const imageUrl = await generateAiImage(imageToAiImageFormData.prompt, 'image/jpeg', imageToAiImageFormData.aspectRatio, imageToAiImageFormData.seed, imageToAiImageFormData.numVariations, imageToAiImageFormData.stylePreset);
            tempGeneratedItem = { type: 'aiGeneratedImage', url: imageUrl, title: `AI Image: ${imageToAiImageFormData.prompt.substring(0,20)}`, sourcePrompt: imageToAiImageFormData.prompt, hashtags: ["#AIArt", "#Imagen"] };
          } else if (selectedInputType === InputType.AVENGERS_AVATAR_GENERATOR && currentGenerationSteps[i].includes("Generating Avengers-style avatar")) {
            if (!avengersAvatarFormData.inputImageFile) throw new Error("Input image is required for Avengers Avatar.");
            const base64Image = await readFileAsBase64(avengersAvatarFormData.inputImageFile);
            const facialDesc = await generateFacialDescription(base64Image);
            avengerInternalPrompt = constructAvengersImagenPrompt(facialDesc, avengersAvatarFormData.gender, avengersAvatarFormData.superheroStyle, avengersAvatarFormData.pose, avengersAvatarFormData.background);
            const avatarUrl = await generateAiImage(avengerInternalPrompt, 'image/jpeg');
            tempGeneratedItem = { type: 'aiGeneratedImage', url: avatarUrl, title: `Avengers Avatar: ${avengersAvatarFormData.superheroStyle}`, sourcePrompt: avengerInternalPrompt, hashtags: ["#AvengersAvatar", "#SuperheroAI"] };
          } else if (selectedInputType === InputType.AI_PRODUCT_AD_CREATOR && currentGenerationSteps[i].includes("Formulating detailed prompt")) { 
            constructedVideoPromptFromAdData = `Create a ${aiProductAdFormData.adDuration} video ad for a ${aiProductAdFormData.productName} (${aiProductAdFormData.productCategory}). Key features: ${aiProductAdFormData.keyFeaturesBenefits}. Target audience: ${aiProductAdFormData.targetAudience}. Ad style: ${aiProductAdFormData.adStyle}. Video ratio: ${styleSettings.videoRatio}. Voiceover: ${styleSettings.noVoiceover ? 'None' : `${styleSettings.voiceoverLanguage}, ${styleSettings.voiceoverStyle}`}. ${aiProductAdFormData.productImageFile ? 'Include visuals inspired by the uploaded product image.' : ''}`;
            setStoryboardText(constructedVideoPromptFromAdData); 
          } else if (selectedInputType === InputType.AI_PRODUCT_AD_CREATOR && currentGenerationSteps[i].includes("Encoding final ad")) { 
            if (!constructedVideoPromptFromAdData) throw new Error("Video prompt not formulated for Product Ad.");
            const adScript = await generateTextContent(
              `Turn this product video ad brief into a ready-to-shoot commercial script with timestamps, visual shot list, voiceover lines, on-screen text overlays, and strong call-to-action:\n\n${constructedVideoPromptFromAdData}${characterContextBlock}`,
              "You are a senior commercial ad director and copywriter."
            );
            setStoryboardText(adScript);
            tempGeneratedItem = {
              type: 'script',
              url: `data:text/plain;charset=utf-8,${encodeURIComponent(adScript)}`,
              title: `Product Ad Script: ${aiProductAdFormData.productName}`,
              scriptContent: adScript,
              storyboard: adScript,
              videoStyle: aiProductAdFormData.adStyle as VideoStyle,
              videoRatio: styleSettings.videoRatio,
              hashtags: ["#AIProductAd", "#AdScript", `#${aiProductAdFormData.productCategory.replace(/\s/g, "")}`]
            };
          } else if (selectedInputType === InputType.ENHANCE_VIDEO && currentGenerationSteps[i].includes("Generating AI suggestions")) {
            const uploadedVideo = enhanceVideoFormData.videoFile;
            let videoBase64: string | null = null;
            let videoContextNote = '';
            if (uploadedVideo) {
              const maxInlineBytes = 18 * 1024 * 1024;
              if (uploadedVideo.size <= maxInlineBytes) {
                videoBase64 = await readFileAsBase64(uploadedVideo);
              } else {
                videoContextNote = `\nNote: "${uploadedVideo.name}" (${Math.round(uploadedVideo.size / (1024 * 1024))} MB) exceeds the 18 MB inline upload limit, so provide structured recommendations based on the requested style and filename.`;
              }
            }
            const prompt = `${videoBase64 ? 'Analyze the attached video carefully using its actual visual scenes, lighting, framing, pacing, and audio.' : 'Analyze this video project and provide detailed enhancement suggestions.'}${videoContextNote}
Provide detailed, actionable enhancement suggestions covering:
- Scene-by-Scene Visual Observations & Fixes (when video is attached)
- Color Correction & Grading: Suggest LUTs or color adjustments to achieve the target mood.
- Audio Improvement: Suggest background music genres, sound effects, voiceover pacing, and mix cleanup.
- Pacing & Editing: Recommend cuts, transitions, or speed changes to improve retention.
- Visual Effects: Suggest subtle effects like film grain, light leaks, or stabilization.
- Target Style: ${styleSettings.videoStyle}.
Output should be a clean, structured report.`;
            const suggestions = await generateTextContent(
              prompt,
              "You are a professional video editor, colorist, and sound engineer AI assistant.",
              null,
              undefined,
              videoBase64,
              videoBase64 ? 'video' : undefined
            );
            tempGeneratedItem = { type: 'enhancementSuggestions', url: '', title: uploadedVideo ? `Video Analysis: ${uploadedVideo.name}` : "Video Enhancement Suggestions", description: suggestions, hashtags: ["#VideoUnderstanding", "#VideoEditing", "#PostProduction"] };
            setStoryboardText(suggestions);
          } else if (selectedInputType === InputType.TEXT_TO_PROMPT && currentGenerationSteps[i].includes("Generating optimized prompt")) {
            const prompt = `Convert the following text into a highly effective and concise prompt for an AI image generation model in ${textToPromptFormData.targetPromptLanguage}. The text is: "${textToPromptFormData.inputText}"${characterContextBlock}`;
            const generatedPrompt = await generateTextContent(prompt, "You are an expert in AI prompt engineering.");
            tempGeneratedItem = { type: 'prompt', url: `data:text/plain;charset=utf-8,${encodeURIComponent(generatedPrompt)}`, title: "Generated Prompt", description: generatedPrompt, hashtags: ["#AIPrompt", "#PromptEngineering"] };
            setStoryboardText(generatedPrompt);
          } else if (selectedInputType === InputType.AI_PROMPT_REVERSER_TRANSLATOR && currentGenerationSteps[i].includes("Translating English prompt")) {
            if (!aiPromptReverserTranslatorFormData.imageFile) throw new Error("Image file is required for AI Prompt Reverser.");
            const base64Image = await readFileAsBase64(aiPromptReverserTranslatorFormData.imageFile);
            const reversePrompt = `Analyze this image and describe it in English to create a detailed prompt that an AI image generator could use to create a similar image. Be descriptive about subject, style, colors, and composition.`;
            const englishPrompt = await generateTextContent(reversePrompt, "You are an AI assistant that reverse-engineers prompts from images.", base64Image);

            const translatePrompt = `Translate the following English text to ${aiPromptReverserTranslatorFormData.targetIndianLanguage}: "${englishPrompt}"`;
            const translatedPrompt = await generateTextContent(translatePrompt, "You are an expert translator.");
            
            const combinedDescription = `English Prompt (Reversed):\n${englishPrompt}\n\nTranslated to ${aiPromptReverserTranslatorFormData.targetIndianLanguage}:\n${translatedPrompt}`;
            tempGeneratedItem = { type: 'narrationPackage', url: '', title: `Reversed & Translated Prompt`, description: combinedDescription, originalScript: englishPrompt, translatedScript: translatedPrompt, hashtags: ["#AItranslation", `#${aiPromptReverserTranslatorFormData.targetIndianLanguage}`] };
            setStoryboardText(combinedDescription);
          } else if (selectedInputType === InputType.VOICE_STYLE_SYNC && currentGenerationSteps[i].includes("Packaging narration elements")) {
            let voiceStylePrompt = voiceStyleSyncFormData.customVoiceStylePrompt.trim();
            if (voiceStyleSyncFormData.voiceSampleFile) {
              if (voiceStyleSyncFormData.voiceSampleFile.size > 18 * 1024 * 1024) {
                throw new Error('Voice sample exceeds the 18 MB upload limit. Please upload a shorter clip.');
              }
              setGenerationMessage("Analyzing uploaded voice sample with Gemini Audio...");
              const audioBase64 = await readFileAsBase64(voiceStyleSyncFormData.voiceSampleFile);
              const detectedStyle = await generateTextContent(
                `Listen carefully to this voice sample and write a concise, actionable voice-direction style guide (3-5 sentences) describing:
- Perceived vocal warmth, pitch range, and timbre
- Speaking pace, rhythm, and pause habits
- Energy, emotional tone, and articulation
- Best-fit narration delivery instructions for text-to-speech`,
                "You are a vocal coach and voiceover casting director. Be concrete and practical.",
                null,
                undefined,
                audioBase64,
                'audio'
              );
              voiceStylePrompt = voiceStylePrompt
                ? `${detectedStyle.trim()}\n\nUser Notes: ${voiceStylePrompt}`
                : detectedStyle.trim();
            }
            if (!voiceStylePrompt) {
              voiceStylePrompt =
                selectedCharacters.length > 0
                  ? `${selectedCharacters[0].name} (${selectedCharacters[0].role}): ${selectedCharacters[0].voiceStyle}`
                  : DEFAULT_VOICE_STYLE_PROMPT;
            }
            let translatedScript = voiceStyleSyncFormData.videoScript;
            if (voiceStyleSyncFormData.targetLanguage.toLowerCase() !== 'english') {
                const translatePrompt = `Translate the following video script to ${voiceStyleSyncFormData.targetLanguage}:\n\n"${voiceStyleSyncFormData.videoScript}"${characterContextBlock}`;
                translatedScript = await generateTextContent(translatePrompt, "You are an expert translator.");
            }

            let conceptImgUrl = '';
            if (voiceStyleSyncFormData.generateConceptImage) {
                const imagePrompt = `Create a cinematic, visually compelling concept image that represents the core theme of this video script: "${voiceStyleSyncFormData.videoScript.substring(0, 250)}...". Style: ${styleSettings.videoStyle}.`;
                try {
                  conceptImgUrl = await generateAiImage(imagePrompt, 'image/jpeg');
                  setConceptImageUrl(conceptImgUrl);
                } catch (imgErr) {
                  console.warn("Optional concept image generation skipped:", imgErr);
                  setConceptImageUrl(null);
                }
            }

            tempGeneratedItem = { type: 'narrationPackage', url: '', title: "VoiceStyleSync Narration Package", voiceStylePrompt, originalScript: voiceStyleSyncFormData.videoScript, translatedScript, conceptImageUrl: conceptImgUrl, hashtags: ["#VoiceSync", "#Narration"] };
            setStoryboardText(`Voice Style Prompt: ${voiceStylePrompt}\n\nOriginal Script: ${voiceStyleSyncFormData.videoScript.substring(0,100)}...\n\nTranslated Script: ${translatedScript.substring(0,100)}...`);
          } else if (selectedInputType === InputType.AI_AGE_MORPH_GENERATOR && currentGenerationSteps[i].includes("Requesting image modification")) {
            if (!aiAgeMorphFormData.inputImageFile) throw new Error("Input image is required for AI Age Morph.");
            const base64Image = await readFileAsBase64(aiAgeMorphFormData.inputImageFile);
            const morphedImageUrl = await generateImageModification(base64Image, aiAgeMorphFormData.targetAge, aiAgeMorphFormData.gender, aiAgeMorphFormData.photoStyle);
            
            const sourcePromptForMorph = `AI Age Morph generation. Input image modified to show person as ${aiAgeMorphFormData.targetAge} in a ${aiAgeMorphFormData.photoStyle} style.`;
            tempGeneratedItem = { type: 'aiGeneratedImage', url: morphedImageUrl, title: `AI Age Morph: ${aiAgeMorphFormData.targetAge}`, sourcePrompt: sourcePromptForMorph, description: sourcePromptForMorph, hashtags: ["#AgeMorph", "#AIEdit"] };
          } else if (selectedInputType === InputType.CONTENT_ANALYZER_RECOMMENDER && currentGenerationSteps[i].includes("Generating recommendations")) {
            const prompt = `Perform a "${contentAnalyzerFormData.analysisType}" analysis on the following text. 
Specific Instructions: "${contentAnalyzerFormData.specificInstructions || 'None'}"
Text to Analyze:
---
${contentAnalyzerFormData.textToAnalyze}
---
Provide a detailed report with findings and actionable recommendations. Structure the output clearly.`;
            const analysis = await generateTextContent(prompt, "You are an expert content strategist and editor AI.");
            tempGeneratedItem = { type: 'contentAnalysisReport', url: '', title: `Analysis: ${contentAnalyzerFormData.analysisType}`, description: analysis, analysisContent: analysis, hashtags: ["#ContentAnalysis", "#AIStrategy"] };
            setStoryboardText(analysis);
          } else if (selectedInputType === InputType.AI_PRESENTATION_ASSISTANT && currentGenerationSteps[i].includes("Generating content")) {
            const { presentationTopic, keyThemesOutline, targetAudience, presentationStyle, numCoreSlides } = aiPresentationAssistantFormData;
            const slideStructure = Array.from({ length: numCoreSlides }, (_, i) => `{"slideNumber": ${i + 2}, "title": "...", "content": "...", "speakerNotes": "..."}`).join(', ');
            
            const prompt = `Generate a full presentation package as a valid JSON object.
Topic: "${presentationTopic}"
Key Themes: "${keyThemesOutline}"
Target Audience: ${targetAudience}
Presentation Style: ${presentationStyle}
Number of Core Slides: ${numCoreSlides}

The JSON response MUST follow this exact structure:
{
  "presentationTitle": "A suitable title for the presentation",
  "slides": [
    { "slideNumber": 1, "title": "Title Slide", "content": "The main title and a subtitle.", "speakerNotes": "Welcome notes for the audience." },
    ${slideStructure},
    { "slideNumber": ${numCoreSlides + 2}, "title": "Conclusion", "content": "Summary of key points and a call to action.", "speakerNotes": "Closing remarks and thank you." }
  ]
}${characterContextBlock}`;
            const systemInstruction = "You are an AI presentation creation assistant. You MUST output ONLY a valid JSON object matching the requested structure.";
            const responseText = await generateTextContent(prompt, systemInstruction, null, 'application/json');
            const presentationData = parseJsonResponse<{ presentationTitle: string; slides: PresentationSlideData[] }>(responseText);

            if (!presentationData || !presentationData.slides) {
              throw new Error("Failed to parse presentation data from AI. The response was not valid JSON or had the wrong structure.");
            }

            tempGeneratedItem = { type: 'presentationPackage', url: '', title: presentationData.presentationTitle, presentationPackage: presentationData, hashtags: ["#AIPresentation", "#Slides"] };
            setStoryboardText(`Title: ${presentationData.slides[0].title}\nContent: ${presentationData.slides[0].content}\nNotes: ${presentationData.slides[0].speakerNotes}`);
            setConceptImageUrl(null);
          } else if (selectedInputType === InputType.AI_BLOG_POST_WRITER && currentGenerationSteps[i].includes("Drafting engaging blog post")) {
            const { blogTopic, keyPointsOutline, targetKeywords, tone, targetAudience, desiredLength, language, generateFeaturedImage } = aiBlogPostWriterFormData;
            const prompt = `Write a ${desiredLength}-length blog post in ${language}.
Topic/Title: "${blogTopic}"
Outline/Key Points: "${keyPointsOutline || 'Based on the topic'}"
Target Keywords for SEO: "${targetKeywords || 'None specified'}"
Tone of Voice: ${tone}
Target Audience: ${targetAudience}

The response MUST be a valid JSON object with the following structure:
{
  "title": "The final blog post title",
  "content": "The full blog post content formatted in clean Markdown using ## headings, ### subheadings, bullet lists (- ), **bold**, and clear blank lines between paragraphs. Do NOT use HTML tags.",
  "seoKeywords": ["keyword1", "keyword2", "keyword3"],
  "category": "A suggested blog category"
}${characterContextBlock}`;
            const systemInstruction = "You are an expert blog post writer and SEO specialist. You MUST output ONLY a valid JSON object matching the requested structure.";
            const responseText = await generateTextContent(prompt, systemInstruction, null, 'application/json');
            const blogData = parseJsonResponse<{ title: string; content: string; seoKeywords: string[]; category: string; }>(responseText);

            if (!blogData || !blogData.content) {
              throw new Error("Failed to parse blog post data from AI. The response was not valid JSON or had the wrong structure.");
            }
            
            let featuredImgUrl = '';
            if (generateFeaturedImage) {
                setGenerationMessage("Designing featured image for blog post with AI...");
                const imagePrompt = `A visually appealing featured image for a blog post titled "${blogData.title}". The style should be modern and relevant to the content.`;
                try {
                  featuredImgUrl = await generateAiImage(imagePrompt, 'image/jpeg', '16:9');
                  setConceptImageUrl(featuredImgUrl);
                } catch (imgErr) {
                  console.warn("Optional featured image generation skipped:", imgErr);
                  setConceptImageUrl(null);
                }
            }

            tempGeneratedItem = { type: 'blogPostPackage', url: '', title: blogData.title, blogPostPackage: { ...blogData, featuredImageUrl: featuredImgUrl }, hashtags: blogData.seoKeywords?.map(k => `#${k.replace(/\s+/g, "")}`) };
            setStoryboardText(blogData.content);
          }
        } 
      
      if (tempGeneratedItem.type) { 
        let finalMessage = "Generation complete! Saved to your Dashboard.";
        if (selectedInputType === InputType.REELS_CREATOR) finalMessage = "Reel storyboard complete & saved!";
        else if (selectedInputType === InputType.TEXT_TO_VIDEO_GENERATOR) finalMessage = "Video storyboard complete & saved!";
        else if (selectedInputType === InputType.AI_PRODUCT_AD_CREATOR) finalMessage = "Product ad script & storyboard saved!";
        else if (selectedInputType === InputType.AUDIO_TRANSCRIBE) finalMessage = "Audio transcript complete & saved!";
        else if (selectedInputType === InputType.IMAGE_TO_PROMPT) finalMessage = "Image analysis complete & saved!";

        if (!tempGeneratedItem.hashtags) tempGeneratedItem.hashtags = [];
        if (selectedInputType === InputType.CHARACTER_STUDIO) {
          const activeChar =
            characters.find((c) => c.id === characterStudioFormData.activeCharacterId) ||
            characters[0];
          if (activeChar) tempGeneratedItem.assignedCharacters = [activeChar];
        } else if (selectedCharacters.length > 0) {
          tempGeneratedItem.assignedCharacters = selectedCharacters;
          if (activeSceneAssignments.length > 0) {
            tempGeneratedItem.sceneAssignments = activeSceneAssignments;
          }
        }
        const finalResult = tempGeneratedItem as GenerationResult;
        const saved = saveProject(selectedInputType, finalResult);
        setCurrentProjectId(saved.id);
        setGenerationMessage(finalMessage);
        setGeneratedItem(finalResult);
        setError(null); 
        setIsGenerating(false);
      } else { 
        const errMsg = "Generation finished but the result was incomplete or the selected tool type did not produce a direct generatable item in the loop.";
        const finalStepExpectedTypes = [
            InputType.IDEA_TO_SCRIPT, InputType.PDF_TO_SCRIPT, InputType.TEXT_TO_SONG, 
            InputType.TEXT_TO_IMAGE_GENERATOR, InputType.IMAGE_TO_AI_IMAGE, InputType.AVENGERS_AVATAR_GENERATOR,
            InputType.AI_PRODUCT_AD_CREATOR, InputType.TEXT_TO_VIDEO_GENERATOR,
            InputType.PIXEL_ART_GENERATOR, InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR,
            InputType.REELS_CREATOR, InputType.AI_PRESENTATION_ASSISTANT, 
            InputType.AI_BLOG_POST_WRITER, InputType.ENHANCE_VIDEO, InputType.TEXT_TO_PROMPT,
            InputType.IMAGE_TO_PROMPT, InputType.AI_PROMPT_REVERSER_TRANSLATOR,
            InputType.VOICE_STYLE_SYNC, InputType.AI_AGE_MORPH_GENERATOR, 
            InputType.CONTENT_ANALYZER_RECOMMENDER, InputType.AUDIO_TRANSCRIBE, InputType.CHARACTER_STUDIO,
        ];
        
        if (finalStepExpectedTypes.includes(selectedInputType)) {
            setError(errMsg);
            setGenerationMessage(errMsg.substring(0,100) + "...");
            console.error("Incomplete tempGeneratedItem:", tempGeneratedItem, "for type:", selectedInputType);
        } else {
             console.warn("Generation loop finished, but no 'final' tempGeneratedItem was set. This might be normal for this tool type or an issue.", selectedInputType, tempGeneratedItem);
             setGenerationMessage("Processing complete for this tool.");
        }
        setGeneratedItem(null);
        setIsGenerating(false);
      }

    } catch (err) {
      console.error("Error during generation process:", err);
      let errorMessage = "An unknown error occurred.";
      if (err instanceof Error) errorMessage = err.message;
      
      setError(`Generation Error: ${errorMessage}`);
      setGenerationMessage("Error. " + errorMessage.substring(0,100) + "...");
      setGeneratedItem(null); 
      setIsGenerating(false);
    } 
  }, [
    selectedInputType, ideaFormData, styleSettings, pdfFormData, textToSongFormData, 
    songStyleSettings, enhanceVideoFormData, textToPromptFormData, 
    textToImageFormData, imageToAiImageFormData, pixelArtGeneratorFormData, socialMediaTemplateFormData, avengersAvatarFormData, 
    aiProductAdFormData, aiPresentationAssistantFormData, aiBlogPostWriterFormData, 
    imageToPromptFormData, aiPromptReverserTranslatorFormData,
    voiceStyleSyncFormData, aiAgeMorphFormData, 
    contentAnalyzerFormData, audioTranscribeFormData, textToVideoFormData, videoSettings, reelsCreatorFormData, characters, selectedCharacterIds, sceneAssignments, characterStudioFormData, resetGenerationState
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !isGenerating) {
        e.preventDefault();
        handleGenerate();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleGenerate, isGenerating]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      setError("Speech recognition is not supported by your browser.");
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = false; 
    recognition.interimResults = false; 
    recognition.lang = 'en-US'; 

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setError(`Speech recognition error: ${event.error} - ${event.message}`);
      setIsListening(false);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const last = event.results.length - 1;
      const transcript = event.results[last][0].transcript.trim();
      
      if (transcript) {
        setTextToVideoFormData(prev => ({ 
            ...prev,
            voicePromptTranscript: ((prev.voicePromptTranscript || '') + ' ' + transcript).trim(),
            textPrompt: ((prev.textPrompt || '') + ' ' + transcript).trim() 
        }));
      }
    };
    
    recognitionRef.current = recognition;
    recognition.start();
  };

  useEffect(() => { 
    return () => {
      recognitionRef.current?.abort(); 
    };
  }, []);



  const renderContentProvider = () => {
    switch (selectedInputType) {
      case InputType.REELS_CREATOR:
        return <ReelsCreatorForm data={reelsCreatorFormData} onChange={setReelsCreatorFormData} />;
      case InputType.TEXT_TO_VIDEO_GENERATOR: 
        return <PromptToVideoForm 
                  data={textToVideoFormData} 
                  onChange={setTextToVideoFormData} 
                  isListening={isListening}
                  onToggleListening={toggleListening}
                  characters={characters}
                  onTagCharacterSelected={(charId) => {
                    setSelectedCharacterIds((prev) =>
                      prev.includes(charId) ? prev : [...prev, charId]
                    );
                  }}
                />;
      case InputType.PIXEL_ART_GENERATOR: 
        return <PixelArtGeneratorForm data={pixelArtGeneratorFormData} onChange={setPixelArtGeneratorFormData} />;
      case InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR:
        return <SocialMediaTemplateForm data={socialMediaTemplateFormData} onChange={setSocialMediaTemplateFormData} />;
      case InputType.IDEA_TO_SCRIPT:
        return <IdeaToScriptForm data={ideaFormData} onChange={setIdeaFormData} />;
      case InputType.TEXT_TO_IMAGE_GENERATOR:
        return <TextToImageForm data={textToImageFormData} onChange={setTextToImageFormData} />;
      case InputType.IMAGE_TO_AI_IMAGE:
        return <ImageToAiImageForm data={imageToAiImageFormData} onChange={setImageToAiImageFormData} />;
      case InputType.AVENGERS_AVATAR_GENERATOR: 
        return <AvengersAvatarForm data={avengersAvatarFormData} onChange={setAvengersAvatarFormData} />;
      case InputType.AI_PRODUCT_AD_CREATOR: 
        return <AiProductAdForm data={aiProductAdFormData} onChange={setAiProductAdFormData} />;
      case InputType.AI_PRESENTATION_ASSISTANT:
        return <AiPresentationAssistantForm data={aiPresentationAssistantFormData} onChange={setAiPresentationAssistantFormData} />;
      case InputType.AI_BLOG_POST_WRITER: 
        return <AiBlogPostWriterForm data={aiBlogPostWriterFormData} onChange={setAiBlogPostWriterFormData} />;
      case InputType.ENHANCE_VIDEO:
        return <EnhanceVideoForm data={enhanceVideoFormData} onChange={setEnhanceVideoFormData} />;
      case InputType.PDF_TO_SCRIPT:
        return <PdfToScriptForm data={pdfFormData} onChange={setPdfFormData} />;
      case InputType.TEXT_TO_SONG:
        return <TextToSongForm data={textToSongFormData} onChange={setTextToSongFormData} />;
      case InputType.TEXT_TO_PROMPT:
        return <TextToPromptForm data={textToPromptFormData} onChange={setTextToPromptFormData} />;
      case InputType.IMAGE_TO_PROMPT: 
        return <ImageToPromptForm data={imageToPromptFormData} onChange={setImageToPromptFormData} />;
      case InputType.AI_PROMPT_REVERSER_TRANSLATOR:
        return <AiPromptReverserTranslatorForm data={aiPromptReverserTranslatorFormData} onChange={setAiPromptReverserTranslatorFormData} />;
      case InputType.VOICE_STYLE_SYNC:
        return <VoiceStyleSyncForm data={voiceStyleSyncFormData} onChange={setVoiceStyleSyncFormData} />;
      case InputType.AI_AGE_MORPH_GENERATOR:
        return <AiAgeMorphForm data={aiAgeMorphFormData} onChange={setAiAgeMorphFormData} />;
      case InputType.CONTENT_ANALYZER_RECOMMENDER: 
        return <ContentAnalyzerForm data={contentAnalyzerFormData} onChange={setContentAnalyzerFormData} />;
      case InputType.AUDIO_TRANSCRIBE:
        return <AudioTranscribeForm data={audioTranscribeFormData} onChange={setAudioTranscribeFormData} />;
      case InputType.CHARACTER_STUDIO:
        return (
          <CharacterStudioForm
            characters={characters}
            data={characterStudioFormData}
            onChange={setCharacterStudioFormData}
            onSaveCharacter={(profile) => setCharacters(saveCharacter(profile))}
            onDuplicateCharacter={(id) => {
              const res = duplicateCharacter(id);
              setCharacters(res.list);
              return res.created;
            }}
            onDeleteCharacter={(id) => {
              const next = deleteCharacter(id);
              setCharacters(next);
              setSelectedCharacterIds((prev) => prev.filter((x) => x !== id));
              setSceneAssignments((prev) =>
                prev.map((s) => ({
                  ...s,
                  characterIds: s.characterIds.filter((x) => x !== id),
                }))
              );
            }}
            onImportCharacters={(raw) => {
              const res = importCharactersFromJson(raw);
              setCharacters(res.characters);
              return res.imported;
            }}
            onResetCharacters={() => {
              const defaults = resetCharactersToDefaults();
              setCharacters(defaults);
              setCharacterStudioFormData((prev) => ({
                ...prev,
                activeCharacterId: defaults[0]?.id || null,
              }));
            }}
            onUseCharacterInTool={(charId, targetTool) => {
              resetGenerationState();
              setGeneratedItem(null);
              setCurrentProjectId(undefined);
              setSelectedCharacterIds([charId]);
              setSceneAssignments(createDefaultSceneAssignments(3, [charId]));
              setSelectedInputType(targetTool);
              if (targetTool === InputType.REELS_CREATOR) {
                setVideoSettings((prev) => ({
                  ...initialVideoSettingsData,
                  platformPresetId: 'instagram_reel',
                }));
              }
            }}
          />
        );
      default:
        return <p className="text-zinc-300">Select an input type to begin.</p>;
    }
  };
  
  const renderStyleDefiner = () => {
    if (selectedInputType === InputType.TEXT_TO_VIDEO_GENERATOR || selectedInputType === InputType.REELS_CREATOR) { 
      return <VideoStyleDefiner settings={videoSettings} onChange={setVideoSettings} isReelMode={selectedInputType === InputType.REELS_CREATOR} hideMusicSettings={selectedInputType === InputType.TEXT_TO_VIDEO_GENERATOR} />;
    }
    if (selectedInputType === InputType.TEXT_TO_SONG) {
      return <SongStyleDefiner settings={songStyleSettings} onChange={setSongStyleSettings} />;
    }
    if ([
        InputType.IDEA_TO_SCRIPT,
        InputType.PDF_TO_SCRIPT,
        InputType.ENHANCE_VIDEO,
        InputType.AI_PRODUCT_AD_CREATOR,
        InputType.VOICE_STYLE_SYNC
    ].includes(selectedInputType)) {
        if (selectedInputType === InputType.VOICE_STYLE_SYNC) {
         return (
            <div className="text-sm text-zinc-300 bg-zinc-950/70 p-3 rounded-md">
                <p className="font-semibold text-zinc-100 mb-1">Voice Style:</p>
                <p className="mb-2">Managed by your uploaded voice sample (analyzed with Gemini Audio) and/or custom voice prompt in Step 2.</p>
                <p className="font-semibold text-zinc-100 mb-1">Conceptual Video Style:</p>
                <p className="mb-2">General video style settings below would apply to a fully generated video. For this narration package, they are conceptual.</p>
                <StyleDefiner settings={styleSettings} onChange={setStyleSettings} />
            </div>
         );
        }
        return <StyleDefiner settings={styleSettings} onChange={setStyleSettings} />;
    }
    let message = "Style definition is not applicable or is handled by the prompt/tool for this input type.";
    if (selectedInputType === InputType.IMAGE_TO_PROMPT) message = "Target language for the generated prompt is set in Step 2. Style definition is not applicable here.";
    else if ([InputType.TEXT_TO_IMAGE_GENERATOR, InputType.IMAGE_TO_AI_IMAGE, InputType.PIXEL_ART_GENERATOR, InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR].includes(selectedInputType)) message = "Image generation prompt and style settings are in Step 2.";
    else if (selectedInputType === InputType.AVENGERS_AVATAR_GENERATOR) message = "Superhero style, pose, and background are configured in Step 2 for the Avengers Avatar."; 
    else if (selectedInputType === InputType.AI_PRESENTATION_ASSISTANT) message = "Presentation audience and style are configured in Step 2. Slide visuals are 16:9 by default.";
    else if (selectedInputType === InputType.AI_BLOG_POST_WRITER) message = "Blog post tone, audience, and length are configured in Step 2. Featured image is 16:9 if generated."; 
    else if (selectedInputType === InputType.AI_PROMPT_REVERSER_TRANSLATOR) message = "Image analysis and language translation are handled in Step 2. Style definition is not applicable here.";
    else if (selectedInputType === InputType.AI_AGE_MORPH_GENERATOR) message = "Target age, gender, and photo style are configured in Step 2 for AI Age Morph.";
    else if (selectedInputType === InputType.CONTENT_ANALYZER_RECOMMENDER) message = "Analysis type and specific instructions in Step 2 guide the output style."; 
    
    return <p className="text-sm text-zinc-400">{message}</p>;
  }

  let generateButtonText = 'Generate';
    switch(selectedInputType) {
        case InputType.REELS_CREATOR:
            generateButtonText = 'Generate Reel Storyboard';
            break;
        case InputType.TEXT_TO_VIDEO_GENERATOR: 
            generateButtonText = 'Generate Video Storyboard';
            break;
        case InputType.PIXEL_ART_GENERATOR: 
            generateButtonText = 'Generate Pixel Art (Paid Key)';
            break;
        case InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR:
            generateButtonText = 'Generate Social Template (Paid Key)';
            break;
        case InputType.IDEA_TO_SCRIPT:
        case InputType.PDF_TO_SCRIPT:
            generateButtonText = 'Generate Script';
            break;
        case InputType.TEXT_TO_IMAGE_GENERATOR:
        case InputType.IMAGE_TO_AI_IMAGE:
            generateButtonText = 'Generate Image (Paid Key)';
            break;
        case InputType.AVENGERS_AVATAR_GENERATOR:
            generateButtonText = 'Generate Superhero Avatar (Paid Key)';
            break;
        case InputType.AI_PRODUCT_AD_CREATOR: 
            generateButtonText = 'Generate Ad Script & Storyboard';
            break;
        case InputType.AI_PRESENTATION_ASSISTANT: 
            generateButtonText = 'Create Presentation Package';
            break;
        case InputType.AI_BLOG_POST_WRITER: 
            generateButtonText = 'Create Blog Post';
            break;
        case InputType.ENHANCE_VIDEO:
            generateButtonText = 'Analyze & Suggest Enhancements';
            break;
        case InputType.TEXT_TO_SONG:
            generateButtonText = 'Generate Song Lyrics & Plan';
            break;
        case InputType.TEXT_TO_PROMPT:
            generateButtonText = 'Generate Prompt';
            break;
        case InputType.IMAGE_TO_PROMPT: 
            generateButtonText = 'Generate Prompt from Image';
            break;
        case InputType.AI_PROMPT_REVERSER_TRANSLATOR:
            generateButtonText = 'Reverse & Translate Prompt';
            break;
        case InputType.VOICE_STYLE_SYNC:
            generateButtonText = 'Create Narration Package';
            break;
        case InputType.AI_AGE_MORPH_GENERATOR:
            generateButtonText = 'Generate Age Morph (Paid Key)';
            break;
        case InputType.CONTENT_ANALYZER_RECOMMENDER: 
            generateButtonText = 'Analyze Content';
            break;
        case InputType.AUDIO_TRANSCRIBE:
            generateButtonText = 'Transcribe Audio';
            break;
        case InputType.CHARACTER_STUDIO:
            generateButtonText = 'Generate Character Sheet';
            break;
        default:
            generateButtonText = 'Generate';
    }


  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      {/* Left-Hand Control Panel */}
      <div className="lg:w-[380px] xl:w-[420px] shrink-0 bg-zinc-900 border border-zinc-800 p-5 sm:p-6 rounded-2xl shadow-xl space-y-6 overflow-y-auto lg:max-h-[calc(100vh-8rem)]">
        <div>
          <h2 className="text-base font-semibold text-white mb-1">1. Choose Tool</h2>
          <p className="text-xs text-zinc-400 mb-3">Select a workflow by category.</p>
          <InputSelector selectedType={selectedInputType} onChange={handleInputTypeChange} />
        </div>

        <div>
          <h2 className="text-base font-semibold text-white mb-1">2. Provide Content</h2>
          <p className="text-xs text-zinc-400 mb-3">
            {selectedInputType === InputType.REELS_CREATOR
              ? "Provide a script and branding details for your Reel. Format is locked to 9:16."
              : selectedInputType === InputType.TEXT_TO_VIDEO_GENERATOR
              ? "Enter text, record voice, or upload an image to build your storyboard."
              : selectedInputType === InputType.PIXEL_ART_GENERATOR
              ? "Describe your pixel art, choose style, and resolution (paid key required)."
              : selectedInputType === InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR
              ? "Define your template platform, label, and visual style (paid key required)."
              : selectedInputType === InputType.TEXT_TO_IMAGE_GENERATOR
              ? "Describe the image you want to create (paid key required)."
              : selectedInputType === InputType.IMAGE_TO_PROMPT
              ? "Upload an image and select target language. Gemini will describe the image as a prompt."
              : selectedInputType === InputType.AVENGERS_AVATAR_GENERATOR
              ? "Upload a clear face photo and choose your superhero style (paid key required)."
              : selectedInputType === InputType.AI_PRODUCT_AD_CREATOR
              ? "Fill in product details to generate a complete video ad storyboard and script."
              : selectedInputType === InputType.PDF_TO_SCRIPT
              ? "Upload a PDF (up to 18 MB) to extract real content into a video script."
              : "Fill in the details for your chosen tool."}
          </p>
          {[
            InputType.IDEA_TO_SCRIPT,
            InputType.PDF_TO_SCRIPT,
            InputType.REELS_CREATOR,
            InputType.TEXT_TO_VIDEO_GENERATOR,
            InputType.AI_PRODUCT_AD_CREATOR,
            InputType.VOICE_STYLE_SYNC,
            InputType.TEXT_TO_PROMPT,
            InputType.AI_PRESENTATION_ASSISTANT,
            InputType.AI_BLOG_POST_WRITER,
            InputType.TEXT_TO_SONG,
          ].includes(selectedInputType) && (
            <div className="mb-4">
              <CharacterPicker
                characters={characters}
                selectedIds={selectedCharacterIds}
                onChange={setSelectedCharacterIds}
                onQuickCreateCharacter={(profile) =>
                  setCharacters(saveCharacter(profile))
                }
                enableSceneAssignments={[
                  InputType.IDEA_TO_SCRIPT,
                  InputType.PDF_TO_SCRIPT,
                  InputType.REELS_CREATOR,
                  InputType.TEXT_TO_VIDEO_GENERATOR,
                  InputType.AI_PRODUCT_AD_CREATOR,
                ].includes(selectedInputType)}
                sceneAssignments={sceneAssignments}
                onSceneAssignmentsChange={setSceneAssignments}
                onSyncDialogueToScript={(formatted) => {
                  if (selectedInputType === InputType.REELS_CREATOR) {
                    setReelsCreatorFormData((prev) => ({
                      ...prev,
                      script: [prev.script.trim(), formatted].filter(Boolean).join('\n\n'),
                    }));
                  } else if (selectedInputType === InputType.TEXT_TO_VIDEO_GENERATOR) {
                    setTextToVideoFormData((prev) => ({
                      ...prev,
                      sceneDescriptions: [prev.sceneDescriptions?.trim(), formatted]
                        .filter(Boolean)
                        .join('\n\n'),
                    }));
                  } else if (selectedInputType === InputType.IDEA_TO_SCRIPT) {
                    setIdeaFormData((prev) => ({
                      ...prev,
                      idea: [prev.idea.trim(), formatted].filter(Boolean).join('\n\n'),
                    }));
                  } else if (selectedInputType === InputType.AI_PRODUCT_AD_CREATOR) {
                    setAiProductAdFormData((prev) => ({
                      ...prev,
                      keyFeaturesBenefits: [prev.keyFeaturesBenefits.trim(), formatted]
                        .filter(Boolean)
                        .join('\n\n'),
                    }));
                  }
                }}
                autoApplyVoice={autoApplyVoice}
                onToggleAutoApplyVoice={setAutoApplyVoice}
                onOpenStudio={() => {
                  resetGenerationState();
                  setGeneratedItem(null);
                  setSelectedInputType(InputType.CHARACTER_STUDIO);
                }}
              />
            </div>
          )}
          {renderContentProvider()}
        </div>

        <div>
          <h2 className="text-base font-semibold text-white mb-1">
            3. {
              selectedInputType === InputType.REELS_CREATOR ? "Reel" :
              selectedInputType === InputType.TEXT_TO_VIDEO_GENERATOR ? "Video" :
              selectedInputType === InputType.TEXT_TO_SONG ? "Song" :
              selectedInputType === InputType.AI_PRODUCT_AD_CREATOR ? "Video Ad" :
              "Output"
            } Style
          </h2>
          <p className="text-xs text-zinc-400 mb-3">
            {selectedInputType === InputType.REELS_CREATOR
              ? "Customize your Reel's art style and audio. The 9:16 vertical format is locked."
              : selectedInputType === InputType.TEXT_TO_VIDEO_GENERATOR
              ? "Select platform presets, art style, audio, and storyboard settings."
              : selectedInputType === InputType.PIXEL_ART_GENERATOR || selectedInputType === InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR || selectedInputType === InputType.TEXT_TO_IMAGE_GENERATOR
              ? "Primary image options are set in Step 2."
              : selectedInputType === InputType.TEXT_TO_PROMPT
              ? "Language and context shape the optimized prompt."
              : selectedInputType === InputType.AI_PRODUCT_AD_CREATOR
              ? "Set video ratio and overall style. Ad details are in Step 2."
              : selectedInputType === InputType.IMAGE_TO_PROMPT
              ? "Target language for the generated prompt is configured in Step 2."
              : "Customize the look, tone, and delivery."}
          </p>
          {renderStyleDefiner()}
        </div>

        {error && (
          <div className="bg-rose-950/60 border border-rose-800 text-rose-200 p-3 rounded-xl text-xs break-words">
            {error}
          </div>
        )}


        <div>
          <h2 className="text-base font-semibold text-white mb-3">4. Generate</h2>
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-700 text-white font-semibold py-3 px-4 rounded-xl shadow-md transition-colors flex items-center justify-center space-x-2"
          >
            <SparklesIcon className="w-5 h-5" />
            <span>{isGenerating ? (generationMessage.split('...')[0] || "Generating") + '...' : generateButtonText}</span>
          </button>
          {currentProjectId && !isGenerating && generatedItem && (
            <p className="text-xs text-emerald-400 mt-2 text-center">Saved automatically to your Dashboard.</p>
          )}
        </div>
      </div>

      {/* Right-Hand Preview Area */}
      <div className="flex-1 min-w-0 bg-zinc-900 border border-zinc-800 p-5 sm:p-6 rounded-2xl shadow-xl flex flex-col justify-start items-center min-h-[380px] space-y-4">
        {generatedItem && !isGenerating && generatedItem.type === 'aiGeneratedImage' && selectedInputType === InputType.PIXEL_ART_GENERATOR && generatedItem.sourcePrompt && (
          <div className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl max-h-36 overflow-y-auto">
            <h4 className="text-xs font-semibold text-indigo-300 mb-1">Pixel Art Prompt</h4>
            <pre className="text-xs text-zinc-300 whitespace-pre-wrap font-sans">{generatedItem.sourcePrompt}</pre>
          </div>
        )}

        <div className="w-full flex-grow flex flex-col justify-center items-center">
          {generatedItem && !isGenerating ? (
            <div className="w-full h-full">
              <EditingPreviewScreen
                item={generatedItem}
                onExport={() => setShowExportModal(true)}
                onChatError={setError}
                onUpdateResult={handleUpdateGeneratedItem}
                onRepurpose={handleRepurpose}
                characters={characters}
                defaultVoice={(() => {
                  const primary =
                    generatedItem.assignedCharacters?.[0] ||
                    (selectedInputType === InputType.CHARACTER_STUDIO
                      ? characters.find((c) => c.id === characterStudioFormData.activeCharacterId)
                      : characters.find((c) => selectedCharacterIds.includes(c.id)));
                  return primary?.preferredVoice;
                })()}
                defaultSecondaryVoice={
                  generatedItem.assignedCharacters?.[1]?.preferredVoice ||
                  characters.filter((c) => selectedCharacterIds.includes(c.id))[1]?.preferredVoice
                }
                defaultDeliveryStyle={(() => {
                  const primary =
                    generatedItem.assignedCharacters?.[0] ||
                    (selectedInputType === InputType.CHARACTER_STUDIO
                      ? characters.find((c) => c.id === characterStudioFormData.activeCharacterId)
                      : characters.find((c) => selectedCharacterIds.includes(c.id)));
                  return primary?.deliveryStyle;
                })()}
                defaultLanguageCode={(() => {
                  const primary =
                    generatedItem.assignedCharacters?.[0] ||
                    (selectedInputType === InputType.CHARACTER_STUDIO
                      ? characters.find((c) => c.id === characterStudioFormData.activeCharacterId)
                      : characters.find((c) => selectedCharacterIds.includes(c.id)));
                  return primary ? languageToVoiceCode(primary.defaultLanguage) : undefined;
                })()}
              />
            </div>
          ) : (
            <PreviewArea 
              isGenerating={isGenerating} 
              progress={generationProgress} 
              message={generationMessage}
              storyboardText={storyboardText} 
              conceptImageUrl={conceptImageUrl} 
              selectedInputType={selectedInputType}
            />
          )}
        </div>
      </div>

      {showExportModal && generatedItem && 
        ![
            'script', 
            'enhancementSuggestions', 
            'prompt',
            'contentAnalysisReport',
            'presentationPackage',
            'blogPostPackage' 
        ].includes(generatedItem.type) && (
        <ExportModal 
          item={generatedItem}
          onClose={() => setShowExportModal(false)}
          initialTitle={generatedItem.title} 
          initialDescription={generatedItem.storyboard || generatedItem.description || generatedItem.sourcePrompt || ''} 
          initialHashtags={generatedItem.hashtags || []} 
        />
      )}
    </div>
  );
};

export default CreationWorkflow;
