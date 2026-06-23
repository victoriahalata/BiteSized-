import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Trash2, 
  Plus, 
  RotateCcw, 
  Check, 
  Sun, 
  Moon, 
  Volume2, 
  VolumeX, 
  Coffee, 
  Heart,
  Scissors,
  Wand2,
  Calendar,
  AlertCircle
} from "lucide-react";

interface MicroStep {
  id: string;
  text: string;
  completed: boolean;
  isCustom?: boolean;
}

interface ConfettiItem {
  id: number;
  x: number;
  y: number;
  emoji: string;
  color: string;
  delay: number;
}

const ADHD_COACH_TIPS = [
  "Even if you only do 1 step today, that is an absolute 100% victory!",
  "Is your body cozy? Go ahead and take a refreshing sip of water, friend.",
  "Done is infinitely better than perfect. 'Close enough' is your magic superpower!",
  "It is 100% fine to do these steps out of order! Follow your current curiosity.",
  "If a step feels like climbing a mountain, try clicking 'Split' to break it down even smaller!",
  "Put on some cozy background tunes or white noise to keep your brain company.",
  "Forget the entire hill. We are only looking at the very next inch right now.",
  "Be incredibly gentle with yourself. You are working with a brilliant, unique brain.",
  "Starting is the heaviest part. Nudging any item counts as starting!"
];

export default function App() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [taskInput, setTaskInput] = useState("");
  const [selectedEnergy, setSelectedEnergy] = useState<"low" | "panic" | "hyper" | "okay">("low");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [microSteps, setMicroSteps] = useState<MicroStep[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeTipIndex, setActiveTipIndex] = useState(0);
  const [confetti, setConfetti] = useState<ConfettiItem[]>([]);
  const [customStepText, setCustomStepText] = useState("");
  const [justBeeped, setJustBeeped] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  
  // Quick presets for common executive blockages
  const taskPresets = [
    { text: "Clean my messy room", label: "🧹 Clean Room" },
    { text: "Study for history exam", label: "📚 Study Topic" },
    { text: "🧺 Fold clothing mountain", label: "🧺 Laundry Pile" },
    { text: "Write the essay introduction", label: "💻 Start Writing" },
    { text: "Wash a giant stack of dishes", label: "🍽️ Dish Stack" },
    { text: "Reply to that daunting email", label: "✉️ Dreaded Email" }
  ];

  // Rotate a tip on click, or periodically
  const nextTip = () => {
    setActiveTipIndex((prev) => (prev + 1) % ADHD_COACH_TIPS.length);
    playSynthesizedBeep(440, 150); // a cozy gentle feedback note
  };

  // Sound generator via Web Audio API
  const playSynthesizedBeep = (freq = 587.33, duration = 200, type: OscillatorType = "sine") => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      if (freq === 587.33) {
        // High pitched ding/bloop sequence
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + duration / 1000);
      }
      
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration / 1000);
    } catch (e) {
      console.warn("Audio Context blocked by browser permission or unsupported", e);
    }
  };

  // Spawn visual dopamine particles
  const spawnDopamineParticles = (elementId?: string) => {
    const emojis = ["⭐", "✨", "🎉", "⚡", "🌸", "💡", "🎨", "👾"];
    const colors = ["#4A76A8", "#6E8E75", "#D4A5A5", "#E39A59", "#A58FCF"];
    const idBase = Date.now();
    
    const newParticles: ConfettiItem[] = Array.from({ length: 12 }).map((_, i) => ({
      id: idBase + i,
      x: Math.random() * 80 - 40, // offset X
      y: -Math.random() * 80 - 20, // move upwards Y
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 200
    }));

    setConfetti((prev) => [...prev, ...newParticles]);
    
    // Cleanup particles
    setTimeout(() => {
      setConfetti((prev) => prev.filter((p) => p.id < idBase || p.id >= idBase + 12));
    }, 1200);
  };

  // Split a hard step into two even more ridiculous baby steps!
  const splitStepInHalf = (id: string, text: string) => {
    playSynthesizedBeep(330, 150, "triangle"); // scissors sound analogue
    setMicroSteps((prev) => {
      const index = prev.findIndex((step) => step.id === id);
      if (index === -1) return prev;
      
      const current = prev[index];
      
      // Determine split rules based on content
      let stepA = "";
      let stepB = "";
      
      const lower = text.toLowerCase();
      if (lower.includes("textbook") || lower.includes("book") || lower.includes("read")) {
        stepA = "Nudge the physical book/resource so it gently makes direct skin contact with your hand.";
        stepB = "Gently slide open literally any page (feel free to look away or ignore the text for 5 seconds).";
      } else if (lower.includes("desk") || lower.includes("surface") || lower.includes("table")) {
        stepA = "Pick up exactly ONE stray wrapper or container off your desk and throw it aside.";
        stepB = "Groom that newly claimed tiny square of space with ultimate pride. Behold: workspace!";
      } else if (lower.includes("bin") || lower.includes("trash") || lower.includes("garbage")) {
        stepA = "Scan your immediate feet area and pinch one small crumb, paper scrap, or wrapper.";
        stepB = "Fling it into the bin. You are formally a high-accuracy sniper of clutter.";
      } else if (lower.includes("sit down") || lower.includes("chair") || lower.includes("workspace")) {
        stepA = "Release your shoulders down from your ears and let your hands dangle loosely.";
        stepB = "Settle down comfortably in the chair. Plant both feet flat and feel the floor holding you up.";
      } else if (lower.includes("write") || lower.includes("essay") || lower.includes("introduction") || lower.includes("screen") || lower.includes("type")) {
        stepA = "Type one single letter—or write the title in a completely ridiculous font to break the ice.";
        stepB = "Type one single sentence, even if it is a terrible draft. We edit later, we build now.";
      } else {
        // Universal parser splitting preparation vs simple nudge
        stepA = `Do the 'Zero Step': take 3 deep, grounding breaths, drop your shoulders, and point your body at your workspace.`;
        stepB = `Tackle the most microscopic 10% shred of: "${text}". No pressure to finish!`;
      }

      const list = [...prev];
      list.splice(index, 1, 
        { id: `${id}-partA`, text: stepA, completed: false },
        { id: `${id}-partB`, text: stepB, completed: false }
      );
      return list;
    });
  };

  // Generate BiteSized Steps custom brain
  const handleBreakItDown = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!taskInput.trim()) {
      playSynthesizedBeep(220, 300, "sawtooth");
      return;
    }
    
    setIsAnalyzing(true);
    playSynthesizedBeep(350, 100);
    setTimeout(() => {
      playSynthesizedBeep(450, 120);
    }, 150);
    
    setTimeout(() => {
      // Analyze input
      const input = taskInput.toLowerCase();
      let selectedSteps: string[] = [];
      
      const isCleaning = input.includes("clean") || input.includes("room") || input.includes("apartment") || input.includes("house") || input.includes("kitchen") || input.includes("bathroom") || input.includes("wash") || input.includes("tidy") || input.includes("clothes") || input.includes("closet") || input.includes("laundry") || input.includes("dishes");
      const isStudying = input.includes("study") || input.includes("exam") || input.includes("test") || input.includes("homework") || input.includes("read") || input.includes("write") || input.includes("learn") || input.includes("essay") || input.includes("assignment") || input.includes("code") || input.includes("project") || input.includes("math") || input.includes("history");
      
      if (isCleaning) {
        if (selectedEnergy === "panic") {
          selectedSteps = [
            "Take 3 deep, grounding breaths. Settle down inside. Your worth is not defined by external clutter.",
            "Scan the room for exactly ONE item of trash or laundry. Move only that item. You are now officially in motion.",
            "Close your eyes and shake your hands out like a wet retriever to physically shake off the anxiety and standards.",
            "Rinse just one single mug or cup at the kitchen sink, dry it, and declare ourselves victorious. We started!"
          ];
        } else if (selectedEnergy === "hyper") {
          selectedSteps = [
            "We have high brain power! Grab a trash bag and race the clock to stash 5 items of absolute garbage in under 30 seconds. Go!",
            "Clear all loose clutter off your main desk. Stash unsorted items into a temporary 'Doom Box' out of your sight. We will deal with it tomorrow, today we win space!",
            "Wipe down your newly reclaimed flat surface with speed, fury, and satisfying drama. Behold: civilization!",
            "Sort your floor laundry mountain into 'clean' and 'questionable' subgroups. Pat yourself on the back like a hero."
          ];
        } else if (selectedEnergy === "okay") {
          selectedSteps = [
            "Pick up exactly three stray pieces of clutter and slide them back into their rightful homes (or establish new homes for them).",
            "Pick a single visual hotspot—like the top of your bedside table—and spend 3 minutes organizing it beautifully.",
            "Grab a damp cloth, wipe down one single high-traffic countertop, and admire your clean work.",
            "Stop and celebrate with 10 seconds of pure, sweet dopamine for actually starting your cleaning quest."
          ];
        } else { // Low Energy
          selectedSteps = [
            "Sit or lounge in a cozy spot. Cast your eyes about and nudge exactly one stray sock or shirt closer to the laundry hamper.",
            "Reclaim a tiny, easy, 6x6 inch territory on any desk or table. This is your safe zone.",
            "Slowly wipe or dust that single 6x6 inch square. Sloth-speed is still a positive velocity.",
            "Sip some chilled water. You established a clean beachhead; celebrate this slow, beautiful victory."
          ];
        }
      } else if (isStudying) {
        if (selectedEnergy === "panic") {
          selectedSteps = [
            "Plant both feet flat on the ground. Inhale for 4 seconds, hold for 4, exhale for 4. We do not need to master this topic today; we just need to glance at it.",
            "Open your book, tab, or notes. Read exactly the first heading out loud in a dramatic Shakespearean voice to demystify it.",
            "Read exactly three sentences of the actual text. If your brain starts screaming, look away. Ten words is infinitely more than zero words.",
            "Congratulate your brain for showing up. Write down a tiny doodle of a cat or star in the notebook margin to prove you were here."
          ];
        } else if (selectedEnergy === "hyper") {
          selectedSteps = [
            "Your brain machine is spinning fast! Open a blank document and dump a rapid, chaotic 3-bullet core outline of what you *think* you need to know.",
            "Sprint-read exactly two subheadings like a speedrunner looking for hidden cheat codes. Scan only for bold terms!",
            "Type a single one-sentence summary of what you just scanned. Explain it to yourself like you're five years old (no fancy jargon).",
            "Post a physical sticky note on your monitor with your exact next microscopic focus area so your brain doesn't drift."
          ];
        } else if (selectedEnergy === "okay") {
          selectedSteps = [
            "Assemble your references and open the active topic page. Place your favorite pen next to it like a tactical tool.",
            "Set a cozy timer for exactly 10 minutes. Commit to reading at a comfortable, peaceful pace without checking notifications.",
            "Synthesize what you read by sketching 2 key terms or concepts as silly, simplified drawings on a scrap piece of paper.",
            "Stand up, stretch your limbs like a majestic cat, hydrate, and reward yourself for a solid focused session."
          ];
        } else { // Low Energy
          selectedSteps = [
            "Cuddle up with your book, notebook, or laptop in bed or a couch. Comfort is a completely valid study aid here.",
            "Commit to reading/skimming just one single page or section with absolutely zero pressure to memorize or test yourself.",
            "Underline or highlight exactly one keyword or definition because it looks or sounds exceptionally cool.",
            "Close the book or tab. You moved the ball forward with low battery. That is extremely impressive discipline."
          ];
        }
      } else {
        // Universal / Generic Steps
        if (selectedEnergy === "panic") {
          selectedSteps = [
            "Slowly drop your shoulders away from your ears. Settle into your chair. You are safe, and this task is just paper and pixels.",
            "Make an easy pact with yourself: we are going to work on this for exactly 60 seconds, and then we are allowed to stop if we hate it.",
            "Doodle the name of your task in silly bubble-letters on some scrap paper to demystify the beast.",
            "Give yourself massive credit for looking at the sheet. Starting is always the heaviest part of the entire lift!"
          ];
        } else if (selectedEnergy === "hyper") {
          selectedSteps = [
            "Speed-close or minimize three social media or shopping tabs that are leeching your focus. Cast them out!",
            "Set a 15-minute timer and challenge yourself to speedrun the absolute easiest first sub-action of this task like a pro.",
            "Scribble down your next three actionable moves on paper so you can chain-combo them together while your focus is hot.",
            "Do a quick, victorious desk wiggle and take a 1-minute deep breath of oxygen before continuing."
          ];
        } else if (selectedEnergy === "okay") {
          selectedSteps = [
            "Clear a small physical workspace. Make sure your water, notes, and headphones are within effortless arm's reach.",
            "Commit to focusing on your project at a steady, gentle pace for 10 minutes. No multi-tasking, just peace.",
            "Draft a simple, satisfying handwritten checklist of exactly three actionable micro-items.",
            "Give yourself a quiet high-five. You are showing up for yourself and making real, confident progress."
          ];
        } else { // Low Energy
          selectedSteps = [
            "Slink over and sit comfortably right in front of your task area. No pressure to start, just occupy the coordinate.",
            "Touch or tap one physical item or click the active window you need to do this task. Connect with the medium.",
            "Pledge to work on the most microscopic, tiny sub-part of this for exactly 60 seconds.",
            "Pat yourself on the head! Even a millimeter of movement under low power counts as a massive, proud victory."
          ];
        }
      }

      setMicroSteps(
        selectedSteps.map((text, i) => ({
          id: `step-${Date.now()}-${i}`,
          text,
          completed: false
        }))
      );
      setIsAnalyzing(false);
      setShowVictory(false);
      playSynthesizedBeep(659.25, 300); // cheerful completed fanfare chord note
    }, 1200);
  };

  // Add individual custom step
  const handleAddCustomStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customStepText.trim()) return;
    
    const newStep: MicroStep = {
      id: `custom-${Date.now()}`,
      text: customStepText,
      completed: false,
      isCustom: true
    };
    
    setMicroSteps((prev) => [...prev, newStep]);
    setCustomStepText("");
    playSynthesizedBeep(523.25, 120); // clean sound
  };

  // Toggle checkout status and run sound/visual effects
  const toggleStep = (id: string, currentlyCompleted: boolean) => {
    setMicroSteps((prev) =>
      prev.map((step) => {
        if (step.id === id) {
          return { ...step, completed: !step.completed };
        }
        return step;
      })
    );

    if (!currentlyCompleted) {
      // Completed, give sweet dopamine!
      playSynthesizedBeep(587.33, 200);
      spawnDopamineParticles(id);
    } else {
      // Unchecked
      playSynthesizedBeep(293.66, 150, "triangle");
    }
  };

  // Delete an item if they want to prune it
  const deleteStep = (id: string) => {
    playSynthesizedBeep(196, 120, "sawtooth");
    setMicroSteps((prev) => prev.filter((step) => step.id !== id));
  };

  // Calculate actual completion rates
  const completedCount = microSteps.filter((s) => s.completed).length;
  const totalCount = microSteps.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // React to 100% completion with celebration modal!
  useEffect(() => {
    if (totalCount > 0 && completedCount === totalCount) {
      const timer = setTimeout(() => {
        setShowVictory(true);
        // Play victory synthesizer harp run!
        playSynthesizedBeep(523.25, 150);
        setTimeout(() => playSynthesizedBeep(659.25, 150), 100);
        setTimeout(() => playSynthesizedBeep(783.99, 150), 200);
        setTimeout(() => playSynthesizedBeep(1046.50, 400), 300);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setShowVictory(false);
    }
  }, [completedCount, totalCount]);

  // Bytey's Emoticon state based on checklist actions
  const getBiteyEmoticon = () => {
    if (isAnalyzing) return "(✎_●) ";
    if (showVictory) return "\\(★ω★)/ ";
    if (completedCount > 0 && completedCount === totalCount) return "\\(★ω★)/ ";
    if (completedCount > 0) return "(＾◡＾)っ⭐ ";
    return "(•◡•) ";
  };

  // Preset populate helper
  const selectPreset = (text: string) => {
    setTaskInput(text);
    playSynthesizedBeep(329.63, 100);
  };

  return (
    <div className={`min-h-screen py-8 px-4 flex flex-col items-center justify-start transition-colors duration-300 ${theme === "dark" ? "theme-dark bg-[#1B1B19] text-[#EBE6DD]" : "bg-[#FAF6EE] text-[#222222]"}`}>
      
      {/* Absolute Header Floating Elements */}
      <div className="w-full max-w-2xl px-2 flex justify-between items-center mb-6 z-10">
        {/* Toggle Sound */}
        <button 
          id="sound-toggle-btn"
          onClick={() => {
            setSoundEnabled(!soundEnabled);
            if(!soundEnabled) {
              // Beep immediately to confirm
              setTimeout(() => playSynthesizedBeep(523.25, 150), 50);
            }
          }}
          className="doodle-border-sm px-3 py-1 flex items-center gap-2 cursor-pointer transition-transform hover:scale-105 active:scale-95 bg-transparent font-medium"
          title="Toggle Synthesizer Bloops"
        >
          {soundEnabled ? (
            <>
              <Volume2 size={16} />
              <span>Bloops On</span>
            </>
          ) : (
            <>
              <VolumeX size={16} />
              <span className="opacity-70">Muted</span>
            </>
          )}
        </button>

        {/* Toggle Notebook Style (Theme) */}
        <button 
          id="theme-toggle-btn"
          onClick={() => {
            setTheme(theme === "light" ? "dark" : "light");
            playSynthesizedBeep(440, 120, "triangle");
          }}
          className="doodle-border-sm px-3 py-1 flex items-center gap-2 cursor-pointer transition-transform hover:scale-105 active:scale-95 bg-transparent font-medium"
        >
          {theme === "light" ? (
            <>
              <Moon size={16} />
              <span>Midnight View</span>
            </>
          ) : (
            <>
              <Sun size={16} />
              <span>Cozy Paper</span>
            </>
          )}
        </button>
      </div>

      {/* Main Interactive Sketchbook Container */}
      <div className="w-full max-w-2xl flex flex-col gap-6 relative">
        
        {/* Decorative Ring Binder spiral at original graphic design header */}
        <div className="absolute -top-4 left-6 right-6 flex justify-between pointer-events-none px-4 z-20">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center">
              <div className={`w-3 h-8 rounded-full border-2 ${theme === "dark" ? "border-[#EBE6DD] bg-[#2E2E2C]" : "border-[#222222] bg-[#D4A5A5]"} shadow-sm`} />
              <div className="w-1.5 h-3 bg-zinc-400 -mt-1 opacity-40 rounded-full" />
            </div>
          ))}
        </div>

        {/* Main Sketch Canvas Card */}
        <div className={`doodle-border p-8 pt-10 relative bg-[var(--paper-bg)] shadow-md animate-float`}>
          
          {/* Aesthetic solid hand-drawn splash decorations on card corners (like user sketch) */}
          {/* Top-Left Blue Petal Splashes */}
          <svg className="absolute -left-12 -top-6 w-28 h-28 text-sky-400/50 dark:text-sky-500/30 pointer-events-none select-none hidden lg:block" viewBox="0 0 100 100" fill="currentColor">
            <path d="M 25,60 C 22,50 14,40 25,32 C 34,42 32,54 25,60 Z" />
            <path d="M 45,45 C 40,35 28,24 38,15 C 48,24 48,36 45,45 Z" />
            <path d="M 68,40 C 62,30 48,18 56,12 C 66,20 68,28 68,40 Z" />
          </svg>

          {/* Bottom-Right Blue Petal Splashes */}
          <svg className="absolute -right-12 -bottom-6 w-28 h-28 text-sky-400/50 dark:text-sky-500/30 pointer-events-none select-none hidden lg:block" viewBox="0 0 100 100" fill="currentColor">
            <path d="M 75,40 C 78,50 86,60 75,68 C 66,58 68,46 75,40 Z" />
            <path d="M 55,55 C 60,65 72,76 62,85 C 52,76 52,64 55,55 Z" />
            <path d="M 32,60 C 38,70 52,82 44,92 C 34,84 32,72 32,60 Z" />
          </svg>

          {/* Handwritten Sticky-Note Logo */}
          <div className="flex flex-col items-center text-center mt-2 mb-6 relative">
            <div className="relative inline-block">
              <h1 id="bitesized-title" className="text-5xl md:text-6xl font-black tracking-tight select-none transform -rotate-1 hover:rotate-1 transition-transform cursor-pointer relative inline-block">
                BiteSized
                <div className={`absolute -bottom-1 left-0 w-full h-1.5 rounded bg-amber-500/30 dark:bg-amber-400/20 transform skew-x-12`} />
              </h1>
              
              {/* Sausage peeking HELP cat right next to the title (as in user sketch) */}
              <svg className="absolute -top-8 -right-24 md:-right-26 w-24 h-16 text-[var(--ink-color)] select-none pointer-events-none" viewBox="0 0 120 80" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                {/* Sausage Body */}
                <path d="M 12,50 C 25,48 50,48 68,52 C 72,53 78,56 78,61 C 78,66 73,68 64,68 C 45,68 20,67 10,61 C 8,58 9,52 12,50 Z" />
                {/* Ears */}
                <path d="M 62,49 L 60,40 L 67,46" />
                <path d="M 72,50 L 75,41 L 76,51" />
                {/* Eyes */}
                <circle cx="71" cy="55" r="1.5" fill="currentColor" />
                <circle cx="76" cy="54" r="1.5" fill="currentColor" />
                {/* Nose/Whiskers */}
                <path d="M 73.8,58 L 74.8,59 L 75.8,58" />
                <path d="M 78,56 L 85,55" />
                <path d="M 78,58 L 86,59" />
                <path d="M 78,60 L 84,62" />
                {/* Legs */}
                <path d="M 16,60 L 14,72 C 14,74 12,74 11,72" />
                <path d="M 23,62 L 22,74 C 22,76 20,76 19,74" />
                <path d="M 52,63 L 52,75 Q 52,77 50,75" />
                {/* Tailwind tail */}
                <path d="M 10,55 Q 5,50 5,42 Q 6,36 12,38 Q 15,40 12,45 Q 8,45 10,55" fill="none" />
                
                {/* Flag banner saying "HELP" */}
                <path d="M 58,51 L 45,28" />
                <path d="M 45,28 L 15,31 L 18,11 L 48,8 Z" fill="none" />
                {/* H.E.L.P written characters */}
                <path d="M 23,15 L 23,25 M 23,20 L 27,20 M 27,15 L 27,25" />
                <path d="M 31,16 L 36,15 M 31,16 L 31,25 M 31,21 L 35,20.5 M 31,25 L 36,24.5" />
                <path d="M 41,16 L 41,25 M 41,25 L 45,24.5" />
                <path d="M 49,15 L 49,25 M 49,15 C 55,15 55,20 49,20" />
              </svg>
            </div>
            
            <p className="text-lg md:text-xl font-medium mt-3 opacity-90 max-w-md italic">
              Defeat executive dysfunction, one ridiculous micro-step at a time.
            </p>
          </div>

          {/* Form Content */}
          <form onSubmit={handleBreakItDown} className="flex flex-col gap-6">
            
            {/* Input Form Box */}
            <div className="flex flex-col gap-2">
              <label id="task-label" className="text-xl font-bold flex items-center gap-2">
                <span>📝 What big task is overwhelming you?</span>
              </label>
              
              <div className="relative">
                <input
                  id="task-input-field"
                  type="text"
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                  placeholder="e.g., Clean my disastrous bedroom, study for history exam..."
                  className="w-full p-4 pr-12 text-lg doodle-border doodle-input bg-transparent font-medium placeholder-zinc-500 transition-all text-[var(--ink-color)]"
                  maxLength={120}
                />
                
                {taskInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setTaskInput("");
                      playSynthesizedBeep(180, 100);
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-red-500 cursor-pointer p-1 transition-colors"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
              </div>

              {/* Quick Presets row */}
              <div className="mt-1">
                <p className="text-sm font-bold opacity-75 mb-1.5">💡 Or pinch a starting preset:</p>
                <div className="flex flex-wrap gap-2">
                  {taskPresets.map((preset, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => selectPreset(preset.text)}
                      className={`text-xs px-2.5 py-1 doodle-border-sm bg-transparent cursor-pointer transition-all hover:translate-y-[-1px] text-[var(--ink-color)] hover:bg-amber-400/20`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 2: Energy Picker */}
            <div className="flex flex-col gap-2">
              <label className="text-xl font-bold">🔋 How is your energy tank currently?</label>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <button
                  type="button"
                  id="energy-low"
                  onClick={() => {
                    setSelectedEnergy("low");
                    playSynthesizedBeep(329.63, 100);
                  }}
                  className={`p-3 text-sm md:text-base doodle-border-pill cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1.5 font-bold transition-all ${
                    selectedEnergy === "low"
                      ? "bg-[var(--accent-blue)] text-white scale-[1.03] shadow"
                      : "bg-transparent text-[var(--ink-color)] opacity-80 hover:opacity-100"
                  }`}
                >
                  <span className="text-lg">🔋</span>
                  <span>Low Energy</span>
                </button>

                <button
                  type="button"
                  id="energy-panic"
                  onClick={() => {
                    setSelectedEnergy("panic");
                    playSynthesizedBeep(392.00, 100);
                  }}
                  className={`p-3 text-sm md:text-base doodle-border-pill cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1.5 font-bold transition-all ${
                    selectedEnergy === "panic"
                      ? "bg-red-600/80 text-white scale-[1.03] shadow"
                      : "bg-transparent text-[var(--ink-color)] opacity-80 hover:opacity-100"
                  }`}
                >
                  <span className="text-lg">🚨</span>
                  <span>Panicking</span>
                </button>

                <button
                  type="button"
                  id="energy-hyper"
                  onClick={() => {
                    setSelectedEnergy("hyper");
                    playSynthesizedBeep(493.88, 100);
                  }}
                  className={`p-3 text-sm md:text-base doodle-border-pill cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1.5 font-bold transition-all ${
                    selectedEnergy === "hyper"
                      ? "bg-[var(--accent-green)] text-white scale-[1.03] shadow"
                      : "bg-transparent text-[var(--ink-color)] opacity-80 hover:opacity-100"
                  }`}
                >
                  <span className="text-lg">⚡</span>
                  <span>Hyperfocused</span>
                </button>

                <button
                  type="button"
                  id="energy-okay"
                  onClick={() => {
                    setSelectedEnergy("okay");
                    playSynthesizedBeep(440.00, 100);
                  }}
                  className={`p-3 text-sm md:text-base doodle-border-pill cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1.5 font-bold transition-all ${
                    selectedEnergy === "okay"
                      ? "bg-[#A58FCF] text-white scale-[1.03] shadow"
                      : "bg-transparent text-[var(--ink-color)] opacity-80 hover:opacity-100"
                  }`}
                >
                  <span className="text-lg">😌</span>
                  <span>I'm Okay</span>
                </button>
              </div>
            </div>

            {/* Break Down MAGIC button */}
            <button
              type="submit"
              id="magic-submit-btn"
              disabled={isAnalyzing}
              className={`w-full mt-2 py-4 px-6 text-2xl font-black doodle-border cursor-pointer relative overflow-hidden transition-all ${
                isAnalyzing 
                  ? "bg-zinc-300 dark:bg-zinc-700 pointer-events-none" 
                  : "bg-amber-400 dark:bg-amber-500 hover:bg-amber-300 active:translate-y-[2px] active:shadow-none"
              } text-zinc-950`}
              style={{ boxShadow: isAnalyzing ? "none" : "3px 5px 0px #222" }}
            >
              {isAnalyzing ? (
                <div className="flex items-center justify-center gap-3 animate-pulse">
                  <span className="inline-block animate-scribble font-mono">✎...</span>
                  <span>Sharpening Pencil...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <Wand2 size={24} className="animate-wiggle" />
                  <span>Break It Down!</span>
                </div>
              )}
            </button>
          </form>

          {/* Bitey the ADHD companion box */}
          <div 
            id="bitey-companion"
            onClick={nextTip}
            className="mt-8 pt-4 border-t-2 border-dashed border-[var(--ink-color)]/30 flex items-start gap-4 cursor-pointer select-none group"
          >
            <div className="text-3xl font-mono pt-1 text-[var(--accent-blue)] transform group-hover:scale-110 group-hover:rotate-6 transition-transform">
              {getBiteyEmoticon()}
            </div>
            <div className="flex-1">
              <span className="text-xs font-bold uppercase tracking-wider opacity-60 flex items-center gap-1">
                <span>Little Helper Bitey</span>
                <span className="text-[10px] bg-amber-200 text-amber-900 px-1.5 py-0.2 rounded-full dark:bg-amber-900/60 dark:text-amber-100 group-hover:animate-bounce">Click for advice!</span>
              </span>
              <p className="text-base font-medium opacity-90 mt-0.5 italic leading-snug">
                "{ADHD_COACH_TIPS[activeTipIndex]}"
              </p>
            </div>
          </div>

        </div>

        {/* Checked/Spawning particles absolute overlay canvas substitute */}
        {confetti.map((c) => (
          <div
            key={c.id}
            className="absolute pointer-events-none text-2xl font-extrabold select-none z-50 animate-bounce"
            style={{
              left: `calc(50% + ${c.x}px)`,
              top: `calc(50% + ${c.y}px)`,
              color: c.color,
              transition: "transform 0.8s ease-out, opacity 0.8s ease-out",
              transform: `translateY(-30px) rotate(${Math.sin(c.id) * 360}deg)`,
              opacity: 1,
              animationDelay: `${c.delay}ms`
            }}
          >
            {c.emoji}
          </div>
        ))}

        {/* Dynamically Revealed Checklist Section */}
        {microSteps.length > 0 && (
          <div 
            id="checklist-pad"
            className="doodle-border p-6 md:p-8 notebook-bg shadow-lg flex flex-col gap-4 animate-wiggle"
            style={{ animationDuration: "10s" }}
          >
            {/* Pad Margin Header info */}
            <div className="flex items-center justify-between border-b border-[var(--ink-color)]/20 pb-2 mb-2 pl-6">
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-[var(--accent-blue)]">📋 Baby Action Plan</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMicroSteps([]);
                  playSynthesizedBeep(150, 200, "sawtooth");
                }}
                className="text-sm font-bold flex items-center gap-1 text-red-500 hover:text-red-400 cursor-pointer bg-transparent border-none py-1 px-2"
              >
                <RotateCcw size={14} />
                <span>Throw Sheet Away</span>
              </button>
            </div>

            {/* Dopamine Progress Bar */}
            <div className="pl-6 flex flex-col gap-1.5">
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-black uppercase text-[var(--ink-color)]/70">🔋 Dopamine Level:</span>
                <span className="text-lg font-black">{progressPercent}% Loaded</span>
              </div>
              
              {/* Progress tank */}
              <div className="h-6 w-full doodle-border bg-transparent overflow-hidden rounded p-0.5">
                <div 
                  className="h-full doodle-hatch-fill rounded transition-all duration-500" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Steps interactive checklist list */}
            <div className="flex flex-col mt-2">
              {microSteps.map((step, index) => (
                <div 
                  key={step.id}
                  id={step.id}
                  className="flex items-start gap-3 py-2 border-b border-dashed border-[var(--ink-color)]/10 group pl-6 min-h-[3.5rem]"
                >
                  {/* Sketchy checkbox */}
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id, step.completed)}
                    className={`mt-1.5 w-6 h-6 flex items-center justify-center doodle-border-sm cursor-pointer transition-transform duration-100 hover:scale-110 active:scale-95 bg-transparent shrink-0`}
                  >
                    {step.completed && (
                      <div className="w-3.5 h-3.5 bg-[var(--accent-green)] rounded-sm" />
                    )}
                  </button>

                  {/* Task text with crossed out effect */}
                  <div className="flex-1 pt-1">
                    <span 
                      className={`text-lg md:text-xl font-medium select-none break-words transition-all duration-300 relative inline ${
                        step.completed ? "opacity-45 text-slate-500" : "opacity-100"
                      }`}
                    >
                      {step.completed && (
                        <div 
                          className="absolute left-0 top-[45%] h-1 bg-[var(--accent-blue)] transform origin-left rounded-full transition-all duration-300"
                          style={{ width: "100%" }}
                        />
                      )}
                      {step.text}
                    </span>
                    
                    {/* ADHD Action helpers - Split step or delete */}
                    {!step.completed && (
                      <div className="flex gap-4 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => splitStepInHalf(step.id, step.text)}
                          className="text-xs font-bold text-[var(--accent-blue)] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Scissors size={10} />
                          <span>Split smaller</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => deleteStep(step.id)}
                          className="text-xs font-bold text-red-500 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 size={10} />
                          <span>Remove</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Add custom baby-step input */}
            <form onSubmit={handleAddCustomStep} className="flex gap-2 pl-6 mt-4">
              <input
                type="text"
                value={customStepText}
                onChange={(e) => setCustomStepText(e.target.value)}
                placeholder="Add your own custom baby action..."
                className="flex-1 p-2 text-base doodle-border-sm bg-transparent font-medium"
              />
              <button
                type="submit"
                className="px-4 py-2 doodle-border-sm hover:bg-[var(--accent-blue)] hover:text-white transition-colors cursor-pointer font-bold flex items-center gap-1"
              >
                <Plus size={16} />
                <span>Add</span>
              </button>
            </form>

          </div>
        )}

        {/* Victory Celebration Modal */}
        {showVictory && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="doodle-border p-8 bg-[var(--paper-bg)] text-[var(--ink-color)] max-w-md w-full text-center relative animate-float shadow-2xl">
              
              {/* Floating doodles */}
              <div className="text-6xl mb-4">🏆</div>
              
              <h3 className="text-3xl font-black mb-2 animate-pulse">Defeat Complete!</h3>
              <p className="text-xl font-medium opacity-95 mb-6 leading-relaxed">
                Executive dysfunction has been soundly defeated! You took a mountain and shredded it into edible little cookies. You should be immensely proud of yourself.
              </p>

              <div className="flex flex-col gap-3">
                {/* Reward button with synth scale */}
                <button
                  onClick={() => {
                    playSynthesizedBeep(880, 100);
                    setTimeout(() => playSynthesizedBeep(1109.73, 100), 80);
                    setTimeout(() => playSynthesizedBeep(1318.51, 150), 160);
                    spawnDopamineParticles();
                  }}
                  className="w-full py-3 doodle-border bg-amber-400 dark:bg-amber-500 hover:bg-amber-300 transition-colors font-bold text-xl cursor-pointer text-zinc-950"
                  style={{ boxShadow: "2px 4px 0px #222" }}
                >
                  ⚡ Claim More Dopamine!
                </button>

                <button
                  onClick={() => {
                    setMicroSteps([]);
                    setShowVictory(false);
                    setTaskInput("");
                    playSynthesizedBeep(330, 200, "triangle");
                  }}
                  className="w-full py-2 doodle-border-sm bg-transparent hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors font-bold text-lg cursor-pointer"
                >
                  Start Another Quest
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer credits */}
        <div className="flex flex-col items-center gap-1.5 mt-4 select-none">
          <div className="flex justify-center items-center gap-1 text-sm font-semibold opacity-70">
            <span>Crafted with</span>
            <Heart size={14} className="text-red-500 fill-red-500 hover:scale-125 transition-transform" />
            <span>for beautiful energetic brains.</span>
          </div>
          <div className="text-xs font-bold opacity-60 text-center flex items-center gap-1">
            <span>made with a wobbly pen, for brains that need a smaller first step</span>
            <span>🖊️</span>
          </div>
        </div>

      </div>
    </div>
  );
}
