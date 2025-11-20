import React, { useEffect, useRef } from 'react';

interface VisualizerProps {
  audioContext: AudioContext | null;
  sourceNode: MediaStreamAudioSourceNode | MediaElementAudioSourceNode | null;
  isPlaying: boolean;
}

const Visualizer: React.FC<VisualizerProps> = ({ audioContext, sourceNode, isPlaying }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number>();

  useEffect(() => {
    if (!audioContext || !sourceNode) return;

    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 2048;
    sourceNode.connect(analyser);
    // If it's an element source, we need to connect to destination to hear it
    if (sourceNode instanceof MediaElementAudioSourceNode) {
        analyser.connect(audioContext.destination);
    }
    
    analyzerRef.current = analyser;

    return () => {
      analyser.disconnect();
    };
  }, [audioContext, sourceNode]);

  const draw = () => {
    const canvas = canvasRef.current;
    const analyser = analyzerRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);

    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = 'rgb(20, 20, 25)'; // Match dark bg
    ctx.fillRect(0, 0, width, height);

    const barWidth = (width / bufferLength) * 2.5;
    let barHeight;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      barHeight = dataArray[i] / 2; // Scale down slightly

      // Gradient color based on height/intensity
      const r = barHeight + (25 * (i/bufferLength));
      const g = 250 * (i/bufferLength);
      const b = 50;

      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, height - barHeight, barWidth, barHeight);

      x += barWidth + 1;
    }

    if (isPlaying) {
      rafRef.current = requestAnimationFrame(draw);
    }
  };

  useEffect(() => {
    if (isPlaying) {
      draw();
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying]);

  return (
    <canvas 
      ref={canvasRef} 
      width={800} 
      height={200} 
      className="w-full h-48 rounded-xl border border-gray-800 bg-gray-900 shadow-inner"
    />
  );
};

export default Visualizer;
