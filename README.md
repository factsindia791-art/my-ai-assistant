# My AI Assistant

The GitHub Pages frontend supports Hindi, Urdu and English, with browser speech input/output where supported.

## Secure AI backend
GitHub Pages is static hosting. Never put an OpenAI API key in index.html or any public repository file.

1. Create a Cloudflare Worker in your Cloudflare dashboard.
2. Paste the contents of worker.js into its editor and deploy.
3. Add a Worker secret named OPENAI_API_KEY with your OpenAI API key.
4. Optional: add a Worker variable OPENAI_MODEL (default: gpt-4.1-mini).
5. Copy the deployed Worker URL.
6. In index.html, replace PASTE_YOUR_CLOUDFLARE_WORKER_URL_HERE with your Worker URL. Keep /chat at the end.
7. Commit the change and wait for GitHub Pages to redeploy.

API usage may incur separate charges. Before sharing publicly, add rate limiting and abuse protection to the Worker.