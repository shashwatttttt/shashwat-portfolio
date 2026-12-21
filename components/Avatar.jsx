'use client';
import { useState } from 'react';

// A taped polaroid. Put your photo at public/me.webp (square works best). Until then your initials show.
export default function Avatar({ initials = 'ST', src = '/me.webp', name = 'shashwat' }) {
  const [bad, setBad] = useState(false);
  return (
    <figure className="polaroid">
      <i className="tape" aria-hidden="true" />
      <div className="pl-ph">
        {!bad ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="Shashwat Tiwari" onError={() => setBad(true)} />
        ) : (
          <span className="head" aria-hidden="true">{initials}</span>
        )}
      </div>
      <figcaption className="head">{name}</figcaption>
    </figure>
  );
}
