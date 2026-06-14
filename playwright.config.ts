import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: [['html', { open: 'on-failure' }]],
  
  use: {
    baseURL: 'https://www.perplexity.ai',
    screenshot: 'on',
    video: 'on',
    trace: 'on',
    // channel: 'chrome', 
  },
});