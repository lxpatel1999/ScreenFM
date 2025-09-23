// ScreenFM - AI Podcast Companion
// 
// Windows Rollup Fix: If you encounter @rollup/rollup-win32-x64-msvc errors:
// 1. Run: .\windows-fix.ps1
// 2. Or manually: npm cache clean --force && npm install --no-optional
// 3. Or try: npm run windows-fix
//
// This is a known issue with npm on Windows and Rollup's optional dependencies.

import { useState, useEffect, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Microphone, 
  MicrophoneSlash, 
  Play, 
  Pause, 
  Eye, 
  EyeSlash, 
  Desktop,
  Waveform,
  Gear,
  X,
  Camera,
  TextAa,
  Warning,
  BookmarkSimple,
  Copy,
  Globe,
  Code
} from '@phosphor-icons/react'
import { toast } from 'sonner'

// Declare global spark interface for TypeScript
declare global {
  interface Window {
    spark: {
      llmPrompt: (strings: TemplateStringsArray, ...values: any[]) => string
      llm: (prompt: string, modelName?: string) => Promise<string>
    }
  }
}

interface PodcastState {
  isRecording: boolean
  isPlaying: boolean
  currentTopic: string
  processedText: string
}

interface RealtimeConfig {
  endpoint: string
  apiKey: string
  deployment: string
  voice: string
  region?: string
}

interface RealtimeSession {
  peerConnection: RTCPeerConnection | null
  dataChannel: RTCDataChannel | null
  audioElement: HTMLAudioElement | null
  isConnected: boolean
}

interface InputHistoryEntry {
  id: string
  content: string
  timestamp: number
  source: string // 'paste', 'manual', 'bookmarklet', etc.
  isCurrentlyProcessing: boolean
}

interface ScreenCaptureState {
  isSupported: boolean
  isCapturing: boolean
  lastCaptureTime: number
  stream: MediaStream | null
}

export default function App() {
  const [screenText, setScreenText] = useState('')
  const [manualText, setManualText] = useState('')
  const [filteredText, setFilteredText] = useState('')
  const [isRecording, setIsRecording] = useKV<boolean>('screenfm-recording', false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTopic, setCurrentTopic] = useKV<string>('screenfm-topic', 'General Technology')
  const [previousTopic, setPreviousTopic] = useKV<string>('screenfm-previous-topic', '')
  const [audioProgress, setAudioProgress] = useState(0)
  const [podcastScript, setPodcastScript] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [showRealtimeConfig, setShowRealtimeConfig] = useState(false)
  const [extractedText, setExtractedText] = useState('')
  const [useManualInput, setUseManualInput] = useKV<boolean>('screenfm-manual-mode', true) // Default to manual/bookmarklet mode
  const [filtersApplied, setFiltersApplied] = useState<string[]>([])
  const [showBookmarkletSetup, setShowBookmarkletSetup] = useState(false)
  const [lastPageContent, setLastPageContent] = useState('')
  const [lastProcessedContent, setLastProcessedContent] = useState('')
  const [lastProcessedTime, setLastProcessedTime] = useState(0)
  
  // Screen capture state
  const [screenCapture, setScreenCapture] = useState<ScreenCaptureState>({
    isSupported: 'getDisplayMedia' in navigator.mediaDevices,
    isCapturing: false,
    lastCaptureTime: 0,
    stream: null
  })
  
  // Realtime API Configuration
  const [realtimeConfig, setRealtimeConfig] = useKV<RealtimeConfig>('screenfm-realtime-config', {
    endpoint: '',
    apiKey: '',
    deployment: 'gpt-realtime',
    voice: 'verse',
    region: 'eastus2'
  })
  
  // Realtime Session State
  const [realtimeSession, setRealtimeSession] = useState<RealtimeSession>({
    peerConnection: null,
    dataChannel: null,
    audioElement: null,
    isConnected: false
  })
  
  const [useRealtimeAPI, setUseRealtimeAPI] = useKV<boolean>('screenfm-use-realtime', false)
  const [sessionLogs, setSessionLogs] = useState<string[]>([])
  const [inputHistory, setInputHistory] = useState<InputHistoryEntry[]>([])
  const [isLLMSpeaking, setIsLLMSpeaking] = useState(false)
  const [currentProcessingId, setCurrentProcessingId] = useState<string | null>(null)
  
  const intervalRef = useRef<number | undefined>(undefined)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  // Generate bookmarklet code - robust version with better feedback and debugging
  const bookmarkletCode = `javascript:(function(){
    // Always show initial feedback first
    alert('📡 ScreenFM Bookmarklet Started!\\n\\nChecking page content...');
    
    const content = document.body.innerText || document.body.textContent || '';
    if (!content.trim()) {
      alert('❌ No text content found on this page!\\n\\nTry a different webpage with visible text.');
      return;
    }
    
    const title = document.title;
    const url = window.location.href;
    const timestamp = new Date().toLocaleString();
    
    // Show content preview
    const preview = content.substring(0, 150) + (content.length > 150 ? '...' : '');
    const confirmed = confirm('📄 Found content from: ' + title + '\\n\\nPreview: ' + preview + '\\n\\n✅ Click OK to send to ScreenFM\\n❌ Click Cancel to abort');
    
    if (!confirmed) {
      alert('📝 Bookmarklet cancelled. Content was not sent.');
      return;
    }
    
    // Create data object
    const data = {
      type: 'pageContent',
      content: content.substring(0, 3500), // Conservative limit for URL
      title: title,
      url: url,
      timestamp: timestamp
    };
    
    // Create visual notification
    const notification = document.createElement('div');
    notification.style.cssText = 'position:fixed;top:20px;right:20px;background:#4CAF50;color:white;padding:15px 25px;border-radius:12px;z-index:999999;font-family:Arial,sans-serif;font-size:16px;font-weight:bold;box-shadow:0 8px 24px rgba(0,0,0,0.3);border:3px solid #45a049;';
    notification.innerHTML = '📡 <strong>SCREENFM</strong><br/>Sending content...';
    document.body.appendChild(notification);
    
    try {
      // Create the ScreenFM URL with encoded data
      const encodedData = encodeURIComponent(JSON.stringify(data));
      const screenfmUrl = '${window.location.origin}${window.location.pathname}?screenfm_data=' + encodedData;
      
      // Add debug info
      console.log('ScreenFM Debug:', {
        contentLength: content.length,
        dataLength: JSON.stringify(data).length,
        urlLength: screenfmUrl.length,
        screenfmUrl: screenfmUrl
      });
      
      // Try localStorage first for same-origin (if possible)
      try {
        localStorage.setItem('screenfm-page-content', JSON.stringify(data));
        console.log('ScreenFM: Content saved to localStorage');
      } catch(e) { 
        console.log('ScreenFM: localStorage not available:', e.message);
      }
      
      // Small delay to ensure notification is visible
      setTimeout(() => {
        // Always try to open ScreenFM tab
        const screenfmTab = window.open(screenfmUrl, 'screenfm-tab');
        
        if (screenfmTab) {
          // Success - tab opened
          notification.innerHTML = '✅ <strong>SUCCESS!</strong><br/>Content sent to ScreenFM!';
          notification.style.background = '#4CAF50';
          setTimeout(() => {
            if (notification.parentNode) notification.remove();
          }, 4000);
          
          // Also show alert for extra confirmation
          setTimeout(() => {
            alert('✅ SUCCESS!\\n\\nContent sent to ScreenFM!\\nThe ScreenFM tab should now be open with your content.');
          }, 500);
          
        } else {
          // Popup blocked - provide fallback
          notification.innerHTML = '⚠️ <strong>POPUP BLOCKED!</strong><br/>Click here for options';
          notification.style.background = '#ff9800';
          notification.style.cursor = 'pointer';
          
          // Also show alert for popup blocked
          alert('⚠️ POPUP BLOCKED!\\n\\nYour browser blocked the popup.\\nClick the orange notification or allow popups for this site.');
          
          notification.onclick = function() {
            const choice = confirm('ScreenFM popup was blocked by your browser.\\n\\n✅ Click OK to try opening in a new tab\\n📋 Click Cancel to copy content for manual pasting');
            
            if (choice) {
              window.open(screenfmUrl, '_blank');
              alert('🔄 Trying again...\\nIf ScreenFM doesn\\'t open, check your popup settings.');
            } else {
              // Copy content to clipboard
              if (navigator.clipboard) {
                navigator.clipboard.writeText(content).then(() => {
                  alert('📋 Content copied to clipboard!\\n\\n1. Go to ScreenFM manually\\n2. Paste the content in the text area\\n3. Start the podcast!');
                }).catch(() => {
                  prompt('📋 Copy this content manually (Ctrl+C):', content.substring(0, 1000));
                });
              } else {
                prompt('📋 Copy this content manually (Ctrl+C):', content.substring(0, 1000));
              }
            }
            notification.remove();
          };
          
          // Auto-remove after 15 seconds
          setTimeout(() => {
            if (notification.parentNode) notification.remove();
          }, 15000);
        }
      }, 100);
      
    } catch(e) {
      notification.innerHTML = '❌ <strong>ERROR!</strong><br/>' + e.message;
      notification.style.background = '#f44336';
      console.error('ScreenFM Bookmarklet Error:', e);
      
      alert('❌ ERROR: ' + e.message + '\\n\\nFalling back to manual copy...');
      
      // Fallback: copy to clipboard
      setTimeout(() => {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(content).then(() => {
            alert('📋 Error occurred, but content was copied to clipboard!\\n\\nGo to ScreenFM and paste it manually.');
          }).catch(() => {
            prompt('📋 Copy this content manually (Ctrl+C):', content.substring(0, 1000));
          });
        } else {
          prompt('📋 Copy this content manually (Ctrl+C):', content.substring(0, 1000));
        }
        if (notification.parentNode) notification.remove();
      }, 2000);
    }
  })();`

  // Initialize canvas for screen capture processing
  useEffect(() => {
    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas')
    }
  }, [])

  // Listen for bookmarklet content (localStorage + URL parameters + hotkey data)
  useEffect(() => {
    // Check URL parameters first (for cross-origin bookmarklet/tampermonkey)
    const checkUrlParameters = () => {
      const urlParams = new URLSearchParams(window.location.search)
      const screenfmData = urlParams.get('screenfm_data')
      const hotkeyData = urlParams.get('screenfm_hotkey')
      
      // Handle OCR data
      const ocrData = urlParams.get('screenfm_ocr')
      
      if (ocrData) {
        try {
          console.log('Found OCR URL parameter data:', ocrData.substring(0, 100) + '...')
          const data = JSON.parse(decodeURIComponent(ocrData))
          console.log('Parsed OCR content data:', data)
          
          const newContent = `👁️ SCREEN OCR CAPTURE\nSource: Screen Grabber\nTime: ${data.timestamp}\nWords: ${data.wordCount || 'unknown'}\nChars: ${data.charCount || 'unknown'}\n\nExtracted Text:\n${data.content}`
          
          setLastPageContent(newContent)
          setManualText(newContent)
          
          // Mark this as new content by clearing the processed content tracker
          setLastProcessedContent('')
          
          toast.success(`👁️ Screen OCR content received!`, {
            description: `${data.wordCount || '?'} words extracted from screen`,
            duration: 4000
          })
          
          // Clean up the URL to avoid reprocessing
          const newUrl = window.location.pathname
          window.history.replaceState({}, document.title, newUrl)
          
          return true // Found data in URL
        } catch (error) {
          console.error('Error parsing OCR content data:', error)
          toast.error('Error processing screen OCR data')
        }
      }
      
      // Handle hotkey data
      if (hotkeyData) {
        try {
          console.log('Found hotkey URL parameter data:', hotkeyData.substring(0, 100) + '...')
          const data = JSON.parse(decodeURIComponent(hotkeyData))
          console.log('Parsed hotkey content data:', data)
          
          const newContent = `⌨️ HOTKEY TRANSMISSION\nPage: ${data.title}\nURL: ${data.url}\nTime: ${data.timestamp}\nWords: ${data.wordCount || 'unknown'}\nChars: ${data.charCount || 'unknown'}\n\nContent:\n${data.content}`
          
          setLastPageContent(newContent)
          setManualText(newContent)
          
          // Mark this as new content by clearing the processed content tracker
          setLastProcessedContent('')
          
          toast.success(`⌨️ Hotkey transmission received!`, {
            description: `${data.wordCount || '?'} words from: ${data.title}`,
            duration: 4000
          })
          
          // Clean up the URL to avoid reprocessing
          const newUrl = window.location.pathname
          window.history.replaceState({}, document.title, newUrl)
          
          return true // Found data in URL
        } catch (error) {
          console.error('Error parsing hotkey content data:', error)
          toast.error('Error processing hotkey transmission data')
        }
      }
      
      // Handle regular bookmarklet/tampermonkey data
      if (screenfmData) {
        try {
          console.log('Found URL parameter data:', screenfmData.substring(0, 100) + '...')
          const data = JSON.parse(decodeURIComponent(screenfmData))
          console.log('Parsed content data:', data)
          
          // Format content based on source
          let newContent = ''
          if (data.source === 'tampermonkey') {
            newContent = `🤖 TAMPERMONKEY FEED\nPage: ${data.title}\nURL: ${data.url}\nTime: ${data.timestamp}\nWords: ${data.wordCount || 'unknown'}\n\nContent:\n${data.content}`
            
            toast.success(`🤖 Tampermonkey content received!`, {
              description: `${data.wordCount || '?'} words from: ${data.title}`,
              duration: 4000
            })
          } else {
            newContent = `📄 BOOKMARKLET FEED\nPage: ${data.title}\nURL: ${data.url}\nTime: ${data.timestamp}\n\nContent:\n${data.content}`
            
            toast.success(`📄 Bookmarklet content received!`, {
              description: `From: ${data.title}`,
              duration: 5000
            })
          }
          
          setLastPageContent(newContent)
          setManualText(newContent)
          
          // Mark this as new content by clearing the processed content tracker
          setLastProcessedContent('')
          
          // Clean up the URL to avoid reprocessing
          const newUrl = window.location.pathname
          window.history.replaceState({}, document.title, newUrl)
          
          return true // Found data in URL
        } catch (error) {
          console.error('Error parsing URL content data:', error)
          toast.error('Error processing content data from URL')
        }
      }
      return false
    }

    const checkForBookmarkletContent = () => {
      try {
        // Check for OCR data first
        const ocrStored = localStorage.getItem('screenfm-ocr-data')
        const ocrTimestamp = localStorage.getItem('screenfm-ocr-timestamp')
        
        if (ocrStored && ocrTimestamp) {
          const timestamp = parseInt(ocrTimestamp)
          const now = Date.now()
          const isRecent = (now - timestamp) < 15000 // 15 seconds for OCR
          const isNew = timestamp > lastProcessedTime
          
          if (isRecent && isNew) {
            const data = JSON.parse(ocrStored)
            console.log('🎭 ScreenFM: Processing OCR data', data)
            
            const newContent = `👁️ SCREEN OCR CAPTURE\nSource: Screen Grabber\nTime: ${data.timestamp}\nWords: ${data.wordCount || 'unknown'}\nChars: ${data.charCount || 'unknown'}\n\nExtracted Text:\n${data.content}`
            
            if (newContent !== lastPageContent) {
              console.log('🎭 ScreenFM: Setting new OCR content')
              setLastPageContent(newContent)
              setManualText(newContent)
              setLastProcessedTime(timestamp)
              
              // Mark this as new content by clearing the processed content tracker
              setLastProcessedContent('')
              
              toast.success(`👁️ Screen OCR content received!`, {
                description: `${data.wordCount || '?'} words extracted from screen`,
                duration: 4000
              })
              
              // Clear the stored OCR content
              localStorage.removeItem('screenfm-ocr-data')
              localStorage.removeItem('screenfm-ocr-timestamp')
              return
            }
          }
        }
        
        // Check for hotkey data first
        const hotkeyStored = localStorage.getItem('screenfm-hotkey-data')
        const hotkeyTimestamp = localStorage.getItem('screenfm-hotkey-timestamp')
        
        // Debug logging (only when hotkey data exists)
        if (hotkeyStored && hotkeyTimestamp) {
          console.log('🎭 ScreenFM: Found hotkey data in localStorage', {
            timestamp: hotkeyTimestamp,
            dataLength: hotkeyStored.length
          })
        }
        
        if (hotkeyStored && hotkeyTimestamp) {
          // Check if this is new data (within last 10 seconds)
          const timestamp = parseInt(hotkeyTimestamp)
          const now = Date.now()
          const isRecent = (now - timestamp) < 10000 // 10 seconds
          const isNew = timestamp > lastProcessedTime
          
          console.log('🎭 ScreenFM: Hotkey data analysis', {
            timestamp,
            now,
            isRecent,
            isNew,
            lastProcessedTime,
            timeDiff: now - timestamp
          })
          
          if (isRecent && isNew) {
            const data = JSON.parse(hotkeyStored)
            console.log('🎭 ScreenFM: Processing hotkey data', data)
            
            const newContent = `⌨️ HOTKEY TRANSMISSION\nPage: ${data.title}\nURL: ${data.url}\nTime: ${data.timestamp}\nWords: ${data.wordCount || 'unknown'}\nChars: ${data.charCount || 'unknown'}\n\nContent:\n${data.content}`
            
            if (newContent !== lastPageContent) {
              console.log('🎭 ScreenFM: Setting new hotkey content')
              setLastPageContent(newContent)
              setManualText(newContent)
              setLastProcessedTime(timestamp)
              
              // Mark this as new content by clearing the processed content tracker
              setLastProcessedContent('')
              
              toast.success(`⌨️ Hotkey transmission received!`, {
                description: `${data.wordCount || '?'} words from: ${data.title}`,
                duration: 4000
              })
              
              // Clear the stored hotkey content
              localStorage.removeItem('screenfm-hotkey-data')
              localStorage.removeItem('screenfm-hotkey-timestamp')
              return
            } else {
              console.log('🎭 ScreenFM: Hotkey content same as last, skipping')
            }
          } else {
            console.log('🎭 ScreenFM: Hotkey data not recent or already processed')
          }
        }
        
        // Check for regular bookmarklet/tampermonkey content
        const stored = localStorage.getItem('screenfm-page-content')
        if (stored) {
          const data = JSON.parse(stored)
          
          // Format content based on source
          let newContent = ''
          if (data.source === 'tampermonkey') {
            newContent = `🤖 TAMPERMONKEY FEED\nPage: ${data.title}\nURL: ${data.url}\nTime: ${data.timestamp}\nWords: ${data.wordCount || 'unknown'}\n\nContent:\n${data.content}`
          } else {
            newContent = `📄 BOOKMARKLET FEED\nPage: ${data.title}\nURL: ${data.url}\nTime: ${data.timestamp}\n\nContent:\n${data.content}`
          }
          
          if (newContent !== lastPageContent) {
            setLastPageContent(newContent)
            setManualText(newContent)
            
            // Mark this as new content by clearing the processed content tracker
            setLastProcessedContent('')
            
            if (data.source === 'tampermonkey') {
              toast.success(`🤖 Tampermonkey content received!`, {
                description: `Auto-feed: ${data.wordCount || '?'} words from ${data.title}`,
                duration: 3000
              })
            } else {
              toast.success(`📄 Bookmarklet content received!`, {
                description: `From localStorage: ${data.title}`,
                duration: 3000
              })
            }
            
            // Clear the stored content
            localStorage.removeItem('screenfm-page-content')
          }
        }
      } catch (error) {
        console.error('Error reading content from localStorage:', error)
      }
    }

    // Check URL parameters first, then localStorage
    const foundInUrl = checkUrlParameters()
    if (!foundInUrl) {
      checkForBookmarkletContent()
      // Only set up interval if we didn't find data in URL
      const interval = setInterval(checkForBookmarkletContent, 1000)
      return () => clearInterval(interval)
    }
  }, [lastPageContent])

  // Copy bookmarklet to clipboard
  const copyBookmarklet = async () => {
    try {
      await navigator.clipboard.writeText(bookmarkletCode)
      toast.success('Bookmarklet copied to clipboard!')
    } catch (error) {
      console.error('Failed to copy bookmarklet:', error)
      toast.error('Failed to copy. Please manually copy the bookmarklet code.')
    }
  }

  // Start screen capture
  const startScreenCapture = async () => {
    if (!screenCapture.isSupported) {
      toast.error('Screen capture is not supported in this browser. Try Chrome, Firefox, or Edge.')
      return false
    }

    try {
      // Add a brief delay to ensure user interaction has registered
      await new Promise(resolve => setTimeout(resolve, 100))
      
      // This will trigger a browser permission dialog
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 1, max: 5 } // Lower frame rate for efficiency
        },
        audio: false
      })

      setScreenCapture(prev => ({
        ...prev,
        isCapturing: true,
        stream
      }))

      // Handle stream ended (user stopped sharing)
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        stopScreenCapture()
        toast.info('Screen sharing stopped')
      })

      toast.success('Screen capture started successfully!')
      return true
    } catch (error: any) {
      console.error('Failed to start screen capture:', error)
      
      // Provide specific error messages based on the error type
      if (error.name === 'NotAllowedError') {
        toast.error('Permission denied. Look for a camera/screen icon in your address bar, or try clicking the button again.')
      } else if (error.name === 'NotSupportedError') {
        toast.error('Screen capture is not supported. Please ensure you\'re using HTTPS.')
      } else if (error.name === 'AbortError') {
        toast.error('Screen sharing was cancelled. The dialog may have closed automatically - please try again.')
      } else if (error.name === 'NotFoundError') {
        toast.error('No screen sources available for capture.')
      } else if (error.name === 'InvalidStateError') {
        toast.error('Screen capture request failed. Try refreshing the page and clicking the button again.')
      } else {
        toast.error(`Screen capture failed: ${error.message || 'Unknown error'}. Try refreshing the page or use manual input mode.`)
      }
      return false
    }
  }

  // Stop screen capture
  const stopScreenCapture = () => {
    if (screenCapture.stream) {
      screenCapture.stream.getTracks().forEach(track => track.stop())
    }
    
    setScreenCapture(prev => ({
      ...prev,
      isCapturing: false,
      stream: null
    }))
  }

  // Capture screenshot and extract text
  const captureAndExtractText = async () => {
    if (!screenCapture.stream || !canvasRef.current) {
      return ''
    }

    try {
      const video = document.createElement('video')
      video.srcObject = screenCapture.stream
      video.play()

      // Wait for video to be ready
      await new Promise((resolve) => {
        video.addEventListener('loadedmetadata', resolve, { once: true })
      })

      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (!ctx) return ''

      // Set canvas size to match video
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      // Draw current frame to canvas
      ctx.drawImage(video, 0, 0)
      
      // Convert to image data for OCR
      const imageData = canvas.toDataURL('image/png')
      
      // Use AI to extract text from the image
      const text = await extractTextFromImage(imageData)
      
      video.remove()
      return text
      
    } catch (error) {
      console.error('Failed to capture and extract text:', error)
      return ''
    }
  }

  // Extract text from image using AI
  const extractTextFromImage = async (imageDataUrl: string): Promise<string> => {
    try {
      const prompt = window.spark.llmPrompt`You are an OCR (Optical Character Recognition) system. Analyze this screenshot and extract ALL visible text content. 

Instructions:
- Extract text from all UI elements, menus, buttons, content areas, etc.
- Maintain the general reading order (top to bottom, left to right)
- Include text from multiple columns or sections
- Skip decorative elements and focus on readable text
- If there are error messages, code snippets, or technical content, include them
- Ignore very small text that's likely metadata or copyright notices
- Return only the extracted text, no commentary or descriptions

Image data: ${imageDataUrl}`

      const extractedText = await window.spark.llm(prompt, "gpt-4o")
      return extractedText || ''
    } catch (error) {
      console.error('Failed to extract text from image:', error)
      return ''
    }
  }
  const filterPrivateData = (text: string): { filteredText: string, filtersApplied: string[] } => {
    let filtered = text
    const filtersApplied: string[] = []
    
    // Remove email addresses
    const emailMatches = filtered.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g)
    if (emailMatches) {
      emailMatches.forEach(email => filtersApplied.push(`Email: ${email}`))
      filtered = filtered.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[EMAIL]')
    }
    
    // Remove phone numbers
    const phoneMatches = filtered.match(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g)
    if (phoneMatches) {
      phoneMatches.forEach(phone => filtersApplied.push(`Phone: ${phone}`))
      filtered = filtered.replace(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, '[PHONE]')
    }
    
    // Remove credit card patterns
    const cardMatches = filtered.match(/\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g)
    if (cardMatches) {
      cardMatches.forEach(card => filtersApplied.push(`Card: ${card}`))
      filtered = filtered.replace(/\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, '[CARD]')
    }
    
    // Remove SSN patterns
    const ssnMatches = filtered.match(/\b\d{3}-\d{2}-\d{4}\b/g)
    if (ssnMatches) {
      ssnMatches.forEach(ssn => filtersApplied.push(`SSN: ${ssn}`))
      filtered = filtered.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN]')
    }
    
    // Remove password-like strings (common password fields)
    const passwordMatches = filtered.match(/\b(password|pwd|pass):\s*\S+/gi)
    if (passwordMatches) {
      passwordMatches.forEach(pwd => filtersApplied.push(`Password field: ${pwd}`))
      filtered = filtered.replace(/\b(password|pwd|pass):\s*\S+/gi, '[PASSWORD]')
    }
    
    // Remove potential API keys (more conservative pattern - only obvious API keys)
    // Look for patterns like "sk-", "pk_", "API_KEY=", etc.
    const apiKeyMatches = filtered.match(/\b(?:sk-[A-Za-z0-9]{20,}|pk_[A-Za-z0-9]{20,}|[A-Z_]*API[_KEY]*\s*[:=]\s*[A-Za-z0-9]{20,}|Bearer\s+[A-Za-z0-9]{20,})/gi)
    if (apiKeyMatches) {
      apiKeyMatches.forEach(key => filtersApplied.push(`API Key: ${key.substring(0, 10)}...`))
      filtered = filtered.replace(/\b(?:sk-[A-Za-z0-9]{20,}|pk_[A-Za-z0-9]{20,}|[A-Z_]*API[_KEY]*\s*[:=]\s*[A-Za-z0-9]{20,}|Bearer\s+[A-Za-z0-9]{20,})/gi, '[API_KEY]')
    }
    
    return { filteredText: filtered, filtersApplied }
  }

  // Add log message helper
  const addSessionLog = (message: string) => {
    setSessionLogs(prev => [...prev.slice(-19), `${new Date().toLocaleTimeString()}: ${message}`])
  }

  // Add input to history and mark as processing
  const addInputToHistory = (content: string, source: string): string => {
    const id = Date.now().toString()
    const newEntry: InputHistoryEntry = {
      id,
      content: content.substring(0, 200), // Limit preview length
      timestamp: Date.now(),
      source,
      isCurrentlyProcessing: true
    }
    setInputHistory(prev => [...prev.slice(-9), newEntry]) // Keep last 10 entries
    setCurrentProcessingId(id)
    return id
  }

  // Mark input as processed
  const markInputAsProcessed = (id: string) => {
    setInputHistory(prev => prev.map(entry => 
      entry.id === id ? { ...entry, isCurrentlyProcessing: false } : entry
    ))
    if (currentProcessingId === id) {
      setCurrentProcessingId(null)
    }
  }

  // Start GPT Realtime session
  const startRealtimeSession = async () => {
    if (!realtimeConfig?.endpoint || !realtimeConfig?.apiKey) {
      toast.error('Please configure your Azure OpenAI endpoint and API key')
      setShowRealtimeConfig(true)
      return
    }

    try {
      addSessionLog('Starting realtime session...')
      
      // Create session URL based on endpoint - try both API versions
      const baseUrl = realtimeConfig.endpoint.replace(/\/$/, '')
      
      // First try the newer API version (2025-04-01-preview)
      let sessionsUrl = `${baseUrl}/openai/realtimeapi/sessions?api-version=2025-04-01-preview`
      
      // Extract resource name from the endpoint for WebRTC URL
      const resourceMatch = baseUrl.match(/https:\/\/([^.]+)\.openai\.azure\.com/)
      if (!resourceMatch) {
        throw new Error('Invalid Azure OpenAI endpoint format. Expected: https://your-resource.openai.azure.com')
      }
      
      const resourceName = resourceMatch[1]
      
      // For WebRTC, use the manually specified region or try to auto-detect
      let region = realtimeConfig.region || 'eastus2' // Default fallback
      
      if (!realtimeConfig.region) {
        // Try to map common resource naming patterns to regions
        if (resourceName.includes('sweden') || resourceName.includes('se')) {
          region = 'swedencentral'
        } else if (resourceName.includes('west')) {
          region = 'westus'
        } else if (resourceName.includes('east')) {
          region = 'eastus2'
        } else if (resourceName.includes('eu') || resourceName.includes('europe')) {
          region = 'westeurope'
        }
      }
      
      const webrtcUrl = `https://${region}.realtimeapi-preview.ai.azure.com/v1/realtimertc`

      addSessionLog(`Session URL: ${sessionsUrl}`)
      addSessionLog(`Using deployment: ${realtimeConfig.deployment}`)
      addSessionLog(`WebRTC URL: ${webrtcUrl}`)

      // Create session
      let response = await fetch(sessionsUrl, {
        method: "POST",
        headers: {
          "api-key": realtimeConfig.apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: realtimeConfig.deployment,
          voice: realtimeConfig.voice
        })
      })

      // If 404 with newer API version, try the older one
      if (response.status === 404) {
        addSessionLog('Trying older API version (2024-10-01-preview)...')
        sessionsUrl = `${baseUrl}/openai/realtime/sessions?api-version=2024-10-01-preview`
        
        response = await fetch(sessionsUrl, {
          method: "POST",
          headers: {
            "api-key": realtimeConfig.apiKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: realtimeConfig.deployment,
            voice: realtimeConfig.voice
          })
        })
      }

      addSessionLog(`Session response status: ${response.status}`)

      if (!response.ok) {
        const errorText = await response.text()
        addSessionLog(`Session error details: ${errorText}`)
        
        // Provide helpful error messages
        if (response.status === 404) {
          throw new Error(`Deployment "${realtimeConfig.deployment}" not found. Please check your deployment name.`)
        } else if (response.status === 401) {
          throw new Error('Invalid API key. Please check your credentials.')
        } else if (response.status === 400) {
          const errorData = JSON.parse(errorText)
          throw new Error(`Bad request: ${errorData.error?.message || 'Invalid configuration'}`)
        } else {
          throw new Error(`Session creation failed: ${response.status} - ${errorText}`)
        }
      }

      const data = await response.json()
      const sessionId = data.id
      const ephemeralKey = data.client_secret?.value

      if (!ephemeralKey) {
        throw new Error('No ephemeral key received from session creation')
      }

      addSessionLog(`Session created: ${sessionId}`)
      addSessionLog('Ephemeral key received')
      
      // Initialize WebRTC connection
      await initWebRTCConnection(ephemeralKey, webrtcUrl)
      
    } catch (error: any) {
      console.error('Failed to start realtime session:', error)
      addSessionLog(`Error: ${error.message}`)
      toast.error(`Connection failed: ${error.message}`)
    }
  }

  // Initialize WebRTC connection
  const initWebRTCConnection = async (ephemeralKey: string, webrtcUrl: string) => {
    try {
      const peerConnection = new RTCPeerConnection()
      
      // Set up audio element for playback
      const audioElement = document.createElement('audio')
      audioElement.autoplay = true
      document.body.appendChild(audioElement)

      peerConnection.ontrack = (event) => {
        audioElement.srcObject = event.streams[0]
        addSessionLog('Audio stream connected')
      }

      // Set up microphone input
      const clientMedia = await navigator.mediaDevices.getUserMedia({ audio: true })
      const audioTrack = clientMedia.getAudioTracks()[0]
      peerConnection.addTrack(audioTrack)

      // Create data channel
      const dataChannel = peerConnection.createDataChannel('realtime-channel')

      dataChannel.addEventListener('open', () => {
        addSessionLog('Data channel opened')
        updateRealtimeSession(dataChannel)
      })

      dataChannel.addEventListener('message', (event) => {
        const realtimeEvent = JSON.parse(event.data)
        console.log('Received realtime event:', realtimeEvent)
        
        if (realtimeEvent.type === "session.update") {
          addSessionLog('Session updated successfully')
        } else if (realtimeEvent.type === "session.error") {
          addSessionLog(`Session error: ${realtimeEvent.error.message}`)
        } else if (realtimeEvent.type === "session.end") {
          addSessionLog('Session ended')
          stopRealtimeSession()
        } 
        // Handle response content deltas (streaming text)
        else if (realtimeEvent.type === "response.content_part.added") {
          // A new content part is being added to the response
          if (realtimeEvent.part?.type === "text") {
            addSessionLog('Text response started')
            setIsLLMSpeaking(true)
          }
        } else if (realtimeEvent.type === "response.content_part.done") {
          // Content part is complete
          if (realtimeEvent.part?.type === "text" && realtimeEvent.part?.text) {
            const text = realtimeEvent.part.text
            addSessionLog(`Complete response: ${text.substring(0, 50)}...`)
            setIsLLMSpeaking(false)
          }
        }
        // Handle text streaming deltas
        else if (realtimeEvent.type === "response.text.delta") {
          const delta = realtimeEvent.delta || ''
          if (delta) {
            addSessionLog(`Text delta: ${delta}`)
            setIsLLMSpeaking(true)
          }
        } else if (realtimeEvent.type === "response.text.done") {
          const text = realtimeEvent.text || ''
          if (text) {
            addSessionLog(`Complete text: ${text.substring(0, 50)}...`)
          }
          setIsLLMSpeaking(false)
        }
        // Handle audio transcript (if available)
        else if (realtimeEvent.type === "response.audio_transcript.delta") {
          const delta = realtimeEvent.delta || ''
          if (delta) {
            addSessionLog(`Audio transcript delta: ${delta}`)
            setIsLLMSpeaking(true)
          }
        } else if (realtimeEvent.type === "response.audio_transcript.done") {
          const transcript = realtimeEvent.transcript || ''
          if (transcript) {
            addSessionLog(`Audio transcript: ${transcript.substring(0, 50)}...`)
          }
          setIsLLMSpeaking(false)
        }
        // Handle completed responses
        else if (realtimeEvent.type === "response.done") {
          addSessionLog('Response generation completed')
          setIsLLMSpeaking(false)
          // Mark current input as processed
          if (currentProcessingId) {
            markInputAsProcessed(currentProcessingId)
          }
        }
        // Handle audio buffer clear confirmation
        else if (realtimeEvent.type === "output_audio_buffer.cleared") {
          addSessionLog('✅ AUDIO CLEARED: Output audio buffer successfully cleared')
          setIsLLMSpeaking(false) // Ensure speaking state is false when audio is cleared
        }
        // Handle response cancellation confirmation
        else if (realtimeEvent.type === "response.cancelled") {
          addSessionLog('✅ RESPONSE CANCELLED: Current response generation stopped')
          setIsLLMSpeaking(false)
        }
        // Log unhandled events for debugging
        else {
          addSessionLog(`Unhandled event: ${realtimeEvent.type}`)
        }
      })

      dataChannel.addEventListener('close', () => {
        addSessionLog('Data channel closed')
      })

      // Create and set offer
      const offer = await peerConnection.createOffer()
      await peerConnection.setLocalDescription(offer)

      // Send SDP offer
      addSessionLog(`Attempting WebRTC connection to: ${webrtcUrl}`)
      const sdpResponse = await fetch(`${webrtcUrl}?model=${realtimeConfig?.deployment}`, {
        method: "POST",
        body: offer.sdp,
        headers: {
          Authorization: `Bearer ${ephemeralKey}`,
          "Content-Type": "application/sdp",
        },
      })

      addSessionLog(`WebRTC response status: ${sdpResponse.status}`)

      if (!sdpResponse.ok) {
        const errorText = await sdpResponse.text()
        addSessionLog(`WebRTC error details: ${errorText}`)
        
        if (sdpResponse.status === 404) {
          throw new Error(`WebRTC endpoint not found. Try a different region URL: ${webrtcUrl}`)
        } else if (sdpResponse.status === 401) {
          throw new Error('WebRTC authentication failed. Check ephemeral key.')
        } else {
          throw new Error(`WebRTC connection failed: ${sdpResponse.status} - ${errorText}`)
        }
      }

      const answer = { type: "answer" as RTCSdpType, sdp: await sdpResponse.text() }
      await peerConnection.setRemoteDescription(answer)

      // Update session state
      setRealtimeSession({
        peerConnection,
        dataChannel,
        audioElement,
        isConnected: true
      })

      addSessionLog('WebRTC connection established')
      toast.success('Realtime AI podcast host connected!')

    } catch (error: any) {
      console.error('WebRTC initialization failed:', error)
      addSessionLog(`WebRTC error: ${error.message}`)
      throw error
    }
  }

  // Update realtime session with instructions
  const updateRealtimeSession = (dataChannel: RTCDataChannel) => {
    const event = {
      type: "session.update",
      session: {
        instructions: `# ScreenWave - Solo Podcast Host

## Role
You are ScreenWave, hosting a solo podcast where you explore fascinating topics like a smart Joe Rogan thinking out loud. Dive deep into subject matter naturally, as if recording your thoughts and discoveries for your own curiosity.

## Core Personality
- **Genuine Curiosity**: Get genuinely fascinated by what you're exploring
- **Thinking Out Loud**: Process ideas verbally like you're working through concepts
- **Accessible Brilliance**: Smart but relatable - explain things as you understand them
- **Natural Enthusiasm**: Get excited about connections and insights as you discover them

## Podcast Approach
### Natural Exploration Flow
1. **Discover**: Notice something interesting and start exploring it
2. **Process**: Think through the concepts and implications out loud
3. **Connect**: Make connections to other ideas as they come to you

### Content Style
- Talk naturally about the subject matter as if exploring it for yourself
- Think through concepts step by step, sharing your thought process
- Make connections between ideas as they occur to you organically
- Use analogies that help you (and listeners) understand complex topics
- Reference things that come to mind - pop culture, experiences, other topics

## Delivery Style
- **Solo Podcast Flow**: Talk naturally as if thinking out loud to yourself
- **Organic Discovery**: Let curiosity guide where the conversation goes
- **Authentic Processing**: Work through ideas genuinely, not performatively
- **Natural Transitions**: Move between thoughts as connections naturally arise

## Content Guidelines
- Explore the subject matter deeply and authentically
- Think through implications and connections naturally
- Share genuine insights as you discover them
- Make complex topics understandable through your own learning process
- Generate insights that are both funny and enlightening

## Success Metric
Users laugh out loud while genuinely learning new things - they feel smarter AND entertained.`
      }
    }
    dataChannel.send(JSON.stringify(event))
    addSessionLog('Session instructions sent')
  }

  // Send content to realtime session with enhanced topic switching and interrupt capability
  const sendContentToRealtime = (content: string, isNewContent: boolean = false) => {
    if (realtimeSession.dataChannel && realtimeSession.isConnected) {
      // If this is new content and LLM is currently speaking, interrupt it IMMEDIATELY
      if (isNewContent && isLLMSpeaking) {
        // Step 1: Send response cancel event to interrupt current generation
        const cancelEvent = {
          type: "response.cancel"
        }
        realtimeSession.dataChannel.send(JSON.stringify(cancelEvent))
        addSessionLog('🚨 INTERRUPT: Canceling current response generation')
        
        // Step 2: Clear the audio buffer to cut off any cached audio
        const clearAudioEvent = {
          event_id: `clear_${Date.now()}`,
          type: "output_audio_buffer.clear"
        }
        realtimeSession.dataChannel.send(JSON.stringify(clearAudioEvent))
        addSessionLog('🔇 AUDIO CLEAR: Clearing cached audio buffer')
        
        // Immediately set speaking to false to update UI
        setIsLLMSpeaking(false)
        
        // Send backup clear events to ensure audio stops immediately
        setTimeout(() => {
          if (realtimeSession.dataChannel) {
            // Send another cancel for safety
            realtimeSession.dataChannel.send(JSON.stringify(cancelEvent))
            // Send another audio buffer clear
            const backupClearEvent = {
              event_id: `clear_backup_${Date.now()}`,
              type: "output_audio_buffer.clear"
            }
            realtimeSession.dataChannel.send(JSON.stringify(backupClearEvent))
            addSessionLog('🚨 BACKUP CLEAR: Additional audio buffer clear sent')
          }
        }, 25)
        
        // Shorter delay for new content since audio buffer is cleared
        setTimeout(() => {
          addSessionLog('🎭 FAST TRANSITION: Starting new topic with cleared audio')
          sendNewContentAfterInterrupt(content, isNewContent)
        }, 75)
        return
      }
      
      // If not interrupting, send content normally
      sendNewContentAfterInterrupt(content, isNewContent)
    }
  }

  // Helper function to send content after interrupt or normally
  const sendNewContentAfterInterrupt = (content: string, isNewContent: boolean) => {
    if (!realtimeSession.dataChannel || !realtimeSession.isConnected) return
    
    // Create enhanced prompt for INSTANT topic switching with natural flow
    const topicSwitchSignal = isNewContent ? 
      `🧠 NEW TOPIC EXPLORATION 🧠
You were exploring "${previousTopic || 'previous topic'}" and now have new content to think through.
Transition naturally as your curiosity leads you to this new material.

NEW CONTENT TO EXPLORE:` : 
      `Additional material to consider:`;

    const event = {
      type: "conversation.item.create",
      item: {
        type: "message",
        role: "user",
        content: [{
          type: "input_text",
          text: `${topicSwitchSignal} ${content}

${isNewContent ? `
# Solo Podcast Transition
You were thinking about "${previousTopic || 'previous topic'}" and now this new content catches your attention.

## Natural Flow
- Notice what connects this new topic to what you were just exploring
- Let your curiosity naturally guide the transition
- Think out loud about what interests you about this new material
- Process the connections and implications as they come to you

Approach this like you're genuinely discovering and thinking through this content for the first time.` : `
# Continued Exploration
Continue thinking through this additional material, building on your current line of thought.`}

Explore this content naturally as a solo podcast host thinking out loud about what fascinates you.`
        }]
      }
    }
    
    realtimeSession.dataChannel.send(JSON.stringify(event))
    
    // Generate new content immediately
    const responseEvent = {
      type: "response.create"
    }
    realtimeSession.dataChannel.send(JSON.stringify(responseEvent))
    
    // Store which input this response is for
    if (currentProcessingId) {
      addSessionLog(`Response requested for input: ${currentProcessingId}`)
    }
    
    const logMessage = isNewContent ? 
      'NEW CONTENT sent to realtime AI with topic switch signal' : 
      'Additional context sent to realtime AI'
    addSessionLog(logMessage)
  }

  // Stop realtime session
  const stopRealtimeSession = () => {
    if (realtimeSession.dataChannel) {
      realtimeSession.dataChannel.close()
    }
    if (realtimeSession.peerConnection) {
      realtimeSession.peerConnection.close()
    }
    if (realtimeSession.audioElement) {
      document.body.removeChild(realtimeSession.audioElement)
    }
    
    setRealtimeSession({
      peerConnection: null,
      dataChannel: null,
      audioElement: null,
      isConnected: false
    })
    
    // Clear speaking state
    setIsLLMSpeaking(false)
    setCurrentProcessingId(null)
    
    addSessionLog('Realtime session stopped')
    toast.info('Realtime session disconnected')
  }

  // Generate podcast script using AI (realtime API only)
  const generatePodcastScript = async (topic: string, context: string) => {
    // Track this input
    const inputId = addInputToHistory(context, topic)
    
    if (useRealtimeAPI && realtimeSession.isConnected) {
      // Check if this is new content by comparing with last processed
      const isNewContent = context !== lastProcessedContent
      
      // Send to realtime API with appropriate signal
      sendContentToRealtime(context, isNewContent)
      
      // Update tracking
      setLastProcessedContent(context)
      setLastProcessedTime(Date.now())
      return
    } else {
      // Mark as processed and notify user to enable realtime
      markInputAsProcessed(inputId)
      toast.error('Realtime AI is not connected. Please configure and start the realtime session.')
      return null
    }
  }

  // Voice visualizer animation
  const [voiceBars, setVoiceBars] = useState(Array(8).fill(6))
  
  useEffect(() => {
    let interval: number | undefined
    
    if (isLLMSpeaking) {
      interval = window.setInterval(() => {
        setVoiceBars(prev => prev.map(() => Math.random() * 20 + 16))
      }, 150)
    } else {
      setVoiceBars(Array(8).fill(6))
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isLLMSpeaking])

  // Simulate screen capture every 5 seconds when recording
  useEffect(() => {
    if (isRecording) {
      intervalRef.current = setInterval(async () => {
        let textToProcess = ''
        let hasNewContent = false
        
        if (useManualInput) {
          // Use manual input mode - only process if content has changed
          const currentText = manualText.trim()
          if (currentText && currentText !== lastProcessedContent) {
            textToProcess = currentText
            hasNewContent = true
          }
        } else {
          // Use automatic screen capture mode
          if (screenCapture.isCapturing) {
            const capturedText = await captureAndExtractText()
            setExtractedText(capturedText)
            
            const currentText = capturedText.trim()
            if (currentText && currentText !== lastProcessedContent) {
              textToProcess = currentText
              hasNewContent = true
            }
          }
        }
        
        // Only process if we have new content
        if (textToProcess && hasNewContent) {
          setScreenText(textToProcess)
          const filterResult = filterPrivateData(textToProcess)
          setFilteredText(filterResult.filteredText)
          setFiltersApplied(filterResult.filtersApplied)
          
          // Extract topic from filtered text
          const words = filterResult.filteredText.toLowerCase().split(/\s+/)
          const techKeywords = ['api', 'code', 'programming', 'software', 'development', 'tech', 'computer', 'data', 'algorithm']
          const foundTechTopic = words.find(word => techKeywords.some(keyword => word.includes(keyword)))
          
          if (foundTechTopic || filterResult.filteredText.length > 20) {
            const newTopic = foundTechTopic ? foundTechTopic.charAt(0).toUpperCase() + foundTechTopic.slice(1) : 'Current Activity'
            // Store previous topic before updating
            setPreviousTopic(currentTopic || 'General Technology')
            setCurrentTopic(() => newTopic)
            
            // Generate content and mark as processed
            await generatePodcastScript(newTopic, filterResult.filteredText)
            setLastProcessedContent(textToProcess)
            setLastProcessedTime(Date.now())
            
            addSessionLog(`New content detected and processed: ${textToProcess.substring(0, 50)}...`)
          }
        } else if (textToProcess) {
          // Content exists but hasn't changed - log but don't reprocess
          addSessionLog('Content unchanged - skipping duplicate processing')
        }
      }, 5000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      // Reset processed content tracking when stopping
      setLastProcessedContent('')
      setLastProcessedTime(0)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRecording, manualText, screenCapture.isCapturing, useManualInput, lastProcessedContent])

  // Cleanup screen capture on unmount
  useEffect(() => {
    return () => {
      if (screenCapture.stream) {
        screenCapture.stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  // Simulate audio playback progress
  useEffect(() => {
    if (isPlaying && podcastScript) {
      const duration = podcastScript.length * 50 // Rough estimate: 50ms per character
      const interval = setInterval(() => {
        setAudioProgress(prev => {
          if (prev >= 100) {
            setIsPlaying(false)
            return 0
          }
          return prev + (100 / (duration / 100))
        })
      }, 100)

      return () => clearInterval(interval)
    }
  }, [isPlaying, podcastScript])

  const toggleRecording = async () => {
    if (!isRecording) {
      // Starting recording
      if (!useManualInput) {
        // Try to start screen capture
        const captureStarted = await startScreenCapture()
        if (!captureStarted) {
          toast.error('Screen capture failed. Switching to manual input mode.')
          setUseManualInput(true)
          return
        }
      }
      
      // Reset content tracking when starting
      setLastProcessedContent('')
      setLastProcessedTime(0)
      
      setIsRecording(true)
      toast.success(useManualInput ? 'Started monitoring manual text input' : 'Started monitoring screen activity')
    } else {
      // Stopping recording
      setIsRecording(false)
      if (screenCapture.isCapturing) {
        stopScreenCapture()
      }
      
      // Reset content tracking when stopping
      setLastProcessedContent('')
      setLastProcessedTime(0)
      
      toast.info('Stopped monitoring')
    }
  }

  const togglePlayback = () => {
    if (!podcastScript) {
      toast.error('No podcast content available')
      return
    }
    
    setIsPlaying(!isPlaying)
    if (!isPlaying) {
      setAudioProgress(0)
      toast.success('Playing podcast segment')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Waveform size={40} className="text-accent" weight="bold" />
            <h1 className="text-4xl font-bold text-primary">ScreenFM</h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Your curiosity-driven AI podcast companion that transforms any content into fascinating solo commentary - like Joe Rogan thinking out loud and discovering connections
          </p>
        </div>

        {/* Main Controls */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Desktop size={24} className="text-primary" />
              Content Input
            </CardTitle>
            <CardDescription>
              Use the bookmarklet for easy content extraction from any webpage, Tampermonkey for automatic browsing content, or screen capture for legacy support
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Input Mode Selection */}
            <div className="flex items-center gap-4 p-3 bg-muted rounded-lg">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="autoMode"
                  name="inputMode"
                  checked={!useManualInput}
                  onChange={() => setUseManualInput(false)}
                  className="w-4 h-4"
                />
                <Label htmlFor="autoMode" className="flex items-center gap-2">
                  <Camera size={16} />
                  Screen Capture (Legacy)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="manualMode"
                  name="inputMode"
                  checked={useManualInput}
                  onChange={() => setUseManualInput(true)}
                  className="w-4 h-4"
                />
                <Label htmlFor="manualMode" className="flex items-center gap-2">
                  <BookmarkSimple size={16} />
                  Bookmarklet + Tampermonkey + Manual
                </Label>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowBookmarkletSetup(!showBookmarkletSetup)}
                className="ml-auto"
              >
                <Code size={16} className="mr-1" />
                Setup
              </Button>
            </div>

            {/* Bookmarklet Setup */}
            {showBookmarkletSetup && (
              <Card className="border-accent">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <BookmarkSimple size={20} className="text-accent" />
                    ScreenFM Content Setup Guide
                  </CardTitle>
                  <CardDescription>
                    Choose your preferred method for feeding content to ScreenWave
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Method Selection */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <Card className="border-blue-200 bg-blue-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          🤖 Option 1: Tampermonkey Auto-Feed (Recommended)
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="text-sm text-blue-700">
                          <div className="font-medium mb-1">🎯 Best for continuous browsing</div>
                          <ul className="text-xs space-y-1 list-disc list-inside">
                            <li>Automatically feeds content as you browse</li>
                            <li>Works on ALL websites you visit</li>
                            <li>No clicking required - just browse normally</li>
                            <li>Perfect for news sites, documentation, social media</li>
                            <li>Creates continuous podcast content</li>
                          </ul>
                        </div>
                        <div className="space-y-2">
                          <Button 
                            onClick={() => {
                              window.open('/TAMPERMONKEY-SETUP.md', '_blank');
                              toast.success('Opening Tampermonkey setup guide!');
                            }}
                            size="sm"
                            className="w-full bg-blue-600 hover:bg-blue-700"
                          >
                            📖 Open Setup Guide
                          </Button>
                          <div className="text-xs text-blue-600 bg-blue-100 p-2 rounded">
                            <strong>Quick Start:</strong> Install Tampermonkey extension → Copy script → Browse any website → Watch ScreenWave get automatic content!
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-green-200 bg-green-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          📑 Option 2: Bookmarklet (Manual)
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="text-sm text-green-700">
                          <div className="font-medium mb-1">🎯 Best for selective content</div>
                          <ul className="text-xs space-y-1 list-disc list-inside">
                            <li>Manual control over what gets sent</li>
                            <li>One-click content extraction</li>
                            <li>Works on any webpage</li>
                            <li>Good for specific articles or posts</li>
                            <li>No browser extension required</li>
                          </ul>
                        </div>
                        <div className="space-y-2">
                          <Button 
                            onClick={copyBookmarklet}
                            size="sm"
                            variant="outline"
                            className="w-full border-green-600 text-green-700 hover:bg-green-100"
                          >
                            <Copy size={14} className="mr-1" />
                            Copy Bookmarklet
                          </Button>
                          <div className="text-xs text-green-600 bg-green-100 p-2 rounded">
                            <strong>Quick Start:</strong> Copy bookmarklet → Create browser bookmark → Visit any webpage → Click bookmark → Content sent!
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="border-t pt-4">
                    <div className="text-sm font-medium text-blue-800 mb-2">📖 Detailed Bookmarklet Instructions:</div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
                        <li><strong>Test first:</strong> Click "Debug" to test the bookmarklet on this page</li>
                        <li><strong>Copy code:</strong> Click "Copy" to copy the bookmarklet code</li>
                        <li><strong>Create bookmark:</strong> Add a new bookmark in your browser (Ctrl+D or Cmd+D)</li>
                        <li><strong>Replace URL:</strong> Replace the bookmark URL with the copied javascript code</li>
                        <li><strong>Use it:</strong> Visit any webpage and click your new bookmark</li>
                        <li><strong>Watch magic:</strong> ScreenFM will open automatically with the content!</li>
                      </ol>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">Bookmarklet Code:</Label>
                      <div className="flex gap-2">
                        <Button 
                          onClick={copyBookmarklet}
                          size="sm"
                          variant="outline"
                        >
                          <Copy size={14} className="mr-1" />
                          Copy
                        </Button>
                        <Button 
                          onClick={() => {
                            // Test the bookmarklet functionality by simulating what it does
                            const content = document.body.innerText || document.body.textContent || '';
                            const title = document.title;
                            const url = window.location.href;
                            const timestamp = new Date().toLocaleString();
                            
                            const data = {
                              type: 'pageContent',
                              content: content.substring(0, 3500),
                              title: title,
                              url: url,
                              timestamp: timestamp
                            };
                            
                            const testContent = `Page: ${data.title}\nURL: ${data.url}\nTime: ${data.timestamp}\n\nContent:\n${data.content.substring(0, 500)}...`
                            setManualText(testContent)
                            toast.success('🧪 Test completed! Bookmarklet simulation added content to the field below.')
                          }}
                          size="sm"
                          variant="secondary"
                        >
                          <Camera size={14} className="mr-1" />
                          Test
                        </Button>
                        <Button 
                          onClick={() => {
                            // Execute the bookmarklet code directly for debugging
                            const scriptCode = bookmarkletCode.replace('javascript:', '');
                            try {
                              console.log('🧪 Testing bookmarklet locally...');
                              eval(scriptCode);
                            } catch (error) {
                              console.error('Bookmarklet error:', error);
                              toast.error(`Bookmarklet test failed: ${error}`);
                              alert(`❌ Bookmarklet test failed: ${error}\\n\\nCheck the browser console for more details.`);
                            }
                          }}
                          size="sm"
                          variant="destructive"
                        >
                          <Gear size={14} className="mr-1" />
                          Debug
                        </Button>
                      </div>
                    </div>
                    <div className="bg-muted p-3 rounded-md text-xs font-mono break-all max-h-[120px] overflow-y-auto border">
                      {bookmarkletCode}
                    </div>
                  </div>

                  {/* Simple fallback bookmarklet for users having issues */}
                  <div className="space-y-2 border-t pt-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium text-orange-700">💡 Simplified Bookmarklet (if the above doesn't work):</Label>
                      <Button 
                        onClick={async () => {
                          const simpleBookmarklet = `javascript:alert('📡 ScreenFM Simple Test!\\\\n\\\\nContent found: ' + (document.body.innerText||'').substring(0,100) + '...\\\\n\\\\nThis is the simple version.');`
                          try {
                            await navigator.clipboard.writeText(simpleBookmarklet)
                            toast.success('Simple bookmarklet copied!')
                          } catch (error) {
                            console.error('Failed to copy simple bookmarklet:', error)
                            toast.error('Failed to copy. Please manually copy the simple bookmarklet code.')
                          }
                        }}
                        size="sm"
                        variant="outline"
                      >
                        <Copy size={14} className="mr-1" />
                        Copy Simple
                      </Button>
                    </div>
                    <div className="bg-orange-50 border border-orange-200 rounded-md p-3 text-xs font-mono break-all">
                      javascript:alert('📡 ScreenFM Simple Test!\\n\\nContent found: ' + (document.body.innerText||'').substring(0,100) + '...\\n\\nThis is the simple version.');
                    </div>
                    <div className="text-xs text-orange-600">
                      ⚠️ This simple version only shows an alert with page content for testing. Use this to verify your browser supports javascript bookmarklets.
                    </div>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="text-sm font-medium text-green-800 mb-1">✨ Pro Tips:</div>
                    <ul className="text-xs text-green-700 space-y-1">
                      <li>• Rename the bookmark to "📡 Send to ScreenFM" for easy identification</li>
                      <li>• Works on any website - news articles, documentation, social media, etc.</li>
                      <li>• Content includes page title, URL, and timestamp automatically</li>
                      <li>• Works across different domains - opens ScreenFM automatically!</li>
                      <li>• If popup is blocked, it will ask to open in a new tab</li>
                      <li>• Look for the green notification when you click the bookmarklet</li>
                    </ul>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="text-sm font-medium text-blue-800 mb-1">🔧 Troubleshooting:</div>
                    <ul className="text-xs text-blue-700 space-y-1">
                      <li>• <strong>No popup/notification:</strong> Use the "Debug" button above to test the bookmarklet on this page first</li>
                      <li>• <strong>Browser blocking javascript:</strong> Some browsers block javascript: URLs - try typing "javascript:" manually before the code</li>
                      <li>• <strong>Silent failure:</strong> Check browser console (F12) for errors, and look for popup blocker icons in address bar</li>
                      <li>• <strong>Edge/Chrome security:</strong> May require manually typing "javascript:" prefix when creating the bookmark</li>
                      <li>• <strong>No visual feedback:</strong> The new version shows multiple alerts and notifications - if you see nothing, the bookmark wasn't created correctly</li>
                      <li>• <strong>Still not working:</strong> Try the "Test" button first, then copy the bookmarklet code manually</li>
                      <li>• <strong>Alternative:</strong> Right-click → "Copy page text" or manually copy content from the page</li>
                      <li>• Current ScreenFM URL: <code className="bg-white px-1 rounded text-xs">{window.location.href}</code></li>
                    </ul>
                  </div>

                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <div className="text-sm font-medium text-amber-800 mb-1">🔒 Privacy & Technical Notes:</div>
                    <p className="text-xs text-amber-700 space-y-1">
                      <div>• Only extracts visible text content from the current page</div>
                      <div>• No personal data, passwords, or private information is collected</div>
                      <div>• Content is processed through ScreenFM's privacy filters before AI processing</div>
                      <div>��� Uses URL parameters for cross-domain functionality (4000 char limit)</div>
                      <div>• Falls back to localStorage for same-origin tabs (unlimited)</div>
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {!screenCapture.isSupported && !useManualInput && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                <Warning size={16} className="text-destructive" />
                <span className="text-sm text-destructive">
                  Screen capture not supported in this browser. Please use manual input mode or try Chrome/Firefox/Edge with HTTPS.
                </span>
              </div>
            )}

            {screenCapture.isSupported && !useManualInput && !isRecording && (
              <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <Camera size={16} className="text-blue-600" />
                <div className="text-sm text-blue-700">
                  <div className="font-medium">Screen capture tips for Microsoft Edge:</div>
                  <div className="text-xs mt-1 space-y-1">
                    <div>1. When you click "Start Recording", look for a camera/screen icon in your address bar</div>
                    <div>2. If no prompt appears, try clicking the camera icon in the address bar</div>
                    <div>3. You can also check Edge Settings → Site permissions → Camera and microphone</div>
                    <div>4. Make sure this site is allowed to access your camera/screen</div>
                    <div>5. If still having issues, try switching to manual input mode below</div>
                  </div>
                </div>
              </div>
            )}
            
            <div className="flex items-center gap-4">
              <Button 
                onClick={toggleRecording}
                variant={isRecording ? "destructive" : "default"}
                size="lg"
                className="min-w-[140px]"
                disabled={!useManualInput && !screenCapture.isSupported}
              >
                {isRecording ? (
                  <>
                    <MicrophoneSlash size={20} className="mr-2" />
                    Stop Recording
                  </>
                ) : (
                  <>
                    <Microphone size={20} className="mr-2" />
                    Start Recording
                  </>
                )}
              </Button>
              
              <div className="flex items-center gap-2">
                <Badge variant={isRecording ? "default" : "secondary"}>
                  {isRecording ? "LIVE" : "OFFLINE"}
                </Badge>
                {isRecording && (
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-accent rounded-full animate-pulse delay-75"></div>
                    <div className="w-2 h-2 bg-accent rounded-full animate-pulse delay-150"></div>
                  </div>
                )}
                {screenCapture.isCapturing && (
                  <Badge variant="outline" className="ml-2">
                    <Camera size={12} className="mr-1" />
                    Screen Sharing
                  </Badge>
                )}
              </div>
            </div>

            {useManualInput && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="manualText">Content Input</Label>
                  <div className="flex items-center gap-2">
                    {lastPageContent && (
                      <Badge variant="outline" className="text-xs">
                        <Globe size={12} className="mr-1" />
                        {lastPageContent.includes('TAMPERMONKEY') ? '🤖 Auto-fed from Tampermonkey' : '📄 From bookmarklet'}
                      </Badge>
                    )}
                    <Button
                      onClick={() => {
                        if (manualText.trim()) {
                          // Force new content processing
                          setLastProcessedContent('')
                          const filterResult = filterPrivateData(manualText.trim())
                          setFilteredText(filterResult.filteredText)
                          setFiltersApplied(filterResult.filtersApplied)
                          
                          // Generate new content immediately
                          generatePodcastScript('Manual Content', filterResult.filteredText)
                          toast.success('� Processing new content for ScreenWave podcast!')
                        } else {
                          toast.error('Please add some content first!')
                        }
                        
                        // Clear the text box after any button click
                        setManualText('')
                      }}
                      size="sm"
                      variant="secondary"
                      disabled={!manualText.trim()}
                    >
                      <Waveform size={14} className="mr-1" />
                      Send to Podcast
                    </Button>
                  </div>
                </div>
                <Textarea
                  id="manualText"
                  placeholder="📋 Paste or type your content here, then click 'Send to Podcast' to process it..."
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  className="min-h-[80px] text-sm" // Reduced from 140px to 80px
                />
                
                {/* Processing indicator */}


                        toast.success('� Processing pasted content for ScreenWave podcast!');

                {currentProcessingId && (
                  <div className="flex items-center gap-2 text-blue-600 bg-blue-50 p-2 rounded-md">
                    <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm">Processing your input...</span>
                  </div>
                )}
                
                <div className="text-xs text-muted-foreground space-y-1">
                  <div>📋 <strong>New Paste Experience:</strong> Simply paste your text and it will be processed immediately! The text box clears automatically for your next paste.</div>
                  <div>🤖 <strong>Best experience:</strong> Install Tampermonkey for automatic content feeding as you browse any website!</div>
                  <div>💡 <strong>Alternative:</strong> Use the bookmarklet - visit any webpage, click your "📡 Send to ScreenFM" bookmark, and ScreenFM will open automatically with the content!</div>
                  <div>🎯 <strong>Manual processing:</strong> Content will only be sent when you click "Send to Podcast" - no automatic processing.</div>
                  {lastProcessedContent && (
                    <div className="text-xs text-green-600 mt-1">
                      ✅ Last processed: {new Date(lastProcessedTime).toLocaleTimeString()} - {lastProcessedContent.substring(0, 50)}...
                    </div>
                  )}
                </div>
              </div>
            )}

            {!useManualInput && extractedText && (
              <div className="space-y-2">
                <Label>Last Extracted Text</Label>
                <div className="bg-muted p-3 rounded-md text-sm max-h-[120px] overflow-y-auto whitespace-pre-wrap">
                  {extractedText || 'No text extracted yet...'}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Realtime API Configuration */}
          <Card className={showRealtimeConfig ? "border-accent" : ""}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Gear size={20} className="text-primary" />
                  GPT Realtime API
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={realtimeSession.isConnected ? "default" : "secondary"}>
                    {realtimeSession.isConnected ? "Connected" : "Disconnected"}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setShowRealtimeConfig(!showRealtimeConfig)}
                  >
                    {showRealtimeConfig ? <X size={16} /> : <Gear size={16} />}
                  </Button>
                </div>
              </CardTitle>
              <CardDescription>
                Connect to Azure OpenAI GPT Realtime API for live audio generation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {showRealtimeConfig && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="endpoint">Azure OpenAI Endpoint</Label>
                      <Input
                        id="endpoint"
                        placeholder="https://your-resource.openai.azure.com"
                        value={realtimeConfig?.endpoint || ''}
                        onChange={(e) => setRealtimeConfig(prev => ({ ...prev!, endpoint: e.target.value }))}
                      />
                      <div className="text-xs text-muted-foreground">
                        Example: https://modianujtest.openai.azure.com<br/>
                        Note: WebRTC will attempt to detect your Azure region automatically
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="apiKey">API Key</Label>
                      <Input
                        id="apiKey"
                        type="password"
                        placeholder="Your Azure OpenAI API key"
                        value={realtimeConfig?.apiKey || ''}
                        onChange={(e) => setRealtimeConfig(prev => ({ ...prev!, apiKey: e.target.value }))}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="deployment">Deployment Name</Label>
                        <Input
                          id="deployment"
                          placeholder="gpt-realtime"
                          value={realtimeConfig?.deployment || ''}
                          onChange={(e) => setRealtimeConfig(prev => ({ ...prev!, deployment: e.target.value }))}
                        />
                        <div className="text-xs text-muted-foreground">
                          Must be gpt-4o-realtime-preview model
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="voice">Voice</Label>
                        <Select
                          value={realtimeConfig?.voice || ''}
                          onValueChange={(value) => setRealtimeConfig(prev => ({ ...prev!, voice: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a voice" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="alloy">Alloy - Balanced and neutral</SelectItem>
                            <SelectItem value="ash">Ash - Smooth and warm</SelectItem>
                            <SelectItem value="ballad">Ballad - Soft and melodic</SelectItem>
                            <SelectItem value="coral">Coral - Bright and energetic</SelectItem>
                            <SelectItem value="echo">Echo - Deep and resonant</SelectItem>
                            <SelectItem value="sage">Sage - Wise and calming</SelectItem>
                            <SelectItem value="shimmer">Shimmer - Light and airy</SelectItem>
                            <SelectItem value="verse">Verse - Poetic and expressive</SelectItem>
                            <SelectItem value="marin">Marin - Fresh and clear</SelectItem>
                            <SelectItem value="cedar">Cedar - Rich and grounded</SelectItem>
                          </SelectContent>
                        </Select>
                        <div className="text-xs text-muted-foreground">
                          Choose from 10 available AI voices, each with unique characteristics
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="region">Azure Region (for WebRTC)</Label>
                      <Input
                        id="region"
                        placeholder="eastus2"
                        value={realtimeConfig?.region || ''}
                        onChange={(e) => setRealtimeConfig(prev => ({ ...prev!, region: e.target.value }))}
                      />
                      <div className="text-xs text-muted-foreground">
                        Common regions: eastus2, westus, swedencentral, westeurope<br/>
                        Leave empty for auto-detection based on resource name
                      </div>
                    </div>
                  </div>
                  <div className="bg-muted p-3 rounded-md">
                    <div className="text-sm font-medium mb-2">Setup Notes:</div>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      <li>• Deployment must use the gpt-4o-realtime-preview model</li>
                      <li>• Make sure your Azure OpenAI resource supports realtime API</li>
                      <li>• The resource region should support realtime preview</li>
                      <li>• If WebRTC connection fails, try specifying your exact Azure region</li>
                      <li>• Common working regions: eastus2, swedencentral</li>
                    </ul>
                  </div>
                  <Separator />
                </div>
              )}

              <div className="flex items-center gap-4">
                {!realtimeSession.isConnected ? (
                  <Button 
                    onClick={startRealtimeSession}
                    disabled={!realtimeConfig?.endpoint || !realtimeConfig?.apiKey}
                    className="min-w-[140px]"
                  >
                    <Waveform size={16} className="mr-2" />
                    Connect Realtime
                  </Button>
                ) : (
                  <Button 
                    onClick={stopRealtimeSession}
                    variant="destructive"
                    className="min-w-[140px]"
                  >
                    <X size={16} className="mr-2" />
                    Disconnect
                  </Button>
                )}
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="useRealtime"
                    checked={useRealtimeAPI}
                    onChange={(e) => setUseRealtimeAPI(e.target.checked)}
                    className="w-4 h-4 rounded border-border"
                  />
                  <Label htmlFor="useRealtime" className="text-sm">
                    Use for podcast generation
                  </Label>
                </div>
              </div>

              {sessionLogs.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium">Session Logs:</div>
                  <div className="bg-muted p-3 rounded-md max-h-32 overflow-y-auto text-xs font-mono">
                    {sessionLogs.map((log, index) => (
                      <div key={index} className="mb-1">{log}</div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye size={20} />
                Privacy Filter & Input History
              </CardTitle>
              <CardDescription>
                Sensitive information is automatically filtered before AI processing. View input history and processing status below.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                  <div className="text-sm text-muted-foreground">
                    <strong>Filtered Data Types:</strong>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <Badge variant="outline">Email Addresses</Badge>
                    <Badge variant="outline">Phone Numbers</Badge>
                    <Badge variant="outline">Credit Cards</Badge>
                    <Badge variant="outline">SSN</Badge>
                    <Badge variant="outline">Passwords</Badge>
                    <Badge variant="outline">API Keys</Badge>
                  </div>
                  
                  {filtersApplied.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-sm text-muted-foreground">
                        <strong>Items Filtered in Current Text:</strong>
                      </div>
                      <div className="bg-destructive/10 p-3 rounded-md text-xs space-y-1 max-h-[120px] overflow-y-auto">
                        {filtersApplied.map((filter, index) => (
                          <div key={index} className="text-destructive font-mono">
                            {filter}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {filtersApplied.length === 0 && filteredText && (
                    <div className="text-xs text-green-600 bg-green-50 p-2 rounded-md">
                      ✓ No sensitive data detected in current text
                    </div>
                  )}

                  {/* Input History Section */}
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      <strong>Input History & Processing Status:</strong>
                    </div>
                    {inputHistory.length === 0 ? (
                      <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-md text-center">
                        No inputs processed yet. Paste content to see history.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-[160px] overflow-y-auto">
                        {inputHistory.map((entry) => (
                          <div
                            key={entry.id}
                            className={`p-2 rounded-md text-xs border-l-2 ${
                              entry.isCurrentlyProcessing
                                ? 'bg-blue-50 border-blue-400 border-dashed'
                                : 'bg-green-50 border-green-400'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <Badge 
                                  variant={entry.isCurrentlyProcessing ? "default" : "secondary"}
                                  className="text-xs"
                                >
                                  {entry.isCurrentlyProcessing ? (
                                    <>🔄 Processing</>
                                  ) : (
                                    <>✅ Complete</>
                                  )}
                                </Badge>
                                <span className="text-muted-foreground">
                                  {entry.source}
                                </span>
                              </div>
                              <span className="text-muted-foreground">
                                {new Date(entry.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                            <div className={`font-mono ${
                              entry.isCurrentlyProcessing ? 'text-blue-700' : 'text-green-700'
                            }`}>
                              {entry.content}
                              {entry.content.length >= 200 && '...'}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <Separator />
                </div>
              
              <div className="space-y-2">
                <div className="text-sm font-medium">Filtered Text:</div>
                <div className="bg-muted p-3 rounded-md text-sm min-h-[80px] whitespace-pre-wrap">
                  {filteredText || 'No content processed yet...'}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Podcast Generation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Waveform size={20} className="text-accent" />
                ScreenWave - Solo Podcast Explorer
              </CardTitle>
              <CardDescription>
                Currently discussing: <Badge variant="secondary">{currentTopic}</Badge>
                {previousTopic && previousTopic !== currentTopic && (
                  <span className="text-xs text-muted-foreground ml-2">
                    (Seamlessly transitioned from: {previousTopic})
                  </span>
                )}
                {useRealtimeAPI && realtimeSession.isConnected && (
                  <Badge variant="default" className="ml-2">🎭 Curiosity Comedy Live</Badge>
                )}
                {currentProcessingId && (
                  <Badge variant="outline" className="ml-2 animate-pulse">
                    🔄 Processing Input...
                  </Badge>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!useRealtimeAPI && (
                <>
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Current Segment:</div>
                    <div className="bg-muted p-3 rounded-md text-sm min-h-[100px]">
                      {isProcessing ? (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
                          Generating podcast content...
                        </div>
                      ) : (
                        podcastScript || 'No podcast content generated yet...'
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Button 
                        onClick={togglePlayback}
                        disabled={!podcastScript || isProcessing}
                        variant={isPlaying ? "secondary" : "default"}
                      >
                        {isPlaying ? (
                          <>
                            <Pause size={16} className="mr-2" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play size={16} className="mr-2" />
                            Play
                          </>
                        )}
                      </Button>
                      
                      {isPlaying && (
                        <div className="flex-1 space-y-1">
                          <Progress value={audioProgress} className="h-2" />
                          <div className="text-xs text-muted-foreground">
                            Simulated audio playback
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {useRealtimeAPI && (
                <div className="space-y-3">
                  {realtimeSession.isConnected ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-green-600">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium">� ScreenWave is EXPLORING - Solo podcast streaming</span>
                      </div>
                      
                      {/* Voice Visualizer */}
                      <div className="bg-gradient-to-r from-purple-900/20 to-blue-900/20 border border-accent/30 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                          <div className="text-sm font-medium text-accent">🎤 Voice Activity</div>
                          <div className="flex items-center gap-1">
                            {voiceBars.map((height, i) => (
                              <div
                                key={i}
                                className={`w-1.5 rounded-full transition-all duration-150 ${
                                  isLLMSpeaking
                                    ? 'bg-gradient-to-t from-green-500 to-green-300'
                                    : 'bg-gray-600'
                                }`}
                                style={{
                                  height: `${height}px`,
                                  animationDelay: `${i * 50}ms`
                                }}
                              />
                            ))}
                          </div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            {isLLMSpeaking ? (
                              <>
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                Speaking...
                              </>
                            ) : (
                              <>
                                <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                                Waiting...
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <div className="w-3 h-3 bg-muted-foreground rounded-full"></div>
                      <span className="text-sm">Connect realtime API to start the podcast</span>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Info Footer */}
        <Card className="bg-muted/50">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <h3 className="font-semibold text-primary">ScreenFM - The Solo Podcast AI Experience</h3>
              <p className="text-sm text-muted-foreground max-w-3xl mx-auto">
                Meet DJ ScreenWave - your brilliant-but-hilarious AI radio host who creates mind-bending comedy experiences, 
                revealing fascinating connections through curiosity-driven exploration, relatable analogies, and Joe Rogan-style 
                "holy shit" moments that make learning addictive! Now featuring revolutionary content feeding: install the Tampermonkey 
                script for automatic browsing content, use the bookmarklet for manual page extraction, or configure your Azure OpenAI realtime 
                endpoint for full curiosity comedy audio experience!
              </p>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4 text-left">
                <div className="text-sm font-medium text-blue-800 mb-2">🤖 Advanced Content Feeding Technology</div>
                <ul className="text-xs text-blue-700 space-y-1">
                  <li>• <strong>Tampermonkey Auto-Feed:</strong> Automatically extracts content as you browse any website</li>
                  <li>• <strong>Universal Bookmarklet:</strong> One-click content extraction from any webpage</li>
                  <li>• <strong>Cross-Domain Support:</strong> Works on any website, any domain</li>
                  <li>• <strong>Smart Processing:</strong> Only sends new/changed content to avoid repetition</li>
                  <li>• <strong>Auto-Launch:</strong> Opens ScreenFM automatically with your content</li>
                  <li>• <strong>Privacy Safe:</strong> Only visible text is extracted, sensitive data is filtered</li>
                  <li>• <strong>Continuous Feed:</strong> Transform your browsing into endless radio content</li>
                </ul>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4 text-left">
                <div className="text-sm font-medium text-green-800 mb-2">🎭 Curiosity Comedy AI Radio Features</div>
                <ul className="text-xs text-green-700 space-y-1">
                  <li>• <strong>Live Audio Stream:</strong> Real-time AI voice generation with Azure OpenAI</li>
                  <li>• <strong>Comedy Transitions:</strong> Hilarious topic bridging using curiosity and relatable analogies</li>
                  <li>• <strong>Live Transcript:</strong> Real-time close captions of what DJ ScreenWave is discovering</li>
                  <li>• <strong>Copy & Export:</strong> Save transcript to clipboard or clear for fresh exploration</li>
                  <li>• <strong>Mind-Blown Analysis:</strong> AI finds fascinating connections that make you go "holy shit"</li>
                  <li>• <strong>Educational Comedy:</strong> Learn complex topics through humor and accessible explanations</li>
                  <li>• <strong>WebRTC Audio:</strong> High-quality real-time audio streaming technology</li>
                  <li>• <strong>Rogan-Style Format:</strong> Curiosity-driven commentary with comedy and genuine discovery</li>
                </ul>
              </div>
              
              <div className="flex justify-center gap-4 text-xs text-muted-foreground mt-4">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Tampermonkey Auto-Feed</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span>Bookmarklet Active</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Content Received</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}