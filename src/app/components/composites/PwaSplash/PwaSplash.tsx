'use client';

import Box from '@mui/material/Box';
import Image from 'next/image';
import { useEffect, useState } from 'react';

export default function PwaSplash() {
  const [iosStandalone, setIosStandalone] = useState(true);
  const [exiting, setExiting] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches;
    if ((!standalone && !navigator.standalone) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (!standalone) setIosStandalone(true);

    let loaded = document.readyState === 'complete';
    let minimumElapsed = false;
    const finishWhenReady = () => {
      if (loaded && minimumElapsed) setExiting(true);
    };
    const handleLoad = () => {
      loaded = true;
      finishWhenReady();
    };
    const timer = window.setTimeout(() => {
      minimumElapsed = true;
      finishWhenReady();
    }, 1100);

    window.addEventListener('load', handleLoad);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', handleLoad);
    };
  }, []);

  if (!visible) return null;

  return (
    <Box
      aria-hidden='true'
      data-standalone={iosStandalone}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setVisible(false);
      }}
      sx={{
        display: 'none',
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        pointerEvents: 'none',
        // backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        animation: exiting
          ? 'pwaSplashExit 260ms ease-out forwards'
          : 'pwaSplashFallback 1ms 2s forwards',
        '@media (display-mode: standalone)': { display: 'flex' },
        '&[data-standalone="true"]': { display: 'flex' },
        '@keyframes pwaSplashExit': {
          to: { opacity: 0, visibility: 'hidden' }
        },
        '@keyframes pwaSplashFallback': {
          to: { opacity: 0, visibility: 'hidden' }
        },
        '@keyframes pwaSplashLogo': {
          from: { transform: 'scale(1.1)' },
          to: { transform: 'scale(1)' }
        },
        '@media (prefers-reduced-motion: reduce)': {
          display: 'none',
          '&[data-standalone="true"]': { display: 'none' }
        }
      }}
    >
      <Box sx={{ position: 'relative', width: 'min(62vw, 310px)', animation: 'pwaSplashLogo 500ms ease-out both' }}>
        <Image
          src='/pwa/splash-logo.svg'
          alt=''
          width={500}
          height={500}
          priority
          unoptimized
          style={{ display: 'block', width: '100%', height: 'auto' }}
        />
      </Box>
    </Box>
  );
}
