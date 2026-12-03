import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lms.app',
  appName: 'LMS',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
