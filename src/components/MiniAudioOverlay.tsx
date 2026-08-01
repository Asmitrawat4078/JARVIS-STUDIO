import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Sparkles, Send, Minimize2, Radio, Zap, CheckCircle2 } from 'lucide-react';
import { TargetHighlight } from '../types';
import { parseJarvisCommand } from '../utils/jarvisCommandParser';

interface MiniAudioOverlayProps {
  onExecuteCommand: (cmd: string) => void;
  lastSpeechResponse: string;
  isListening: boolean;
  setIsListening: (listening: boolean) => void;
  playTone: (freq?: number, type?: OscillatorType) => void;
  onMaximize: () => void;
}

export const MiniAudioOverlay: React.FC<MiniAudioOverlayProps> = ({
  onExecuteCommand,
  lastSpeechResponse,
  isListening,
  setIsListening,
  playTone,
  onMaximize,
}) => {
  const [transcript, setTranscript] = useState('');
  const [autoSubmit, setAutoSubmit] = useState(true);
  const [micActive, setMicActive] = useState(false);
  const [audioWaves, setAudioWaves] = useState<number[]>([15, 30, 60, 45, 80, 50, 25, 70, 40]);
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<any>(null);

  // Animate audio waveform bars when listening
  useEffect(() => {
    let interval: any;
    if (micActive || isListening) {
      interval = setInterval(() => {
        setAudioWaves(Array.from({ length: 9 }, () => Math.floor(Math.random() * 75) + 15));
      }, 120);
    } else {
      setAudioWaves([15, 20, 15, 20, 15, 20, 15, 20, 15]);
    }
    return () => clearInterval(interval);
  }, [micActive, isListening]);

  // Web Speech Recognition logic with AUTO-SUBMIT
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setMicActive(true);
        setIsListening(true);
        playTone(880, 'sine');
      };

      rec.onresult = (e: any) => {
        let currentTranscript = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          currentTranscript += e.results[i][0].transcript;
        }
        setTranscript(currentTranscript);

        // Reset auto-submit timer on active speech
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

        // If continuous speech gives final result & autoSubmit is enabled
        if (e.results[0].isFinal && autoSubmit && currentTranscript.trim()) {
          const finalMsg = currentTranscript.trim();
          playTone(1200, 'sine');
          onExecuteCommand(finalMsg);
          setTranscript('');
        }
      };

      rec.onerror = () => {
        setMicActive(false);
        setIsListening(false);
      };

      rec.onend = () => {
        setMicActive(false);
        setIsListening(false);

        // Auto submit remaining transcript if non-empty
        if (autoSubmit && transcript.trim()) {
          const textToSubmit = transcript.trim();
          onExecuteCommand(textToSubmit);
          setTranscript('');
        }
      };

      recognitionRef.current = rec;
    }
  }, [autoSubmit, onExecuteCommand, transcript]);

  const toggleListen = () => {
    if (!recognitionRef.current) {
      // Fallback dummy audio toggle
      if (micActive) {
        setMicActive(false);
        setIsListening(false);
      } else {
        setMicActive(true);
        setIsListening(true);
        setTranscript('Jarvis, point to telemetry');
        setTimeout(() => {
          if (autoSubmit) {
            onExecuteCommand('Jarvis, point to telemetry');
            setTranscript('');
            setMicActive(false);
            setIsListening(false);
          }
        }, 1500);
      }
      return;
    }

    if (micActive) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transcript.trim()) return;
    onExecuteCommand(transcript.trim());
    setTranscript('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-[120] font-mono animate-fadeIn">
      <div className="bg-[#050811]/95 border-2 border-[#00BFFF]/60 rounded-3xl p-4 shadow-[0_0_35px_rgba(0,191,255,0.35)] backdrop-blur-2xl w-80 sm:w-96 text-white space-y-3">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-[#00BFFF]/20 pb-2">
          <div className="flex items-center space-x-2">
            <div className="relative flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-[#00BFFF] animate-ping opacity-75" />
              <Radio className="w-4 h-4 text-[#00BFFF] relative z-10" />
            </div>
            <span className="text-xs font-bold tracking-wider text-[#00BFFF]">
              AUDIO MINI OVERLAY
            </span>
          </div>

          <div className="flex items-center space-x-2">
            {/* Auto Submit Switch */}
            <button
              onClick={() => {
                setAutoSubmit(!autoSubmit);
                playTone(600, 'sine');
              }}
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors flex items-center space-x-1 ${
                autoSubmit
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
              title="Auto-submit voice inputs when speech pauses"
            >
              <Zap className="w-2.5 h-2.5" />
              <span>{autoSubmit ? 'AUTO-SUBMIT ON' : 'MANUAL'}</span>
            </button>

            <button
              onClick={() => {
                playTone(500, 'sine');
                onMaximize();
              }}
              className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg transition-colors"
              title="Expand to Full HUD"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Audio Wave Visualizer */}
        <div className="flex items-center justify-center space-x-1.5 h-10 bg-[#00BFFF]/5 rounded-xl border border-[#00BFFF]/15 px-3">
          {audioWaves.map((height, idx) => (
            <div
              key={idx}
              className="w-1.5 rounded-full bg-gradient-to-t from-[#0055ff] to-[#00BFFF] transition-all duration-100"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>

        {/* Live Response or Speech Output */}
        <div className="bg-[#000000]/60 border border-[#00BFFF]/20 rounded-xl p-2.5 min-h-[50px] flex items-center space-x-2">
          <Volume2 className="w-4 h-4 text-[#00BFFF] flex-shrink-0 animate-pulse" />
          <p className="text-xs text-cyan-200 line-clamp-2 leading-tight">
            {transcript ? (
              <span className="italic text-emerald-300">"{transcript}"</span>
            ) : lastSpeechResponse ? (
              lastSpeechResponse
            ) : (
              <span className="text-slate-500">Listening for speech commands...</span>
            )}
          </p>
        </div>

        {/* Form and Voice Trigger */}
        <form onSubmit={handleManualSubmit} className="flex items-center space-x-2">
          <button
            type="button"
            onClick={toggleListen}
            className={`p-2.5 rounded-xl border transition-all duration-300 ${
              micActive
                ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                : 'bg-[#00BFFF]/10 border-[#00BFFF]/40 text-[#00BFFF] hover:bg-[#00BFFF]/20'
            }`}
          >
            {micActive ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={autoSubmit ? 'Voice auto-submits or type...' : 'Type voice override...'}
            className="flex-1 bg-[#090e1c] border border-[#00BFFF]/30 rounded-xl px-3 py-1.5 text-xs text-[#00BFFF] placeholder:text-slate-600 focus:outline-none focus:border-[#00BFFF]"
          />

          <button
            type="submit"
            className="p-2.5 bg-[#00BFFF] hover:bg-cyan-400 text-black rounded-xl font-bold transition-all shadow-[0_0_10px_rgba(0,191,255,0.4)]"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Voice Shortcuts */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {['Point to memory', 'Open sandbox', 'System status', 'Click execute'].map((cmd) => (
            <button
              key={cmd}
              onClick={() => {
                playTone(900, 'sine');
                onExecuteCommand(cmd);
              }}
              className="text-[10px] bg-[#00BFFF]/10 hover:bg-[#00BFFF]/25 text-cyan-300 border border-[#00BFFF]/30 px-2 py-1 rounded-lg transition-colors"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
