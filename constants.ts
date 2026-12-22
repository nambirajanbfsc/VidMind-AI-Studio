
import { InputType, VideoRatio, VideoStyle, VoiceGender, VoiceEmotion, VocalStyle, SongStructure, MusicGenre, SongStyleSettingsData, VideoPlatformPreset } from './types';
import { SparklesIcon, DocumentTextIcon, FilmIcon, PhotoIcon, PlayCircleIcon, DocumentArrowUpIcon, MusicalNoteIcon, CommandLineIcon, PaintBrushIcon, LightBulbIcon, ArrowPathIcon, ChatBubbleLeftRightIcon, UsersIcon, MagnifyingGlassIcon, DocumentChartBarIcon, ClipboardDocumentListIcon, TagIcon, QueueListIcon, VideoCameraIcon, MicrophoneIcon as SpeakerWaveIconFallback } from './components/icons';

export const APP_NAME = "VidMind AI Studio";

export const INPUT_TYPE_OPTIONS = [
  { id: InputType.REELS_CREATOR, label: "Reels Creator", icon: VideoCameraIcon },
  { id: InputType.TEXT_TO_VIDEO_GENERATOR, label: "Text to Video Gen", icon: VideoCameraIcon }, 
  { id: InputType.IDEA_TO_SCRIPT, label: "Idea to Script", icon: SparklesIcon },
  { id: InputType.TEXT_TO_IMAGE_GENERATOR, label: "Text to Image", icon: PaintBrushIcon },
  { id: InputType.IMAGE_TO_AI_IMAGE, label: "Image to AI Image", icon: PaintBrushIcon },
  { id: InputType.PIXEL_ART_GENERATOR, label: "Pixel Art Generator", icon: PaintBrushIcon }, 
  { id: InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR, label: "Social Templates", icon: TagIcon }, 
  { id: InputType.AVENGERS_AVATAR_GENERATOR, label: "Avengers Style Avatar", icon: UsersIcon },
  { id: InputType.AI_PRODUCT_AD_CREATOR, label: "AI Product Video Ad", icon: PlayCircleIcon },
  { id: InputType.AI_PRESENTATION_ASSISTANT, label: "AI Presentation Assistant", icon: QueueListIcon },
  { id: InputType.AI_BLOG_POST_WRITER, label: "AI Blog Post Writer", icon: DocumentTextIcon }, 
  { id: InputType.ENHANCE_VIDEO, label: "Enhance Video", icon: FilmIcon }, 
  { id: InputType.PDF_TO_SCRIPT, label: "PDF to Script", icon: DocumentArrowUpIcon },
  { id: InputType.TEXT_TO_SONG, label: "Text to Song", icon: MusicalNoteIcon },
  { id: InputType.TEXT_TO_PROMPT, label: "Text to Prompt", icon: CommandLineIcon },
  { id: InputType.IMAGE_TO_PROMPT, label: "Image to Prompt", icon: LightBulbIcon }, 
  { id: InputType.AI_PROMPT_REVERSER_TRANSLATOR, label: "AI Prompt Reverser & Translator", icon: ArrowPathIcon },
  { id: InputType.VOICE_STYLE_SYNC, label: "VoiceStyleSync", icon: ChatBubbleLeftRightIcon },
  { id: InputType.AI_AGE_MORPH_GENERATOR, label: "AI Age Morph", icon: UsersIcon },
  { id: InputType.CONTENT_ANALYZER_RECOMMENDER, label: "Content Analyzer", icon: ClipboardDocumentListIcon },
  { id: InputType.AUDIO_TRANSCRIBE, label: "Audio Transcribe", icon: SpeakerWaveIconFallback },
  { id: InputType.CHARACTER_STUDIO, label: "Character Picker", icon: UsersIcon },
];

export interface ToolCategoryConfig {
  id: string;
  label: string;
  paidKeyOnly?: boolean;
  tools: InputType[];
}

export const TOOL_CATEGORIES: ToolCategoryConfig[] = [
  {
    id: 'writing',
    label: 'Scripts & Content',
    tools: [
      InputType.CHARACTER_STUDIO,
      InputType.IDEA_TO_SCRIPT,
      InputType.PDF_TO_SCRIPT,
      InputType.AI_BLOG_POST_WRITER,
      InputType.AI_PRESENTATION_ASSISTANT,
      InputType.CONTENT_ANALYZER_RECOMMENDER,
    ],
  },
  {
    id: 'video',
    label: 'Video & Storyboards',
    tools: [
      InputType.ENHANCE_VIDEO,
      InputType.REELS_CREATOR,
      InputType.TEXT_TO_VIDEO_GENERATOR,
      InputType.AI_PRODUCT_AD_CREATOR,
    ],
  },
  {
    id: 'audio',
    label: 'Audio & Prompts',
    tools: [
      InputType.AUDIO_TRANSCRIBE,
      InputType.VOICE_STYLE_SYNC,
      InputType.TEXT_TO_SONG,
      InputType.TEXT_TO_PROMPT,
      InputType.IMAGE_TO_PROMPT,
      InputType.AI_PROMPT_REVERSER_TRANSLATOR,
    ],
  },
  {
    id: 'visuals',
    label: 'Visuals (Paid Key)',
    paidKeyOnly: true,
    tools: [
      InputType.TEXT_TO_IMAGE_GENERATOR,
      InputType.IMAGE_TO_AI_IMAGE,
      InputType.PIXEL_ART_GENERATOR,
      InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR,
      InputType.AVENGERS_AVATAR_GENERATOR,
      InputType.AI_AGE_MORPH_GENERATOR,
    ],
  },
];

export const TONE_OPTIONS = ["Professional", "Casual", "Funny", "Serious", "Inspiring", "Informative", "Persuasive", "Friendly", "Academic", "Technical", "Storytelling", "Conversational", "Witty", "Empathetic"];
export const LANGUAGE_OPTIONS = ["English", "Spanish", "French", "German", "Hindi", "Tamil", "Mandarin", "Japanese", "Korean", "Urdu", "Telugu", "Malayalam", "Python", "JavaScript", "Java", "C++", "C#", "Ruby", "Go", "Swift", "Kotlin", "PHP", "HTML", "CSS"];
export const ALL_CONTENT_LANGUAGES = LANGUAGE_OPTIONS.filter(lang => !["Python", "JavaScript", "Java", "C++", "C#", "Ruby", "Go", "Swift", "Kotlin", "PHP", "HTML", "CSS"].includes(lang));

export const INDIAN_LANGUAGE_OPTIONS = ["Hindi", "Tamil", "Telugu", "Malayalam", "Kannada", "Bengali", "Marathi", "Punjabi", "Gujarati", "Urdu"];
export const DEFAULT_VOICE_STYLE_PROMPT = "Use a warm, confident Indian female voice with clear articulation, moderate pace, and expressive, motivational tone. The voice should sound trustworthy and inspiring — ideal for awareness videos, commercial storytelling, and regional campaigns. Accent: Indian-English, emotionally grounded.";

export const ANALYSIS_TYPE_OPTIONS = [ 
  "General Readability & Style",
  "SEO Fitness Check",
  "Tone & Sentiment Analysis",
  "Clarity & Conciseness Review",
  "Persuasiveness Evaluation",
  "Grammar & Polish",
  "Target Audience Alignment",
];

export const DURATION_OPTIONS = [
  { label: "Short (<1 min)", value: 1 },
  { label: "Medium (1-3 min)", value: 3 },
  { label: "Long (3-5 min)", value: 5 },
];

// Reels Creator specific constants
export const REELS_TEMPLATE_OPTIONS = [
  "General Purpose", 
  "Seasonal Theme", 
  "Trending Audio Sync", 
  "Product Showcase",
  "Day in the Life",
  "Educational / How-To",
  "Behind the Scenes",
  "Motivational / Quote",
  "Travel Montage",
  "Event Recap",
  "Step-by-Step Tutorial",
  "Unboxing & Review",
  "Before & After Reveal",
  "POV / Storytime",
  "Listicle / Top 5"
];

// Video specific (shared)
export const VIDEO_RATIO_OPTIONS = [
  { id: VideoRatio.NINE_SIXTEEN, label: "9:16 (Vertical)" },
  { id: VideoRatio.SIXTEEN_NINE, label: "16:9 (Landscape)" },
  { id: VideoRatio.ONE_ONE, label: "1:1 (Square)" },
  { id: VideoRatio.FOUR_FIVE, label: "4:5 (Portrait)" },
  { id: VideoRatio.TWO_THIRTY_FIVE_ONE, label: "2.35:1 (CinemaScope)" },
  { id: VideoRatio.ONE_EIGHTY_FIVE_ONE, label: "1.85:1 (Flat Cinema)"},
];

export const VIDEO_STYLE_OPTIONS = Object.values(VideoStyle);
export const CUSTOM_ART_STYLE_OPTIONS = VIDEO_STYLE_OPTIONS; // For Text-to-Video Generator

export const VOICEOVER_LANGUAGES = ALL_CONTENT_LANGUAGES;
export const VOICEOVER_STYLES = ["Male (Deep)", "Male (Energetic)", "Female (Clear)", "Female (Warm)", "Narrator", "Dynamic (Based on Script)"];


// Text-to-Video Generator Specific Constants (formerly Prompt-to-Video)
export const VIDEO_PLATFORM_PRESETS: VideoPlatformPreset[] = [
  { id: "instagram_reel", label: "Instagram Reel (1080x1920)", ratio: VideoRatio.NINE_SIXTEEN, resolution: "1080x1920 Full HD" },
  { id: "youtube_hd", label: "YouTube HD (1920x1080)", ratio: VideoRatio.SIXTEEN_NINE, resolution: "1920x1080 HD" },
  { id: "youtube_4k", label: "YouTube 4K (3840x2160)", ratio: VideoRatio.SIXTEEN_NINE, resolution: "3840x2160 4K UHD" },
  { id: "facebook_square", label: "Facebook Post Square (1080x1080)", ratio: VideoRatio.ONE_ONE, resolution: "1080x1080" },
  { id: "facebook_portrait", label: "Facebook Post Portrait (1080x1350)", ratio: VideoRatio.FOUR_FIVE, resolution: "1080x1350" },
  { id: "short_film_2k_scope", label: "Short Film Scope 2K (2560x1080)", ratio: VideoRatio.TWO_THIRTY_FIVE_ONE, resolution: "2560x1080 (2K Scope)" },
  { id: "short_film_4k_scope", label: "Short Film Scope 4K (4096x1716)", ratio: VideoRatio.TWO_THIRTY_FIVE_ONE, resolution: "4096x1716 (4K DCI Scope)" },
  { id: "cinema_4k_flat", label: "Cinema Flat 4K (3996x2160)", ratio: VideoRatio.ONE_EIGHTY_FIVE_ONE, resolution: "3996x2160 (4K DCI Flat)" },
  { id: "cinema_4k_scope", label: "Cinema Scope 4K (4096x1716)", ratio: VideoRatio.TWO_THIRTY_FIVE_ONE, resolution: "4096x1716 (4K DCI Scope)" },
  { id: "cinema_8k_flat", label: "Cinema Flat 8K (7680x4152)", ratio: VideoRatio.ONE_EIGHTY_FIVE_ONE, resolution: "8K Flat (Conceptual)" },
  { id: "custom", label: "Custom (Define Ratio Below)", ratio: VideoRatio.SIXTEEN_NINE, resolution: "Custom" } 
];

export const AI_VOICEOVER_SPEAKER_STYLES = Object.values(VoiceGender).filter(g => g !== VoiceGender.DUET && g !== VoiceGender.ROBOTIC && g !== VoiceGender.CARTOON && g !== VoiceGender.NONE);
export const AI_VOICEOVER_TONES = Object.values(VoiceEmotion);
export const AI_MUSIC_GENRES = Object.values(MusicGenre);
export const AI_BACKGROUND_AMBIANCE_TYPES = ["None", "Forest Sounds", "City Bustle", "Rainy Day", "Cafe Ambience", "Beach Waves", "Office Hum", "Sci-Fi Drone", "Mystical Whispers"];
export const AI_CAMERA_ANGLES_SUGGESTIONS = ["AI Decides", "Dynamic Mix (Wide, Mid, Close-up)", "Mostly Wide Shots", "Mostly Close-ups", "Drone / Aerial View Focus", "First-Person POV", "Slow Panning Shots"];
export const AI_TRANSITIONS_SUGGESTIONS = ["AI Decides", "Smooth Fades & Dissolves", "Quick Cuts (Action)", "Wipes & Geometric", "Stylized Glitch Effects", "No Transitions (Hard Cuts)"];
export const AI_MOTION_SPEED_OPTIONS = ["Normal", "Slow", "Fast"];
export const AI_FPS_OPTIONS = ["24", "30", "60"];
export const AI_ACTOR_FACE_CUSTOMIZATION_OPTIONS = ["Generic Humanoid", "Realistic Human (Diverse)", "Cartoon Human (Diverse)", "AI Abstract Avatar", "Custom (Upload Likeness - Future)"];


// Song specific constants
export const SONG_MOOD_OPTIONS = ["Uplifting", "Melancholic", "Romantic", "Energetic", "Chill", "Aggressive", "Mysterious", "Celebratory"];
export const VOICE_GENDER_OPTIONS = Object.values(VoiceGender);
export const VOICE_EMOTION_OPTIONS = Object.values(VoiceEmotion);
export const SONG_LANGUAGE_OPTIONS = ALL_CONTENT_LANGUAGES;
export const VOCAL_STYLE_OPTIONS = Object.values(VocalStyle);
export const SONG_STRUCTURE_OPTIONS = Object.values(SongStructure);
export const MUSIC_GENRE_OPTIONS = Object.values(MusicGenre);
export const KEY_SIGNATURE_OPTIONS = [
    "C Major / A Minor", "G Major / E Minor", "D Major / B Minor", "A Major / F# Minor", 
    "E Major / C# Minor", "B Major / G# Minor", "F# Major / D# Minor", "C# Major / A# Minor",
    "F Major / D Minor", "Bb Major / G Minor", "Eb Major / C Minor", "Ab Major / F Minor",
    "Db Major / Bb Minor", "Gb Major / Eb Minor", "Cb Major / Ab Minor", "AI Suggested"
];
export const DEFAULT_TEMPO_BPM = 120;
export const MIN_TEMPO_BPM = 40;
export const MAX_TEMPO_BPM = 220;

export const DEFAULT_SONG_STYLE_SETTINGS: SongStyleSettingsData = {
  voiceGender: VoiceGender.FEMALE,
  voiceEmotion: VoiceEmotion.HAPPY,
  voiceLanguage: SONG_LANGUAGE_OPTIONS[0],
  vocalStyle: VocalStyle.SOFT,
  songStructure: SongStructure.POP_DEFAULT,
  customStructureDetails: "",
  tempoBPM: DEFAULT_TEMPO_BPM,
  keySignature: KEY_SIGNATURE_OPTIONS[0],
  musicGenre: MusicGenre.POP,
  introFade: false,
  outroFade: false,
};

// AI Image Generation (Imagen) specific constants
export const ASPECT_RATIO_OPTIONS_IMAGEN = [
  { id: "1:1", label: "1:1 (Square)" },
  { id: "16:9", label: "16:9 (Landscape)" },
  { id: "9:16", label: "9:16 (Portrait)" },
  { id: "4:3", label: "4:3 (Standard)" },
  { id: "3:4", label: "3:4 (Tall Portrait)" },
];
export const IMAGE_STYLE_PRESET_OPTIONS = ["None", "Photographic", "Cinematic", "Anime", "Watercolor", "Oil Painting", "Charcoal Sketch", "3D Render", "Pixel Art", "Cyberpunk", "Steampunk", "Fantasy Art", "Abstract"];
export const NUM_VARIATIONS_OPTIONS_IMAGEN = [
    { label: "1 Image", value: 1 },
    { label: "2 Images (Preview First)", value: 2 }, 
    { label: "4 Images (Preview First)", value: 4 }, 
];

// Pixel Art Generator specific constants
export const PIXEL_ART_RESOLUTION_OPTIONS = [
  { id: "32x32", label: "32x32px (Icon/Sprite)" },
  { id: "64x64", label: "64x64px (Detailed Sprite)" },
  { id: "128x128", label: "128x128px (Small Scene)" },
  { id: "256x256", label: "256x256px (Large Scene)" },
];
export const PIXEL_ART_STYLE_OPTIONS = [
  "Classic 8-bit", 
  "16-bit SNES Style", 
  "Gameboy Style (4-color)",
  "RPG Maker Style", 
  "Modern Indie Pixel Art",
  "Isometric Pixel Art",
  "Minimalist Pixel Art"
];

// Social Media Template Generator specific constants
export const SOCIAL_MEDIA_TEMPLATE_PLATFORM_OPTIONS = [
  { id: "instagram_post_1_1", name: "Instagram Post", ratio: "1:1", resolution: "1080x1080px" },
  { id: "instagram_story_9_16", name: "Instagram Story", ratio: "9:16", resolution: "1080x1920px" },
  { id: "facebook_post_4_5", name: "Facebook Post", ratio: "4:5", resolution: "1080x1350px" },
  { id: "facebook_post_1_1", name: "Facebook Square Post", ratio: "1:1", resolution: "1080x1080px" },
  { id: "x_post_16_9", name: "X/Twitter Post", ratio: "16:9", resolution: "1600x900px" },
  { id: "youtube_thumbnail_16_9", name: "YouTube Thumbnail", ratio: "16:9", resolution: "1280x720px" },
  { id: "linkedin_post_1_91_1", name: "LinkedIn Post", ratio: "1.91:1", resolution: "1200x627px" },
  { id: "pinterest_pin_2_3", name: "Pinterest Pin", ratio: "2:3", resolution: "1000x1500px" },
];
export const SOCIAL_MEDIA_TEMPLATE_LABEL_OPTIONS = ["NOW SHOWING", "COMING SOON", "THIS WEEK RUNNING", "PREMIERE", "NEW RELEASE", "SPECIAL OFFER", "LIVE SOON", "BOOKING OPEN"];
export const SOCIAL_MEDIA_TEMPLATE_VISUAL_STYLE_OPTIONS = [
    "Glowing Neon Box Sign", 
    "Dynamic Shadow Frame", 
    "Comic-style Burst/Pop-out", 
    "Elegant Glassmorphism", 
    "Bold Sticker Effect", 
    "Minimalist Clean Bar",
    "Grunge Brush Stroke",
    "Cinematic Title Card"
];


// AI Age Morph Generator specific constants
export const TARGET_AGE_OPTIONS = ["Child (5-8 years)", "Teen (13-19 years)", "Young Adult (20-30 years)", "Middle Age (40-55 years)", "Elderly (65+ years)"];
export const GENDER_OPTIONS = ["Auto-Detect", "Male", "Female", "Other"];
export const PHOTO_STYLE_OPTIONS = ["Realistic", "Photorealistic", "Artistic", "Cartoon", "Avatar", "Adventure"];

// Avengers Style Avatar Generator specific constants
export const AVATAR_GENDER_OPTIONS = ["As per Photo", "Male", "Female", "Non-binary/Other"];
export const SUPERHERO_STYLE_OPTIONS = [
    "Ironman-style Armor", "Thor-style Asgardian", "Captain America-style Suit", 
    "Black Panther-style Vibranium Suit", "Dr. Strange-style Mystic Arts", "Hulk-style Gamma Powered",
    "Spiderman-style Webslinger", "Wonder Woman-style Amazonian", "General Superhero Vibe", "Custom God-like Entity"
];
export const AVATAR_POSE_OPTIONS = [
    "AI Decides", "Dynamic Action Pose", "Heroic Power Stance", "Flying/Leaping", 
    "Ready for Battle", "Mystical Incantation", "Hand Glowing with Energy", "Holding Iconic Weapon"
];
export const AVATAR_BACKGROUND_OPTIONS = [
    "AI Decides", "Cosmic Space with Nebulae", "Futuristic Cityscape at Night", "Epic Battlefield Ruins", 
    "Ancient Temple Fusion", "Abstract Energy Field", "Stormy Skies with Lightning", "Volcanic Landscape"
];

// AI Product Ad Creator specific constants
export const PRODUCT_CATEGORY_OPTIONS = ["Electronics", "Fashion", "Home Goods", "Beauty & Personal Care", "Food & Beverage", "Health & Wellness", "Toys & Games", "Automotive", "Software/App", "Services", "Other"];
export const TARGET_AUDIENCE_OPTIONS = ["General Public", "Teenagers", "Young Adults (18-25)", "Adults (26-40)", "Middle-Aged Adults (41-60)", "Seniors (60+)", "Parents", "Tech Enthusiasts", "Gamers", "Fitness Conscious", "Eco-Conscious Consumers", "Luxury Buyers", "Budget Shoppers", "Small Business Owners", "Other"];
export const AD_STYLE_OPTIONS = VIDEO_STYLE_OPTIONS.filter(style => 
    [
        VideoStyle.MODERN_SLEEK, VideoStyle.WARM_FRIENDLY, VideoStyle.ENERGETIC_YOUTHFUL,
        VideoStyle.LUXURIOUS_ELEGANT, VideoStyle.HUMOROUS_QUIRKY, VideoStyle.INFORMATIVE_DIRECT,
        VideoStyle.VINTAGE_RETRO, VideoStyle.MINIMALIST_CLEAN, VideoStyle.GRUNGY_URBAN, 
        VideoStyle.SURREAL_ABSTRACT, VideoStyle.CINEMATIC
    ].includes(style as VideoStyle)
);

export const AD_DURATION_OPTIONS = [
    { label: "15 Seconds (Short)", value: "15 seconds" },
    { label: "30 Seconds (Standard)", value: "30 seconds" },
    { label: "60 Seconds (Longer)", value: "60 seconds" },
    { label: "Custom (Up to 3 mins)", value: "Custom" }
];


// AI Presentation Assistant specific constants
export const PRESENTATION_AUDIENCE_OPTIONS = ["General Public", "Technical Experts", "Executives/Management", "Students/Academia", "Investors", "Colleagues/Team Members"];
export const PRESENTATION_STYLE_OPTIONS = ["Informative & Direct", "Engaging & Storytelling", "Minimalist & Modern", "Data-Driven & Analytical", "Inspirational & Motivational", "Interactive & Workshop-style"];
export const NUM_CORE_SLIDES_OPTIONS = [
    { label: "3 Slides", value: 3 },
    { label: "5 Slides", value: 5 },
    { label: "7 Slides", value: 7 },
    { label: "10 Slides", value: 10},
];

// AI Blog Post Writer specific constants
export const BLOG_LENGTH_OPTIONS = [
    { label: "Short (~300 words)", value: "Short" },
    { label: "Medium (~700 words)", value: "Medium" },
    { label: "Long (~1200 words)", value: "Long" },
];


// Social Media Platforms for Export Modal
export const SOCIAL_PLATFORMS = [
  "YouTube",
  "X (Twitter)",
  "Instagram",
  "Facebook",
  "Blogger",
  "LinkedIn",
  "Pinterest",
  "TikTok",
  "General Blog/Website Post"
];

export const GENERATION_STEPS_MAPPING = {
  [InputType.REELS_CREATOR]: [
    "Initializing Reels Creator...",
    "Analyzing script for scene detection and timing...",
    "Selecting voice style and syncing dialogue...",
    "Suggesting music and SFX based on mood...",
    "Generating cinematic video scenes storyboard...",
    "Applying branding colors and watermark notes...",
    "Generating and synchronizing caption cues...",
    "Assembling final 9:16 Reel storyboard...",
    "Reel storyboard complete!",
  ],
  [InputType.TEXT_TO_VIDEO_GENERATOR]: [ 
    "Initializing Video Storyboard Generator...",
    "Analyzing text, voice, and image prompts...",
    "Processing video format, style, and audio settings...",
    "Constructing detailed multi-modal prompt...",
    "Generating multi-scene storyboard based on prompt...",
    "Building scene-by-scene video storyboard...",
    "Applying custom art style and emotion/mood notes...",
    "Integrating voiceover and music cues into timeline...",
    "Finalizing production storyboard package...",
    "Video storyboard complete!",
  ],
  [InputType.PIXEL_ART_GENERATOR]: [ 
    "Initializing Pixel Art Generator...",
    "Analyzing text prompt, style, and resolution settings...",
    "Constructing detailed pixel art prompt...",
    "Generating image with AI...",
    "Optimizing pixel art output...",
    "Finalizing AI-generated pixel art...",
  ],
  [InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR]: [
    "Initializing Social Media Template Generator...",
    "Analyzing platform, label, style, and instructions...",
    "Constructing template layout prompt...",
    "Generating social media image template...",
    "Finalizing AI-generated social media template...",
  ],
  [InputType.IDEA_TO_SCRIPT]: [
    "Initializing script generation...",
    "Analyzing idea, tone, and language...",
    "Brainstorming script concepts with AI...",
    "Drafting scenes and dialogue using AI Text Generation...",
    "Formatting script output...",
    "Finalizing AI-generated script...",
  ],
  [InputType.PDF_TO_SCRIPT]: [
    "Initializing PDF to script conversion...",
    "Reading uploaded PDF document...",
    "Analyzing context image (if provided)...",
    "Extracting key information with AI...",
    "Structuring video script from PDF data...",
    "Refining script for selected video style and voiceover requirements...",
    "Finalizing AI-generated script from PDF...",
  ],
  [InputType.TEXT_TO_IMAGE_GENERATOR]: [
    "Initializing AI image generator...",
    "Analyzing text prompt and style settings...",
    "Preparing image generation parameters...",
    "Generating image with AI...",
    "Optimizing image output...",
    "Finalizing AI-generated image...",
  ],
  [InputType.IMAGE_TO_AI_IMAGE]: [ 
    "Initializing AI image generator...",
    "Analyzing text prompt and style settings...",
    "Preparing image generation parameters...",
    "Generating new image with AI...",
    "Optimizing image output...",
    "Finalizing AI-generated image...",
  ],
  [InputType.AVENGERS_AVATAR_GENERATOR]: [
    "Initializing Avengers Style Avatar generator...",
    "Processing uploaded photo...",
    "Analyzing facial features from photo with Gemini...",
    "Constructing detailed superhero prompt...",
    "Generating Avengers-style avatar with AI...",
    "Optimizing avatar image output...",
    "Finalizing AI-generated Avengers avatar...",
  ],
  [InputType.AI_PRODUCT_AD_CREATOR]: [
    "Initializing Product Ad Storyboard Generator...",
    "Analyzing product details and style settings...",
    "Formulating detailed prompt for ad concept...",
    "Reviewing creative direction and pacing...",
    "Drafting ad scenes and visual hooks...",
    "Finalizing copy, voiceover, and CTA...",
    "Encoding final ad storyboard...",
    "Product ad storyboard complete!",
  ],
  [InputType.AI_PRESENTATION_ASSISTANT]: [ 
    "Initializing AI Presentation Assistant...",
    "Analyzing topic, outline, audience, and style...",
    "Drafting overall presentation structure and slide titles...",
    "Generating content for Title Slide...",
    "Designing visual concept for Title Slide...",
    "Generating speaker notes for Title Slide...",
    "Finalizing AI-generated Presentation Package...",
  ],
  [InputType.AI_BLOG_POST_WRITER]: [ 
    "Initializing AI Blog Post Writer...",
    "Analyzing topic, outline, keywords, and style...",
    "Drafting engaging blog post structure and content with AI...",
    "Preparing featured visual concept...", 
    "Finalizing AI-generated Blog Post...",
  ],
  [InputType.ENHANCE_VIDEO]: [ 
    "Initializing video enhancement analysis...",
    "Preparing uploaded video clip...",
    "Generating AI suggestions for improvement (color, audio, effects)...",
    "Compiling enhancement report...",
    "Finalizing video enhancement suggestions package...",
  ],
  [InputType.TEXT_TO_SONG]: [ 
    "Initializing song creation...",
    "Analyzing lyrics, mood, and style...",
    "Writing verse and chorus structure...",
    "Planning chord progression and arrangement...",
    "Defining vocal delivery cues...",
    "Generating themed album art if available...",
    "Finalizing song lyrics & arrangement package...",
  ],
  [InputType.TEXT_TO_PROMPT]: [
    "Initializing prompt generation...",
    "Analyzing input text and target language...",
    "Applying prompt engineering principles with AI...",
    "Generating optimized prompt using AI Text Generation...",
    "Formatting prompt output...",
    "Finalizing AI-generated prompt...",
  ],
  [InputType.IMAGE_TO_PROMPT]: [ 
    "Initializing image-to-prompt AI...",
    "Processing uploaded image...",
    "Analyzing image with Gemini Vision...",
    "Generating descriptive prompt in selected language...",
    "Finalizing AI-generated prompt from image...",
  ],
  [InputType.AI_PROMPT_REVERSER_TRANSLATOR]: [
    "Initializing AI Prompt Reverser & Translator...",
    "Processing uploaded image...",
    "Analyzing image to reverse-engineer English prompt...",
    "Translating English prompt to selected Indian language...",
    "Formatting combined output...",
    "Finalizing reversed and translated prompt package...",
  ],
  [InputType.VOICE_STYLE_SYNC]: [
    "Initializing VoiceStyleSync process...",
    "Preparing voice reference details...",
    "Generating voice style description...",
    "Translating video script to target language (if applicable)...",
    "Preparing concept image (if available)...",
    "Packaging narration elements for video...",
    "VoiceStyleSync narration package complete.",
  ],
  [InputType.AI_AGE_MORPH_GENERATOR]: [
    "Initializing AI Age Morph Generator...",
    "Processing uploaded image...",
    "Analyzing target age, gender, and style parameters...",
    "Constructing age morph prompt...",
    "Requesting image modification from AI...",
    "Receiving and processing morphed image...",
    "Finalizing AI-generated age morph...",
  ],
  [InputType.CONTENT_ANALYZER_RECOMMENDER]: [ 
    "Initializing Content Analyzer & Recommender...",
    "Preparing text for AI analysis...",
    "Performing in-depth analysis based on your selection...",
    "Generating recommendations and insights...",
    "Formatting analysis report...",
    "Content analysis complete.",
  ],
  [InputType.AUDIO_TRANSCRIBE]: [
    "Preparing audio clip...",
    "Transcribing speech with Gemini Audio...",
    "Formatting transcript...",
    "Audio transcription complete.",
  ],
  [InputType.CHARACTER_STUDIO]: [
    "Loading character profile...",
    "Building character sheet with Gemini...",
    "Formatting visual and voice direction...",
    "Character sheet complete.",
  ],
};
