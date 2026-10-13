import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Compass,
  Sparkles,
  Layers,
  CheckCircle2,
  Upload,
  Send,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Download,
  Building,
  Palette,
  Users,
  DollarSign,
  Calendar,
  Check,
  Star,
  ShieldCheck,
  Key
} from 'lucide-react';
import {
  grihAIService,
  DEFAULT_MATERIALS,
  VERIFIED_EXPERTS,
  type HomeType,
  type BHKType,
  type BudgetRange,
  type GrihAIFloorPlan,
  type MaterialOption
} from '../services/grihAIService';
import { useToast } from '../hooks/useToast';
import { cn } from '../lib/cn';

export const GrihAIView: React.FC = () => {
  const { showToast } = useToast();

  // Primary Step: 1 to 10 matching the 10 Journey Screens from the reference design
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Core Project State
  const [homeType, setHomeType] = useState<HomeType>('Apartment');
  const [bhk, setBhk] = useState<BHKType>('3 BHK');
  const [budgetRange, setBudgetRange] = useState<BudgetRange>('₹40-70L');
  const [freeformPrompt, setFreeformPrompt] = useState<string>(
    '3 BHK in Bangalore, modern style, budget 40 lakhs with Vastu compliance and open kitchen'
  );
  const [uploadedSketch, setUploadedSketch] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Property Inputs
  const [location, setLocation] = useState<string>('Bangalore, Karnataka');
  const [size, setSize] = useState<number>(1200);
  const [unit, setUnit] = useState<'sq ft' | 'sq m'>('sq ft');
  const [floors, setFloors] = useState<number>(1);
  const [bedrooms, setBedrooms] = useState<number>(3);
  const [bathrooms, setBathrooms] = useState<number>(2);
  const [parking, setParking] = useState<string>('1 Car');
  const [specialRequirements, setSpecialRequirements] = useState<string[]>([
    'Study Room',
    'Pooja Room',
    'Balcony',
    'Open Kitchen'
  ]);

  // Floor Plans State
  const [isGeneratingPlans, setIsGeneratingPlans] = useState<boolean>(false);
  const [floorPlans, setFloorPlans] = useState<GrihAIFloorPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('option-1');

  // Vastu Analysis State
  const [vastuData, setVastuData] = useState<any>(null);

  // 2D & 3D Interactive View State
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [isEditingCad, setIsEditingCad] = useState<boolean>(false);

  // 3D Visualization State
  const [active3DRoom, setActive3DRoom] = useState<string>('3D Floor Plan');
  const [active3DStyle, setActive3DStyle] = useState<string>('Modern Indian');
  const [custom3DRenders, setCustom3DRenders] = useState<any>(null);
  const [screen6Mode, setScreen6Mode] = useState<'blueprint' | 'interactive'>('blueprint');

  // Nano Banana Image Model Generation State
  const [isGeneratingNanoBanana, setIsGeneratingNanoBanana] = useState<boolean>(false);
  const [nanoBananaCustomPrompt, setNanoBananaCustomPrompt] = useState<string>('');
  const [nanoBananaStatus, setNanoBananaStatus] = useState<string>('Google Nano Banana (gemini-nano-banana-2.1)');
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState<boolean>(false);
  const [customApiKey, setCustomApiKey] = useState<string>(() => localStorage.getItem('7s_gemini_api_key') || '');

  const handleGenerateWithNanoBanana = async (promptOverride?: string) => {
    setIsGeneratingNanoBanana(true);
    const prompt = promptOverride || nanoBananaCustomPrompt.trim() || `${active3DStyle} style ${active3DRoom} interior design for luxury ${bhk} in ${location}, photorealistic 8K render, architectural lighting`;
    setNanoBananaStatus('Connecting to Google Nano Banana (gemini-nano-banana-2.1)...');
    try {
      const result = await grihAIService.generateNanoBananaImage(prompt, '3d');
      setCustom3DRenders((prev: any) => ({
        ...prev,
        mainRender: result.imageUrl,
        gallery: [result.imageUrl, ...(prev?.gallery?.filter((u: string) => u !== result.imageUrl) || [])]
      }));
      setNanoBananaStatus(`Render complete: ${result.model} (${result.isLiveApi ? 'Live API' : 'Synthesized 8K'})`);
      showToast({
        type: 'success',
        title: 'Nano Banana 3D Render Generated',
        message: result.statusMessage
      });
    } catch (err: any) {
      console.error('Nano Banana generation failed:', err);
      showToast({
        type: 'error',
        title: 'Generation Notice',
        message: 'Could not generate with Nano Banana API, keeping current render.'
      });
    } finally {
      setIsGeneratingNanoBanana(false);
    }
  };

  const handleRegenerateFloorPlanWithNanoBanana = async (planId: string) => {
    setIsGeneratingNanoBanana(true);
    try {
      const plan = floorPlans.find(p => p.id === planId);
      const prompt = `Architectural 2D blueprint floor plan CAD schematic, ${plan?.name || bhk}, ${size} sq ft in ${location}, top-down black and white layout, precise dimensions`;
      const result = await grihAIService.generateNanoBananaImage(prompt, '2d');
      setFloorPlans(prev => prev.map(p => p.id === planId ? { ...p, image2DUrl: result.imageUrl } : p));
      showToast({
        type: 'success',
        title: 'Nano Banana 2D Blueprint Ready',
        message: result.statusMessage
      });
    } catch (err) {
      console.error('Nano Banana floor plan error:', err);
    } finally {
      setIsGeneratingNanoBanana(false);
    }
  };

  // Materials & Finishes State
  const [activeMaterialTab, setActiveMaterialTab] = useState<string>('Flooring');
  const [selectedMaterials, setSelectedMaterials] = useState<Record<string, MaterialOption>>({
    Flooring: DEFAULT_MATERIALS[0],
    Kitchen: DEFAULT_MATERIALS[8],
    Bathroom: DEFAULT_MATERIALS[11],
    Paints: DEFAULT_MATERIALS[13]
  });

  // Designers State
  const [expertTypeFilter, setExpertTypeFilter] = useState<'designer' | 'contractor'>('designer');
  const [selectedExpertId, setSelectedExpertId] = useState<string | null>('exp-1');

  // Cost Estimate State
  const [estimateSubTab, setEstimateSubTab] = useState<'cost' | 'timeline' | 'tracking'>('cost');
  const [costData, setCostData] = useState<any>(null);

  // AI Co-Pilot Chat Drawer State (Context-Aware for each screen)
  const [chatInput, setChatInput] = useState<string>('');
  const [isSendingChat, setIsSendingChat] = useState<boolean>(false);
  const [chatHistory, setChatHistory] = useState<
    Record<number, Array<{ id: string; sender: 'agent' | 'user'; text: string; timestamp: string }>>
  >({
    2: [
      {
        id: 'msg-init-2',
        sender: 'agent',
        text: "Hi! I'm your GrihAI Home Design Agent 👋 I'll help you design your dream home step by step. I can plan your space, check Vastu, create 2D/3D designs, suggest materials and track project execution. Let's start with a few simple questions.",
        timestamp: 'Just now'
      }
    ],
    3: [
      {
        id: 'msg-init-3',
        sender: 'agent',
        text: "Great! A 1200 sq ft, 3 BHK in Bangalore. I'll now create multiple floor plan options that suit your family needs, budget and Vastu principles.",
        timestamp: 'Just now'
      }
    ],
    4: [
      {
        id: 'msg-init-4',
        sender: 'agent',
        text: "I've created 3 different floor plan options for your 3 BHK home. Each is designed based on your plot size, family needs and Vastu principles. You can compare and select one, or ask me to modify.",
        timestamp: 'Just now'
      }
    ],
    5: [
      {
        id: 'msg-init-5',
        sender: 'agent',
        text: 'This plan scores 8/10 on Vastu. Here are a few suggestions to make it even better: Move main entrance to North East (if possible), Keep kitchen in South East (Good), and Puja room in North East (Ideal).',
        timestamp: 'Just now'
      }
    ],
    6: [
      {
        id: 'msg-init-6',
        sender: 'agent',
        text: 'This is your detailed 2D floor plan. You can inspect room dimensions, move walls or ask me to make architectural changes.',
        timestamp: 'Just now'
      }
    ],
    7: [
      {
        id: 'msg-init-7',
        sender: 'agent',
        text: 'Here is a realistic 3D view of your Living Room based on your selected floor plan and Modern Indian style. You can toggle styles or explore other rooms.',
        timestamp: 'Just now'
      }
    ],
    8: [
      {
        id: 'msg-init-8',
        sender: 'agent',
        text: "Here are curated material options for your home. I've selected popular and durable choices within your budget.",
        timestamp: 'Just now'
      }
    ],
    9: [
      {
        id: 'msg-init-9',
        sender: 'agent',
        text: 'These are verified designers who match your style, budget and location. I can help you compare quotes and even schedule a consultation.',
        timestamp: 'Just now'
      }
    ],
    10: [
      {
        id: 'msg-init-10',
        sender: 'agent',
        text: "Here's the estimated cost for your 3 BHK home. Costs dynamically update based on material choices and final design. Once you approve, I can help you track the entire project from start to finish.",
        timestamp: 'Just now'
      }
    ]
  });

  // Current Active Floor Plan
  const activePlan = floorPlans.find(p => p.id === selectedPlanId) || floorPlans[0] || null;

  // Load / Recalculate Floor Plans with Gemini 3.6 Flash
  const loadFloorPlans = useCallback(async () => {
    setIsGeneratingPlans(true);
    try {
      const plans = await grihAIService.generateFloorPlansWithGemini({
        prompt: freeformPrompt,
        homeType,
        bhk,
        budget: budgetRange,
        property: {
          propertyType: homeType,
          location,
          size,
          unit,
          floors,
          bedrooms,
          bathrooms,
          parking,
          specialRequirements
        }
      });
      setFloorPlans(plans);
      if (plans.length > 0) {
        setSelectedPlanId(plans[0].id);
        const vastu = await grihAIService.analyzeVastuWithGemini(plans[0], {
          propertyType: homeType,
          location,
          size,
          unit,
          floors,
          bedrooms,
          bathrooms,
          parking,
          specialRequirements
        });
        setVastuData(vastu);

        const cost = await grihAIService.calculateEstimateWithGemini(
          {
            propertyType: homeType,
            location,
            size,
            unit,
            floors,
            bedrooms,
            bathrooms,
            parking,
            specialRequirements
          },
          selectedMaterials,
          bhk
        );
        setCostData(cost);
      }
    } catch (err: any) {
      console.error('Failed to generate floor plans with Gemini:', err);
    } finally {
      setIsGeneratingPlans(false);
    }
  }, [freeformPrompt, homeType, bhk, budgetRange, location, size, unit, floors, bedrooms, bathrooms, parking, specialRequirements, selectedMaterials]);

  // Initial Floor Plan generation if empty
  useEffect(() => {
    if (floorPlans.length === 0) {
      loadFloorPlans();
    }
  }, [floorPlans.length, loadFloorPlans]);

  // Update 3D Renders when room, style, or selected floor plan changes
  useEffect(() => {
    const renders = grihAIService.get3DRoomRenders(
      active3DRoom,
      active3DStyle,
      bhk,
      activePlan?.image3DUrl
    );
    setCustom3DRenders(renders);
  }, [active3DRoom, active3DStyle, bhk, activePlan?.image3DUrl]);

  // Chat Co-Pilot Submit handler
  const handleSendChatMessage = async (presetPrompt?: string) => {
    const messageToSend = presetPrompt || chatInput;
    if (!messageToSend.trim()) return;

    const screenStep = currentStep;
    const currentMsgs = chatHistory[screenStep] || [];
    const newMsg = {
      id: `usr-${Date.now()}`,
      sender: 'user' as const,
      text: messageToSend,
      timestamp: 'Just now'
    };

    setChatHistory(prev => ({
      ...prev,
      [screenStep]: [...currentMsgs, newMsg]
    }));
    setChatInput('');
    setIsSendingChat(true);

    try {
      const roleNames: Record<number, string> = {
        2: 'GrihAI Home Design Agent',
        3: 'GrihAI Online - Planning Agent',
        4: 'GrihAI Space Planning Agent',
        5: 'GrihAI Vastu Agent',
        6: 'GrihAI 2D Design Agent',
        7: 'GrihAI 3D Design Agent',
        8: 'GrihAI Materials Agent',
        9: 'GrihAI Designer Match Agent',
        10: 'GrihAI Project Tracking Agent'
      };

      const reply = await grihAIService.getAgentCoPilotReply(
        roleNames[screenStep] || 'GrihAI Agent',
        messageToSend,
        {
          id: 'proj-current',
          currentStep,
          homeType,
          bhk,
          budgetRange,
          freeformPrompt,
          uploadedSketchUrl: uploadedSketch,
          property: {
            propertyType: homeType,
            location,
            size,
            unit,
            floors,
            bedrooms,
            bathrooms,
            parking,
            specialRequirements
          },
          floorPlanOptions: floorPlans,
          selectedFloorPlanId: selectedPlanId,
          vastuAnalysis: vastuData || { score: 8, rating: 'Good', checklist: [], suggestions: [], remedies: [] },
          active3DRoom,
          active3DStyle,
          activeViewMode: currentStep === 7 ? '3d' : '2d',
          selectedMaterials,
          selectedDesignerId: selectedExpertId,
          costEstimate: costData || { totalINR: 5800000, breakdown: [] },
          chatMessages: chatHistory
        }
      );

      setChatHistory(prev => ({
        ...prev,
        [screenStep]: [
          ...(prev[screenStep] || []),
          {
            id: `ai-${Date.now()}`,
            sender: 'agent',
            text: reply,
            timestamp: 'Just now'
          }
        ]
      }));

      // If in CAD view (step 6) and instruction involves modifications, trigger dynamic CAD update
      if (screenStep === 6 && activePlan) {
        setIsEditingCad(true);
        const { updatedPlan, aiExplanation } = await grihAIService.modifyFloorPlanWithGemini(
          activePlan,
          messageToSend
        );
        setFloorPlans(prev => prev.map(p => (p.id === activePlan.id ? updatedPlan : p)));
        showToast({
          type: 'success',
          title: 'Layout Updated via Gemini 3.6 Flash',
          message: aiExplanation
        });
        setIsEditingCad(false);
      }
    } catch (err: any) {
      console.error('Co-pilot response failed:', err);
    } finally {
      setIsSendingChat(false);
    }
  };

  // Image Upload handler for rough sketches
  const handleSketchUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = evt => {
        setUploadedSketch(evt.target?.result as string);
        showToast({
          type: 'success',
          title: 'Floor Plan Sketch Uploaded',
          message: 'GrihAI is analyzing your sketch dimensions and room partitions.'
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Material Toggle Selection
  const handleToggleMaterial = (mat: MaterialOption) => {
    setSelectedMaterials(prev => ({
      ...prev,
      [mat.category]: mat
    }));
    showToast({
      type: 'info',
      title: `${mat.name} Selected`,
      message: `Added to ${mat.category} specification (₹${mat.priceINR}/${mat.unit}).`
    });
  };

  // Stepper items matching reference journey
  const stepperSteps = [
    { num: 1, label: 'Your Brief', screenTarget: 2 },
    { num: 2, label: 'Property', screenTarget: 3 },
    { num: 3, label: 'Floor Plan', screenTarget: 4 },
    { num: 4, label: 'Vastu', screenTarget: 5 },
    { num: 5, label: 'Interiors', screenTarget: 8 },
    { num: 6, label: 'Estimate', screenTarget: 10 },
    { num: 7, label: 'Execute', screenTarget: 10 }
  ];

  return (
    <div className="min-h-screen bg-[#0b0e14] text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-black">
      {/* ================= TOP NAVBAR ================= */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#0b0e14]/90 border-b border-amber-500/20 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-8">
          {/* Logo */}
          <div
            onClick={() => setCurrentStep(1)}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-yellow-400 flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <Compass className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-200 bg-clip-text text-transparent">
                  GrihAI
                </span>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  Gemini 3.6 Flash
                </span>
              </div>
              <p className="text-[11px] text-slate-400 -mt-1 hidden sm:block">
                AI Home Design & Spatial Architecture
              </p>
            </div>
          </div>

          {/* Quick Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300">
            <button
              onClick={() => setCurrentStep(1)}
              className={cn(
                'hover:text-amber-400 transition-colors',
                currentStep === 1 && 'text-amber-400 font-semibold'
              )}
            >
              Home
            </button>
            <button
              onClick={() => setCurrentStep(2)}
              className={cn(
                'hover:text-amber-400 transition-colors',
                currentStep === 2 && 'text-amber-400 font-semibold'
              )}
            >
              AI Agent
            </button>
            <button
              onClick={() => setCurrentStep(4)}
              className={cn(
                'hover:text-amber-400 transition-colors',
                currentStep === 4 && 'text-amber-400 font-semibold'
              )}
            >
              Design Ideas
            </button>
            <button
              onClick={() => setCurrentStep(5)}
              className={cn(
                'hover:text-amber-400 transition-colors',
                currentStep === 5 && 'text-amber-400 font-semibold'
              )}
            >
              Vastu
            </button>
            <button
              onClick={() => setCurrentStep(7)}
              className={cn(
                'hover:text-amber-400 transition-colors',
                currentStep === 7 && 'text-amber-400 font-semibold'
              )}
            >
              3D Render
            </button>
            <button
              onClick={() => setCurrentStep(8)}
              className={cn(
                'hover:text-amber-400 transition-colors',
                currentStep === 8 && 'text-amber-400 font-semibold'
              )}
            >
              Materials
            </button>
            <button
              onClick={() => setCurrentStep(9)}
              className={cn(
                'hover:text-amber-400 transition-colors',
                currentStep === 9 && 'text-amber-400 font-semibold'
              )}
            >
              Experts
            </button>
            <button
              onClick={() => setCurrentStep(10)}
              className={cn(
                'hover:text-amber-400 transition-colors',
                currentStep === 10 && 'text-amber-400 font-semibold'
              )}
            >
              Estimate
            </button>
          </nav>
        </div>

        {/* Header Right Action */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] font-semibold text-amber-300">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Gemini 3.6 Flash + Nano Banana</span>
          </div>

          <button
            onClick={() => setApiKeyModalOpen(true)}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-slate-300 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer"
            title="Configure Gemini & Nano Banana API Key"
          >
            <Key className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">API Key</span>
          </button>

          <button
            onClick={() => {
              setCurrentStep(2);
              showToast({
                type: 'info',
                title: 'New Project Started',
                message: 'Tell GrihAI what kind of dream home you are planning.'
              });
            }}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 hover:from-amber-400 hover:to-yellow-400 shadow-md shadow-amber-500/20 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>Start New Project</span>
          </button>
        </div>
      </header>

      {/* ================= STEPPER BAR (Screens 2 through 10) ================= */}
      {currentStep > 1 && (
        <div className="bg-[#121620] border-b border-slate-800 px-4 sm:px-8 py-3 overflow-x-auto">
          <div className="max-w-6xl mx-auto flex items-center justify-between min-w-[700px]">
            {stepperSteps.map((step, idx) => {
              const isActive =
                (step.num === 1 && currentStep === 2) ||
                (step.num === 2 && currentStep === 3) ||
                (step.num === 3 && currentStep === 4) ||
                (step.num === 4 && currentStep === 5) ||
                (step.num === 5 && (currentStep === 6 || currentStep === 7 || currentStep === 8)) ||
                (step.num === 6 && currentStep === 10) ||
                (step.num === 7 && currentStep === 10);

              const isCompleted =
                (step.num === 1 && currentStep > 2) ||
                (step.num === 2 && currentStep > 3) ||
                (step.num === 3 && currentStep > 4) ||
                (step.num === 4 && currentStep > 5) ||
                (step.num === 5 && currentStep > 8);

              return (
                <div key={step.num} className="flex items-center">
                  <button
                    onClick={() => setCurrentStep(step.screenTarget)}
                    className={cn(
                      'flex items-center gap-2 text-xs font-semibold py-1 px-2.5 rounded-lg transition-all cursor-pointer',
                      isActive
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                        : isCompleted
                        ? 'text-emerald-400 hover:text-emerald-300'
                        : 'text-slate-500 hover:text-slate-300'
                    )}
                  >
                    <span
                      className={cn(
                        'w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold',
                        isActive
                          ? 'bg-amber-500 text-slate-950'
                          : isCompleted
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-slate-800 text-slate-400'
                      )}
                    >
                      {isCompleted ? '✓' : step.num}
                    </span>
                    <span>{step.label}</span>
                  </button>
                  {idx < stepperSteps.length - 1 && (
                    <div className="w-8 h-[1px] bg-slate-800 mx-1.5" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= SCREEN 1: HOME – AI HOME DESIGN PLATFORM ================= */}
      {currentStep === 1 && (
        <main className="flex-1 flex flex-col justify-between">
          {/* Hero Banner with Photorealistic Interior Background */}
          <div className="relative py-20 px-4 sm:px-8 lg:px-16 overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-30 filter blur-[1px]"
              style={{
                backgroundImage:
                  'url("/images/grihai/3d_living_modern_indian.jpg")'
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/80 to-transparent" />

            <div className="relative max-w-4xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Next-Gen Gemini 3.6 Flash + Google Nano Banana (gemini-nano-banana-2.1)</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
                Your Dream Home <br />
                <span className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-200 bg-clip-text text-transparent">
                  Designed with AI
                </span>
              </h1>

              <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto">
                From floor plan to 3D interiors, Vastu guidance, expert designers, materials and
                project tracking — all in one place.
              </p>

              {/* Large Search / Dream Home Prompt Bar */}
              <div className="max-w-2xl mx-auto mt-8 bg-[#161c28]/90 backdrop-blur-xl border border-amber-500/30 p-2 sm:p-2.5 rounded-2xl shadow-2xl flex flex-col sm:flex-row items-center gap-3">
                <div className="flex items-center gap-2.5 flex-1 px-3 w-full">
                  <Compass className="w-5 h-5 text-amber-400 shrink-0" />
                  <input
                    type="text"
                    value={freeformPrompt}
                    onChange={e => setFreeformPrompt(e.target.value)}
                    placeholder="Tell us about your dream home... e.g. 3 BHK in Bangalore, modern style, budget 40 lakhs"
                    className="w-full bg-transparent text-sm sm:text-base text-white placeholder-slate-400 outline-none"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        setCurrentStep(2);
                      }
                    }}
                  />
                </div>
                <button
                  onClick={() => setCurrentStep(2)}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-sm hover:from-amber-400 hover:to-yellow-400 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/25 active:scale-95"
                >
                  <span>Let's Design</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* 7 Feature Badges */}
              <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 max-w-5xl mx-auto">
                {[
                  { label: 'AI Powered Design', icon: <Sparkles className="w-4 h-4 text-amber-400" /> },
                  { label: 'Vastu Analysis', icon: <Compass className="w-4 h-4 text-emerald-400" /> },
                  { label: '2D & 3D Plans', icon: <Layers className="w-4 h-4 text-blue-400" /> },
                  { label: 'Interior Designs', icon: <Palette className="w-4 h-4 text-purple-400" /> },
                  { label: 'Materials & Cost', icon: <DollarSign className="w-4 h-4 text-yellow-400" /> },
                  { label: 'Trusted Designers', icon: <Users className="w-4 h-4 text-pink-400" /> },
                  { label: 'Project Tracking', icon: <Calendar className="w-4 h-4 text-cyan-400" /> }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col items-center justify-center gap-1.5 text-center group"
                  >
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                      {item.icon}
                    </div>
                    <span className="text-[11px] font-medium text-slate-300">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Popular Home Design Ideas Carousel / Grid */}
          <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Popular Home Design Ideas</span>
                <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Instant Preview
                </span>
              </h2>
              <span className="text-xs text-slate-400">Click any card to start journey</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {[
                {
                  title: 'Modern Indian',
                  img: '/images/grihai/3d_living_modern_indian.jpg',
                  prompt: 'Modern Indian luxury home with warm teak accents and brass detailing'
                },
                {
                  title: 'Minimalist',
                  img: '/images/grihai/3d_minimalist.jpg',
                  prompt: 'Warm organic minimalist home with limewash plaster and Scandinavian furniture'
                },
                {
                  title: 'Traditional',
                  img: '/images/grihai/3d_traditional.jpg',
                  prompt: 'Traditional Indian heritage house with Sheesham timber and courtyard flow'
                },
                {
                  title: 'Contemporary',
                  img: '/images/grihai/3d_contemporary.jpg',
                  prompt: 'Contemporary urban apartment with floor-to-ceiling glass and fluted panels'
                },
                {
                  title: '2 BHK',
                  img: '/images/grihai/floorplan_opt2.jpg',
                  prompt: 'Smart space-optimized 2 BHK with multifunctional modular furniture'
                },
                {
                  title: '3 BHK',
                  img: '/images/grihai/floorplan_opt1.jpg',
                  prompt: 'Expansive 3 BHK with master suite, puja sanctuary, and open chef kitchen'
                },
                {
                  title: 'Small Home',
                  img: '/images/grihai/3d_master_bed.jpg',
                  prompt: 'Compact studio and small home with hidden storage and airy lighting'
                }
              ].map((idea, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setFreeformPrompt(idea.prompt);
                    setCurrentStep(2);
                  }}
                  className="group relative rounded-xl overflow-hidden border border-slate-800 hover:border-amber-500/60 cursor-pointer transition-all hover:-translate-y-1 shadow-md bg-slate-900"
                >
                  <img
                    src={idea.img}
                    alt={idea.title}
                    className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-2.5">
                    <span className="text-xs font-semibold text-white group-hover:text-amber-300 transition-colors">
                      {idea.title}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* ================= SCREEN 2: AI HOME DESIGN AGENT – UNDERSTAND YOUR NEEDS ================= */}
      {currentStep === 2 && (
        <div className="flex-1 flex max-w-7xl mx-auto w-full p-4 sm:p-6 gap-6">
          {/* Main Question Flow Card */}
          <div className="flex-1 bg-[#121622] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Agent Greeting Header */}
              <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center shrink-0 shadow">
                  <Compass className="w-5 h-5 text-slate-950" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-amber-300 text-sm">GrihAI Home Design Agent</h3>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Hi! I'm your GrihAI Home Design Agent 👋 I'll help you design your dream home
                    step by step. I can plan your space, check Vastu, create 2D/3D designs, suggest
                    materials, find the right designer and even help you track the project.
                  </p>
                </div>
              </div>

              {/* Question 1: Home Type */}
              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  1. What type of home are you planning?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(['Apartment', 'Independent House', 'Villa', 'Plot / Land'] as HomeType[]).map(
                    type => (
                      <button
                        key={type}
                        onClick={() => setHomeType(type)}
                        className={cn(
                          'p-3.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-2 transition-all cursor-pointer',
                          homeType === type
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-md'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        )}
                      >
                        <Building className="w-5 h-5" />
                        <span>{type}</span>
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Question 2: BHK Count */}
              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  2. How many bedrooms?
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {(['1 BHK', '2 BHK', '3 BHK', '4 BHK +'] as BHKType[]).map(option => (
                    <button
                      key={option}
                      onClick={() => {
                        setBhk(option);
                        setBedrooms(option.includes('1') ? 1 : option.includes('2') ? 2 : 3);
                      }}
                      className={cn(
                        'py-2.5 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer',
                        bhk === option
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                      )}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question 3: Budget Range */}
              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  3. Do you have a budget in mind? (This helps me suggest the right options)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {(['< ₹20L', '₹20-40L', '₹40-70L', '₹70L-1Cr', '> ₹1Cr'] as BudgetRange[]).map(
                    range => (
                      <button
                        key={range}
                        onClick={() => setBudgetRange(range)}
                        className={cn(
                          'py-2 rounded-xl border text-xs font-semibold text-center transition-all cursor-pointer',
                          budgetRange === range
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        )}
                      >
                        {range}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Sketch Upload Box */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-dashed border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Not sure? Upload a rough sketch or photo</h4>
                    <p className="text-[11px] text-slate-400">
                      GrihAI will extract walls, doors and Vastu orientations automatically
                    </p>
                  </div>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleSketchUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 cursor-pointer"
                >
                  {uploadedSketch ? 'Replace Image' : 'Upload Image'}
                </button>
              </div>
            </div>

            {/* Bottom Stepper CTA */}
            <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setCurrentStep(1)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                onClick={() => setCurrentStep(3)}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs hover:from-amber-400 hover:to-yellow-400 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer active:scale-95"
              >
                <span>Next: Property Details</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right AI Co-Pilot & Prompt Suggestions Sidebar */}
          <div className="hidden lg:flex w-80 bg-[#121622] border border-slate-800 rounded-2xl p-5 flex-col justify-between">
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Suggested prompts</span>
              </h4>
              <div className="space-y-2">
                {[
                  'Design a 3 BHK in Bangalore with modern style',
                  'Show Vastu compliant plans',
                  'Ideas for small living room',
                  'Design for a 1200 sq ft plot',
                  'Estimate for 3 BHK',
                  'Show traditional Indian style',
                  'Compare 2 floor plans'
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setFreeformPrompt(prompt);
                      handleSendChatMessage(prompt);
                    }}
                    className="w-full text-left p-2.5 rounded-lg bg-slate-900/80 hover:bg-amber-500/10 border border-slate-800 hover:border-amber-500/40 text-[11px] text-slate-300 transition-all cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Box Input for Screen 2 */}
            <div className="pt-4 border-t border-slate-800 space-y-2">
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1.5">
                <input
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="Type your answer or ask anything..."
                  className="w-full bg-transparent text-xs text-white px-2 outline-none"
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleSendChatMessage();
                  }}
                />
                <button
                  onClick={() => handleSendChatMessage()}
                  disabled={isSendingChat}
                  className="w-8 h-8 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= SCREEN 3: PROPERTY & REQUIREMENTS INPUT ================= */}
      {currentStep === 3 && (
        <div className="flex-1 flex max-w-7xl mx-auto w-full p-4 sm:p-6 gap-6">
          {/* Main Property Form */}
          <div className="flex-1 bg-[#121622] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white">Property Details</h2>
                <p className="text-xs text-slate-400">
                  Help me understand your property so I can create the best design options.
                </p>
              </div>

              {/* Property Type Pills */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300">Property Type</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(['Apartment', 'Independent House', 'Villa', 'Plot / Land'] as HomeType[]).map(
                    type => (
                      <button
                        key={type}
                        onClick={() => setHomeType(type)}
                        className={cn(
                          'p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer',
                          homeType === type
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        )}
                      >
                        <Building className="w-3.5 h-3.5" />
                        <span>{type}</span>
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Location & Size Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-300">Plot / Apartment Size</label>
                    <div className="flex rounded bg-slate-800 p-0.5 text-[10px]">
                      <button
                        onClick={() => setUnit('sq ft')}
                        className={cn(
                          'px-2 py-0.5 rounded cursor-pointer',
                          unit === 'sq ft' && 'bg-amber-500 text-slate-950 font-bold'
                        )}
                      >
                        sq ft
                      </button>
                      <button
                        onClick={() => setUnit('sq m')}
                        className={cn(
                          'px-2 py-0.5 rounded cursor-pointer',
                          unit === 'sq m' && 'bg-amber-500 text-slate-950 font-bold'
                        )}
                      >
                        sq m
                      </button>
                    </div>
                  </div>
                  <input
                    type="number"
                    value={size}
                    onChange={e => setSize(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Counters: Floors, Bedrooms, Bathrooms, Parking */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Number of Floors</label>
                  <select
                    value={floors}
                    onChange={e => setFloors(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value={1}>1 Floor</option>
                    <option value={2}>2 Floors</option>
                    <option value={3}>3 Floors</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Number of Bedrooms</label>
                  <select
                    value={bedrooms}
                    onChange={e => {
                      const count = Number(e.target.value);
                      setBedrooms(count);
                      setBhk(count === 1 ? '1 BHK' : count === 2 ? '2 BHK' : '3 BHK');
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value={1}>1 Bedroom</option>
                    <option value={2}>2 Bedrooms</option>
                    <option value={3}>3 Bedrooms</option>
                    <option value={4}>4+ Bedrooms</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Bathrooms</label>
                  <select
                    value={bathrooms}
                    onChange={e => setBathrooms(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                    <option value={4}>4</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Parking</label>
                  <select
                    value={parking}
                    onChange={e => setParking(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value="1 Car">1 Car</option>
                    <option value="2 Cars">2 Cars</option>
                    <option value="None">None</option>
                  </select>
                </div>
              </div>

              {/* Special Requirements Tags */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300">
                  Any special requirements? (Optional)
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Study Room',
                    'Pooja Room',
                    'Balcony',
                    'Open Kitchen',
                    'Home Office',
                    'Senior Friendly',
                    'Kids Room',
                    'Pet Friendly'
                  ].map(tag => {
                    const isSelected = specialRequirements.includes(tag);
                    return (
                      <button
                        key={tag}
                        onClick={() => {
                          if (isSelected) {
                            setSpecialRequirements(prev => prev.filter(t => t !== tag));
                          } else {
                            setSpecialRequirements(prev => [...prev, tag]);
                          }
                        }}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer',
                          isSelected
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        )}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Navigation buttons */}
            <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setCurrentStep(2)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                onClick={async () => {
                  setCurrentStep(4);
                  await loadFloorPlans();
                }}
                disabled={isGeneratingPlans}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs hover:from-amber-400 hover:to-yellow-400 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer active:scale-95"
              >
                {isGeneratingPlans ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                    <span>Gemini 3.6 Flash Planning...</span>
                  </>
                ) : (
                  <>
                    <span>Next: Generate Floor Plans</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Planning Agent Co-Pilot */}
          <div className="hidden lg:flex w-80 bg-[#121622] border border-slate-800 rounded-2xl p-5 flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-slate-950 font-bold text-xs">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">GrihAI Online</h4>
                  <p className="text-[10px] text-amber-400 font-medium">Planning Agent</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                Great! A {size} sq ft, {bhk} in {location}. I'll now create multiple floor plan options
                that suit your family needs, budget and Vastu principles.
              </p>
              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  You can also tell me:
                </span>
                {[
                  'Prefer open kitchen design',
                  'Need a puja room',
                  'Want a home office',
                  'Show some sample homes'
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendChatMessage(prompt)}
                    className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition-all cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1.5">
              <input
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ask me anything..."
                className="w-full bg-transparent text-xs text-white px-2 outline-none"
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSendChatMessage();
                }}
              />
              <button
                onClick={() => handleSendChatMessage()}
                className="w-8 h-8 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SCREEN 4: FLOOR PLAN OPTIONS – AI SUGGESTED LAYOUTS ================= */}
      {currentStep === 4 && (
        <div className="flex-1 flex max-w-7xl mx-auto w-full p-4 sm:p-6 gap-6">
          <div className="flex-1 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">AI Generated Floor Plan Options</h2>
                <p className="text-xs text-slate-400">
                  Spatial Architecture: <span className="text-amber-300 font-medium">Gemini 3.6 Flash</span> • 2D Blueprints: <span className="text-amber-300 font-medium">Google Nano Banana</span> ({bhk}, {size} sq ft, {location})
                </p>
              </div>
              <button
                onClick={loadFloorPlans}
                disabled={isGeneratingPlans}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-amber-300 flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={cn('w-3.5 h-3.5', isGeneratingPlans && 'animate-spin')} />
                <span>Regenerate with Gemini 3.6</span>
              </button>
            </div>

            {/* 3 Options Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {floorPlans.map(plan => {
                const isSelected = selectedPlanId === plan.id;
                return (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={cn(
                      'relative rounded-2xl border p-4 flex flex-col justify-between transition-all cursor-pointer shadow-lg',
                      isSelected
                        ? 'bg-amber-500/10 border-amber-500 shadow-amber-500/10 ring-1 ring-amber-500'
                        : 'bg-[#121622] border-slate-800 hover:border-slate-700'
                    )}
                  >
                    {isSelected && (
                      <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center text-slate-950">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    )}

                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                          {plan.styleTag}
                        </span>
                        <h3 className="text-sm font-bold text-white">{plan.name}</h3>
                      </div>

                      {/* 2D Preview Blueprint Render */}
                      <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video relative group">
                        <img
                          src={plan.image2DUrl}
                          alt={plan.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute top-2 left-2">
                          <span className="px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-bold text-amber-300 border border-amber-500/40 flex items-center gap-1">
                            🍌 Nano Banana CAD
                          </span>
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent flex items-end justify-between p-2">
                          <span className="text-[10px] font-mono text-amber-300">
                            {plan.plotDimensions}
                          </span>
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              handleRegenerateFloorPlanWithNanoBanana(plan.id);
                            }}
                            className="text-[10px] text-amber-300 hover:text-white underline flex items-center gap-1 cursor-pointer bg-black/60 px-2 py-0.5 rounded"
                          >
                            <RefreshCw className="w-2.5 h-2.5" />
                            <span>Regenerate CAD</span>
                          </button>
                        </div>
                      </div>

                      {/* Key Badges */}
                      <div className="flex items-center gap-2 text-[11px] text-slate-300">
                        <span className="px-2 py-0.5 rounded bg-slate-800">{plan.bhk}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-800">{plan.baths} Bath</span>
                        <span className="px-2 py-0.5 rounded bg-slate-800">{plan.areaSqFt} sq ft</span>
                      </div>

                      {/* Features Bullet List */}
                      <ul className="space-y-1 text-xs text-slate-400">
                        {plan.features.map((f, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-2 border-t border-slate-800/80">
                        <div className="text-[11px] text-slate-400">Estimated Cost:</div>
                        <div className="text-sm font-bold text-white">{plan.estimatedCostRange}</div>
                      </div>
                    </div>

                    <button
                      onClick={e => {
                        e.stopPropagation();
                        setSelectedPlanId(plan.id);
                        setCurrentStep(6); // Go to 2D Plan Detailed View & Edit
                      }}
                      className="mt-4 w-full py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/40 text-amber-300 transition-all cursor-pointer"
                    >
                      View Details & Edit
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 flex items-center justify-between">
              <button
                onClick={() => setCurrentStep(3)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCurrentStep(5)} // Go to Vastu Analysis
                  className="px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-500/40 text-white font-semibold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Check Vastu Score</span>
                </button>
                <button
                  onClick={() => setCurrentStep(6)} // Go to 2D Plan
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs hover:from-amber-400 hover:to-yellow-400 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer active:scale-95"
                >
                  <span>Continue with Selected Plan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Space Planning Agent */}
          <div className="hidden lg:flex w-80 bg-[#121622] border border-slate-800 rounded-2xl p-5 flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-slate-950 font-bold text-xs">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">GrihAI</h4>
                  <p className="text-[10px] text-amber-400 font-medium">Space Planning Agent</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                I've created 3 different floor plan options for your {bhk} home. Each is designed
                based on your plot size, family needs and Vastu principles. You can compare and
                select one, or ask me to modify.
              </p>
              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Quick modifications:
                </span>
                {[
                  'Make it more spacious',
                  'Add puja room',
                  'Swap kitchen and dining',
                  'Show cost comparison'
                ].map((act, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendChatMessage(act)}
                    className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition-all cursor-pointer"
                  >
                    {act}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1.5">
              <input
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ask me to change anything..."
                className="w-full bg-transparent text-xs text-white px-2 outline-none"
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSendChatMessage();
                }}
              />
              <button
                onClick={() => handleSendChatMessage()}
                className="w-8 h-8 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SCREEN 5: VASTU ANALYSIS – AI INSIGHTS ================= */}
      {currentStep === 5 && (
        <div className="flex-1 flex max-w-7xl mx-auto w-full p-4 sm:p-6 gap-6">
          <div className="flex-1 bg-[#121622] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white">Vastu Analysis & Recommendations</h2>
                <p className="text-xs text-slate-400">
                  Here's the Vastu analysis for the selected floor plan ({activePlan?.name}).
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                {/* Score Dial / Meter */}
                <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col items-center text-center space-y-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Overall Vastu Score
                  </span>
                  <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-slate-800"
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-emerald-400"
                        strokeDasharray="80, 100"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-3xl font-extrabold text-white">8/10</span>
                      <span className="text-[10px] font-semibold text-emerald-400">Good</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300">Mostly aligned with Vastu principles</p>
                </div>

                {/* Compass & Directional Floor Plan Overlay */}
                <div className="md:col-span-2 relative p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center">
                  <div className="absolute top-2 font-bold text-[10px] text-amber-400 uppercase tracking-widest">
                    North
                  </div>
                  <div className="absolute bottom-2 font-bold text-[10px] text-amber-400 uppercase tracking-widest">
                    South
                  </div>
                  <div className="absolute right-2 font-bold text-[10px] text-amber-400 uppercase tracking-widest">
                    East
                  </div>
                  <div className="absolute left-2 font-bold text-[10px] text-amber-400 uppercase tracking-widest">
                    West
                  </div>

                  <img
                    src={activePlan?.image2DUrl}
                    alt="Vastu Plan"
                    className="max-h-56 object-contain rounded-lg opacity-85 my-4"
                  />
                </div>
              </div>

              {/* Vastu Checklist Items */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Zone Compliance Checklist
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(vastuData?.checklist || [
                    { item: 'Main Entrance - North East', status: 'good' },
                    { item: 'Living Room - North', status: 'good' },
                    { item: 'Kitchen - South East', status: 'good' },
                    { item: 'Master Bedroom - South West', status: 'good' },
                    { item: 'Puja Room - North East', status: 'good' },
                    { item: 'Staircase / Circulation - South', status: 'acceptable' }
                  ]).map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'w-2 h-2 rounded-full',
                            item.status === 'good'
                              ? 'bg-emerald-400'
                              : item.status === 'acceptable'
                              ? 'bg-amber-400'
                              : 'bg-rose-400'
                          )}
                        />
                        <span className="text-xs text-white">{item.item}</span>
                      </div>
                      <span
                        className={cn(
                          'text-[10px] font-bold uppercase px-2 py-0.5 rounded',
                          item.status === 'good'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        )}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Stepper CTA */}
            <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setCurrentStep(4)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCurrentStep(6)} // Go to 2D Plan
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs hover:from-amber-400 hover:to-yellow-400 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer active:scale-95"
                >
                  <span>View Detailed 2D CAD Plan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Vastu Agent */}
          <div className="hidden lg:flex w-80 bg-[#121622] border border-slate-800 rounded-2xl p-5 flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-slate-950 font-bold text-xs">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">GrihAI</h4>
                  <p className="text-[10px] text-emerald-400 font-medium">Vastu Agent</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                This plan scores 8/10 on Vastu. Here are a few suggestions to make it even better:
                Move main entrance to North East (if possible), Keep kitchen in South East (Good),
                and Puja room in North East (Ideal).
              </p>
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => handleSendChatMessage('Apply Vastu suggestions to floor plan')}
                  className="w-full py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-all cursor-pointer"
                >
                  Apply Vastu Suggestions
                </button>
                <button
                  onClick={() => handleSendChatMessage('Show Vastu tips for my home')}
                  className="w-full py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs hover:text-white cursor-pointer"
                >
                  Show Vastu tips for my home
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1.5">
              <input
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ask about Vastu..."
                className="w-full bg-transparent text-xs text-white px-2 outline-none"
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSendChatMessage();
                }}
              />
              <button
                onClick={() => handleSendChatMessage()}
                className="w-8 h-8 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SCREEN 6: 2D FLOOR PLAN – DETAILED VIEW & EDIT ================= */}
      {currentStep === 6 && (
        <div className="flex-1 flex max-w-7xl mx-auto w-full p-4 sm:p-6 gap-6">
          <div className="flex-1 bg-[#121622] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Header with 2D / 3D Switch */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">2D Floor Plan</h2>
                  <p className="text-xs text-slate-400">
                    View, edit and customize your selected floor plan.
                  </p>
                </div>
                <div className="flex items-center rounded-xl bg-slate-900 p-1 border border-slate-800">
                  <button
                    onClick={() => setCurrentStep(6)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-slate-950 shadow cursor-pointer"
                  >
                    2D Plan
                  </button>
                  <button
                    onClick={() => setCurrentStep(7)} // Jump to 3D View
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
                  >
                    3D View
                  </button>
                </div>
              </div>

              {/* Main 2D Editor Layout (Left rooms panel + Center SVG Canvas) */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                {/* Left Rooms & Tools Panel */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Rooms
                    </span>
                    <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                      {activePlan?.rooms.map(room => (
                        <div
                          key={room.id}
                          onClick={() => setSelectedRoomId(room.id)}
                          className={cn(
                            'p-2 rounded-lg text-xs flex items-center justify-between border cursor-pointer transition-all',
                            selectedRoomId === room.id
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                          )}
                        >
                          <span className="font-medium">{room.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {room.dimensions}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Tools
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        onClick={() => handleSendChatMessage('Add a utility area adjacent to kitchen')}
                        className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500 text-[10px] font-semibold text-slate-300 text-center cursor-pointer"
                      >
                        + Add Room
                      </button>
                      <button
                        onClick={() => handleSendChatMessage('Move wall to expand master bedroom')}
                        className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500 text-[10px] font-semibold text-slate-300 text-center cursor-pointer"
                      >
                        Move Wall
                      </button>
                      <button
                        onClick={() => handleSendChatMessage('Increase living room size')}
                        className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500 text-[10px] font-semibold text-slate-300 text-center cursor-pointer"
                      >
                        Change Size
                      </button>
                    </div>
                  </div>
                </div>

                {/* Center CAD Blueprint / Interactive Canvas */}
                <div className="lg:col-span-3 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between min-h-[440px] relative overflow-hidden">
                  {/* Top Bar with Mode Switcher & Scale */}
                  <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setScreen6Mode('blueprint')}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5',
                          screen6Mode === 'blueprint'
                            ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                            : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                        )}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Blueprint CAD View</span>
                      </button>
                      <button
                        onClick={() => setScreen6Mode('interactive')}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5',
                          screen6Mode === 'interactive'
                            ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                            : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                        )}
                      >
                        <Compass className="w-3.5 h-3.5" />
                        <span>Room & Wall Inspector</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] font-mono text-amber-400/90">
                      <span className="hidden sm:inline">CAD Scale 1:50</span>
                      <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                        {activePlan?.plotDimensions}
                      </span>
                    </div>
                  </div>

                  {/* Mode 1: Blueprint CAD View (Primary & Default) */}
                  {screen6Mode === 'blueprint' ? (
                    <div className="relative w-full flex-1 flex flex-col items-center justify-center my-3 group">
                      <div className="relative rounded-xl overflow-hidden border-2 border-slate-800 bg-[#080b11] shadow-2xl w-full flex items-center justify-center max-h-[440px]">
                        <img
                          src={activePlan?.image2DUrl || '/images/grihai/floorplan_opt1.jpg'}
                          alt={`2D Blueprint ${activePlan?.name}`}
                          className="w-full h-auto max-h-[440px] object-contain group-hover:scale-101 transition-transform duration-300"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md text-[10px] font-bold text-amber-300 border border-amber-500/40">
                            📐 Architectural CAD Blueprint • {activePlan?.name}
                          </span>
                        </div>
                        <div className="absolute bottom-3 right-3 flex items-center gap-2">
                          <button
                            onClick={() => setCurrentStep(7)}
                            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 cursor-pointer active:scale-95"
                          >
                            <span>Explore 3D Floor Plan</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Mode 2: Interactive SVG Wall & Partition Editor */
                    <div className="relative w-full max-w-lg aspect-[4/3] my-2 bg-[#080b11] border-2 border-slate-700 rounded-lg p-2 self-center">
                      <svg viewBox="0 0 100 100" className="w-full h-full">
                        <defs>
                          <pattern id="cadGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                            <path
                              d="M 10 0 L 0 0 0 10"
                              fill="none"
                              stroke="rgba(255, 255, 255, 0.05)"
                              strokeWidth="0.5"
                            />
                          </pattern>
                        </defs>
                        <rect width="100" height="100" fill="url(#cadGrid)" />

                        {activePlan?.rooms.map(room => {
                          const isRoomSelected = selectedRoomId === room.id;
                          return (
                            <g
                              key={room.id}
                              onClick={() => setSelectedRoomId(room.id)}
                              className="cursor-pointer group"
                            >
                              <rect
                                x={room.x}
                                y={room.y}
                                width={room.w}
                                height={room.h}
                                fill={isRoomSelected ? 'rgba(245, 158, 11, 0.25)' : 'rgba(30, 41, 59, 0.5)'}
                                stroke={isRoomSelected ? '#f59e0b' : '#475569'}
                                strokeWidth={isRoomSelected ? '1.5' : '1'}
                                rx="1.5"
                                className="transition-all"
                              />
                              <text
                                x={room.x + room.w / 2}
                                y={room.y + room.h / 2 - 2}
                                fontSize="3.2"
                                fill="#f8fafc"
                                fontWeight="bold"
                                textAnchor="middle"
                                dominantBaseline="middle"
                              >
                                {room.name}
                              </text>
                              <text
                                x={room.x + room.w / 2}
                                y={room.y + room.h / 2 + 3}
                                fontSize="2.4"
                                fill="#94a3b8"
                                fontFamily="monospace"
                                textAnchor="middle"
                                dominantBaseline="middle"
                              >
                                {room.dimensions}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  )}

                  {/* Outer CAD Dimension Annotations */}
                  <div className="w-full flex items-center justify-between text-[11px] font-mono text-amber-400/80 px-4 pt-2 border-t border-dashed border-slate-800">
                    <span>← {activePlan?.plotDimensions || '36 ft Total Width'} →</span>
                    <span>{screen6Mode === 'blueprint' ? 'Architectural CAD Blueprint' : 'Click any room to inspect'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setCurrentStep(4)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCurrentStep(7)} // Jump to 3D Visualization
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs hover:from-amber-400 hover:to-yellow-400 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer active:scale-95"
                >
                  <span>Explore in 3D Visualization</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right CAD Design Agent */}
          <div className="hidden lg:flex w-80 bg-[#121622] border border-slate-800 rounded-2xl p-5 flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-slate-950 font-bold text-xs">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">GrihAI</h4>
                  <p className="text-[10px] text-blue-400 font-medium">Design Agent</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                This is your detailed 2D floor plan. You can modify rooms, move walls or ask me to
                make changes.
              </p>
              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  You can tell me:
                </span>
                {[
                  'Make bedroom bigger',
                  'Add utility area',
                  'Change kitchen layout',
                  'Show 3D version'
                ].map((act, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      if (act === 'Show 3D version') setCurrentStep(7);
                      else handleSendChatMessage(act);
                    }}
                    className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition-all cursor-pointer"
                  >
                    {act}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1.5">
              <input
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ask for changes..."
                className="w-full bg-transparent text-xs text-white px-2 outline-none"
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSendChatMessage();
                }}
              />
              <button
                onClick={() => handleSendChatMessage()}
                disabled={isEditingCad}
                className="w-8 h-8 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SCREEN 7: 3D VISUALIZATION – EXPLORE YOUR HOME ================= */}
      {currentStep === 7 && (
        <div className="flex-1 flex max-w-7xl mx-auto w-full p-4 sm:p-6 gap-6">
          <div className="flex-1 bg-[#121622] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div className="space-y-5">
              {/* Top View Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">3D Floor Planning & Visualization</h2>
                  <p className="text-xs text-slate-400">
                    Isometric 3D floor plan cutaway realization matching your 2D layout ({bhk}, {activePlan?.name}).
                  </p>
                </div>
                <div className="flex items-center rounded-xl bg-slate-900 p-1 border border-slate-800">
                  <button
                    onClick={() => setCurrentStep(6)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
                  >
                    2D Plan
                  </button>
                  <button
                    onClick={() => setCurrentStep(7)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-slate-950 shadow cursor-pointer"
                  >
                    3D View
                  </button>
                </div>
              </div>

              {/* View Switcher: 3D Floor Plan (Primary) vs Individual Rooms */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {[
                  '3D Floor Plan',
                  'Living Room',
                  'Master Bedroom',
                  'Kitchen',
                  'Bedroom 2',
                  'Balcony'
                ].map(room => (
                  <button
                    key={room}
                    onClick={() => setActive3DRoom(room)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5',
                      active3DRoom === room
                        ? 'bg-amber-500 text-slate-950 font-bold shadow'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    )}
                  >
                    {room === '3D Floor Plan' && <Layers className="w-3.5 h-3.5" />}
                    <span>{room === '3D Floor Plan' ? 'Isometric 3D Floor Plan' : room}</span>
                  </button>
                ))}
              </div>

              {/* Main 3D Render Window */}
              <div className="relative rounded-2xl overflow-hidden border border-slate-800 aspect-[16/9] bg-slate-950 shadow-2xl group">
                <img
                  src={
                    custom3DRenders?.mainRender ||
                    activePlan?.image3DUrl ||
                    '/images/grihai/3d_floorplan_opt1.jpg'
                  }
                  alt={`${active3DRoom} 3D Render`}
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                />

                {/* Overlaid Badges */}
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-black/75 backdrop-blur-md text-[11px] font-semibold text-amber-300 border border-amber-500/30">
                    {active3DRoom === '3D Floor Plan'
                      ? `📐 3D Cutaway Floor Plan • ${activePlan?.name || 'Selected Layout'}`
                      : `${active3DRoom} • ${active3DStyle}`}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-bold text-amber-300 border border-amber-500/40 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    Nano Banana (gemini-nano-banana-2.1)
                  </span>
                </div>

                {/* Gallery Angle Strip at Bottom */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 overflow-x-auto p-1.5 rounded-xl bg-black/60 backdrop-blur-md">
                  {(custom3DRenders?.gallery || []).map((imgUrl: string, idx: number) => (
                    <img
                      key={idx}
                      src={imgUrl}
                      alt={`Angle ${idx + 1}`}
                      className="w-16 h-11 object-cover rounded-lg border border-slate-700 hover:border-amber-400 cursor-pointer transition-all shrink-0"
                      onClick={() => {
                        setCustom3DRenders((prev: any) => ({
                          ...prev,
                          mainRender: imgUrl
                        }));
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Nano Banana Image Model Interactive Generation Bar */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-slate-900 to-slate-900 border border-amber-500/30 space-y-2.5 shadow-lg">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-amber-400 flex items-center gap-1.5">
                      <span>🍌</span> Google Nano Banana 3D Engine
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">({nanoBananaStatus})</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-amber-500/20 font-mono">
                    gemini-nano-banana-2.1
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl p-1.5 focus-within:border-amber-500/60 transition-all">
                  <input
                    type="text"
                    value={nanoBananaCustomPrompt}
                    onChange={e => setNanoBananaCustomPrompt(e.target.value)}
                    placeholder={`Describe custom 3D details for ${active3DRoom}... e.g. Add teak wood louvers, brass accents, warm cove lighting`}
                    className="w-full bg-transparent text-xs text-white px-2.5 outline-none placeholder-slate-500"
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleGenerateWithNanoBanana();
                    }}
                  />
                  <button
                    onClick={() => handleGenerateWithNanoBanana()}
                    disabled={isGeneratingNanoBanana}
                    className="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shrink-0 transition-all cursor-pointer shadow-md shadow-amber-500/20 active:scale-95 disabled:opacity-50"
                  >
                    <RefreshCw className={cn('w-3.5 h-3.5', isGeneratingNanoBanana && 'animate-spin')} />
                    <span>{isGeneratingNanoBanana ? 'Synthesizing 8K...' : 'Generate with Nano Banana'}</span>
                  </button>
                </div>
                {isGeneratingNanoBanana && (
                  <div className="flex items-center gap-2 text-[11px] text-amber-300 animate-pulse px-1">
                    <div className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                    <span>Prompting Google Nano Banana (gemini-nano-banana-2.1)... Generating 8K photorealistic render</span>
                  </div>
                )}
              </div>

              {/* Style Switcher: Try different style */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">Try different style:</span>
                  <button
                    onClick={() => {
                      const renders = grihAIService.get3DRoomRenders(
                        active3DRoom,
                        active3DStyle,
                        bhk
                      );
                      setCustom3DRenders(renders);
                      showToast({
                        type: 'info',
                        title: 'Fresh 3D View Rendered',
                        message: `Rendered ${active3DRoom} in ${active3DStyle} with AI image model.`
                      });
                    }}
                    className="text-xs text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Regenerate 3D</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(['Modern Indian', 'Minimalist', 'Traditional', 'Contemporary'] as string[]).map(
                    style => (
                      <button
                        key={style}
                        onClick={() => setActive3DStyle(style)}
                        className={cn(
                          'py-2 px-3 rounded-xl border text-xs font-semibold text-center transition-all cursor-pointer',
                          active3DStyle === style
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        )}
                      >
                        {style}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Navigation */}
            <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setCurrentStep(6)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to 2D Plan</span>
              </button>
              <button
                onClick={() => setCurrentStep(8)} // Go to Materials
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs hover:from-amber-400 hover:to-yellow-400 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer active:scale-95"
              >
                <span>Select Materials & Finishes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right 3D Design Agent */}
          <div className="hidden lg:flex w-80 bg-[#121622] border border-slate-800 rounded-2xl p-5 flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-slate-950 font-bold text-xs">
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">GrihAI</h4>
                  <p className="text-[10px] text-purple-400 font-medium">3D Design Agent</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                Here is a realistic 3D view of your {active3DRoom} based on the selected floor plan
                and {active3DStyle} style.
              </p>
              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Quick options:
                </span>
                {[
                  'Show other rooms',
                  'Change colour theme',
                  'Add wooden wall paneling',
                  'Increase natural light'
                ].map((act, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendChatMessage(act)}
                    className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition-all cursor-pointer"
                  >
                    {act}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1.5">
              <input
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ask 3D agent..."
                className="w-full bg-transparent text-xs text-white px-2 outline-none"
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSendChatMessage();
                }}
              />
              <button
                onClick={() => handleSendChatMessage()}
                className="w-8 h-8 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SCREEN 8: MATERIALS, FURNITURE & FINISHES ================= */}
      {currentStep === 8 && (
        <div className="flex-1 flex max-w-7xl mx-auto w-full p-4 sm:p-6 gap-6">
          <div className="flex-1 bg-[#121622] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white">Materials, Furniture & Finishes</h2>
                <p className="text-xs text-slate-400">
                  Choose materials and furniture that match your style and budget.
                </p>
              </div>

              {/* Material Categories Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {['Flooring', 'Kitchen', 'Bathroom', 'Paints', 'Furniture', 'Lights'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveMaterialTab(cat)}
                    className={cn(
                      'px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer',
                      activeMaterialTab === cat
                        ? 'bg-amber-500 text-slate-950 font-bold shadow'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Material Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-[380px] overflow-y-auto pr-1">
                {DEFAULT_MATERIALS.filter(m => m.category === activeMaterialTab).map(mat => {
                  const isSelected = selectedMaterials[mat.category]?.id === mat.id;
                  return (
                    <div
                      key={mat.id}
                      onClick={() => handleToggleMaterial(mat)}
                      className={cn(
                        'relative rounded-xl border p-2.5 flex flex-col justify-between transition-all cursor-pointer group',
                        isSelected
                          ? 'bg-amber-500/10 border-amber-500 shadow-md ring-1 ring-amber-500'
                          : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                      )}
                    >
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center text-slate-950 z-10">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="rounded-lg overflow-hidden aspect-[4/3] bg-slate-950 relative">
                          <img
                            src={mat.imageUrl}
                            alt={mat.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          {mat.isPopular && (
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500 text-slate-950">
                              Popular
                            </span>
                          )}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white leading-snug">{mat.name}</h4>
                          <span className="text-[11px] font-semibold text-amber-400">
                            ₹{mat.priceINR}/{mat.unit}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setCurrentStep(7)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                onClick={() => setCurrentStep(9)} // Go to Designer Selection
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs hover:from-amber-400 hover:to-yellow-400 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer active:scale-95"
              >
                <span>Next: Find Designers</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Materials Agent */}
          <div className="hidden lg:flex w-80 bg-[#121622] border border-slate-800 rounded-2xl p-5 flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center text-slate-950 font-bold text-xs">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">GrihAI</h4>
                  <p className="text-[10px] text-yellow-400 font-medium">Materials Agent</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                Here are curated material options for your home. I've selected popular and durable
                choices within your budget.
              </p>
              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Suggestions:
                </span>
                {[
                  'Show budget options',
                  'Compare materials',
                  'Suggest for kitchen',
                  'Add to estimate'
                ].map((act, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendChatMessage(act)}
                    className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition-all cursor-pointer"
                  >
                    {act}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1.5">
              <input
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ask about materials..."
                className="w-full bg-transparent text-xs text-white px-2 outline-none"
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSendChatMessage();
                }}
              />
              <button
                onClick={() => handleSendChatMessage()}
                className="w-8 h-8 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SCREEN 9: DESIGNER SELECTION – AI MATCHED EXPERTS ================= */}
      {currentStep === 9 && (
        <div className="flex-1 flex max-w-7xl mx-auto w-full p-4 sm:p-6 gap-6">
          <div className="flex-1 bg-[#121622] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white">Interior Designers & Contractors</h2>
                <p className="text-xs text-slate-400">
                  Get connected with verified professionals matching your {bhk} plan in {location}.
                </p>
              </div>

              {/* Sub-Tabs: Designers vs Contractors */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setExpertTypeFilter('designer')}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer',
                    expertTypeFilter === 'designer'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  )}
                >
                  Interior Designers
                </button>
                <button
                  onClick={() => setExpertTypeFilter('contractor')}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer',
                    expertTypeFilter === 'contractor'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  )}
                >
                  Contractors
                </button>
              </div>

              {/* Verified Expert Cards */}
              <div className="space-y-3">
                {VERIFIED_EXPERTS.filter(e => e.type === expertTypeFilter).map(expert => {
                  const isSelected = selectedExpertId === expert.id;
                  return (
                    <div
                      key={expert.id}
                      onClick={() => setSelectedExpertId(expert.id)}
                      className={cn(
                        'p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all cursor-pointer',
                        isSelected
                          ? 'bg-amber-500/10 border-amber-500 ring-1 ring-amber-500'
                          : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                      )}
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={expert.avatarUrl}
                          alt={expert.name}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-700"
                        />
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-white">{expert.name}</h4>
                            <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-400">
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              <span>{expert.rating}</span>
                              <span className="text-slate-500">({expert.reviewsCount} reviews)</span>
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-400">{expert.location}</p>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {expert.tags.map((t, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 self-end sm:self-center">
                        <div className="text-right">
                          <span className="text-xs font-bold text-white">{expert.priceRange}</span>
                          <span className="block text-[10px] text-slate-400">Design fee</span>
                        </div>
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            showToast({
                              type: 'success',
                              title: `Quote Requested from ${expert.name}`,
                              message: 'The designer will reach out with availability within 24 hours.'
                            });
                          }}
                          className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all cursor-pointer shadow-sm"
                        >
                          Request Quote
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setCurrentStep(8)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                onClick={() => setCurrentStep(10)} // Go to Cost Estimate
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs hover:from-amber-400 hover:to-yellow-400 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer active:scale-95"
              >
                <span>View Full Estimate & Execution</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Designer Match Agent */}
          <div className="hidden lg:flex w-80 bg-[#121622] border border-slate-800 rounded-2xl p-5 flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-pink-500 flex items-center justify-center text-slate-950 font-bold text-xs">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">GrihAI</h4>
                  <p className="text-[10px] text-pink-400 font-medium">Designer Match Agent</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                These are verified designers who match your style, budget and location. I can help
                you compare quotes and even schedule a consultation.
              </p>
              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Quick actions:
                </span>
                {[
                  'Show more designers',
                  'Compare top 3',
                  'Need contractor also',
                  'Book a free consultation'
                ].map((act, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendChatMessage(act)}
                    className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition-all cursor-pointer"
                  >
                    {act}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1.5">
              <input
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ask for recommendations..."
                className="w-full bg-transparent text-xs text-white px-2 outline-none"
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSendChatMessage();
                }}
              />
              <button
                onClick={() => handleSendChatMessage()}
                className="w-8 h-8 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SCREEN 10: ESTIMATE & PROJECT EXECUTION ================= */}
      {currentStep === 10 && (
        <div className="flex-1 flex max-w-7xl mx-auto w-full p-4 sm:p-6 gap-6">
          <div className="flex-1 bg-[#121622] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Header & Sub-Tabs */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-white">Estimate & Project Execution</h2>
                  <p className="text-xs text-slate-400">
                    Calculated for {size} sq ft, {bhk} in {location}.
                  </p>
                </div>
                <div className="flex items-center rounded-xl bg-slate-900 p-1 border border-slate-800">
                  <button
                    onClick={() => setEstimateSubTab('cost')}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                      estimateSubTab === 'cost'
                        ? 'bg-amber-500 text-slate-950 font-bold shadow'
                        : 'text-slate-400 hover:text-white'
                    )}
                  >
                    Cost Estimate
                  </button>
                  <button
                    onClick={() => setEstimateSubTab('timeline')}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                      estimateSubTab === 'timeline'
                        ? 'bg-amber-500 text-slate-950 font-bold shadow'
                        : 'text-slate-400 hover:text-white'
                    )}
                  >
                    Project Timeline
                  </button>
                  <button
                    onClick={() => setEstimateSubTab('tracking')}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                      estimateSubTab === 'tracking'
                        ? 'bg-amber-500 text-slate-950 font-bold shadow'
                        : 'text-slate-400 hover:text-white'
                    )}
                  >
                    Execution Tracking
                  </button>
                </div>
              </div>

              {/* Sub-View 1: Cost Estimate Table */}
              {estimateSubTab === 'cost' && (
                <div className="space-y-4">
                  <div className="overflow-x-auto rounded-xl border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900/90 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                        <tr>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Scope & Details</th>
                          <th className="py-3 px-4 text-right">Estimated Cost (INR)</th>
                          <th className="py-3 px-4 text-right">Share</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-mono">
                        {(costData?.breakdown || [
                          { category: 'Civil Work', details: 'Demolition, masonry, screed & internal partitions', costINR: 1850000, percentage: 32 },
                          { category: 'Interior Work', details: 'False ceiling, custom paneling, wardrobes', costINR: 1400000, percentage: 24 },
                          { category: 'Kitchen', details: 'Modular marine ply cabinets, quartz slab & Blum fittings', costINR: 650000, percentage: 11 },
                          { category: 'Bathroom', details: 'Anti-skid tiles, Kohler sanitaryware, concealed valves', costINR: 460000, percentage: 8 },
                          { category: 'Electrical & Plumbing', details: 'Fire-safe wiring, COB spotlights, CPVC lines', costINR: 420000, percentage: 7 },
                          { category: 'Painting', details: '2-coat wall putty and Asian Paints Royale velvet sheen', costINR: 350000, percentage: 6 },
                          { category: 'Furniture', details: 'Living sectional, 6-seater solid wood dining', costINR: 550000, percentage: 9 },
                          { category: 'Contingency (5%)', details: 'Buffer for unforeseen logistics and variations', costINR: 250000, percentage: 4 }
                        ]).map((row: any, idx: number) => (
                          <tr key={idx} className="hover:bg-slate-900/40">
                            <td className="py-2.5 px-4 font-sans font-bold text-white">{row.category}</td>
                            <td className="py-2.5 px-4 font-sans text-slate-400 text-[11px]">{row.details}</td>
                            <td className="py-2.5 px-4 text-right text-amber-300 font-semibold">
                              ₹{row.costINR.toLocaleString('en-IN')}
                            </td>
                            <td className="py-2.5 px-4 text-right text-slate-400">{row.percentage}%</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-slate-900 font-bold border-t-2 border-amber-500/40">
                        <tr>
                          <td colSpan={2} className="py-3 px-4 text-sm font-sans text-white">
                            Total Estimated Cost
                          </td>
                          <td className="py-3 px-4 text-right text-base text-amber-400 font-mono">
                            ₹{(costData?.totalINR || 5800000).toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-right text-xs text-amber-400 font-mono">
                            100%
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        showToast({
                          type: 'success',
                          title: 'Estimate Downloaded',
                          message: 'Detailed GrihAI PDF estimate summary saved to your downloads.'
                        });
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-amber-300 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Detailed Estimate (PDF)</span>
                    </button>
                    <button
                      onClick={() => setEstimateSubTab('tracking')}
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Proceed to Execution →</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Sub-View 2: Project Timeline */}
              {estimateSubTab === 'timeline' && (
                <div className="space-y-4">
                  <div className="space-y-3">
                    {[
                      { phase: 'Phase 1: Civil & Structural Preparation', duration: 'Weeks 1 – 3', status: 'Upcoming', desc: 'Demolition, core masonry, wall leveling and waterproofing.' },
                      { phase: 'Phase 2: Electrical, Plumbing & False Ceiling', duration: 'Weeks 4 – 6', status: 'Pending', desc: 'Concealed conduit routing, copper lines, POP gypsum frame setup.' },
                      { phase: 'Phase 3: Modular Woodwork & Cabinetry', duration: 'Weeks 7 – 10', status: 'Pending', desc: 'Factory fabrication of kitchen carcasses, wardrobes and TV console.' },
                      { phase: 'Phase 4: Surface Finishes, Painting & Handover', duration: 'Weeks 11 – 12', status: 'Pending', desc: '3-coat Royale paint, lighting installation, deep cleaning & keys.' }
                    ].map((step, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                      >
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                            {step.duration}
                          </span>
                          <h4 className="text-xs font-bold text-white">{step.phase}</h4>
                          <p className="text-[11px] text-slate-400">{step.desc}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-800 text-slate-300">
                          {step.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sub-View 3: Execution Tracking */}
              {estimateSubTab === 'tracking' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-emerald-300">GrihAI Smart Escrow Protected</h4>
                      <p className="text-[11px] text-slate-300">
                        Your funds are released in milestone stages only after you approve photo-verified site quality audits.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {[
                      { title: 'Milestone 1: Architectural Drawing Freeze', amt: '₹5,80,000 (10%)', status: 'Ready to Sign' },
                      { title: 'Milestone 2: Civil & MEP Completion', amt: '₹17,40,000 (30%)', status: 'Locked' },
                      { title: 'Milestone 3: Factory Woodwork Dispatch', amt: '₹23,20,000 (40%)', status: 'Locked' },
                      { title: 'Milestone 4: Final Handover & Snag Checklist', amt: '₹11,60,000 (20%)', status: 'Locked' }
                    ].map((m, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                      >
                        <div>
                          <h5 className="text-xs font-semibold text-white">{m.title}</h5>
                          <span className="text-[11px] font-mono text-amber-400">{m.amt}</span>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-800 text-slate-300">
                          {m.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Stepper CTA */}
            <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setCurrentStep(9)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                onClick={() => {
                  showToast({
                    type: 'success',
                    title: 'Project Initiated in GrihAI',
                    message: 'Your dedicated Site Architect has been assigned. Welcome home!'
                  });
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs hover:from-amber-400 hover:to-yellow-400 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer active:scale-95"
              >
                <span>Confirm & Lock Project</span>
                <Check className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>

          {/* Right Project Tracking Agent */}
          <div className="hidden lg:flex w-80 bg-[#121622] border border-slate-800 rounded-2xl p-5 flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center text-slate-950 font-bold text-xs">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">GrihAI</h4>
                  <p className="text-[10px] text-cyan-400 font-medium">Project Tracking Agent</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                Here's the estimated cost for your {bhk} home. Costs may vary based on material
                choices and final design. Once you approve, I can help you track the entire project
                from start to finish.
              </p>
              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Tracking actions:
                </span>
                {[
                  'Show payment schedule',
                  'Suggest cost saving options',
                  'Create project timeline',
                  'Start project tracking'
                ].map((act, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendChatMessage(act)}
                    className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition-all cursor-pointer"
                  >
                    {act}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1.5">
              <input
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ask about cost or timeline..."
                className="w-full bg-transparent text-xs text-white px-2 outline-none"
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSendChatMessage();
                }}
              />
              <button
                onClick={() => handleSendChatMessage()}
                className="w-8 h-8 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* API Key Settings Modal for Gemini 3.6 Flash & Nano Banana */}
      {apiKeyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#121622] border border-amber-500/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">Gemini & Nano Banana API Key</h3>
              </div>
              <button
                onClick={() => setApiKeyModalOpen(false)}
                className="text-slate-400 hover:text-white text-sm cursor-pointer p-1"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              GrihAI uses <strong>gemini-3.6-flash</strong> for spatial reasoning and <strong>gemini-nano-banana-2.1</strong> for photorealistic 2D blueprints & 3D renders. You can provide your Google AI Studio API key for unmetered live generation:
            </p>
            <input
              type="password"
              value={customApiKey}
              onChange={e => setCustomApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-mono"
            />
            <div className="flex items-center justify-between pt-2">
              <span className="text-[10px] text-slate-400 font-mono">
                Model: gemini-3.6-flash + Nano Banana
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setApiKeyModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (customApiKey.trim()) {
                      localStorage.setItem('7s_gemini_api_key', customApiKey.trim());
                      localStorage.setItem('grihai_gemini_api_key', customApiKey.trim());
                      showToast({
                        type: 'success',
                        title: 'API Key Saved',
                        message: 'Custom Gemini 3.6 Flash & Nano Banana key active.'
                      });
                    }
                    setApiKeyModalOpen(false);
                  }}
                  className="px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer shadow-md shadow-amber-500/20"
                >
                  Save & Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GrihAIView;
