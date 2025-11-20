import React from 'react';
import { Activity, Music, Mic, FileAudio, Zap, Layers, BarChart3, Heart, Type, Database, Smartphone, Server } from 'lucide-react';
import { AnalysisFeature } from '../types';

const iconMap: Record<string, React.ReactNode> = {
  "mic": <Mic className="w-6 h-6" />,
  "music": <Music className="w-6 h-6" />,
  "activity": <Activity className="w-6 h-6" />,
  "file": <FileAudio className="w-6 h-6" />,
  "zap": <Zap className="w-6 h-6" />,
  "layers": <Layers className="w-6 h-6" />,
  "chart": <BarChart3 className="w-6 h-6" />,
  "heart": <Heart className="w-6 h-6" />,
  "type": <Type className="w-6 h-6" />,
  "db": <Database className="w-6 h-6" />,
  "mobile": <Smartphone className="w-6 h-6" />,
  "server": <Server className="w-6 h-6" />
};

interface FeatureCardProps {
  feature: AnalysisFeature;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ feature }) => {
  return (
    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 p-4 rounded-lg hover:border-blue-500 transition-all duration-300 group">
      <div className="flex items-start space-x-4">
        <div className="p-2 bg-gray-700 rounded-lg text-blue-400 group-hover:text-white group-hover:bg-blue-600 transition-colors">
          {iconMap[feature.icon] || <Activity />}
        </div>
        <div>
          <h3 className="font-semibold text-gray-100 text-sm md:text-base">{feature.title}</h3>
          <p className="text-xs md:text-sm text-gray-400 mt-1 leading-relaxed">{feature.description}</p>
        </div>
      </div>
    </div>
  );
};

export default FeatureCard;
