import React, { useState, useCallback } from 'react';
import ImageUpload from './components/ImageUpload';
import ComparisonView from './components/ComparisonView';
import { editImageWithGemini } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';

const QUICK_ACTIONS = [
  "Remove the watermark",
  "Add a 'Confidential' watermark in red",
  "Make it look like a vintage polaroid",
  "Remove the background",
  "Turn this into a pencil sketch"
];

function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = useCallback(async (file: File) => {
    try {
      const base64 = await fileToBase64(file);
      setOriginalImage(base64);
      setGeneratedImage(null);
      setError(null);
      setPrompt('');
    } catch (err) {
      setError("Failed to load image. Please try another file.");
    }
  }, []);

  const handleGenerate = async () => {
    if (!originalImage) {
      setError("Please upload an image first.");
      return;
    }
    if (!prompt.trim()) {
      setError("Please enter a description of how to edit the image.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const resultBase64 = await editImageWithGemini(originalImage, prompt);
      setGeneratedImage(resultBase64);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while generating the image.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setOriginalImage(null);
    setGeneratedImage(null);
    setPrompt('');
    setError(null);
  };

  const setAction = (action: string) => {
    setPrompt(action);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-brand-500 to-indigo-600 text-white p-2 rounded-lg shadow-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-800">Gemini Nano Editor</span>
            </div>
            <div>
               <a href="https://ai.google.dev" target="_blank" rel="noreferrer" className="text-xs font-medium text-slate-500 hover:text-brand-600 transition-colors">
                 Powered by Gemini 2.5 Flash
               </a>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl mb-4">
            Edit images with <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600">words</span>
          </h1>
          <p className="text-lg text-slate-600">
            Upload an image and tell Gemini how to change it. Add or remove watermarks, apply styles, or edit content intelligently.
          </p>
        </div>

        {/* Main Interface */}
        <div className="space-y-8">
            
            {/* 1. Upload Section (only show if no image selected) */}
            {!originalImage && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <ImageUpload onImageSelected={handleImageSelect} />
                </div>
            )}

            {/* 2. Workspace (show if image selected) */}
            {originalImage && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    
                    <ComparisonView 
                        originalUrl={originalImage} 
                        generatedUrl={generatedImage} 
                        isLoading={isLoading} 
                    />

                    {/* Controls */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                        <div className="flex flex-col space-y-4">
                            <label className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                                Describe your edit
                            </label>
                            
                            <div className="flex gap-3">
                                <div className="relative flex-grow">
                                    <input 
                                        type="text"
                                        value={prompt}
                                        onChange={(e) => setPrompt(e.target.value)}
                                        placeholder="e.g., Remove the watermark from the bottom right..."
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all placeholder:text-slate-400"
                                        onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleGenerate()}
                                    />
                                    {prompt && (
                                        <button 
                                            onClick={() => setPrompt('')}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                                <button
                                    onClick={handleGenerate}
                                    disabled={isLoading || !prompt.trim()}
                                    className={`px-6 py-3 rounded-xl font-semibold text-white shadow-lg shadow-brand-500/30 flex items-center gap-2 transition-all ${
                                        isLoading || !prompt.trim() 
                                        ? 'bg-slate-400 cursor-not-allowed shadow-none' 
                                        : 'bg-brand-600 hover:bg-brand-700 active:scale-95'
                                    }`}
                                >
                                    {isLoading ? 'Processing...' : 'Generate'}
                                    {!isLoading && (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                        </svg>
                                    )}
                                </button>
                            </div>

                            {/* Quick Actions Chips */}
                            <div className="flex flex-wrap gap-2 mt-2">
                                {QUICK_ACTIONS.map((action, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setAction(action)}
                                        className="text-xs bg-slate-100 hover:bg-brand-50 hover:text-brand-700 text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 transition-colors"
                                    >
                                        {action}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-center">
                        <button 
                            onClick={handleReset}
                            className="text-sm text-slate-500 hover:text-red-600 flex items-center gap-1 transition-colors px-4 py-2 hover:bg-red-50 rounded-lg"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Start Over
                        </button>
                    </div>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="fixed bottom-6 right-6 max-w-sm bg-red-50 border-l-4 border-red-500 p-4 rounded shadow-xl animate-in slide-in-from-right duration-300 z-50">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-red-700">{error}</p>
                            <button onClick={() => setError(null)} className="text-xs text-red-500 hover:text-red-800 mt-1 underline">Dismiss</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </main>
    </div>
  );
}

export default App;
