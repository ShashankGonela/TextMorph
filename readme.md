# TextMorph

**TextMorph** is a browser extension designed to help users summarize and rephrase text effortlessly. It leverages modern AI capabilities to make content concise, clear, and easy to read.

## Features

- Floating action button on text selection for quick access.
- In-browser panel for text transformations.
- Multiple transformation modes: ELI5, Gen Z, Poetic, Bullets.
- Summarize the entire webpage content.
- Copy transformed text to clipboard.

## Tech Stack

- **Browser Extension:** Chrome Extension (Manifest v3)
- **Frontend:** JavaScript, HTML, CSS
- **AI Integration:** Google Gemini API

## Project Structure

```
TextMorph/
│
├─ manifest.json          # Browser extension manifest
├─ build.js               # Build script for packaging
├─ package.json           # Node.js dependencies and scripts
├─ .env.example           # Example environment variables
├─ /src                   # Source code
│  ├─ /background.js      # Background scripts
│  ├─ /content.js         # Content scripts
│  ├─ /popup.html         # Extension popup
│  ├─ /popup.js           # Popup logic
│  └─ /styles.css         # Styles for popup and panels
└─ /icons                 # Extension icons
```

## Setup & Installation

1. **Clone the repository:**
```bash
git clone https://github.com/yourusername/TextMorph.git
cd TextMorph
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment variables:**
   - Create a `.env` file in the root directory.
   - Add the following variables:
     ```env
     GEMINI_API_KEY=your_api_key_here
     GEMINI_MODEL=your_model_here
     ```
   - Example: see `.env.example` included in the repo.

4. **Load the extension in your browser:**
   - Open Chrome/Edge → `Extensions` → `Load unpacked` → select the `TextMorph` directory.
   - The extension should now be visible and ready to use.

## License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

