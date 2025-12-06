import React, { useState } from 'react';

interface ComparisonViewProps {
  originalUrl: string;
  generatedUrl: string | null;
  isLoading: boolean;
}

const ComparisonView: React.FC<ComparisonViewProps> = ({ originalUrl, generatedUrl, isLoading }) => {
  const [activeTab, setActiveTab] = useState<'original' | 'generated' | 'split'>('split');

  return (
    <div className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Mobile Tabs */}
        <div className="flex border-b border-slate-100 md:hidden">
            <button 
                onClick={() => setActiveTab('original')}
                className={`flex-1 py-3 text-sm font-medium ${activeTab === 'original' ? 'text-brand-600 border-b-2 border-brand-600' : 'text-slate-500'}`}
            >
                Original
            </button>
            <button 
                onClick={() => setActiveTab('generated')}
                className={`flex-1 py-3 text-sm font-medium ${activeTab === 'generated' ? 'text-brand-600 border-b-2 border-brand-600' : 'text-slate-500'}`}
            >
                Result
            </button>
        </div>

      <div className="relative p-4 md:p-6 min-h-[300px] md:min-h-[400px] flex items-center justify-center bg-slate-50">
        
        {/* Mobile View: Tabbed */}
        <div className="md:hidden w-full h-full flex items-center justify-center">
             {activeTab === 'original' && (
                 <img src={originalUrl} alt="Original" className="max-w-full max-h-[500px] object-contain rounded-lg shadow-sm" />
             )}
             {activeTab === 'generated' && (
                 isLoading ? (
                    <div className="flex flex-col items-center justify-center space-y-4 text-slate-400">
                        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
                        <p className="text-sm animate-pulse">Generating magic...</p>
                    </div>
                 ) : generatedUrl ? (
                    <img src={generatedUrl} alt="Generated" className="max-w-full max-h-[500px] object-contain rounded-lg shadow-sm" />
                 ) : (
                    <div className="text-center text-slate-400 p-8">
                        <p>Result will appear here</p>
                    </div>
                 )
             )}
        </div>

        {/* Desktop View: Side-by-Side */}
        <div className="hidden md:grid md:grid-cols-2 gap-8 w-full h-full">
            <div className="flex flex-col items-center space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-100">Original</span>
                <div className="relative group w-full flex-1 flex items-center justify-center">
                    <img src={originalUrl} alt="Original" className="max-w-full max-h-[500px] object-contain rounded-lg shadow-md transition-transform duration-300 group-hover:scale-[1.01]" />
                </div>
            </div>

            <div className="flex flex-col items-center space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-100">Result</span>
                <div className="relative w-full flex-1 flex items-center justify-center bg-slate-100 rounded-xl border border-dashed border-slate-300 min-h-[300px]">
                    {isLoading ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm rounded-xl z-10">
                            <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mb-4"></div>
                            <p className="text-slate-600 font-medium animate-pulse">Processing with Gemini...</p>
                        </div>
                    ) : generatedUrl ? (
                        <img src={generatedUrl} alt="Generated" className="max-w-full max-h-[500px] object-contain rounded-lg shadow-md animate-in fade-in zoom-in duration-500" />
                    ) : (
                        <div className="text-slate-400 text-center px-6">
                            <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                            </svg>
                            <p>Enter a prompt to see the magic happen</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ComparisonView;
