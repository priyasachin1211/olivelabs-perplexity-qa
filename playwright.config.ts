import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: [['html', { open: 'always' }]],
  
  use: {
    baseURL: 'https://www.perplexity.ai',
    screenshot: 'on',
    video: 'on',
    trace: 'on',
    // ⬇️ THIS FORCEFULLY LAUNCHES YOUR ACTUAL INSTALLED CHROME APPLICATION
    channel: 'chrome', 
  },
});