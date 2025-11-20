import React from 'react';
import AnalysisDashboard from './components/AnalysisDashboard';
import FeatureCard from './components/FeatureCard';
import TechSpecGenerator from './components/TechSpecGenerator';
import { AnalysisFeature } from './types';
import { Waves } from 'lucide-react';

const features: AnalysisFeature[] = [
  { id: '1', title: 'Ввод аудио', description: 'Загрузка MP3/WAV, запись с микрофона, напевание.', icon: 'mic', category: 'core' },
  { id: '2', title: 'Звуковысотный анализ', description: 'Амбитус, контур, определение ноты-центра.', icon: 'music', category: 'core' },
  { id: '3', title: 'Метроритм', description: 'BPM, размер, анализ паттернов и синкоп.', icon: 'activity', category: 'core' },
  { id: '4', title: 'Ладотональность', description: 'Тональность, модуляции, хроматизмы.', icon: 'layers', category: 'advanced' },
  { id: '5', title: 'Гармония', description: 'Аккордовые прогрессии и кадансы.', icon: 'music', category: 'advanced' },
  { id: '6', title: 'Спектр', description: 'Спектрограммы в реальном времени, обертоны.', icon: 'chart', category: 'tech' },
  { id: '7', title: 'Динамика', description: 'Громкостной профиль, LUFS, кульминации.', icon: 'zap', category: 'tech' },
  { id: '8', title: 'Структура', description: 'Фразировка, периоды, форма произведения.', icon: 'layers', category: 'advanced' },
  { id: '9', title: 'Мелодика', description: 'Варьирование, секвенции, развитие.', icon: 'music', category: 'advanced' },
  { id: '10', title: 'Эмоции', description: 'Настроение, энергичность, валентность.', icon: 'heart', category: 'core' },
  { id: '11', title: 'Транскрипция', description: 'MusicXML, MIDI, PDF партитуры.', icon: 'type', category: 'tech' },
  { id: '12', title: 'Вокал тест', description: 'Чистота интонации, вибрато, техника.', icon: 'mic', category: 'advanced' },
];

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans selection:bg-blue-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg">
              <Waves className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              MelodyMaster <span className="hidden sm:inline font-light text-gray-500">AI Architect</span>
            </h1>
          </div>
          <div className="text-xs font-mono text-gray-500 border border-gray-800 rounded px-2 py-1">
            v0.1.0 PROTOTYPE
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero / Intro */}
        <div className="mb-12 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">Всесторонний анализ музыкальной материи</h2>
          <p className="text-gray-400 text-lg">
            Прототип системы для глубокого анализа мелодии, ритма, гармонии и эмоций с использованием AI.
          </p>
        </div>

        {/* Main Interactive Dashboard */}
        <AnalysisDashboard />

        {/* Features Grid */}
        <div className="mb-12">
          <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
             <span className="w-2 h-8 bg-blue-500 rounded-full"></span>
             Функциональные Модули
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f) => (
              <FeatureCard key={f.id} feature={f} />
            ))}
          </div>
        </div>

        {/* Tech Spec Generator */}
        <div className="mb-12">
           <TechSpecGenerator />
        </div>
        
        {/* Tech Stack Footer Info */}
        <div className="border-t border-gray-800 pt-8 mt-12">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Целевой Технический Стек</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm text-gray-400">
                <div>
                    <h4 className="text-white mb-2 font-medium">Mobile</h4>
                    <ul className="space-y-1">
                        <li>iOS 14.0+ (SwiftUI)</li>
                        <li>Android 8.0+ (Kotlin)</li>
                    </ul>
                </div>
                <div>
                    <h4 className="text-white mb-2 font-medium">AI & Core</h4>
                    <ul className="space-y-1">
                        <li>Python (Librosa, Essentia)</li>
                        <li>TensorFlow / PyTorch</li>
                        <li>Google Gemini API</li>
                    </ul>
                </div>
                <div>
                    <h4 className="text-white mb-2 font-medium">Backend</h4>
                    <ul className="space-y-1">
                        <li>FastAPI / Node.js</li>
                        <li>PostgreSQL</li>
                        <li>Redis Cache</li>
                    </ul>
                </div>
                <div>
                    <h4 className="text-white mb-2 font-medium">Infrastructure</h4>
                    <ul className="space-y-1">
                        <li>Docker / K8s</li>
                        <li>S3 Object Storage</li>
                        <li>Microservices</li>
                    </ul>
                </div>
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;
