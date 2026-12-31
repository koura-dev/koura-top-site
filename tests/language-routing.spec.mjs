import { test, expect } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const workerModule = await import(pathToFileURL(path.join(ROOT, '_worker.js')));
const worker = workerModule.default?.default || workerModule.default;

test('legacy English URLs redirect to their Arabic routes', async () => {
  const redirects = [
    ['/en', '/ar/'],
    ['/en/', '/ar/'],
    ['/en/mobile-apps/', '/ar/mobile-apps/'],
    ['/en/blog/custom-software-egypt/', '/ar/blog/custom-software-egypt/'],
    ['/founder', '/ar/founder/'],
  ];

  for (const [source, destination] of redirects) {
    const request = new Request(`https://koura.top${source}?source=legacy`);
    const response = await worker.fetch(request, {
      ASSETS: { fetch: async () => new Response(null, { status: 404 }) },
    });

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(`https://koura.top${destination}?source=legacy`);
  }
});
