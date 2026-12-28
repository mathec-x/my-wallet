export type UsePwaInterface = {
  isInstalled?: 'web' | 'standalone' | 'none';
  install?(evt?: Event): void
  canInstall?: boolean;
  installInstructions?: 'ios' | 'safari-macos';
  supports?: boolean;
  registration?: ServiceWorkerRegistration
};


export type UserChoicePrompt = {
  outcome: 'accepted' | 'dismissed';
  platform: string;
}
export interface ConfigProps {
  swUrl: string;
  onUpdate?: (registration: ServiceWorkerRegistration) => void;
  onSuccess?: (registration: ServiceWorkerRegistration) => void;
  onError?: (error: unknown) => unknown;
  onPrompt?(userChoicePrompt: UserChoicePrompt): void;
  onOffline?(): void;
}

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<UserChoicePrompt>;
  prompt(): Promise<void>;
}

declare global {
  interface Navigator {
    readonly standalone?: boolean;
  }

  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}
export type PromptInstallInterface = BeforeInstallPromptEvent | undefined;

export interface ReactPwaProps {
  /**
   * - by default the manifest will not be installed in development environment
       use test to force installation in localhost
   */
  test?: boolean;
  /**
   * - a preloader to load the service worker in the application 
       is the best way to not overload with component calls.
       this ensures that the rest of the application only loads after the sw is checked
   */
  suspense?: React.ReactNode;
  config: ConfigProps;
  children?: React.ReactNode;
}