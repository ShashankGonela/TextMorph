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
├─ manifest.json        # Extension configuration (name, permissions, scripts, etc.)
├─ background.js        # Service worker handling extension lifecycle and API calls
├─ contentScript.js     # Injected into web pages to detect and process selected text
├─ popup.html           # UI panel for choosing modes and interacting with the extension
├─ popup.json           # Configuration/options for popup modes
├─ styles.css           # Styling for popup and in-page UI elements
├─ build.js             # Build script to generate/update config files before packaging
├─ package.json         # Project metadata and dependencies
├─ icons/               # Extension icons in multiple sizes
│  ├─ icon16.png        # 16x16 icon (toolbar, context menu)
│  ├─ icon32.png        # 32x32 icon
│  ├─ icon48.png        # 48x48 icon (extension management page)
│  └─ icon128.png       # 128x128 icon (Chrome Web Store, installation)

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

