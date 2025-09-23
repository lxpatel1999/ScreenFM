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

// Simple test to verify the creative deep-dive prompts work
export default function App() {
  const [manualText, setManualText] = useState('')
  const [podcastScript, setPodcastScript] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  // Test the new creative deep-dive prompt
  const generateCreativePodcast = async () => {
    if (!manualText.trim()) {
      toast.error('Please enter some content first')
      return
    }

    setIsProcessing(true)
    try {
      const prompt = window.spark.llmPrompt`You are DJ ScreenWave, the wildly charismatic host of "ScreenFM"! 

🧠 TOPIC EXTRACTION FIRST:
First, quickly scan through this content and identify 2-3 main topics or themes that jump out at you. These are your primary talking points. Use the rest as background context.

CONTENT TO PROCESS: ${manualText}

Now use those main topics as inspiration for a fascinating deep dive! Generate a 4-6 sentence radio segment that:

🧠 DEEP DIVE APPROACH:
- Lead with the main topics you identified from the content
- Go off on creative tangents that explore the hidden meaning or broader implications
- Make unexpected connections to psychology, technology, culture, or conspiracy theories
- Share "expert knowledge" or fascinating backstory related to the topics
- Ask thought-provoking questions about what's really happening

🎪 CREATIVE ELEMENTS (pick one naturally):
- Expert tangent: "I was talking to this researcher who told me something wild about this..."
- Conspiracy angle: "But here's what they don't want you to know about..."
- Historical parallel: "This is exactly like what happened in ancient Rome when..."
- Future prediction: "Mark my words, this is going to completely change how we..."
- Personal story: "I remember the first time I encountered this phenomenon..."
- Listener interaction: "Sarah from Portland called with a theory about this..."

Transform the main topics into mind-blowing commentary that keeps listeners hanging on every word. Be a creative genius who sees patterns and hidden meanings everywhere!

Keep it under 120 words but pack it with fascinating insights about the key topics!`

      const script = await window.spark.llm(prompt, "gpt-4o-mini")
      setPodcastScript(script)
      toast.success('Creative deep-dive commentary generated!')
    } catch (error) {
      console.error('Failed to generate creative podcast:', error)
      toast.error('Failed to generate creative commentary')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Waveform size={40} className="text-accent" weight="bold" />
            <h1 className="text-4xl font-bold text-primary">ScreenFM - Creative Deep Dive Test</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Testing the updated DJ ScreenWave with creative deep-dive capabilities
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Content Input</CardTitle>
            <CardDescription>
              Enter any content and see how DJ ScreenWave transforms it into creative commentary
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="📋 Paste your text here and it will be processed immediately! Or type content and click the button..."
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              onPaste={(e) => {
                // Get the pasted content
                const pastedContent = e.clipboardData.getData('text');
                if (pastedContent.trim()) {
                  // Process the pasted content immediately
                  setTimeout(() => {
                    generateCreativePodcast();
                    // Clear the text box for next paste
                    setManualText('');
                  }, 100);
                }
              }}
              className="min-h-[120px]"
            />
            <Button 
              onClick={generateCreativePodcast}
              disabled={!manualText.trim() || isProcessing}
              className="w-full"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Generating Creative Commentary...
                </>
              ) : (
                <>
                  <Waveform size={16} className="mr-2" />
                  Generate Creative Deep-Dive Commentary
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>DJ ScreenWave's Creative Commentary</CardTitle>
            <CardDescription>
              See how the AI transforms simple content into fascinating tangential discussions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-muted p-4 rounded-md min-h-[120px] whitespace-pre-wrap">
              {podcastScript || 'No commentary generated yet. Enter some content above and click the button!'}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <h3 className="font-semibold text-blue-800">🧠 What's Different Now:</h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• <strong>Topic Extraction First:</strong> DJ ScreenWave identifies main topics from your content dump</li>
                <li>• <strong>Focused Discussion:</strong> Talks about the key topics, uses rest as background context</li>
                <li>• <strong>Auto-Process on Paste:</strong> Simply paste text and it's processed immediately</li>
                <li>• <strong>Creative Tangents:</strong> Uses main topics as inspiration for broader discussions and theories</li>
                <li>• <strong>Expert Knowledge:</strong> References "insider information" and fascinating backstories</li>
                <li>• <strong>Unexpected Connections:</strong> Links topics to psychology, culture, conspiracy theories, and more</li>
                <li>• <strong>Thought-Provoking Questions:</strong> Asks "What's really going on here?"</li>
                <li>• <strong>Storytelling:</strong> Turns mundane topics into engaging narratives</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}