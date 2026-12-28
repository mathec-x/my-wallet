'use client';

import { createContext, memo, useContext } from 'react';
import { ConfigProps, UsePwaInterface } from './PwaTypes';
import useRegistration from './useRegistration';

export const PwaContext = createContext<UsePwaInterface>({});

const config: ConfigProps = {
  swUrl: '/service-worker.js',
  onError: (err) => { console.error('Service Worker registration failed:', err); },
  onPrompt: (choice) => { console.log('PWA install prompt:', choice.outcome); },
  onSuccess: () => { console.log('Service Worker registered successfully'); },
  onUpdate: () => { console.log('Service Worker update found'); },
};

const ReactPwa: React.FC<{ children: React.ReactNode }> = (props) => {
  const registration = useRegistration({ config });

  return (
    <PwaContext.Provider value={registration}>
      {props.children}
    </PwaContext.Provider>
  );
};

export const usePwa = () => useContext(PwaContext);

export default memo(ReactPwa);