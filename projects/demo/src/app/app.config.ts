import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideSzSdk, provideSzSdkElectron } from 'sz-sdk';
import { routes } from './app.routes';

/** true when running inside Electron (window.senzing is available) */
const isElectron = typeof window !== 'undefined' && !!(window as any).senzing;

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    isElectron
      ? provideSzSdkElectron()
      : provideSzSdk({ url: 'http://localhost:3000/trpc' }),
  ],
};
