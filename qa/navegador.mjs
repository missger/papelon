// Chrome headless compartido por los scripts de QA del proyecto (puppeteer-core vive en plantillas/qa).
import { createRequire } from 'node:module';
const require = createRequire(new URL('../../../../plantillas/qa/package.json', import.meta.url));
export const puppeteer = require('puppeteer-core');
export const abrir = () => puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
export const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
