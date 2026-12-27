'use client';
import useHire from './useHire';

// The little line above your name. Follows the HIRE ME sign, which only you can change (from /admin).
export default function HireStatus() {
  const s = useHire();
  const busy = s && !s.open;
  return (
    <p className={`mono status wr${busy ? ' busy' : ''}`}>
      <i />{busy ? (s.note ? `busy right now · ${s.note}` : 'busy right now · not taking new roles') : 'open to AI security roles'}
    </p>
  );
}
