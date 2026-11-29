import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.meimad.math',
  appName: 'Meimad Math',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    // Self-hosted live updates (see src/ota). Manual mode: the app itself checks
    // our own GitHub-hosted files; nothing is sent to Capgo servers.
    CapacitorUpdater: {
      autoUpdate: false,
      updateUrl: '',
      statsUrl: '',
      channelUrl: '',
      appReadyTimeout: 15000,
      resetWhenUpdate: true,
      autoDeleteFailed: true,
      autoDeletePrevious: true,
    },
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT',
    },
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      launchFadeOutDuration: 300,
      backgroundColor: '#F8FAFC',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: false,
      splashImmersive: false,
    },
  },
};

export default config;
