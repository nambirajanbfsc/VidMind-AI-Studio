import React, { useCallback, useRef, useState } from 'react';
import { AudioTranscribeFormData } from '../../types';
import { UploadIcon, MicrophoneIcon } from '../icons';

interface AudioTranscribeFormProps {
  data: AudioTranscribeFormData;
  onChange: (data: AudioTranscribeFormData) => void;
}

const AudioTranscribeForm: React.FC<AudioTranscribeFormProps> = ({ data, onChange }) => {
  const [dragOver, setDragOver] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setRecordError(null);
      onChange({
        ...data,
        audioFile: file,
        recordedAudioBase64: null,
        recordedAudioLabel: undefined,
      });
    }
  };

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLLabelElement>) => {
      event.preventDefault();
      event.stopPropagation();
      setDragOver(false);
      const file = event.dataTransfer.files?.[0];
      if (!file) return;
      if (file.type.startsWith('audio/')) {
        setRecordError(null);
        onChange({
          ...data,
          audioFile: file,
          recordedAudioBase64: null,
          recordedAudioLabel: undefined,
        });
      } else {
        setRecordError('Please drop a valid audio file (MP3, WAV, M4A, or WebM).');
      }
      event.dataTransfer.clearData();
    },
    [data, onChange]
  );

  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    setRecordError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecordError('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          onChange({
            ...data,
            audioFile: null,
            recordedAudioBase64: reader.result as string,
            recordedAudioLabel: `Mic recording (${Math.max(1, Math.round(blob.size / 1024))} KB)`,
          });
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch (err) {
      setRecordError(
        err instanceof Error ? err.message : 'Could not access microphone.'
      );
      setIsRecording(false);
    }
  };

  return (
    <div className="space-y-4">
      <label
        htmlFor="audio-transcribe-upload"
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragOver(false);
        }}
        className={`flex flex-col items-center justify-center w-full h-36 border border-dashed rounded-xl cursor-pointer transition-colors ${
          dragOver
            ? 'border-indigo-400 bg-indigo-950/40'
            : 'border-zinc-700 hover:border-zinc-500 bg-zinc-900/70 hover:bg-zinc-900'
        }`}
      >
        <UploadIcon className={`w-8 h-8 mb-2 ${dragOver ? 'text-indigo-400' : 'text-zinc-400'}`} />
        <p className="text-sm text-zinc-200">
          <span className="font-medium text-white">Click to upload audio</span> or drag and drop
        </p>
        <p className="text-xs text-zinc-400 mt-1">MP3, WAV, M4A, WebM up to 18 MB</p>
        <input
          id="audio-transcribe-upload"
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </label>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleRecording}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
            isRecording
              ? 'bg-rose-600 hover:bg-rose-700 border-rose-500 text-white'
              : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-100'
          }`}
        >
          <MicrophoneIcon className={`w-4 h-4 ${isRecording ? 'animate-pulse' : ''}`} />
          <span>{isRecording ? 'Stop Recording' : 'Record from Mic'}</span>
        </button>
      </div>

      {recordError && (
        <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-900 rounded-lg px-3 py-2">
          {recordError}
        </p>
      )}

      {(data.audioFile || data.recordedAudioBase64) && (
        <div className="bg-zinc-900/80 border border-zinc-700 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
          <span className="text-xs text-indigo-300 truncate">
            {data.audioFile ? data.audioFile.name : data.recordedAudioLabel || 'Recorded audio ready'}
          </span>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...data,
                audioFile: null,
                recordedAudioBase64: null,
                recordedAudioLabel: undefined,
              })
            }
            className="text-xs text-zinc-400 hover:text-white shrink-0"
          >
            Clear
          </button>
        </div>
      )}

      <div>
        <label htmlFor="transcribe-instructions" className="block text-xs font-medium text-zinc-300 mb-1">
          Optional Instructions
        </label>
        <input
          id="transcribe-instructions"
          type="text"
          value={data.instructions || ''}
          onChange={(e) => onChange({ ...data, instructions: e.target.value })}
          placeholder="e.g., Include speaker labels, punctuate cleanly, summarize key points"
          className="w-full bg-zinc-900 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>
    </div>
  );
};

export default AudioTranscribeForm;
