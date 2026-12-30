import {defineConfig} from '@playwright/test';
const url='http://localhost:3147';
export default defineConfig({
 testDir:'./tests',testMatch:'**/*.spec.ts',
 workers:2,retries:0,
 use:{baseURL:url,launchOptions:{executablePath:process.env.PB_CHROMIUM_EXECUTABLE}},
 webServer:{command:'npm run start -- --hostname localhost --port 3147',url,timeout:30000,reuseExistingServer:false,
  env:{GEMINI_API_KEY:'',NEXT_TELEMETRY_DISABLED:'1'}},
});
