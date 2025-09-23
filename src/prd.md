# ScreenFM - AI Podcast Companion with Bookmarklet Content Extraction

## Core Purpose & Success

**Mission Statement**: ScreenFM transforms real-time web content into entertaining, educational podcast-style audio commentary using AI, creating an intelligent ambient companion for web browsing and research.

**Success Indicators**: 
- Revolutionary bookmarklet system for one-click content extraction from any webpage
- Seamless integration with Azure OpenAI GPT Realtime API for live audio streaming
- Effective privacy filtering protecting sensitive user data
- Natural topic transitions and engaging commentary quality
- User ability to easily configure and connect their own API endpoints
- Cross-tab content delivery system using localStorage
- Fallback screen capture mode for advanced users

**Experience Qualities**: Intelligent, Entertaining, Effortless

## Project Classification & Approach

**Complexity Level**: Light Application with advanced functionality including real-time API integration, privacy filtering, bookmarklet distribution, and audio streaming.

**Primary User Activity**: Interacting - Users browse the web normally, use bookmarklets to capture content, and enjoy AI commentary.

## Core Problem Analysis

**Specific Problem**: Web users often consume content in isolation and could benefit from intelligent, contextual commentary about the articles, documentation, and websites they visit, but no existing solution provides seamless content extraction with real-time audio generation.

**User Context**: Users browse websites throughout the day for work, research, or entertainment, and want ambient AI companionship that understands their current reading context without interrupting their workflow.

**Critical Path**: 
1. Set up the ScreenFM bookmarklet in browser bookmarks
2. Configure Azure OpenAI API credentials (optional for demo)
3. Browse any website and click the bookmarklet
4. Connect to GPT Realtime API for live audio
5. Experience instant audio commentary based on webpage content

**Key Moments**: 
1. First successful bookmarklet installation and usage
2. First automatic content extraction from a real webpage
3. First successful realtime API connection with live audio
4. Observing privacy filtering protecting sensitive data

## Essential Features

### Revolutionary Bookmarklet Content Extraction
- **Functionality**: One-click JavaScript bookmarklet extracts text content from any webpage and sends it to ScreenFM via localStorage
- **Purpose**: Eliminates need for screen capture permissions while providing seamless content acquisition
- **Success Criteria**: Works on any website, preserves context (title, URL, timestamp), and delivers content instantly to ScreenFM

### Cross-Tab Communication System  
- **Functionality**: Uses localStorage polling to enable communication between the bookmarklet and ScreenFM across browser tabs
- **Purpose**: Allows users to keep ScreenFM open in one tab while browsing in others
- **Success Criteria**: Reliable content delivery with visual confirmation and no data loss

### Enhanced Privacy Protection System
- **Functionality**: Automatically filters emails, phone numbers, API keys, passwords, and other sensitive data before AI processing
- **Purpose**: Protects user privacy by preventing sensitive information from reaching AI services
- **Success Criteria**: Correctly identifies and masks all configured sensitive data patterns while preserving content utility

### GPT Realtime API Integration
- **Functionality**: Direct WebRTC connection to Azure OpenAI's realtime API for streaming audio generation
- **Purpose**: Enables true real-time audio commentary without delays
- **Success Criteria**: Successfully establishes connection, streams audio, and maintains stable session

### Dual Input Mode System
- **Functionality**: Primary bookmarklet mode with fallback to screen capture for advanced users
- **Purpose**: Provides flexibility and maintains backward compatibility
- **Success Criteria**: Seamless switching between modes with clear user guidance

### Configuration Management
- **Functionality**: Secure storage and management of API endpoints, keys, and preferences
- **Purpose**: Allows users to connect their own Azure OpenAI resources
- **Success Criteria**: Settings persist between sessions and connection works reliably

## Design Direction

### Visual Tone & Identity
**Emotional Response**: Professional confidence with technological sophistication - users should feel they're using cutting-edge AI technology that respects their privacy.

**Design Personality**: Clean, modern, and trustworthy. The interface should feel like a professional developer tool while remaining approachable.

**Visual Metaphors**: Audio waveforms, broadcasting signals, and real-time data streams to reinforce the live audio generation concept.

**Simplicity Spectrum**: Balanced interface that provides necessary configuration options without overwhelming users.

### Color Strategy
**Color Scheme Type**: Analogous with accent highlights

**Primary Color**: Deep blue (`oklch(0.25 0.08 240)`) - conveys trust, technology, and professionalism
**Secondary Colors**: Light grays and muted tones for backgrounds
**Accent Color**: Warm orange (`oklch(0.65 0.15 45)`) - draws attention to active states and real-time indicators
**Color Psychology**: Blue builds trust for handling sensitive data, orange creates excitement for AI features
**Color Accessibility**: All color combinations meet WCAG AA contrast requirements

**Foreground/Background Pairings**:
- Primary text on background: `oklch(0.15 0.02 240)` on `oklch(0.96 0.01 240)` (16.8:1 ratio)
- Primary button text: `oklch(0.98 0.01 240)` on `oklch(0.25 0.08 240)` (14.2:1 ratio)
- Accent text: `oklch(0.98 0.01 240)` on `oklch(0.65 0.15 45)` (7.8:1 ratio)

### Typography System
**Font Pairing Strategy**: Single font family approach with Inter providing excellent readability for technical content

**Typographic Hierarchy**: 
- Headers: 700 weight, larger sizes for clear information architecture
- Body: 400 weight optimized for extended reading
- Code/logs: Monospace treatment for technical output

**Font Personality**: Inter conveys modern professionalism and technical competence
**Readability Focus**: Generous line height (1.5) and spacing for comfortable reading of technical content

### Visual Hierarchy & Layout
**Attention Direction**: Configuration panel prominently featured, real-time status indicators use animation and color to draw attention
**White Space Philosophy**: Generous spacing creates calm, professional feel while separating complex technical concepts
**Grid System**: Two-column layout balances configuration with output, single column on mobile
**Responsive Approach**: Stack cards vertically on smaller screens while maintaining functionality

### Animations
**Purposeful Meaning**: Pulse animations indicate live connections, subtle transitions reinforce state changes
**Hierarchy of Movement**: Real-time indicators get primary animation focus, secondary animations for state transitions
**Contextual Appropriateness**: Minimal, functional animations that reinforce the professional technical tool aesthetic

### UI Elements & Component Selection
**Component Usage**: 
- Cards for logical grouping of related functionality
- Forms with clear labeling for API configuration
- Badges for status indicators and data type identification
- Progress indicators for audio playback simulation

**Component States**: Focus states clearly visible, disabled states obviously non-interactive, active connection states prominently highlighted

**Icon Selection**: Phosphor icons provide technical clarity - waveforms for audio, gears for settings, eye icons for privacy

**Mobile Adaptation**: Cards stack vertically, configuration panel becomes collapsible, logs remain accessible but condensed

## Implementation Considerations

**Scalability Needs**: 
- Bookmarklet distribution system designed for easy sharing and updates
- Configuration system designed to easily add new API providers and privacy filters
- Cross-browser compatibility for bookmarklet functionality

**Testing Focus**: 
- Bookmarklet compatibility across different websites and browsers
- localStorage communication reliability between tabs
- Privacy filtering effectiveness with various content types  
- WebRTC audio streaming quality and stability

**Critical Questions**: 
- How to handle API rate limits and connection failures gracefully?
- What websites might block bookmarklet execution and how to handle those cases?
- How to optimize bookmarklet size while maintaining functionality?
- What additional privacy filters might be needed for specific content types?

## Edge Cases & Problem Scenarios

**Potential Obstacles**: 
- Websites with Content Security Policy (CSP) that blocks bookmarklet execution
- localStorage storage limits with very large content
- Browser popup blockers interfering with bookmarklet notifications
- Users forgetting to keep ScreenFM tab open while browsing

**Edge Case Handling**: 
- Graceful fallback to manual copy-paste when bookmarklet fails
- Content size validation and truncation for localStorage limits
- Silent content delivery with periodic checking as backup
- Clear user guidance about keeping ScreenFM tab active

**Technical Constraints**: 
- localStorage size limits (typically 5-10MB per domain)
- Cross-origin restrictions for some advanced websites
- Browser differences in bookmarklet execution timing

## Reflection

This revolutionary approach transforms ScreenFM from a screen-capture tool to a universal web content companion. The bookmarklet system eliminates permission barriers while providing seamless content extraction from any website. Combined with the cutting-edge GPT Realtime API and robust privacy protection, this creates a compelling demonstration of AI-human collaboration that respects user privacy and works effortlessly across the entire web.

The bookmarklet innovation makes ScreenFM instantly usable without installation, permissions, or complex setup - users can start experiencing AI commentary on any website within seconds of copying the bookmark code.