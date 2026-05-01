import { useRef } from 'react';
import * as htmlToImage from 'html-to-image';
import { Download, MessageCircle, FileText, Copy } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { FaTooth } from 'react-icons/fa';
import './SchedulePreview.css';

const daysLabels = {
  segunda: 'SEGUNDA',
  terca: 'TERÇA',
  quarta: 'QUARTA',
  quinta: 'QUINTA',
  sexta: 'SEXTA'
};

export default function SchedulePreview({ schedule, contacts, format, weekDays, dayKeys, designConfig }) {
  const previewRef = useRef(null);

  const handleExportPNG = async () => {
    if (!previewRef.current) return;
    try {
      const dataUrl = await htmlToImage.toPng(previewRef.current, { quality: 1, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `agenda-amorsaude-${new Date().toISOString().split('T')[0]}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export image', err);
      alert('Erro ao exportar a imagem.');
    }
  };

  const handleExportPDF = async () => {
    if (!previewRef.current) return;
    try {
      const dataUrl = await htmlToImage.toPng(previewRef.current, { quality: 1, pixelRatio: 2 });
      const isSquare = format === 'square';
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: isSquare ? [1080, 1080] : [1080, 1920]
      });
      pdf.addImage(dataUrl, 'PNG', 0, 0, 1080, isSquare ? 1080 : 1920);
      pdf.save(`agenda-amorsaude-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('Failed to export PDF', err);
      alert('Erro ao exportar PDF.');
    }
  };

  const handleCopyImage = async () => {
    if (!previewRef.current) return;
    try {
      const blob = await htmlToImage.toBlob(previewRef.current, { quality: 1, pixelRatio: 2 });
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      alert('Imagem copiada para a área de transferência! Você já pode colar (Ctrl+V) no WhatsApp ou onde desejar.');
    } catch (err) {
      console.error('Failed to copy image', err);
      alert('Erro ao copiar imagem. Seu navegador pode não suportar esta função. Tente Baixar o PNG.');
    }
  };

  const isSquare = format === 'square';
  const containerClass = `preview-container ${isSquare ? 'format-square' : 'format-stories'}`;

  return (
    <div className="preview-wrapper">
      <div className="export-action">
        <button className="btn btn-outline" onClick={handleCopyImage}>
          <Copy size={18} /> Copiar Imagem
        </button>
        <button className="btn btn-outline" onClick={handleExportPDF}>
          <FileText size={18} /> Baixar PDF
        </button>
        <button className="btn btn-primary" onClick={handleExportPNG}>
          <Download size={18} /> Baixar PNG
        </button>
      </div>

      <div className="preview-canvas-wrapper">
        <div 
          ref={previewRef} 
          className={containerClass}
          style={{
            '--bg-color': designConfig?.backgroundColor || '#0c8bb3',
            '--col-color': designConfig?.columnColor || '#d50000',
            '--text-color': designConfig?.textColor || '#ffffff'
          }}
        >
          
          <div className="preview-header">
            <div className="logo-wrapper">
              <img src="/logo.png" alt="Amor Saúde Logo" className="main-logo" />
            </div>
            
            {/* Elementos Decorativos */}
            {designConfig?.showDecorations !== false && (
              <div className="decorative-icons">
                <FaTooth className="decor-icon d1" style={{ color: designConfig?.textColor || '#ffffff' }} />
                <FaTooth className="decor-icon d2" style={{ color: designConfig?.textColor || '#ffffff' }} />
                <FaTooth className="decor-icon d3" style={{ color: designConfig?.textColor || '#ffffff' }} />
              </div>
            )}

            <h1 className="main-title" style={{ color: designConfig?.textColor || '#ffffff' }}>AGENDA SEMANAL</h1>
          </div>

          <div className="preview-grid">
            {weekDays.map((dayObj, idx) => {
              const dayKey = dayKeys[idx];
              const dayName = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'][idx];
              const dayFormatted = `${dayObj.getDate().toString().padStart(2, '0')}/${(dayObj.getMonth() + 1).toString().padStart(2, '0')}`;
              
              const dayData = schedule[dayKey] || [];
              const isHoliday = dayData.length > 0 && dayData[0].isHoliday;

              return (
                <div key={dayKey} className="day-column">
                  <div className="day-header">
                    <span className="day-name">{dayName}</span>
                    <span className="day-date">{dayFormatted}</span>
                  </div>
                  <div className="day-cards">
                    {isHoliday ? (
                      <div className="holiday-card">
                        <span>Feriado</span>
                      </div>
                    ) : (
                      dayData.map(doc => (
                        <div key={doc.id} className="doc-card">
                          <div className="doc-title">
                            <span className="doc-icon">👩‍⚕️</span>
                            <span className="doc-name">{doc.name}</span>
                          </div>
                          {doc.specialty && (
                            <div className="doc-specialty">
                              {idx === 1 && doc.name === 'Dr. Fábio' ? '– ' : ''}
                              {doc.specialty}
                            </div>
                          )}
                          <div className="doc-procedures">
                            {doc.procedures[0] && doc.procedures[0].split(',').map((proc, pIdx) => (
                              <div key={pIdx} className="proc-item">
                                <span className="check">✓</span> {proc.trim()}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="preview-footer">
            {designConfig.showWhatsapp && (
              <div className="whatsapp-badge">
                <div className="wpp-icon">
                  <MessageCircle size={32} color={designConfig.columnColor} fill={designConfig.columnColor} />
                </div>
                <div className="wpp-numbers">
                  {contacts.map((c, i) => (
                    <span key={c.id}>
                      {c.number} {i < contacts.length - 1 ? ' ' : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {designConfig.showMascot && (
              <img src="/mascot_2d_transparent.png" alt="Dentist" className="bottom-mascot" />
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
}
