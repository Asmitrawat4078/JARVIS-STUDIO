import React, { useState } from 'react';
import { Eye, Upload, X, Sparkles, RefreshCw, CheckCircle2 } from 'lucide-react';

interface VisionInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  playTone: (freq?: number, type?: OscillatorType) => void;
  addLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SECURITY', source: string, msg: string) => void;
}

export const VisionInspectorModal: React.FC<VisionInspectorModalProps> = ({
  isOpen,
  onClose,
  playTone,
  addLog,
}) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  if (!isOpen) return null;

  // Preset sample screenshot generator using SVG Canvas Data URL
  const generateSampleSvg = (title: string, color: string) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#090d16"/>
      <rect x="20" y="20" width="560" height="50" rx="10" fill="#111827" stroke="#1f2937"/>
      <circle cx="50" cy="45" r="10" fill="${color}"/>
      <text x="75" y="50" fill="#f3f4f6" font-family="monospace" font-size="18" font-weight="bold">${title}</text>
      <rect x="20" y="90" width="360" height="290" rx="10" fill="#111827" stroke="#1f2937"/>
      <rect x="400" y="90" width="180" height="290" rx="10" fill="#111827" stroke="#1f2937"/>
      <text x="40" y="130" fill="#38bdf8" font-family="monospace" font-size="14">JARVIS VISION GROUNDING ACTIVE</text>
      <rect x="40" y="150" width="320" height="80" rx="6" fill="#1e293b"/>
      <rect x="40" y="250" width="320" height="110" rx="6" fill="#1e293b"/>
    </svg>`;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  };

  const sampleScreens = [
    { title: 'OS HUD Dashboard', color: '#06b6d4', url: generateSampleSvg('JARVIS OS HUD DASHBOARD', '#06b6d4') },
    { title: 'Code Editor View', color: '#10b981', url: generateSampleSvg('CODE EDITOR AST VIEW', '#10b981') },
    { title: 'Architecture Graph', color: '#6366f1', url: generateSampleSvg('CORE ARCHITECTURE GRAPH', '#6366f1') },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    const img = selectedImage || sampleScreens[0].url;
    playTone(750, 'sine');
    setIsAnalyzing(true);
    setAnalysisResult(null);
    addLog('INFO', 'VisionPerception', 'Sending frame payload to Gemini Multimodal Vision API...');

    try {
      const res = await fetch('/api/jarvis/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: img,
          prompt: 'Analyze this UI/Screen capture for Jarvis OS. Identify components, accessibility score, and architectural layout.',
        }),
      });

      const data = await res.json();
      setIsAnalyzing(false);

      if (data.success && data.analysis) {
        setAnalysisResult(data.analysis);
        playTone(950, 'sine');
        addLog('SUCCESS', 'VisionPerception', 'Vision frame analysis completed.');
      } else {
        throw new Error(data.error || 'Vision analysis failed');
      }
    } catch (err: any) {
      console.error(err);
      setIsAnalyzing(false);
      addLog('ERROR', 'VisionPerception', err.message || 'Vision API failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#050608]/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0c0e12] border border-[#1a1d23] rounded-lg p-6 w-full max-w-3xl space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#1a1d23] pb-3">
          <div className="flex items-center space-x-2">
            <Eye className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold font-mono text-[#e0e6ed] uppercase tracking-wider">
              Jarvis Multimodal Vision Perception
            </h3>
          </div>

          <button onClick={onClose} className="text-[#6b7280] hover:text-[#e0e6ed] transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selection Area */}
        <div className="space-y-3 font-mono text-xs">
          <label className="text-[#6b7280] uppercase tracking-wider block font-bold text-[10px]">Select or Upload Screen Capture Frame:</label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {sampleScreens.map((sample, idx) => (
              <div
                key={idx}
                onClick={() => {
                  playTone(600, 'sine');
                  setSelectedImage(sample.url);
                }}
                className={`p-2 rounded border cursor-pointer transition-all space-y-2 ${
                  selectedImage === sample.url
                    ? 'bg-[#12151c] border-l-2 border-cyan-400 border-t border-r border-b border-[#1a1d23] shadow-md'
                    : 'bg-[#050608] border border-[#1a1d23] hover:border-cyan-500/40'
                }`}
              >
                <img src={sample.url} alt={sample.title} className="w-full h-24 object-cover rounded border border-[#1a1d23]" />
                <div className="text-[10px] font-bold text-center text-[#e0e6ed] uppercase">{sample.title}</div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center p-4 border-2 border-dashed border-[#1a1d23] rounded bg-[#050608]">
            <label className="cursor-pointer flex items-center space-x-2 text-cyan-400 hover:text-cyan-300 text-xs uppercase tracking-wider font-bold">
              <Upload className="w-4 h-4" />
              <span>Or Upload Custom Image / Screenshot</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleAnalyze}
          disabled={isAnalyzing}
          id="btn-trigger-vision-analysis"
          className="w-full py-3 bg-cyan-400 hover:bg-cyan-300 text-black font-bold rounded text-xs font-mono uppercase tracking-wider transition-colors flex items-center justify-center space-x-2 shadow-[0_0_10px_rgba(34,211,238,0.4)] disabled:opacity-50"
        >
          <Sparkles className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
          <span>{isAnalyzing ? 'Jarvis Vision Perceiving Frame...' : 'Execute Vision Perception Analysis'}</span>
        </button>

        {/* Result Area */}
        {analysisResult && (
          <div className="p-4 bg-[#050608] rounded border border-[#1a1d23] font-mono text-xs space-y-2">
            <div className="flex items-center space-x-2 text-emerald-400 font-bold border-b border-[#1a1d23] pb-2 uppercase text-[10px]">
              <CheckCircle2 className="w-4 h-4" />
              <span>Gemini Multimodal Perception Report</span>
            </div>
            <div className="text-[#94a3b8] whitespace-pre-wrap font-sans leading-relaxed text-xs">
              {analysisResult}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
