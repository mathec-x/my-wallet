'use client';

import { useAuthProvider } from '@/app/providers/auth/AuthProvider';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function LoginSuccessFeedback() {
  const { user } = useAuthProvider();
  const searchParams = useSearchParams();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!user || searchParams.get('login') !== 'success') return;

    setOpen(true);
    const url = new URL(window.location.href);
    url.searchParams.delete('login');
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }, [searchParams, user]);

  return (
    <Snackbar
      open={open}
      autoHideDuration={3200}
      onClose={(_, reason) => {
        if (reason !== 'clickaway') setOpen(false);
      }}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      transitionDuration={reducedMotion ? 0 : undefined}
    >
      <Alert
        severity='success'
        variant='filled'
        icon={<CheckCircleOutlineIcon />}
        role='status'
        sx={{
          alignItems: 'center',
          boxShadow: 6,
          '& .MuiAlert-icon': {
            animation: 'loginSuccessIcon 500ms cubic-bezier(0.22, 1, 0.36, 1) both'
          },
          '@keyframes loginSuccessIcon': {
            from: { opacity: 0, transform: 'scale(0.55) rotate(-20deg)' },
            to: { opacity: 1, transform: 'scale(1) rotate(0)' }
          },
          '@media (prefers-reduced-motion: reduce)': {
            '& .MuiAlert-icon': { animation: 'none' }
          }
        }}
      >
        Login realizado com sucesso. Boas-vindas!
      </Alert>
    </Snackbar>
  );
}
