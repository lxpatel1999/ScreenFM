import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Microphone, 
  MicrophoneSlash, 
  Play, 
  Pause, 
  Eye, 
  Waveform,
  X,
  TextAa,
  Bookm
  Gl
} from '@

declare gl
    spark: {
      l
  }

  isRecording: boolean
  currentTopic: string

interface RealtimeConfig {
  apiKey: string
  voice: string
}
interface RealtimeSession {
  dataChannel: RTCDataChannel | null
  isC

 

}
export default functio
  const [manualText,
  const [isRecording, 
  const [currentTopic, 
 

  const [extractedText, se
  const [filtersAp
  const [showTam
  
  const [screen
    isCapturing: 
 

  const [realtimeConfig, se
    apiKey: '',
    voice: 'verse',
  })
  // Realtime Session 
 

  })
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
  const [showPrivacyDetails, setShowPrivacyDetails] = useState(false)
  const [audioProgress, setAudioProgress] = useState(0)
  const [podcastScript, setPodcastScript] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [showRealtimeConfig, setShowRealtimeConfig] = useState(false)
  const [extractedText, setExtractedText] = useState('')
  const [useManualInput, setUseManualInput] = useKV<boolean>('screenfm-manual-mode', true) // Default to manual/bookmarklet mode
  const [filtersApplied, setFiltersApplied] = useState<string[]>([])
  const [showBookmarkletSetup, setShowBookmarkletSetup] = useState(false)
  const [showTampermonkey, setShowTampermonkey] = useState(false)
  const [lastPageContent, setLastPageContent] = useState('')
  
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
  
  const intervalRef = useRef<NodeJS.Timeout | undefined>(undefined)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  // Generate bookmarklet code - robust version with better feedback and debugging
  const bookmarkletCode = `javascript:(function(){
    // Always show initial feedback first
    alert('📡 ScreenFM Bookmarklet Started!\\n\\nChecking page content...');
    
    const content = document.body.innerText || document.body.textContent || '';
    if (!content.trim()) {
      alert('❌ No text content found on this page!\\n\\nTry a different webpage with visible text.');
      }
     
    
        
          // Success - tab opened
          notification.style.background = '#4CAF50
    
          
          setTimeout(() => {
          }, 500);
    
          notificatio
          notification.style.cursor = 'pointer';
          // 
     
    
            if (choice) {
              aler
              // Copy cont
                navigator.clipboard.writeText(content).then(() => {
                }).
               
                prompt('📋
      
    
          // Auto-remove after 15
            if (notification.parentNode) notification.r
        }
      
      notification.innerHTML = '❌ <strong>ER
    
      ale
      // Fallback: copy to clipboard
        if (navigator.clipboard) {
            alert('📋 Error occurred, but content was copied to clipboard!\\n\\nGo to ScreenFM and paste it ma
      
        } else {
        }
      }, 2000);
  })();`
  // Generate Tampermonkey userscript 
// @name         ScreenFM Conten
// @versi
// @au
// @grant        none
// ==/UserS
(function() {
    
    const SCREENFM_
    
    fun
      
            localStorage.setItem("screenfm.sender.toke
        return token;
    
    function extractContent() {
    }
    // Create visual notif
        const notification = docu
            info: '#2196F3',
            warning: '#FF9800',
        };
        notification.style.cssText = \`
            top: 20
          
            padding: 12px 20px;
            z-index: 999999;
            font-size: 14px;
            box-sh
          
        \`;
        notification.innerHTML = \`📡 <strong
        
        setTimeout(() => {
                notification.remove();
        },
        // Click to dismiss
        
    }
    // Send content to ScreenFM
        const content = extractContent();
        if (
            return;
        
            showNotification("Page content too short to process", 'warning');
        }
        const token = getToken();
            type: "pageContent",
            url: location.href,
            content: content,
        };
        // Show initial notification
        
            // Create 
            
            con
            
            const screenfmTab = wi
            
          
                
                    attempts
                    try {
                    
         
              
      
                
                    }
                    // Stop after max attempts
                        clearInterval(messageInterval)
      
                // Update notification
      
                // Clean up storage 
                    loca
                
                // Popup blocked
                notification.style.background = '#FF9800';
                
                    window.open(screenfmUrl, '_blank');
             
            
            console.error("ScreenFM Error:", error);
         
    }
    // Keyboard
     
        

    // Optional: Add floating button for mobile/touch devices
        const button = document.createElement('
            position: fixed;
            right: 20px;
            height: 
            border-radius: 50%;
            align-items: 
            cursor: poin
            box-shado
            user-select: none;
        \`;

        
        button.on
    
        
            button.style.transform = 'scale(1)';
        };
    
        document.body.appendChild(button);
    
    if (document.readyState === 'loading') {
    } else {
    }
    console.log("📡 ScreenFM Userscript loaded! Press Alt+S to se
})();`
  // Initialize canva
    i
    

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
     
    
      
        try {
          console.log('Received Tampermonkey content:', dat
          const newConte
          setLastPageContent
          toast.success(`📡 Tam
            duration: 5000
        } catch (error) {
          
      }
    
    window.addEventListener(
    // Check URL hash 
      const hash = windo
        const token = decodeURIComponent(
        
          const stored = localS
            const data = JSON.p
            
            setManualText(newContent)
              description: `
            })
            // Clean up
            window.location.h
        } catch (error) {
        }
    }
    // C
      const urlParams = new URLSearchParams(window.location.search)
      
        
          const data = JSON.parse(d
          
          
          setManualText(newContent)
            d
          })
        
          window.history.re
          return true // Found data in URL
        
        }
     

      try {
        if (stored) {
          const newContent = `Page: ${dat
        
            setManualText(newC
              description: `From localStorage: ${data.title}`,
            })
         
        
      } catch (error) {
      }

    const
      ch
      // Only set up interval if 
      return () => {
        window.removeEventListen
    }
    return () => {
    }

  const copyBookmarklet 
      awai
    } ca
      toast.error('Failed to copy. P
  }
  // Cop
    try {
      toast.success('Tampermonkey script copi
      console.error('Failed to copy Tampermonkey script:', error)
    }

  // For now, let me just add a basic return to test the struc
  return (
      <div c
        <div className="text-center spa
            <Waveform size={40} className="text-accent" weight="bol
          </
            Your AI podcast co
        </div>
        {/* Main Controls */}
          <CardHeader>
              <D
            </CardTitle>
              Use the bookmarkl
          </CardHead
            {/* Input Mod
              <div className="flex items-center spac
                  type="radio"
                  name="inputMode"
                  onChange={() => setUseMa
                />
                  <Camera size={16} />
                </Label>
              <div className="flex items-center space-x-2">
                  type="
                  name="inputMode
                  onChange={() => setUseManualInput(true)}
                />
                  <B
                </Label>
              <Button 
                size="sm"
                class
                <Code si
              </

            {showBookmarkletSetup && (
                <CardHeader>
                
                  </CardTitle>
                    Choose your pr
                </CardHeader>
                  {/* Meth
                
                    
                          : 'tex
                      onClick={() => setShowTampermonkey(false)}
                      📔 Bookmarklet (Simple)
                    <button
                
                          : 'text-muted-foregr
                      onClick={() => setShowTampermonke
                      🔧 Tampermonkey (Rec
                  
             
            
                        <
                          <li><strong>Test first:</s
                          <li><strong>Create bookmark:</strong> Add a new bookmark in your browser
                          <li><strong>Use it:</strong>
         
     
    
                          <div 
                              onClick={copyBookmarklet
                              variant="outline"
                              <
                            <
         
       
    
                                
                                  
                                  title: title,
                                 
                            
                         
                        
                        
                         
                            </Bu
                        </div>
                          
                      </div>
                  ) : (
                    <div cla
                        <div
                          <li><strong>Install Tampe
                          <l
                          <li>
                        </ol>
           
        
                          <div c
                              onClick={copyTamperm
        
                        
                            </Button>
                              onClick={() => {
                                const content = 
          
        
                                  typ
                                  title: title,
                                  timestamp: tim
          
        
                              }}
        
                              <Gear size={
     
    
                          {tampermonkeyScri
                      </div>
                      <div className="bg-blue-50 border border-blue-200 r
            
                          <l
     
    
                      </div>
    
      

                          <li>• <strong>Mobile suppo
                   
                      </div>
                  )}
     
        

                      <div>• Cross-domain communication handled securely</
                  <
              </Card>

              <div className="space
                  <Label htmlFor="manualText">Conten
                    <Badge variant="outline" className="text-xs">
              
       
      
                  placeholder="Use the Tampermonkey 
             
                />
                  💡 <strong>Recommended:</strong> Install th
          
          </CardContent>

        <Card className="bg-muted/50">
            <div className="text-ce
              <p className="text-sm text-muted-foreground max-
                install once, then press Alt+S 
              </p>
            
                <ul class
                  <li>• <strong>No Popup Blockers:</strong> Uses secure 
                  <li>• <strong>Floating Button:</strong> Touc
         
       
     
    
  )

































































































































































































































































































































































































































































