
import React, { useState } from 'react';
import { Download, FileJson, FileText, FileBarChart } from 'lucide-react';
import { GeminiAnalysisResult } from '../types';

interface ExportMenuProps {
  data: GeminiAnalysisResult | null;
  filename?: string;
}

const ExportMenu: React.FC<ExportMenuProps> = ({ data, filename = "analysis" }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!data) return null;

  const handleDownloadJSON = () => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}_result.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadCSV = () => {
    // Flatten timeline events for CSV
    let csvContent = "Type,Label,StartTime,EndTime,Description\n";
    data.timeline.forEach(event => {
      csvContent += `${event.type},"${event.label}",${event.startTime},${event.endTime},"${event.description || ''}"\n`;
    });
    
    // Add summary section at bottom
    csvContent += `\nSUMMARY\n`;
    csvContent += `Mood,${data.summary.mood}\n`;
    csvContent += `Key,${data.summary.key}\n`;
    csvContent += `BPM,${data.summary.bpm}\n`;

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}_result.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPDF = () => {
    // Create a printable window
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
        alert("Please allow popups to generate PDF report");
        return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Analysis Report - ${filename}</title>
        <style>
          body { font-family: Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
          h1 { border-bottom: 2px solid #3b82f6; padding-bottom: 10px; color: #111; }
          h2 { margin-top: 30px; color: #444; border-bottom: 1px solid #ddd; }
          .metric-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
          .metric-box { background: #f3f4f6; p: 15px; border-radius: 8px; padding: 15px; }
          .metric-label { font-size: 12px; text-transform: uppercase; color: #666; display: block; margin-bottom: 5px; }
          .metric-value { font-size: 24px; font-weight: bold; color: #1f2937; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { text-align: left; padding: 8px; border-bottom: 1px solid #eee; font-size: 14px; }
          th { background-color: #f9fafb; font-weight: 600; }
          .tag { display: inline-block; background: #e0e7ff; color: #3730a3; padding: 2px 8px; border-radius: 12px; font-size: 12px; margin-right: 5px; }
          @media print {
             body { -webkit-print-color-adjust: exact; }
             .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <h1>MelodyMaster AI - Отчет Анализа</h1>
        <p>Дата: ${new Date().toLocaleString()}</p>
        
        <div class="metric-grid">
            <div class="metric-box">
                <span class="metric-label">Настроение</span>
                <div class="metric-value">${data.summary.mood}</div>
            </div>
            <div class="metric-box">
                <span class="metric-label">Тональность</span>
                <div class="metric-value">${data.summary.key}</div>
            </div>
             <div class="metric-box">
                <span class="metric-label">BPM</span>
                <div class="metric-value">${data.summary.bpm}</div>
            </div>
             <div class="metric-box">
                <span class="metric-label">Энергия</span>
                <div class="metric-value">${data.summary.energy}%</div>
            </div>
             <div class="metric-box">
                <span class="metric-label">Размер</span>
                <div class="metric-value">${data.summary.timeSignature}</div>
            </div>
        </div>

        <h2>Инструментальный состав</h2>
        <div>
            ${data.instruments.map(i => `<span class="tag">${i}</span>`).join('')}
        </div>

        ${data.vocalAnalysis ? `
        <h2>Вокальный анализ</h2>
        <p><strong>Точность интонирования:</strong> ${data.vocalAnalysis.pitchAccuracy}/100</p>
        <p><strong>Вибрато:</strong> ${data.vocalAnalysis.vibratoQuality}</p>
        <p><strong>Техника:</strong> ${data.vocalAnalysis.technique}</p>
        ` : ''}

        <h2>Хронология событий</h2>
        <table>
            <thead>
                <tr>
                    <th>Время</th>
                    <th>Тип</th>
                    <th>Событие</th>
                </tr>
            </thead>
            <tbody>
                ${data.timeline.map(t => `
                    <tr>
                        <td>${t.startTime.toFixed(1)}s - ${t.endTime.toFixed(1)}s</td>
                        <td>${t.type}</td>
                        <td><strong>${t.label}</strong> <span style="color:#666; font-size:0.9em">${t.description || ''}</span></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div class="no-print" style="margin-top: 40px; text-align: center;">
            <button onclick="window.print()" style="padding: 10px 20px; background: #3b82f6; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 16px;">Сохранить как PDF</button>
        </div>
      </body>
      </html>
    `;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="relative inline-block">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        <Download className="w-4 h-4" /> Экспорт отчета
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-20 animate-fade-in overflow-hidden">
            <button onClick={handleDownloadJSON} className="w-full text-left px-4 py-3 hover:bg-gray-800 text-gray-300 hover:text-white flex items-center gap-2 text-sm">
                <FileJson className="w-4 h-4 text-yellow-500" /> JSON Данные
            </button>
            <button onClick={handleDownloadCSV} className="w-full text-left px-4 py-3 hover:bg-gray-800 text-gray-300 hover:text-white flex items-center gap-2 text-sm">
                <FileBarChart className="w-4 h-4 text-green-500" /> CSV Таблица
            </button>
            <button onClick={handlePrintPDF} className="w-full text-left px-4 py-3 hover:bg-gray-800 text-gray-300 hover:text-white flex items-center gap-2 text-sm border-t border-gray-800">
                <FileText className="w-4 h-4 text-red-500" /> PDF Отчет
            </button>
        </div>
      )}
      
      {isOpen && (
        <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
      )}
    </div>
  );
};

export default ExportMenu;
