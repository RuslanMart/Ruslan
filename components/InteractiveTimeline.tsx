
import React from 'react';
import { TimelineEvent } from '../types';

interface InteractiveTimelineProps {
  events: TimelineEvent[];
  duration: number; // in seconds
  currentTime: number;
  onSeek: (time: number) => void;
}

const InteractiveTimeline: React.FC<InteractiveTimelineProps> = ({ events, duration, currentTime, onSeek }) => {
  if (!events || events.length === 0) return null;

  // Group events by type for layered visualization
  const structureEvents = events.filter(e => e.type === 'structure');
  const chordEvents = events.filter(e => e.type === 'chord');
  const dynamicEvents = events.filter(e => e.type === 'dynamics');

  // Ensure we have a valid duration to prevent division by zero
  const safeDuration = duration > 0 ? duration : 30; // Default to 30s if unknown

  const getLeft = (time: number) => `${(time / safeDuration) * 100}%`;
  const getWidth = (start: number, end: number) => `${((end - start) / safeDuration) * 100}%`;

  const renderTrack = (trackEvents: TimelineEvent[], colorClass: string, height: string, label: string) => (
    <div className="relative w-full mb-4">
      <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider font-semibold">{label}</div>
      <div className={`relative w-full bg-gray-800 rounded-md overflow-hidden ${height}`}>
        {/* Cursor */}
        <div 
            className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10 transition-all duration-75 ease-linear"
            style={{ left: getLeft(currentTime) }}
        />
        
        {trackEvents.map((event, idx) => (
          <div
            key={idx}
            onClick={(e) => {
              e.stopPropagation();
              onSeek(event.startTime);
            }}
            className={`absolute top-0 bottom-0 border-r border-gray-900/50 flex items-center justify-center cursor-pointer hover:brightness-110 transition-all overflow-hidden whitespace-nowrap px-1 ${colorClass}`}
            style={{
              left: getLeft(event.startTime),
              width: getWidth(event.startTime, event.endTime),
            }}
            title={`${event.label} (${event.startTime.toFixed(1)}s - ${event.endTime.toFixed(1)}s)`}
          >
            <span className="text-[10px] font-medium text-white/90 truncate drop-shadow-md">{event.label}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="w-full bg-gray-950 p-4 rounded-xl border border-gray-800 shadow-inner">
      <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
        Интерактивная Хронология
        <span className="text-xs font-normal text-gray-500">(Нажмите на блок для воспроизведения)</span>
      </h3>
      
      {structureEvents.length > 0 && renderTrack(structureEvents, 'bg-blue-600/80', 'h-8', 'Структура')}
      {chordEvents.length > 0 && renderTrack(chordEvents, 'bg-purple-600/80', 'h-6', 'Гармония')}
      {dynamicEvents.length > 0 && renderTrack(dynamicEvents, 'bg-green-600/80', 'h-6', 'Динамика')}
      
      {/* Time Axis */}
      <div className="relative w-full h-4 border-t border-gray-800 mt-2">
        {[0, 0.25, 0.5, 0.75, 1].map((pct) => (
            <div key={pct} className="absolute top-0 -translate-x-1/2 text-[10px] text-gray-600" style={{ left: `${pct * 100}%` }}>
                {(pct * safeDuration).toFixed(0)}s
            </div>
        ))}
      </div>
    </div>
  );
};

export default InteractiveTimeline;
