// ==UserScript==
// @name         ScreenFM Hotkey Content Transmitter
// @description  Simple hotkey (Ctrl+Shift+S) to send webpage content to ScreenFM
// @version      2.0
// @match        *://*/*
// @exclude      *://localhost:*/*
// @exclude      *://127.0.0.1:*/*
// @exclude      *://*.screenfm.local/*
// @grant        GM_openInTab
// @grant        GM_notification
// @grant        GM_setValue
// @grant        GM_getValue
// @downloadURL  https://raw.githubusercontent.com/yourusername/screenfm-ai-radio-ho/main/screenfm-tampermonkey.user.js
// @updateURL    https://raw.githubusercontent.com/yourusername/screenfm-ai-radio-ho/main/screenfm-tampermonkey.user.js
// ==/UserScript==

(function() {
    'use strict';

    // Configuration
    const SCREENFM_URLS = [
        'http://localhost:5001',
        'http://localhost:5000',
        'https://your-screenfm-domain.com',
        // Add your ScreenFM deployment URLs here
    ];
    
    const MAX_CONTENT_LENGTH = 3000;
    const HOTKEY_COMBO = 'ctrl+shift+s'; // Change this if you want a different hotkey
    
    // State
    let isProcessing = false;
    let statusPanel = null;

    // Initialize the script
    function init() {
        console.log('🎭 ScreenFM Hotkey Transmitter loaded');
        console.log('🎭 ScreenFM: Current page:', window.location.href);
        
        createStatusPanel();
        setupHotkey();
        
        // Show initial status briefly
        setTimeout(() => {
            showStatus('🎭 ScreenFM Ready', 2000);
        }, 500);
        
        showBriefNotification('ScreenFM Ready', 'Press Ctrl+Shift+S to transmit content');
    }

    // Create a minimal status panel
    function createStatusPanel() {
        statusPanel = document.createElement('div');
        statusPanel.id = 'screenfm-status';
        statusPanel.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 8px 12px;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.3);
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-size: 12px;
            font-weight: 500;
            z-index: 999999;
            opacity: 0;
            transform: translateY(-10px);
            transition: all 0.3s ease;
            pointer-events: none;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.2);
        `;
        statusPanel.innerHTML = '🎭 ScreenFM Ready';
        document.body.appendChild(statusPanel);
    }

    // Show status message
    function showStatus(message, duration = 2000) {
        if (!statusPanel) return;
        
        statusPanel.innerHTML = message;
        statusPanel.style.opacity = '1';
        statusPanel.style.transform = 'translateY(0)';
        
        setTimeout(() => {
            statusPanel.style.opacity = '0';
            statusPanel.style.transform = 'translateY(-10px)';
        }, duration);
    }

    // Setup hotkey listener
    function setupHotkey() {
        document.addEventListener('keydown', (e) => {
            // Debug all keydown events with modifiers
            if (e.ctrlKey || e.shiftKey || e.altKey) {
                console.log('🎭 ScreenFM: Key event:', {
                    key: e.key,
                    code: e.code,
                    ctrlKey: e.ctrlKey,
                    shiftKey: e.shiftKey,
                    altKey: e.altKey
                });
            }
            
            // Check for Ctrl+Shift+S combination
            if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's') {
                console.log('🎭 ScreenFM: Hotkey detected! Transmitting content...');
                e.preventDefault();
                e.stopPropagation();
                
                if (!isProcessing) {
                    transmitContent();
                } else {
                    console.log('🎭 ScreenFM: Already processing, ignoring hotkey');
                }
            }
        });
        
        console.log('🎭 ScreenFM: Hotkey Ctrl+Shift+S registered');
        console.log('🎭 ScreenFM: Testing hotkey detection...');
        
        // Test if the page allows keyboard events
        setTimeout(() => {
            console.log('🎭 ScreenFM: Page loaded, hotkey should be active');
        }, 1000);
    }

    // Main function to transmit content
    async function transmitContent() {
        console.log('🎭 ScreenFM: transmitContent() called');
        
        if (isProcessing) {
            console.log('🎭 ScreenFM: Already processing, showing warning');
            showStatus('⚠️ Already processing...', 1500);
            return;
        }
        
        isProcessing = true;
        console.log('🎭 ScreenFM: Starting content extraction...');
        showStatus('📡 Extracting content...', 1000);
        
        try {
            const content = extractPageContent();
            console.log('🎭 ScreenFM: Extracted content length:', content.length);
            console.log('🎭 ScreenFM: Content preview:', content.substring(0, 200) + '...');
            
            if (!content || content.length < 50) {
                console.log('🎭 ScreenFM: Content too short, aborting');
                showStatus('❌ No meaningful content found', 2000);
                return;
            }
            
            const pageData = {
                type: 'hotkey_transmission',
                content: content,
                title: document.title,
                url: window.location.href,
                timestamp: new Date().toISOString(),
                source: 'tampermonkey_hotkey',
                wordCount: content.split(/\s+/).length,
                charCount: content.length
            };
            
            console.log('🎭 ScreenFM: Prepared data:', pageData);
            showStatus('🚀 Transmitting to ScreenFM...', 1500);
            
            const success = await sendToScreenFM(pageData);
            
            if (success) {
                console.log('🎭 ScreenFM: Transmission successful!');
                showStatus(`✅ Sent ${pageData.wordCount} words!`, 2500);
                showBriefNotification('Content Transmitted!', `${pageData.wordCount} words sent to ScreenFM`);
            } else {
                console.log('🎭 ScreenFM: Transmission failed!');
                showStatus('❌ Transmission failed', 2000);
                showBriefNotification('Transmission Failed', 'Could not reach ScreenFM');
            }
            
        } catch (error) {
            console.error('🎭 ScreenFM transmission error:', error);
            showStatus('❌ Error occurred', 2000);
        } finally {
            isProcessing = false;
            console.log('🎭 ScreenFM: Transmission process completed');
        }
    }

    // Extract meaningful content from the page
    function extractPageContent() {
        try {
            // Get content from semantic elements first
            const selectors = [
                'main article',
                'main',
                'article', 
                '.content',
                '.post-content',
                '.entry-content',
                '.article-content',
                '[role="main"]'
            ];
            
            let content = '';
            
            // Try semantic selectors first
            for (const selector of selectors) {
                const elements = document.querySelectorAll(selector);
                if (elements.length > 0) {
                    elements.forEach(el => {
                        const text = el.innerText || el.textContent || '';
                        if (text.trim().length > 100) {
                            content += text.trim() + ' ';
                        }
                    });
                    if (content.length > 200) break;
                }
            }
            
            // Fallback to paragraphs and headings if no semantic content
            if (content.length < 200) {
                const fallbackElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, blockquote');
                fallbackElements.forEach(el => {
                    const text = el.innerText || el.textContent || '';
                    if (text.trim().length > 20) {
                        content += text.trim() + ' ';
                    }
                });
            }
            
            // Final fallback to body text
            if (content.length < 100) {
                content = document.body.innerText || document.body.textContent || '';
            }
            
            // Clean and truncate content
            content = content
                .replace(/\s+/g, ' ')
                .replace(/[\r\n]+/g, ' ')
                .trim();
            
            if (content.length > MAX_CONTENT_LENGTH) {
                content = content.substring(0, MAX_CONTENT_LENGTH) + '...';
            }
            
            return content;
            
        } catch (error) {
            console.error('Error extracting content:', error);
            return '';
        }
    }

    // Send content to ScreenFM webapp
    async function sendToScreenFM(pageData) {
        console.log('🎭 ScreenFM: sendToScreenFM() called with data:', pageData);
        
        // Method 1: Try localStorage for same-origin communication
        try {
            localStorage.setItem('screenfm-hotkey-data', JSON.stringify(pageData));
            localStorage.setItem('screenfm-hotkey-timestamp', Date.now().toString());
            console.log('✅ ScreenFM: Content saved to localStorage');
            console.log('✅ ScreenFM: localStorage keys set:', {
                'screenfm-hotkey-data': localStorage.getItem('screenfm-hotkey-data')?.substring(0, 100) + '...',
                'screenfm-hotkey-timestamp': localStorage.getItem('screenfm-hotkey-timestamp')
            });
        } catch (e) {
            console.log('⚠️ ScreenFM: localStorage not available:', e);
        }
        
        // Method 2: Try to communicate with ScreenFM via URL parameters
        let urlSuccess = false;
        for (const screenfmUrl of SCREENFM_URLS) {
            try {
                console.log('🎭 ScreenFM: Trying URL method for:', screenfmUrl);
                
                const encodedData = encodeURIComponent(JSON.stringify({
                    ...pageData,
                    content: pageData.content.substring(0, 2000) // Limit for URL
                }));
                
                const fullUrl = `${screenfmUrl}?screenfm_hotkey=${encodedData}`;
                console.log('🎭 ScreenFM: Opening URL:', fullUrl.substring(0, 100) + '...');
                
                // Open in background tab
                GM_openInTab(fullUrl, { 
                    active: false, 
                    insert: true,
                    setParent: true 
                });
                
                console.log('✅ ScreenFM: Content sent via URL to:', screenfmUrl);
                urlSuccess = true;
                break; // Exit loop on first success
                
            } catch (e) {
                console.warn('⚠️ ScreenFM: Failed to open tab for:', screenfmUrl, e);
            }
        }
        
        // Return true if either method succeeded
        const success = urlSuccess;
        console.log('🎭 ScreenFM: Overall transmission success:', success);
        return success;
    }

    // Show brief notification
    function showBriefNotification(title, message) {
        try {
            GM_notification({
                title: title,
                text: message,
                timeout: 3000,
                highlight: false,
                silent: true
            });
        } catch (e) {
            console.log(`🎭 ScreenFM ${title}: ${message}`);
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Expose global function for manual triggering
    window.ScreenFM = {
        transmit: transmitContent,
        version: '2.0-hotkey',
        test: () => {
            console.log('🎭 ScreenFM: Manual test triggered');
            transmitContent();
        },
        debug: () => {
            console.log('🎭 ScreenFM Debug Info:', {
                isProcessing: isProcessing,
                statusPanel: !!statusPanel,
                currentUrl: window.location.href,
                pageTitle: document.title,
                contentLength: document.body.innerText?.length || 0
            });
        }
    };

})();