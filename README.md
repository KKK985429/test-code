# Paper Signal Chat

Paper Signal Chat is a static browser client for OpenAI-compatible chat completion APIs. It was added in response to [issue #1](https://github.com/KKK985429/test-code/issues/1) so the repository has a concrete purpose, a usable interface, and clear run instructions.

## What It Includes

- A polished single-page chat interface
- Local message history for the current browser session
- Configurable API base URL, model, and API key fields
- `localStorage` persistence for connection settings
- Loading and error states for API requests
- A plain `fetch` request path to `/chat/completions`

## Project Structure

- `index.html`: app layout and font loading
- `styles.css`: visual system, layout, and responsive styling
- `app.js`: local state, persistence, and chat request logic

## Run Locally

Because this is a static app, any simple file server works.

### Option 1

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

### Option 2

Use any static hosting service such as GitHub Pages, Netlify, or Vercel static hosting.

## Configure The API

Before sending messages, fill in:

- `API Base URL`: for example `https://api.openai.com/v1`
- `Model`: for example `gpt-4o-mini`
- `API Key`: your own key

The app stores these values in the browser only. No secrets are committed to the repository.

## Request Shape

The app sends a POST request to:

```text
<API Base URL>/chat/completions
```

Payload shape:

```json
{
  "model": "your-model",
  "messages": [
    { "role": "system", "content": "..." },
    { "role": "user", "content": "..." }
  ]
}
```

It expects an OpenAI-compatible JSON response and reads the first choice message content.

## Notes

- The app does not stream responses yet.
- The API key is intentionally handled only in the browser.
- If your provider requires a different path or custom headers, adjust `app.js`.
