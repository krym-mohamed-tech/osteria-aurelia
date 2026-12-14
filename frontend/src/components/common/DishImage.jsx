import React, { useState } from 'react';

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#F3ECE2"/><circle cx="400" cy="285" r="95" fill="none" stroke="#C9933B" stroke-width="4"/><text x="400" y="300" text-anchor="middle" font-family="Georgia, serif" font-size="28" fill="#B85D3B">Osteria Aurelia</text></svg>'
  );

export default function DishImage({ src, alt, className = '', style = {} }) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SVG);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      style={style}
      loading="lazy"
      onError={() => {
        if (imgSrc !== FALLBACK_SVG) setImgSrc(FALLBACK_SVG);
      }}
    />
  );
}
