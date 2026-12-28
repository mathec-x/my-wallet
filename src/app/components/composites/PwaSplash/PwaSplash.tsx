'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Image from 'next/image';
import { useEffect, useState } from 'react';

export default function PwaSplash() {
  const [iosStandalone, setIosStandalone] = useState(false);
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
    }, 1150);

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
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        animation: exiting
          ? 'pwaSplashExit 260ms ease-out forwards'
          : 'pwaSplashFallback 1ms 3s forwards',
        '@media (display-mode: standalone)': { display: 'flex' },
        '&[data-standalone="true"]': { display: 'flex' },
        '@keyframes pwaSplashExit': {
          to: { opacity: 0, visibility: 'hidden' }
        },
        '@keyframes pwaSplashFallback': {
          to: { opacity: 0, visibility: 'hidden' }
        },
        '@keyframes pwaSplashLogo': {
          '0%': { opacity: 0, transform: 'scale(0.9)', filter: 'drop-shadow(0 0 0 transparent)' },
          '55%': { opacity: 1, transform: 'scale(1.03)', filter: 'drop-shadow(0 0 14px rgba(156, 39, 176, 0.3))' },
          '100%': { opacity: 1, transform: 'scale(1)', filter: 'drop-shadow(0 0 0 transparent)' }
        },
        '@keyframes pwaSplashLoading': {
          '0%, 45%': { opacity: 1 },
          '60%, 100%': { opacity: 0 }
        },
        '@keyframes pwaSplashWelcome': {
          '0%, 45%': { opacity: 0 },
          '65%, 100%': { opacity: 1 }
        },
        '@media (prefers-reduced-motion: reduce)': {
          display: 'none',
          '&[data-standalone="true"]': { display: 'none' }
        }
      }}
    >
      <Box sx={{ position: 'relative', width: 'min(52vw, 250px)', animation: 'pwaSplashLogo 700ms ease-out both' }}>
        <Image
          src='/pwa/ios/512.png'
          alt=''
          width={512}
          height={512}
          priority
          style={{ display: 'block', width: '100%', height: 'auto' }}
        />
        <Box sx={{ position: 'absolute', top: '84%', left: 0, right: 0, textAlign: 'center', color: '#333' }}>
          <Typography variant='h6' fontWeight={600}>My Wallet</Typography>
          <Box sx={{ position: 'relative', height: 24 }}>
            <Typography variant='body2' sx={{ position: 'absolute', inset: 0, animation: 'pwaSplashLoading 1150ms both' }}>
              Carregando...
            </Typography>
            <Typography variant='body2' sx={{ position: 'absolute', inset: 0, animation: 'pwaSplashWelcome 1150ms both' }}>
              Boas-vindas!
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
