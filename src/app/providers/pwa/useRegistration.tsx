import { useCallback, useEffect, useRef, useState } from 'react';
import { register } from './PwaServiceWorkerConfig';
import { getInstallInstructions } from './pwa.utils';
import { PromptInstallInterface, ReactPwaProps, UsePwaInterface } from './PwaTypes';

export default function useRegistration(props: ReactPwaProps) {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
  const [promptInstall, setPromptInstall] = useState<PromptInstallInterface>();
  const [isInstalled, setIsInstalled] = useState<'web' | 'standalone' | 'none'>();
  const [supports, setSupports] = useState<boolean>();
  const [installInstructions, setInstallInstructions] = useState<UsePwaInterface['installInstructions']>();
  const [done, setDone] = useState(false);

  const debounceRef = useRef<NodeJS.Timeout>(undefined);

  useEffect(() => {
    const handleFinally = () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        setDone(true);
      }, 355);
    };

    const handler = () => {
      register(props.config)
        .then((regis) => {
          setRegistration(regis);
        })
        .catch((err) => {
          if (props?.config?.onError) {
            setSupports(false);
            return props.config.onError(err);
          }
        })
        .finally(handleFinally);
    };
    if (typeof window !== 'undefined') {
      handler();
    }

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [props.config]);

  useEffect(() => {
    const checkSupport = (e: PromptInstallInterface) => {
      e?.preventDefault();
      setPromptInstall(e);
    };

    const appInstalled = () => {
      setDone(true);
      setSupports(true);
      setIsInstalled('standalone');
      setPromptInstall(undefined);
    };

    if (typeof window !== 'undefined') {
      setIsInstalled('none');
      setInstallInstructions(getInstallInstructions(navigator.platform, navigator.userAgent, navigator.maxTouchPoints));
      if ('serviceWorker' in navigator) {
        setSupports(true);
      }
      window.addEventListener('beforeinstallprompt', checkSupport);

      if (navigator.standalone || window.matchMedia('(display-mode: standalone)').matches) {
        appInstalled();
      }

      window.addEventListener('appinstalled', appInstalled);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('beforeinstallprompt', checkSupport);
        window.removeEventListener('appinstalled', appInstalled);
      }
    };
  }, []);

  const onClickInstall = useCallback((evt?: Event) => {
    if (evt && evt.preventDefault) {
      evt.preventDefault();
    }

    if (!promptInstall) return;

    promptInstall.prompt()
      .then(() => promptInstall.userChoice)
      .then((choice) => {
        props.config.onPrompt?.(choice);
      })
      .catch((error: unknown) => {
        console.error('PWA install prompt failed:', error);
      })
      .finally(() => {
        setPromptInstall(undefined);
      });

  }, [promptInstall, props.config]);

  return {
    install: onClickInstall,
    canInstall: !!promptInstall,
    installInstructions,
    supports,
    isInstalled,
    registration,
    done
  };
};
