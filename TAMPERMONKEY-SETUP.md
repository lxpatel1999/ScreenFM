# ScreenFM Hotkey Content Transmitter

⌨️ **Simple hotkey to send webpage content to DJ ScreenWave's chaotic radio show!**

## What This Does

The ScreenFM Tampermonkey script provides a simple hotkey system for sending webpage content to DJ ScreenWave. When you find interesting content on any website:

- ⌨️ **Press Ctrl+Shift+S** to instantly transmit the page content to ScreenFM
- 📡 **Extracts meaningful content** from the current webpage automatically
- 🎯 **Sends directly to ScreenFM** for DJ ScreenWave's backwards commentary
- 🎭 **Works on any website** - news, documentation, social media, anything!
- 🔄 **Simple and manual control** - you decide what gets transmitted

## Installation

### Step 1: Install Tampermonkey
1. Install the [Tampermonkey browser extension](https://www.tampermonkey.net/)
   - **Chrome**: [Chrome Web Store](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
   - **Firefox**: [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/)
   - **Edge**: [Microsoft Store](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd)
   - **Safari**: [App Store](https://apps.apple.com/us/app/tampermonkey/id1482490089)

### Step 2: Install the ScreenFM Script
1. Open Tampermonkey dashboard (click the extension icon → Dashboard)
2. Click **"Create a new script"**
3. **Delete all existing code** in the editor
4. **Copy and paste** the entire content from `screenfm-tampermonkey.user.js`
5. **Update the ScreenFM URLs** (lines 15-19) to match your deployment:
   ```javascript
   const SCREENFM_URLS = [
       'http://localhost:5001',  // Local development
       'https://your-actual-screenfm-url.netlify.app',  // Your deployed URL
       'https://your-actual-screenfm-url.vercel.app',   // Alternative URL
   ];
   ```
6. Click **File → Save** (or Ctrl+S)

### Step 3: Test the Installation
1. **Visit any webpage** with content (like a news article or documentation)
2. Look for the **subtle ScreenFM indicator** in the top-right corner showing "🎭 ScreenFM Ready"
3. **Press Ctrl+Shift+S** - you should see a status message appear
4. **Open ScreenFM** - you should see the transmitted content appear in the text area

## How to Use

### Basic Operation
- **Find interesting content** on any webpage
- **Press Ctrl+Shift+S** to transmit the content to ScreenFM
- **Watch the status indicator** for transmission feedback
### Content Transmission
- **Ctrl+Shift+S**: Transmit current page content to ScreenFM
- **Visual feedback**: Status indicator shows transmission progress
- **Smart extraction**: Automatically finds the most relevant content

### Customizing the Hotkey
To change the hotkey, edit this line in the script:
```javascript
const HOTKEY_COMBO = 'ctrl+shift+s'; // Change this to your preferred combination
```

Supported combinations:
- `ctrl+shift+s` (default)
- `alt+shift+s`
- `ctrl+alt+s`
- `ctrl+shift+f`
- etc.

### Best Practices
- **Start ScreenFM first**: Open your ScreenFM app before transmitting content
- **Use on interesting content**: Find articles, posts, or pages you want DJ ScreenWave to comment on
- **Watch the status**: The indicator shows when transmission is successful
- **Perfect for curated content**: You control exactly what gets sent

### Perfect Content Sources
- 📰 **News articles** - breaking news, opinion pieces
- 📚 **Technical documentation** - for nerdy commentary
- 🐦 **Social media posts** - Twitter threads, Reddit posts
- 🛒 **Product pages** - reviews and descriptions
- 📖 **Blog articles** - perfect for deep commentary
- 💼 **Corporate content** - ideal for satirical takes

## Configuration Options

### Script Settings (edit in Tampermonkey)
```javascript
const MAX_CONTENT_LENGTH = 3000;     // Maximum content per transmission
const HOTKEY_COMBO = 'ctrl+shift+s'; // Your preferred hotkey
```

### Exclude Certain Sites
Add sites to the `@exclude` section if you don't want the script active:
```javascript
// @exclude      *://example.com/*
// @exclude      *://private-banking.com/*
```

## Features

### Smart Content Detection
- ✅ Extracts meaningful content (articles, posts, descriptions)
- ✅ Ignores navigation, ads, and boilerplate content
- ✅ Prioritizes semantic HTML elements (main, article, etc.)
- ✅ Falls back to paragraphs and headings if needed
- ✅ Respects content length limits for optimal processing

### Simple Hotkey System
- ⌨️ **One key combo** to transmit content
- 🎯 **Manual control** - you decide what to send
- 📊 **Real-time feedback** with status messages
- 🔄 **Cross-domain support** with multiple fallback methods
- 🚫 **No automatic monitoring** - respects your privacy

### Visual Feedback
- 🎭 **Minimal indicator**: Subtle "ScreenFM Ready" display
- � **Transmission status**: Shows extraction and sending progress
- ✅ **Success confirmation**: Clear feedback when content is transmitted
- � **Word count**: Shows how much content was sent

## Troubleshooting

### Script Not Working?
1. **Check Tampermonkey is enabled** - look for the extension icon
2. **Verify script is enabled** - check the Tampermonkey dashboard
3. **Update ScreenFM URLs** - make sure they point to your actual deployment
4. **Check browser console** - press F12 and look for ScreenFM messages

### Hotkey Not Responding?
1. **Check for conflicts** - other extensions might use the same hotkey
2. **Try different combination** - edit HOTKEY_COMBO in the script
3. **Page must be loaded** - wait for the page to fully load
4. **Focus on page** - click on the webpage content first

### No Content Being Transmitted?
1. **Content too short** - pages with very little text won't transmit
2. **ScreenFM not open** - make sure ScreenFM tab is open
3. **Popup blockers** - allow popups for better cross-domain communication
4. **Check content extraction** - try the hotkey on a news article or blog post

### ScreenFM Not Receiving Content?
1. **Check ScreenFM is ready** - make sure the app is loaded
2. **Look for transmission indicator** - ⌨️ icon should appear in ScreenFM
3. **Verify URL parameters** - look for `?screenfm_hotkey=` in the address bar
4. **Try localStorage method** - works better when both tabs are same-origin

## Advanced Usage

### Manual Control
Access script controls in browser console:
```javascript
// Manually trigger transmission
ScreenFM.transmit()

// Check script version
ScreenFM.version
```

### Custom Content Targeting
Edit the `extractPageContent()` function to customize content extraction:
```javascript
// Target specific elements on certain sites
if (window.location.hostname === 'example.com') {
    const contentElements = document.querySelectorAll('.custom-content');
}
```

## Privacy & Security

### What Gets Transmitted
- ✅ **Visible text content** from the current webpage (when you press the hotkey)
- ✅ **Page title and URL** for context
- ✅ **Timestamp and word count** for organization
- ❌ **No automatic transmission** - only when you press the hotkey
- ❌ **No passwords, forms, or private data**
- ❌ **No images, videos, or binary content**

### Privacy Protection
- 🔒 **Manual control only** - nothing sent without your explicit action
- 🛡️ **Script runs locally** in your browser only
- 🚫 **No automatic monitoring** - respects your browsing privacy
- 🎯 **Only processes content when you choose** to transmit

## Integration with ScreenFM

### Recommended ScreenFM Settings
1. **Keep ScreenFM open** in a tab or window
2. **No special configuration needed** - it automatically detects hotkey transmissions
3. **Configure Azure OpenAI Realtime API** for live audio (optional)

### How It Works with DJ ScreenWave
1. **You find interesting content** while browsing
2. **Press Ctrl+Shift+S** to transmit it to ScreenFM
3. **Content appears** in ScreenFM with ⌨️ indicator
4. **DJ ScreenWave** receives the content for commentary
5. **Chaos radio begins** - backwards commentary, fake ads, and tangents!

---

⌨️ **Enjoy the simplified control!** You now have full control over what content DJ ScreenWave receives. Browse freely, and when you find something interesting, just hit Ctrl+Shift+S to feed it to the chaos machine!