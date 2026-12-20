import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import Hero3DCanvas from './Hero3DCanvas';

export default function WelcomeIntro({ onComplete }) {
  const overlayRef = useRef(null);

  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const chars = el.querySelectorAll('.intro-char');
    const sub = el.querySelector('.intro-sub');
    const cta = el.querySelector('.intro-cta');

    if (prefersReduced) {
      gsap.set([chars, sub, cta], { opacity: 1, y: 0, filter: 'blur(0px)' });
      return;
    }

    const tl = gsap.timeline();
    tl.fromTo(
      chars,
      { opacity: 0, y: 42, filter: 'blur(10px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.65, stagger: 0.025, ease: 'power3.out', delay: 0.15 }
    )
      .fromTo(
        sub,
        { opacity: 0, y: 20, filter: 'blur(6px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power2.out' },
        '-=0.25'
      )
      .fromTo(
        cta,
        { opacity: 0, y: 18, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power2.out' },
        '-=0.2'
      );
  }, []);

  const handleClose = () => {
    const el = overlayRef.current;
    if (!el) {
      onComplete();
      return;
    }
    gsap.to(el, {
      opacity: 0,
      scale: 1.04,
      duration: 0.55,
      ease: 'power2.inOut',
      onComplete,
    });
  };

  const renderChars = (str, isHighlight = false) =>
    str.split('').map((c, i) => (
      <span
        key={`${isHighlight ? 'ih' : 'it'}-${i}`}
        className={`intro-char ${isHighlight ? 'gradient-text' : ''}`}
        style={{ display: 'inline-block', whiteSpace: c === ' ' ? 'pre' : 'normal' }}
      >
        {c}
      </span>
    ));

  return (
    <div
      ref={overlayRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background:
          'radial-gradient(circle at 50% 45%, rgba(255, 23, 68, 0.18), transparent 55%), #080808',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
        overflow: 'hidden',
      }}
    >
      <Hero3DCanvas compact />

      <button
        onClick={handleClose}
        className="btn btn-outline btn-sm"
        style={{ position: 'absolute', top: 24, right: 24, zIndex: 3 }}
      >
        Skip Intro
      </button>

      <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: 1200, width: '100%' }}>
        <p
          style={{
            fontSize: '0.88rem',
            letterSpacing: '0.28em',
            color: '#b0b0b0',
            fontWeight: 600,
            marginBottom: 14,
          }}
        >
          {renderChars('WELCOME TO')}
        </p>

        <h1
          style={{
            fontSize: 'clamp(1.5rem, 4.6vw, 4.4rem)',
            lineHeight: 1.08,
            fontWeight: 700,
            letterSpacing: '0.02em',
            textShadow: '0 0 36px rgba(255, 23, 68, 0.35)',
            marginBottom: 20,
            whiteSpace: 'nowrap',
          }}
        >
          {renderChars("SARANRAJ'S PORTFOLIO", true)}
        </h1>

        <p
          className="intro-sub"
          style={{
            fontSize: 'clamp(0.9rem, 1.8vw, 1.15rem)',
            letterSpacing: '0.18em',
            color: '#e5e5e5',
            fontWeight: 500,
            marginBottom: 36,
          }}
        >
          FULL STACK DEVELOPER | CREATIVE PROBLEM SOLVER
        </p>

        <div className="intro-cta">
          <button onClick={handleClose} className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '0.96rem' }}>
            EXPLORE MY PORTFOLIO <ArrowUpRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
