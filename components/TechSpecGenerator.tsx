import React, { useState } from 'react';
import { generateTechSpec } from '../services/geminiService';
import { FileText, Cpu, Loader2, Download } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const TechSpecGenerator: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [spec, setSpec] = useState<string>('');

  const defaultFeatures = [
    "Ввод аудио (MP3/WAV/Mic)",
    "Звуковысотный анализ (Pitch/Melody)",
    "Метроритмический анализ (BPM/Rhythm)",
    "Гармонический анализ (Chords/Key)",
    "Спектральный анализ (FFT/Spectrum)",
    "Эмоциональный ML анализ"
  ];

  const techStack = "iOS (SwiftUI), Android (Kotlin), Python (Librosa, Essentia, FastAPI), PostgreSQL, Redis";

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const result = await generateTechSpec(defaultFeatures, techStack);
      setSpec(result);
    } catch (e) {
      setSpec("Ошибка генерации. Пожалуйста, проверьте API ключ.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full bg-gray-900 rounded-xl border border-gray-800 p-6 shadow-xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileText className="text-green-400" /> Генератор Технического Задания
          </h2>
          <p className="text-gray-400 text-sm mt-1">Создает профессиональную спецификацию на основе требований.</p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="mt-4 md:mt-0 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? <Loader2 className="animate-spin w-4 h-4" /> : <Cpu className="w-4 h-4" />}
          {isLoading ? "Генерация..." : "Создать ТЗ"}
        </button>
      </div>

      {spec && (
        <div className="animate-fade-in">
          <div className="bg-gray-950 rounded-lg p-6 border border-gray-800 max-h-[500px] overflow-y-auto custom-scrollbar">
            <article className="prose prose-invert prose-sm max-w-none">
               <ReactMarkdown>{spec}</ReactMarkdown>
            </article>
          </div>
          <div className="mt-4 flex justify-end">
            <button 
                onClick={() => navigator.clipboard.writeText(spec)}
                className="text-sm text-gray-400 hover:text-white flex items-center gap-1"
            >
                <Download className="w-4 h-4" /> Копировать в буфер
            </button>
          </div>
        </div>
      )}
      
      {!spec && !isLoading && (
        <div className="text-center py-12 border-2 border-dashed border-gray-800 rounded-lg text-gray-500">
            Нажмите "Создать ТЗ", чтобы сгенерировать архитектурную документацию для проекта.
        </div>
      )}
    </div>
  );
};

export default TechSpecGenerator;
