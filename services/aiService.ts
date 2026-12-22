import { VideoStyle, VideoRatio } from "../types";

export interface ModelRoutingInfo {
  active: {
    textAndMultimodal: string;
    videoUnderstanding: string;
    speechTts: string;
    audioTranscription: string;
  };
  paidKeyRequired: {
    deepVideoReasoning: string;
    imageGeneration: string;
    highQualityImageGeneration: string;
    videoGeneration: string;
    musicGeneration: string;
  };
}

const parseJsonError = async (res: Response, fallback: string): Promise<string> => {
  try {
    const data = await res.json();
    if (data && typeof data.error === "string" && data.error.trim()) {
      return data.error;
    }
  } catch {
    // Non-JSON response; fall back to status text.
  }
  return `${fallback} (HTTP ${res.status})`;
};

export const fetchModelRouting = async (): Promise<ModelRoutingInfo | null> => {
  try {
    const res = await fetch("/api/models");
    if (!res.ok) return null;
    return (await res.json()) as ModelRoutingInfo;
  } catch {
    return null;
  }
};

export const generateTextContent = async (
  promptText: string,
  systemInstruction?: string,
  imageBase64?: string | null,
  targetMimeType?: "application/json" | string,
  mediaBase64?: string | null,
  mediaType?: "image" | "video" | "audio" | "document"
): Promise<string> => {
  const res = await fetch("/api/gemini/text", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      promptText,
      systemInstruction,
      imageBase64: imageBase64 ?? undefined,
      mediaBase64: mediaBase64 ?? undefined,
      mediaType,
      targetMimeType,
    }),
  });

  if (!res.ok) {
    throw new Error(await parseJsonError(res, "Failed to generate content"));
  }

  const data = await res.json();
  if (typeof data.text !== "string") {
    throw new Error("Server returned an unexpected text response format.");
  }
  return data.text;
};

export const generateVoiceoverAudio = async (
  text: string,
  options?: {
    voice?: "Puck" | "Charon" | "Kore" | "Fenrir" | "Zephyr";
    secondaryVoice?: "Puck" | "Charon" | "Kore" | "Fenrir" | "Zephyr";
    mode?: "single" | "dialogue";
    style?: string;
    language?: string;
  }
): Promise<string> => {
  const res = await fetch("/api/gemini/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      voice: options?.voice || "Kore",
      secondaryVoice: options?.secondaryVoice || "Puck",
      mode: options?.mode || "single",
      style: options?.style,
      language: options?.language || "en-US",
    }),
  });

  if (!res.ok) {
    throw new Error(await parseJsonError(res, "Failed to generate voiceover audio"));
  }

  const audioBlob = await res.blob();
  return URL.createObjectURL(audioBlob);
};

export const transcribeAudio = async (
  audioBase64: string,
  prompt = "Transcribe this audio."
): Promise<string> => {
  const res = await fetch("/api/gemini/transcribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ audioBase64, prompt }),
  });

  if (!res.ok) {
    throw new Error(await parseJsonError(res, "Failed to transcribe audio"));
  }

  const data = await res.json();
  return typeof data.text === "string" ? data.text : "";
};

export const generateAiImage = async (
  prompt: string,
  outputMimeType: "image/jpeg" | "image/png" = "image/jpeg",
  aspectRatio?: string,
  seed?: number,
  numVariations = 1,
  stylePreset?: string
): Promise<string> => {
  const res = await fetch("/api/gemini/image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt,
      outputMimeType,
      aspectRatio,
      seed,
      numVariations,
      stylePreset,
    }),
  });

  if (!res.ok) {
    throw new Error(await parseJsonError(res, "Image generation unavailable"));
  }

  const data = await res.json();
  if (!data.imageUrl) {
    throw new Error("No image data returned by server.");
  }
  return data.imageUrl;
};

export const generateAiVideo = async (
  videoPrompt: string,
  duration: string,
  videoStyle: VideoStyle | string,
  videoRatio: VideoRatio | string
): Promise<string> => {
  const res = await fetch("/api/gemini/video", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      videoPrompt,
      duration,
      videoStyle,
      videoRatio,
    }),
  });

  if (!res.ok) {
    throw new Error(await parseJsonError(res, "Video generation unavailable"));
  }

  const data = await res.json();
  if (!data.videoUrl) {
    throw new Error("No video data returned by server.");
  }
  return data.videoUrl;
};

export const generateAiMusic = async (prompt: string): Promise<string> => {
  const res = await fetch("/api/gemini/music", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  if (!res.ok) {
    throw new Error(await parseJsonError(res, "Music generation unavailable"));
  }

  const data = await res.json();
  if (!data.audioUrl) {
    throw new Error("No audio data returned by server.");
  }
  return data.audioUrl;
};

export const generateImageModification = async (
  baseImageBase64: string,
  ageTargetDescription: string,
  genderPreference: string,
  photoStyle: string
): Promise<string> => {
  const descriptionPromptText = `You are an expert image analyst. Concisely describe the person in this image. Focus on:
    - Apparent gender and ethnicity.
    - Hair color, length, and style.
    - Eye color and shape.
    - Face shape (e.g., oval, round, square) and jawline.
    - Forehead height.
    - Nose shape and size (e.g., straight, aquiline, button).
    - Lip shape and thickness.
    - Eyebrow shape and thickness.
    - Presence of distinctive features like glasses, beard, mustache, moles, scars, dimples, freckles.
    - Overall expression or mood if clearly discernible.
    The description should be purely visual, objective, and detailed enough for an artist to recreate the person's likeness accurately. Avoid subjective judgments. Output a concise paragraph.`;

  const detailedDescription = await generateTextContent(
    descriptionPromptText,
    undefined,
    baseImageBase64
  );

  if (!detailedDescription || detailedDescription.trim() === "") {
    throw new Error("Failed to describe the input image for age morphing.");
  }

  const imagePrompt = `Task: Generate a new image of a person.
Original Person's Description (derived from an image - this is the key to their facial identity):
"${detailedDescription}"

Transformation Request:
1. Target Age: The person should appear as ${ageTargetDescription}.
2. Gender: ${genderPreference === "Auto-Detect" ? "Adhere to the gender cues from the original description." : `The gender should be depicted as ${genderPreference}.`}
3. Artistic Style: The final image MUST be a ${photoStyle} style.

Preserve exact facial identity, skin tone, and age-adjusted hair characteristics. No text or watermarks.`;

  return await generateAiImage(imagePrompt, "image/jpeg");
};

export const generateFacialDescription = async (
  baseImageBase64: string
): Promise<string> => {
  const facialDescriptionPrompt = `Analyze the uploaded photo of a person with extreme detail. Provide a comprehensive, objective textual description of their facial features, structure, hairstyle, and unique identifiers so an artist or AI can preserve their likeness accurately.
Focus on face shape, forehead, eyes, eyebrows, nose, cheekbones, mouth/lips, chin/jawline, ears, hair color/style/texture, skin tone, expression, and any distinct marks. Output ONLY the detailed descriptive paragraph.`;

  const description = await generateTextContent(
    facialDescriptionPrompt,
    "You are an expert image analyst specializing in human facial feature extraction for visual replication. Your descriptions must be exceptionally detailed and objective.",
    baseImageBase64
  );

  if (!description || description.trim() === "") {
    throw new Error("Failed to describe the input image for the avatar.");
  }
  return description;
};

export const constructAvengersImagenPrompt = (
  facialDescription: string,
  gender: string,
  superheroStyle: string,
  pose?: string,
  background?: string
): string => {
  let prompt = `Generate a hyper-detailed, stylized superhero avatar with absolute facial fidelity.

PERSON DESCRIPTION (NON-NEGOTIABLE FACIAL BLUEPRINT):
${facialDescription}

1. Facial Identity Lock: Keep the exact same individual with unmistakable facial likeness.
2. Superhero Theme & Style: ${superheroStyle}.
3. Gender Appearance: ${gender === "As per Photo" ? "Adhere strictly to the description." : gender}.
4. Pose: ${pose && pose !== "AI Decides" ? pose : "Dynamic heroic stance with clear facial visibility"}.
5. Background: ${background && background !== "AI Decides" ? background : "Cinematic, dramatic, complementary environment"}.
6. Quality: 4K movie-poster polish, no copyrighted logos or brand marks, 1:1 square aspect ratio.`;

  return prompt;
};

export const parseJsonResponse = <T,>(responseText: string): T | null => {
  let jsonStr = responseText.trim();
  const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
  const match = jsonStr.match(fenceRegex);
  if (match && match[2]) {
    jsonStr = match[2].trim();
  }

  try {
    return JSON.parse(jsonStr) as T;
  } catch (e) {
    console.error("Failed to parse JSON response:", e, "Original text:", responseText);
    return null;
  }
};

export const convertDataUrlToPng = async (dataUrl: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not initialize canvas for PNG conversion."));
          return;
        }
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      } catch (err) {
        reject(err instanceof Error ? err : new Error("Failed to convert image to PNG."));
      }
    };
    img.onerror = () => reject(new Error("Failed to load image for PNG conversion."));
    img.src = dataUrl;
  });
};

export const exportGeneratedContent = async (
  url: string,
  filename: string
): Promise<void> => {
  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error("Export failed:", error);
    throw new Error("Failed to export content.");
  }
};
