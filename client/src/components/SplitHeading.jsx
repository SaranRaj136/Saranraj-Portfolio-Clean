import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function SplitHeading({ text, highlight = '', as: Tag = 'h2', className = '', immediate = false }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const chars = el.querySelectorAll('.split-char');

    if (prefersReduced) {
      gsap.set(chars, { opacity: 1, y: 0, filter: 'blur(0px)' });
      return;
    }

    const animConfig = {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      duration: 0.65,
      stagger: 0.028,
      ease: 'power3.out',
    };

    if (immediate) {
      gsap.fromTo(
        chars,
        { opacity: 0, y: 38, filter: 'blur(8px)' },
        { ...animConfig, delay: 0.15 }
      );
    } else {
      gsap.fromTo(
        chars,
        { opacity: 0, y: 38, filter: 'blur(8px)' },
        {
          ...animConfig,
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        }
      );
    }
  }, [text, highlight, immediate]);

  const renderChars = (str, isHighlight = false) =>
    str.split(' ').map((word, wIdx, arr) => (
      <span
        key={`${isHighlight ? 'hl' : 'tx'}-w-${wIdx}`}
        style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
      >
        {word.split('').map((char, cIdx) => (
          <span
            key={`${isHighlight ? 'hl' : 'tx'}-${wIdx}-${cIdx}`}
            className={`split-char ${isHighlight ? 'gradient-text' : ''}`}
            style={{ display: 'inline-block' }}
          >
            {char}
          </span>
        ))}
        {wIdx < arr.length - 1 ? '\u00A0' : ''}
      </span>
    ));

  return (
    <Tag ref={containerRef} className={className} style={{ overflow: 'hidden' }}>
      {renderChars(text, false)}
      {highlight ? renderChars(highlight, true) : null}
    </Tag>
  );
}
