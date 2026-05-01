import React from 'react';
import { Palette, Image as ImageIcon, Layout, ToggleLeft } from 'lucide-react';
import './DesignEditor.css';

export default function DesignEditor({ designConfig, setDesignConfig }) {
  
  const handleColorChange = (field, value) => {
    setDesignConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleToggle = (field) => {
    setDesignConfig(prev => ({ ...prev, [field]: !prev[field] }));
  };

  return (
    <div className="design-editor-wrapper">
      <div className="editor-header">
        <h2>Editor Visual</h2>
        <p>Personalize as cores e elementos da arte.</p>
      </div>

      <div className="design-section">
        <h3><Palette size={18} /> Cores Principais</h3>
        
        <div className="color-control">
          <label>Cor de Fundo da Arte</label>
          <div className="color-input-wrapper">
            <input 
              type="color" 
              value={designConfig.backgroundColor}
              onChange={(e) => handleColorChange('backgroundColor', e.target.value)}
            />
            <span className="color-hex">{designConfig.backgroundColor}</span>
          </div>
        </div>

        <div className="color-control">
          <label>Cor das Colunas</label>
          <div className="color-input-wrapper">
            <input 
              type="color" 
              value={designConfig.columnColor}
              onChange={(e) => handleColorChange('columnColor', e.target.value)}
            />
            <span className="color-hex">{designConfig.columnColor}</span>
          </div>
        </div>

        <div className="color-control">
          <label>Cor dos Textos</label>
          <div className="color-input-wrapper">
            <input 
              type="color" 
              value={designConfig.textColor}
              onChange={(e) => handleColorChange('textColor', e.target.value)}
            />
            <span className="color-hex">{designConfig.textColor}</span>
          </div>
        </div>
      </div>

      <div className="design-section">
        <h3><ImageIcon size={18} /> Elementos Visuais</h3>

        <div className="toggle-control">
          <label>
            <div>
              <strong>Mascote (Dentistinha)</strong>
              <span>Mostra o mascote no canto esquerdo</span>
            </div>
          </label>
          <button 
            className={`toggle-btn ${designConfig.showMascot ? 'on' : 'off'}`}
            onClick={() => handleToggle('showMascot')}
          >
            <ToggleLeft size={32} className={designConfig.showMascot ? 'icon-on' : 'icon-off'} />
          </button>
        </div>

        <div className="toggle-control">
          <label>
            <div>
              <strong>Dentinhos Decorativos</strong>
              <span>Espalha ícones pelo cabeçalho</span>
            </div>
          </label>
          <button 
            className={`toggle-btn ${designConfig.showDecorations ? 'on' : 'off'}`}
            onClick={() => handleToggle('showDecorations')}
          >
            <ToggleLeft size={32} className={designConfig.showDecorations ? 'icon-on' : 'icon-off'} />
          </button>
        </div>

      </div>

      <div className="design-section">
        <h3><Layout size={18} /> Layout</h3>

        <div className="toggle-control">
          <label>
            <div>
              <strong>Rodapé de Contatos (WhatsApp)</strong>
              <span>Mostra os números de telefone</span>
            </div>
          </label>
          <button 
            className={`toggle-btn ${designConfig.showWhatsapp ? 'on' : 'off'}`}
            onClick={() => handleToggle('showWhatsapp')}
          >
            <ToggleLeft size={32} className={designConfig.showWhatsapp ? 'icon-on' : 'icon-off'} />
          </button>
        </div>
      </div>
      
    </div>
  );
}
