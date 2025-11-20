
import React, { useState, useRef, useEffect } from 'react';
import { Mic, Upload, Play, Pause, Activity, Music2, Square } from 'lucide-react';
import Visualizer from './Visualizer';
import InteractiveTimeline from './InteractiveTimeline';
import ExportMenu from './ExportMenu';
import { analyzeAudioSnippet } from '../services/geminiService';
import { Loader2 } from 'lucide-react';
import { GeminiAnalysisResult } from '../types';

const AnalysisDashboard: React.FC = () => {
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [sourceNode, setSourceNode] = useState<MediaStreamAudioSourceNode | MediaElementAudioSourceNode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<GeminiAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const initAudioContext = () => {
    if (!audioContext) {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      setAudioContext(ctx);
      return ctx;
    }
    return audioContext;
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    resetState();
    const ctx = initAudioContext();
    const url = URL.createObjectURL(file);
    setAudioSrc(url);
    
    // Delay accessing current until render cycle updates ref src
    setTimeout(() => {
        if (audioRef.current) {
             // Create source only if context exists and not created yet
            const source = ctx.createMediaElementSource(audioRef.current);
            source.connect(ctx.destination); 
            setSourceNode(source);
        }
    }, 100);

    performAnalysis(file);
  };

  const performAnalysis = async (blobOrFile: Blob) => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
        const reader = new FileReader();
        reader.readAsDataURL(blobOrFile);
        reader.onloadend = async () => {
            const base64String = (reader.result as string).split(',')[1];
            const result = await analyzeAudioSnippet(base64String, blobOrFile.type || 'audio/wav');
            setAnalysisResult(result);
            setIsAnalyzing(false);
        };
    } catch (e) {
        console.error(e);
        setIsAnalyzing(false);
    }
  };

  const handleMicRecordToggle = async () => {
    if (isRecording) {
        // STOP RECORDING
        mediaRecorderRef.current?.stop();
        setIsRecording(false);
        setIsPlaying(false);
    } else {
        // START RECORDING
        try {
            resetState();
            const ctx = initAudioContext();
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // Visualizer source
            const source = ctx.createMediaStreamSource(stream);
            setSourceNode(source);
            
            // Recorder setup
            const recorder = new MediaRecorder(stream);
            mediaRecorderRef.current = recorder;
            chunksRef.current = [];
            
            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            recorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                const url = URL.createObjectURL(blob);
                setAudioSrc(url);
                
                // Setup playback source after recording stops
                setTimeout(() => {
                    if (audioRef.current) {
                        // Re-init element source for the new blob
                         // Note: in a real app, might need to handle reusing nodes carefully
                         // For simplicity here, we might re-create context or just reconnect if simple
                         const newSource = ctx.createMediaElementSource(audioRef.current);
                         newSource.connect(ctx.destination);
                         setSourceNode(newSource);
                    }
                }, 100);
                
                performAnalysis(blob);
                
                // Stop tracks to release mic
                stream.getTracks().forEach(track => track.stop());
            };

            recorder.start();
            setIsRecording(true);
            setIsPlaying(true); // Visualizer needs isPlaying=true

        } catch (err) {
            console.error("Error accessing microphone:", err);
            alert("Microphone access denied.");
        }
    }
  };

  const resetState = () => {
    if (audioSrc) URL.revokeObjectURL(audioSrc);
    setAudioSrc(null);
    setAnalysisResult(null);
    setIsPlaying(false);
    if (sourceNode) {
        // disconnect old node if possible, though web audio graph management 
        // in React simple hooks can be tricky. 
        try { sourceNode.disconnect(); } catch(e) {}
    }
    setSourceNode(null);
  };

  const togglePlay = () => {
    if (!audioRef.current || !audioSrc) return;
    
    if (isPlaying) {
        audioRef.current.pause();
        if(audioContext?.state === 'running') audioContext.suspend();
    } else {
        audioRef.current.play();
        if(audioContext?.state === 'suspended') audioContext.resume();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimelineSeek = (time: number) => {
    if (audioRef.current) {
        audioRef.current.currentTime = time;
        if (!isPlaying) {
            audioRef.current.play();
            setIsPlaying(true);
            if(audioContext?.state === 'suspended') audioContext.resume();
        }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* Left: Visualizer & Controls */}
      <div className="lg:col-span-2 bg-gray-900 rounded-xl border border-gray-800 p-6 shadow-lg flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Activity className="text-blue-500" /> Визуализация и Ввод
          </h2>
          <div className="flex space-x-2">
            {analysisResult && (
                <ExportMenu data={analysisResult} />
            )}
          </div>
        </div>

        {/* Audio Player & Visualizer Area */}
        <div className="relative">
            <Visualizer 
            audioContext={audioContext} 
            sourceNode={sourceNode} 
            isPlaying={isPlaying} 
            />
            
            {/* Overlay Control for Play/Pause if content loaded */}
            {(audioSrc && !isRecording) && (
                <div className="absolute bottom-4 left-4 flex items-center gap-3 bg-black/40 backdrop-blur-sm px-3 py-1 rounded-full border border-white/10">
                     <button 
                        onClick={togglePlay}
                        className="text-white hover:text-blue-400 transition-colors"
                    >
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </button>
                    <span className="text-xs font-mono text-gray-300">
                        {currentTime.toFixed(1)}s / {duration.toFixed(1)}s
                    </span>
                </div>
            )}
        </div>

        {/* Input Controls */}
        <div className="mt-6 flex flex-col sm:flex-row gap-4">
           <label className={`flex-1 flex flex-col items-center justify-center px-4 py-6 bg-gray-800 border-2 border-dashed rounded-lg cursor-pointer transition-all group ${isRecording ? 'opacity-50 pointer-events-none border-gray-700' : 'border-gray-700 hover:bg-gray-750 hover:border-blue-500'}`}>
                <div className="flex flex-col items-center justify-center pt-2 pb-3">
                    <Upload className="w-8 h-8 mb-2 text-gray-400 group-hover:text-blue-500" />
                    <p className="text-sm text-gray-400">Загрузить файл</p>
                </div>
                <input type="file" className="hidden" accept="audio/*" onChange={handleFileUpload} disabled={isRecording} />
            </label>

            <button 
                onClick={handleMicRecordToggle}
                className={`flex-1 flex flex-col items-center justify-center px-4 py-6 bg-gray-800 border-2 border-dashed rounded-lg cursor-pointer transition-all group ${isRecording ? 'border-red-500 bg-red-900/10 animate-pulse' : 'border-gray-700 hover:bg-gray-750 hover:border-red-500'}`}
            >
                {isRecording ? (
                    <>
                        <Square className="w-8 h-8 mb-2 text-red-500 fill-current" />
                        <p className="text-sm text-red-400 font-semibold">Стоп запись</p>
                    </>
                ) : (
                    <>
                        <Mic className="w-8 h-8 mb-2 text-gray-400 group-hover:text-red-500" />
                        <p className="text-sm text-gray-400">Микрофон</p>
                    </>
                )}
            </button>
        </div>
        
        {/* Timeline Visualization */}
        {analysisResult && (
            <div className="mt-6 animate-fade-in">
                <InteractiveTimeline 
                    events={analysisResult.timeline}
                    duration={duration || 30}
                    currentTime={currentTime}
                    onSeek={handleTimelineSeek}
                />
            </div>
        )}

        <audio ref={audioRef} src={audioSrc || undefined} crossOrigin="anonymous" className="hidden" />
      </div>

      {/* Right: Analysis Results */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 shadow-lg h-fit">
        <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-6">
          <Music2 className="text-purple-500" /> Результаты AI
        </h2>

        {isAnalyzing ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                <Loader2 className="w-10 h-10 animate-spin mb-4 text-purple-500" />
                <p className="text-center">Глубокий анализ структуры,<br/>гармонии и эмоций...</p>
            </div>
        ) : analysisResult ? (
            <div className="space-y-6 animate-fade-in">
                {/* Summary Metrics */}
                <div className="grid grid-cols-2 gap-4">
                     <div className="bg-gray-800 p-3 rounded-lg">
                         <span className="text-xs text-gray-500 uppercase">Тональность</span>
                         <div className="text-lg font-bold text-white">{analysisResult.summary.key || "-"}</div>
                     </div>
                     <div className="bg-gray-800 p-3 rounded-lg">
                         <span className="text-xs text-gray-500 uppercase">BPM</span>
                         <div className="text-lg font-bold text-white">{analysisResult.summary.bpm || "-"}</div>
                     </div>
                </div>

                <div>
                    <h4 className="text-gray-500 text-xs uppercase tracking-wider mb-1">Настроение</h4>
                    <p className="text-xl font-bold text-white capitalize">{analysisResult.summary.mood}</p>
                </div>

                {/* Energy Bar */}
                <div>
                    <div className="flex justify-between mb-1">
                        <span className="text-gray-400 text-sm">Энергия</span>
                        <span className="text-white text-sm font-bold">{analysisResult.summary.energy}%</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-2">
                        <div className="bg-gradient-to-r from-yellow-600 to-yellow-400 h-2 rounded-full" style={{ width: `${analysisResult.summary.energy}%` }}></div>
                    </div>
                </div>

                {/* Instruments Tags */}
                 <div>
                    <h4 className="text-gray-500 text-xs uppercase tracking-wider mb-2">Инструменты</h4>
                    <div className="flex flex-wrap gap-2">
                        {analysisResult.instruments?.map((inst: string, i: number) => (
                            <span key={i} className="px-2 py-1 bg-purple-500/10 text-purple-300 text-xs rounded border border-purple-500/20">
                                {inst}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Vocal Stats if present */}
                {analysisResult.vocalAnalysis && (
                    <div className="pt-4 border-t border-gray-800">
                         <h4 className="text-gray-400 text-sm font-semibold mb-3">Вокальный Профиль</h4>
                         <div className="space-y-2 text-sm">
                             <div className="flex justify-between">
                                 <span className="text-gray-500">Точность</span>
                                 <span className="text-green-400">{analysisResult.vocalAnalysis.pitchAccuracy}%</span>
                             </div>
                             <div className="flex justify-between">
                                 <span className="text-gray-500">Вибрато</span>
                                 <span className="text-gray-300">{analysisResult.vocalAnalysis.vibratoQuality}</span>
                             </div>
                         </div>
                    </div>
                )}
            </div>
        ) : (
            <div className="text-center text-gray-500 py-12 border-2 border-dashed border-gray-800 rounded-lg">
                <p>Ожидание аудиоматериала</p>
                <p className="text-xs mt-2 text-gray-600">Загрузите файл или используйте микрофон для получения подробного отчета.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisDashboard;
