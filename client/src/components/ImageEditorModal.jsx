import React, { useState, useRef, useEffect } from 'react';
import Modal from './Modal';
import { Upload, Type, Palette, Scaling, Download, Check } from 'lucide-react';

const ImageEditorModal = ({ isOpen, onClose, onSave, initialImage = '' }) => {
  const canvasRef = useRef(null);
  const [imageSrc, setImageSrc] = useState(initialImage);
  const [loadedImage, setLoadedImage] = useState(null);

  // Controls
  const [bgColor, setBgColor] = useState('#0f172a');
  const [overlayText, setOverlayText] = useState('DEPARTMENT EVENT 2026');
  const [subText, setSubText] = useState('Join us at Auditorium | 10:00 AM');
  const [textColor, setTextColor] = useState('#ffffff');
  const [presetSize, setPresetSize] = useState('square'); // 'square', 'story', 'landscape'

  // Load image object whenever imageSrc changes
  useEffect(() => {
    if (initialImage) setImageSrc(initialImage);
  }, [initialImage]);

  useEffect(() => {
    if (imageSrc) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = imageSrc;
      img.onload = () => setLoadedImage(img);
    } else {
      setLoadedImage(null);
    }
  }, [imageSrc]);

  // Render Canvas
  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = 600;
    let height = 600;
    if (presetSize === 'story') {
      height = 750;
    } else if (presetSize === 'landscape') {
      height = 360;
    }

    canvas.width = width;
    canvas.height = height;

    // Fill background color
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    // Draw loaded image if available
    if (loadedImage) {
      const hRatio = width / loadedImage.width;
      const vRatio = height / loadedImage.height;
      const ratio = Math.max(hRatio, vRatio);
      const centerShift_x = (width - loadedImage.width * ratio) / 2;
      const centerShift_y = (height - loadedImage.height * ratio) / 2;

      ctx.drawImage(
        loadedImage,
        0,
        0,
        loadedImage.width,
        loadedImage.height,
        centerShift_x,
        centerShift_y,
        loadedImage.width * ratio,
        loadedImage.height * ratio
      );
    }

    // Draw dark gradient banner overlay at bottom for text contrast
    const gradient = ctx.createLinearGradient(0, height - 160, 0, height);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.85)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, height - 160, width, 160);

    // Draw Text Overlays
    if (overlayText) {
      ctx.fillStyle = textColor;
      ctx.font = 'bold 24px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(overlayText.toUpperCase(), width / 2, height - 70);
    }

    if (subText) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.font = '500 15px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(subText, width / 2, height - 38);
    }
  }, [isOpen, loadedImage, bgColor, overlayText, subText, textColor, presetSize]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageSrc(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSavePoster = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      onSave(dataUrl);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="🎨 Built-in Poster Image Editor"
      maxWidth="780px"
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSavePoster}>
            <Check size={18} /> Apply & Use Poster
          </button>
        </>
      }
    >
      <div className="editor-canvas-container">
        <canvas ref={canvasRef} className="canvas-preview" />
      </div>

      <div className="editor-controls">
        <div className="form-group">
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Upload size={16} /> Upload Image
          </label>
          <input
            type="file"
            accept="image/*"
            className="form-control"
            onChange={handleFileUpload}
          />
        </div>

        <div className="form-group">
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Scaling size={16} /> Canvas Aspect Ratio
          </label>
          <select
            className="form-control"
            value={presetSize}
            onChange={(e) => setPresetSize(e.target.value)}
          >
            <option value="square">Instagram Post (Square 1:1)</option>
            <option value="story">Instagram / FB Story (9:16)</option>
            <option value="landscape">LinkedIn / Banner (16:9)</option>
          </select>
        </div>

        <div className="form-group">
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Palette size={16} /> Background Color
          </label>
          <input
            type="color"
            className="form-control"
            style={{ height: '42px', padding: '2px', cursor: 'pointer' }}
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Type size={16} /> Text Color
          </label>
          <input
            type="color"
            className="form-control"
            style={{ height: '42px', padding: '2px', cursor: 'pointer' }}
            value={textColor}
            onChange={(e) => setTextColor(e.target.value)}
          />
        </div>

        <div className="form-group" style={{ gridColumn: 'span 2' }}>
          <label>Header Overlay Text</label>
          <input
            type="text"
            className="form-control"
            value={overlayText}
            onChange={(e) => setOverlayText(e.target.value)}
            placeholder="Main Title Overlay..."
          />
        </div>

        <div className="form-group" style={{ gridColumn: 'span 2' }}>
          <label>Subheading Overlay Text</label>
          <input
            type="text"
            className="form-control"
            value={subText}
            onChange={(e) => setSubText(e.target.value)}
            placeholder="Subheading / Venue / Time..."
          />
        </div>
      </div>
    </Modal>
  );
};

export default ImageEditorModal;
