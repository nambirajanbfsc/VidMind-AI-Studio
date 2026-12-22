import React, { useCallback, useState } from 'react';
import { PdfToScriptFormData } from '../../types';
import { UploadIcon, PhotoIcon, TrashIcon } from '../icons';

interface PdfToScriptFormProps {
  data: PdfToScriptFormData;
  onChange: (data: PdfToScriptFormData) => void;
}

const PdfToScriptForm: React.FC<PdfToScriptFormProps> = ({ data, onChange }) => {
  const [dragOverPdf, setDragOverPdf] = useState(false);
  const [dragOverImage, setDragOverImage] = useState(false);

  const handlePdfFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onChange({ ...data, pdfFile: event.target.files[0] });
    }
  };

  const handleImageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onChange({ ...data, imageFile: event.target.files[0] });
    }
  };

  const handleDropPdf = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOverPdf(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
       if (event.dataTransfer.files[0].type === 'application/pdf') {
        onChange({ ...data, pdfFile: event.dataTransfer.files[0] });
      } else {
        alert("Please upload a valid PDF file.");
      }
      event.dataTransfer.clearData();
    }
  }, [data, onChange]);

  const handleDropImage = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOverImage(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      if (event.dataTransfer.files[0].type.startsWith('image/')) {
        onChange({ ...data, imageFile: event.dataTransfer.files[0] });
      } else {
        alert("Please upload a valid image file.");
      }
      event.dataTransfer.clearData();
    }
  }, [data, onChange]);

  const removeImage = () => {
    onChange({ ...data, imageFile: null });
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-1">Upload PDF Document (Required)</label>
        <label
          htmlFor="pdf-upload"
          onDrop={handleDropPdf}
          onDragOver={(e) => { e.preventDefault(); setDragOverPdf(true); }}
          onDragLeave={() => setDragOverPdf(false)}
          className={`flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                      ${dragOverPdf ? 'border-pink-500 bg-pink-900/30' : 'border-violet-600 hover:border-violet-500 bg-violet-700 hover:bg-violet-600/70'}`}
        >
          <UploadIcon className={`w-10 h-10 mb-2 ${dragOverPdf ? 'text-pink-400' : 'text-gray-400'}`} />
          <p className={`mb-1 text-sm ${dragOverPdf ? 'text-pink-300' : 'text-gray-300'}`}>
            <span className="font-semibold">Click to upload PDF</span> or drag & drop
          </p>
          <p className="text-xs text-gray-400">PDF document up to 20MB</p>
          <input id="pdf-upload" type="file" accept="application/pdf" className="hidden" onChange={handlePdfFileChange} />
        </label>
        
        {data.pdfFile && (
          <div className="mt-2">
            <h4 className="text-xs font-medium text-gray-200 mb-0.5">Selected PDF:</h4>
            <p className="text-sm text-pink-300 bg-violet-700/50 p-1.5 rounded-md truncate">{data.pdfFile.name}</p>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-200 mb-1">Upload Context Image (Optional)</label>
        <label
          htmlFor="pdf-context-image-upload"
          onDrop={handleDropImage}
          onDragOver={(e) => { e.preventDefault(); setDragOverImage(true); }}
          onDragLeave={() => setDragOverImage(false)}
          className={`flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${dragOverImage ? 'border-pink-500 bg-pink-900/30' : 'border-violet-600 hover:border-violet-500 bg-violet-700 hover:bg-violet-600/70'}`}
        >
          <UploadIcon className={`w-8 h-8 mb-2 ${dragOverImage ? 'text-pink-400' : 'text-gray-400'}`} />
          <p className={`text-sm ${dragOverImage ? 'text-pink-300' : 'text-gray-300'}`}>
            <span className="font-semibold">Upload context image</span> or drag & drop
          </p>
          <p className="text-xs text-gray-400">PNG, JPG (for visual context)</p>
          <input id="pdf-context-image-upload" type="file" accept="image/*" className="hidden" onChange={handleImageFileChange} />
        </label>
        {data.imageFile && (
          <div className="mt-2 p-2 bg-violet-700/50 rounded-md">
            <h4 className="text-xs font-medium text-gray-200 mb-1">Context Image:</h4>
            <div className="flex items-center space-x-2">
              <PhotoIcon className="w-5 h-5 text-pink-300" />
              <p className="text-sm text-pink-300 truncate flex-grow">{data.imageFile.name}</p>
              <button
                onClick={removeImage}
                className="text-red-400 hover:text-red-300 p-0.5 rounded-full"
                title="Remove image"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
      <p className="mt-1 text-xs text-gray-400">AI will extract text from the PDF. The optional image can provide visual context for scene generation.</p>
    </div>
  );
};

export default PdfToScriptForm;