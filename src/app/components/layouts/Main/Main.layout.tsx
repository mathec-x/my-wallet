import { type getCurrentUser } from '@/app/actions/user/user.actions';
import LoginSuccessFeedback from '@/app/components/composites/LoginForm/LoginSuccessFeedback';
import PwaSplash from '@/app/components/composites/PwaSplash/PwaSplash';
import Header from '@/app/components/layouts/Header/Header.layout';
import { AuthProvider } from '@/app/providers/auth/AuthProvider';
import { PromptProvider } from '@/app/providers/prompt/PromptProvider';
import PwaProvider from '@/app/providers/pwa/PwaProvider';
import Container from '@mui/material/Container';
import { Suspense } from 'react';

interface ClientLayoutProps {
  children: React.ReactNode;
  drawer: React.ReactNode;
  modal: React.ReactNode;
  user: Awaited<ReturnType<typeof getCurrentUser>>;
}

export default async function MainLayout({ children, drawer, user, modal }: ClientLayoutProps) {
  return (
    <>
      <PwaSplash />
      <AuthProvider user={user} key={user?.uuid ?? 'anonymous'}>
        <Suspense fallback={null}>
          <LoginSuccessFeedback />
        </Suspense>
        <PwaProvider>
          {user && <Header user={user} />}
          <PromptProvider>
            <Container
              maxWidth="xl"
              sx={{
                p: 1,
                minHeight: 'calc(100vh - 64px)',
              }}>
              {children}
            </Container>
          </PromptProvider>
          {drawer}
          {modal}
        </PwaProvider>
      </AuthProvider>
    </>
  );
}