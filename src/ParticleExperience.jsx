import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ImagePlus, RotateCcw, Sparkles } from 'lucide-react';

const fallbackArt = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 480"><defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#702d45"/><stop offset=".55" stop-color="#c93649"/><stop offset="1" stop-color="#d8b982"/></linearGradient><radialGradient id="g"><stop stop-color="#fff8f5" stop-opacity=".92"/><stop offset="1" stop-color="#fff8f5" stop-opacity="0"/></radialGradient></defs><rect width="680" height="480" rx="32" fill="#eae5f8"/><circle cx="510" cy="105" r="230" fill="url(#g)"/><path d="M0 380 Q160 260 310 370 T680 300 V480 H0Z" fill="url(#p)"/><path d="M180 150h320l-35 66H215z" fill="#25211f"/><rect x="205" y="211" width="270" height="152" rx="15" fill="#fff8f5"/><rect x="225" y="232" width="230" height="108" rx="8" fill="url(#p)"/><path d="M243 318l56-64 48 42 33-31 54 53z" fill="#fff8f5" opacity=".86"/><circle cx="386" cy="256" r="13" fill="#d8b982"/><text x="340" y="415" text-anchor="middle" font-family="Georgia,serif" font-size="27" fill="#fff8f5" letter-spacing="5">TIXORA</text></svg>`)}`;

export default function ParticleExperience({ onBack }) {
  const canvasRef = useRef(null);
  const pointsRef = useRef([]);
  const sourceRef = useRef('');
  const objectUrlRef = useRef('');
  const [imageUrl, setImageUrl] = useState(fallbackArt);
  const [form, setForm] = useState('image');
  const [supported, setSupported] = useState(true);
  const [message, setMessage] = useState('A still, held in light.');

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext?.('2d');
    if (!canvas || !context) {
      setSupported(false);
      return undefined;
    }
    let frame = 0;
    let disposed = false;
    const image = new Image();
    image.onload = () => {
      if (disposed) return;
      const offscreen = document.createElement('canvas');
      offscreen.width = 340;
      offscreen.height = 240;
      const sample = offscreen.getContext('2d', { willReadFrequently: true });
      if (!sample) {
        setSupported(false);
        return;
      }
      const scale = Math.max(offscreen.width / image.width, offscreen.height / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      sample.drawImage(image, (offscreen.width - width) / 2, (offscreen.height - height) / 2, width, height);
      const pixels = sample.getImageData(0, 0, offscreen.width, offscreen.height).data;
      const source = [];
      for (let y = 0; y < offscreen.height; y += 5) {
        for (let x = 0; x < offscreen.width; x += 5) {
          const index = (y * offscreen.width + x) * 4;
          const alpha = pixels[index + 3];
          const brightness = pixels[index] + pixels[index + 1] + pixels[index + 2];
          if (alpha > 80 && brightness > 35) {
            source.push({ x: 50 + x * 1.7, y: 38 + y * 1.68, color: `rgba(${pixels[index]},${pixels[index + 1]},${pixels[index + 2]},${alpha / 255})` });
          }
        }
      }
      if (!source.length) {
        setSupported(false);
        return;
      }
      const canMorphFromCurrent = sourceRef.current === imageUrl && pointsRef.current.length === source.length;
      const centerX = 340;
      const centerY = 240;
      const particles = source.map((point, i) => {
        const angle = ((i * 0.7548776662466927) % 1) * Math.PI * 2 - Math.PI / 2;
        const fill = Math.sqrt((i * 0.6180339887498949) % 1);
        const radius = fill * (92 + 54 * Math.cos(angle * 5));
        return {
          ...point,
          x: canMorphFromCurrent ? pointsRef.current[i].x : point.x,
          y: canMorphFromCurrent ? pointsRef.current[i].y : point.y,
          fromX: canMorphFromCurrent ? pointsRef.current[i].x : point.x,
          fromY: canMorphFromCurrent ? pointsRef.current[i].y : point.y,
          toX: form === 'image' ? point.x : centerX + Math.cos(angle) * radius,
          toY: form === 'image' ? point.y : centerY + Math.sin(angle) * radius,
          size: 1.15 + ((i * 17) % 10) / 10,
        };
      });
      pointsRef.current = particles;
      sourceRef.current = imageUrl;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const bounds = canvas.getBoundingClientRect();
      const displayWidth = Math.max(1, bounds.width);
      const displayHeight = Math.max(1, bounds.height);
      canvas.width = Math.round(displayWidth * ratio);
      canvas.height = Math.round(displayHeight * ratio);
      context.setTransform(ratio * displayWidth / 680, 0, 0, ratio * displayHeight / 480, 0, 0);
      const started = performance.now();
      const duration = 1050;
      const draw = now => {
        if (disposed) return;
        const progress = Math.min(1, (now - started) / duration);
        const eased = progress < 1 ? 1 - (1 - progress) ** 3 : 1;
        context.clearRect(0, 0, 680, 480);
        const backdrop = context.createRadialGradient(340, 235, 15, 340, 235, 330);
        backdrop.addColorStop(0, 'rgba(255,248,245,.98)');
        backdrop.addColorStop(1, 'rgba(234,229,248,.12)');
        context.fillStyle = backdrop;
        context.fillRect(0, 0, 680, 480);
        for (let index = 0; index < particles.length; index++) {
          const particle = particles[index];
          particle.x = particle.fromX + (particle.toX - particle.fromX) * eased;
          particle.y = particle.fromY + (particle.toY - particle.fromY) * eased;
          context.fillStyle = form === 'star' ? ['rgba(112,45,69,.88)','rgba(201,54,73,.86)','rgba(216,185,130,.95)','rgba(142,122,177,.82)'][Math.floor(index / 3) % 4] : particle.color;
          context.globalAlpha = form === 'star' ? .92 : .92;
          context.beginPath();
          context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          context.fill();
        }
        context.globalAlpha = 1;
        if (progress < 1) frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    };
    image.onerror = () => setSupported(false);
    image.src = imageUrl;
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
    };
  }, [form, imageUrl]);

  useEffect(() => () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
  }, []);

  const chooseImage = event => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    sourceRef.current = '';
    pointsRef.current = [];
    setImageUrl(url);
    setForm('image');
    setSupported(true);
    setMessage('Your image, remade as light.');
    event.target.value = '';
  };

  const morph = () => {
    const next = form === 'image' ? 'star' : 'image';
    setForm(next);
    setMessage(next === 'star' ? 'A cinema star, formed from your image.' : 'The image comes back into focus.');
  };

  return <section className="particle-page">
    <button className="back-link" onClick={onBack}><ArrowLeft size={16}/> Back to Tixora</button>
    <div className="particle-heading">
      <div><div className="eyebrow">THE TIXORA MOTION STUDY</div><h1>Stories in <em>motion.</em></h1><p>An independent particle experiment. Your image stays in this browser.</p></div>
      <span className="particle-edition">EXPERIMENT Nº 01</span>
    </div>
    <div className="particle-workbench">
      <div className={'particle-canvas-wrap '+(!supported?'static-only':'')}>
        <img className="particle-static-art" src={imageUrl} alt="Static artwork fallback for the particle animation"/>
        <canvas ref={canvasRef} aria-label="Image particles morphing into a cinema star"/>
        {!supported&&<div className="particle-fallback-note">Static preview · particle canvas is unavailable in this browser.</div>}
        <span className="particle-canvas-mark">TIXORA · MOTION LAB</span>
      </div>
      <div className="particle-controls">
        <div className="eyebrow">ONE IMAGE, TWO FORMS</div>
        <h2>Let the moment<br/>take another shape.</h2>
        <p>{message} Select an image from your device or explore the built-in cinema artwork.</p>
        <div className="particle-actions">
          <button className="primary-btn" onClick={morph} disabled={!supported}><Sparkles size={16}/>{form==='image'?'Morph into a star':'Return to the image'}</button>
          <label className="outline-btn particle-upload"><ImagePlus size={15}/> Choose an image<input type="file" accept="image/*" onChange={chooseImage}/></label>
        </div>
        <button className="particle-reset" onClick={()=>{sourceRef.current='';pointsRef.current=[];setImageUrl(fallbackArt);setForm('image');setSupported(true);setMessage('A still, held in light.')}}><RotateCcw size={13}/> Reset to Tixora artwork</button>
        <div className="particle-footnote"><span>01</span><span>BUILT WITH A STANDALONE 2D CANVAS<br/>NO WEBGPU · NO EXTRA LIBRARY</span></div>
      </div>
    </div>
    <div className="particle-caption"><span>FIG. 01</span><span>AN IMAGE, DISASSEMBLED AND RECOMPOSED AS A CONSTELLATION.</span><span>2026 · TIXORA STUDIO</span></div>
  </section>;
}
