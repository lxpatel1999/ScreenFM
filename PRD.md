# ScreenFM - AI Podcast Companion

ScreenFM transforms your screen activity into an AI-powered podcast that follows your context in real-time, creating an entertaining and educational audio companion.

**Experience Qualities**:
1. **Contextual** - The AI seamlessly adapts to what you're viewing or working on
2. **Entertaining** - Engaging podcast-style commentary with technical depth and tangents
3. **Unobtrusive** - Runs in the background without disrupting your workflow

**Complexity Level**: Light Application (multiple features with basic state)
The MVP demonstrates the core concept with simulated screen capture, text extraction, privacy filtering, and AI podcast generation in a controlled web environment.

## Essential Features

### Screen Content Simulation
- **Functionality**: Simulates periodic screen capture with text input area
- **Purpose**: Demonstrates the data pipeline without requiring native screen access
- **Trigger**: User types or pastes text content representing screen activity
- **Progression**: Text input → OCR simulation → Privacy filter → AI processing
- **Success criteria**: Text content flows through the pipeline successfully

### Privacy Filtering
- **Functionality**: Removes sensitive information from captured text
- **Purpose**: Ensures user privacy before sending data to AI
- **Trigger**: New text content detected
- **Progression**: Raw text → Pattern matching → Filtered text → Display results
- **Success criteria**: PII, passwords, and sensitive data are masked

### AI Podcast Generation
- **Functionality**: Converts filtered text into podcast-style audio commentary
- **Purpose**: Creates engaging audio content based on user's screen activity
- **Trigger**: Filtered text becomes available
- **Progression**: Filtered text → GPT prompt → Audio generation → Playback
- **Success criteria**: Natural, entertaining podcast-style commentary is generated

### Real-time Audio Playback
- **Functionality**: Streams generated audio with minimal delay
- **Purpose**: Maintains conversational flow and context relevance
- **Trigger**: AI generates new audio content
- **Progression**: Audio generation → Buffer management → Seamless playback
- **Success criteria**: Audio plays smoothly without interruption

## Edge Case Handling

- **No Content**: Default to general tech topics when no screen content is available
- **Privacy Violations**: Aggressive filtering errs on the side of caution
- **API Failures**: Graceful degradation with user feedback
- **Audio Interruptions**: Queue management for overlapping content
- **Rate Limiting**: Intelligent batching to respect API limits

## Design Direction

The interface should feel like a professional podcast studio - clean, focused, and sophisticated with subtle audio visualizations that reinforce the broadcast theme.

## Color Selection

Complementary (opposite colors) - Using deep podcast studio blues with warm accent oranges to create a professional broadcast aesthetic.

- **Primary Color**: Deep Studio Blue `oklch(0.25 0.08 240)` - Professional, trustworthy broadcast feel
- **Secondary Colors**: Charcoal `oklch(0.15 0.02 240)` for depth, Light Gray `oklch(0.95 0.01 240)` for backgrounds
- **Accent Color**: Warm Orange `oklch(0.65 0.15 45)` - Energy and warmth for active states
- **Foreground/Background Pairings**: 
  - Background (Studio Blue): White text `oklch(0.98 0.01 240)` - Ratio 8.2:1 ✓
  - Card (Light Gray): Charcoal text `oklch(0.15 0.02 240)` - Ratio 12.1:1 ✓
  - Primary (Deep Blue): White text `oklch(0.98 0.01 240)` - Ratio 9.1:1 ✓
  - Accent (Warm Orange): White text `oklch(0.98 0.01 240)` - Ratio 4.8:1 ✓

## Font Selection

Typography should convey modern professionalism with excellent readability for both interface text and technical content - using Inter for its clean, broadcast-quality appearance.

- **Typographic Hierarchy**:
  - H1 (App Title): Inter Bold/32px/tight letter spacing
  - H2 (Section Headers): Inter Semibold/24px/normal spacing  
  - Body (Content): Inter Regular/16px/relaxed line height
  - Caption (Status): Inter Medium/14px/wide letter spacing

## Animations

Subtle audio-inspired animations that reinforce the broadcast theme - pulsing audio waves, smooth transitions, and gentle breathing effects that don't distract from the core functionality.

- **Purposeful Meaning**: Audio waveform visualizations and pulsing effects reinforce the podcast/broadcast identity
- **Hierarchy of Movement**: Active recording states get primary animation focus, with secondary emphasis on content transitions

## Component Selection

- **Components**: Card for content panels, Button for controls, Input/Textarea for text simulation, Progress for audio timeline, Badge for status indicators
- **Customizations**: Audio waveform visualization component, Custom privacy filter display with highlighting
- **States**: Recording (pulsing), Processing (spinning), Playing (animated waves), Idle (static)
- **Icon Selection**: Microphone, Play/Pause, Volume, Eye (privacy), Screen icons from Phosphor
- **Spacing**: Generous 6-8 unit spacing for breathing room, 4 unit internal padding
- **Mobile**: Stacked layout with collapsible sections, touch-friendly 44px minimum targets