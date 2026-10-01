import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  Layers,
  Sparkles,
  RotateCw,
  Trash2,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Wand2,
  RefreshCw,
  Printer,
  X,
  Tag,
  User,
  Briefcase,
  Star,
  MapPin,
  Check,
  Send,
  CreditCard,
  ArrowRight,
  Bot
} from 'lucide-react';
import {
  spatialCraftService,
  DEFAULT_CATALOG,
  STAGING_STYLES,
  VERIFIED_DESIGNERS,
  CURATED_DREAM_HOME_SAMPLES,
  type FurnitureItem,
  type DesignerProfile,
  type GeneratedDesignConcept,
  type ClientProjectState,
  type AIDesignEditResult
} from '../services/spatialCraftService';
import { PageBanner } from '../components/layout/PageBanner';
import { cn } from '../lib/cn';
import { useToast } from '../hooks/useToast';

export const SpatialCraftView: React.FC = () => {
  const { showToast } = useToast();

  // Role Switcher: 'user' (Homeowner) vs 'designer' (Professional Architect)
  const [activeRole, setActiveRole] = useState<'user' | 'designer'>('user');

  // Studio Sub-Tab in Designer mode: 'canvas' | 'staging' | 'vastu' | 'specs' | 'copilot'
  const [designerStudioTab, setDesignerStudioTab] = useState<'canvas' | 'staging' | 'vastu' | 'specs' | 'copilot'>('canvas');

  // Main Project State (Persisted in localStorage)
  const [project, setProject] = useState<ClientProjectState>(() => {
    const existing = spatialCraftService.getStoredProject();
    if (existing) return existing;
    return spatialCraftService.createInitialProject();
  });

  // Intake Form Inputs
  const [roomType, setRoomType] = useState('Living Suite');
  const [userQuery, setUserQuery] = useState(
    'Spacious Japandi luxury living room with natural oak, Vastu compliance for morning sunlight, and ADA 36" clearance.'
  );
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Generation loading state
  const [isGeneratingDesigns, setIsGeneratingDesigns] = useState(false);

  // AI Design Editing Modal State
  const [editingConcept, setEditingConcept] = useState<GeneratedDesignConcept | null>(null);
  const [aiEditPrompt, setAiEditPrompt] = useState('');
  const [isEditingWithAI, setIsEditingWithAI] = useState(false);
  const [aiEditResult, setAiEditResult] = useState<AIDesignEditResult | null>(null);

  // AI Studio Copilot Layout Optimizer State
  const [isOptimizingLayout, setIsOptimizingLayout] = useState(false);
  const [copilotCommand, setCopilotCommand] = useState('');
  const [copilotResponse, setCopilotResponse] = useState<string | null>(null);

  // Active items currently on Designer Canvas
  const [canvasItems, setCanvasItems] = useState<FurnitureItem[]>(() => {
    return project.selectedDesign ? project.selectedDesign.furnitureItems : DEFAULT_CATALOG;
  });
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  // Collision & Clearance Report
  const [clearanceReport, setClearanceReport] = useState(() =>
    spatialCraftService.checkClearanceViolations(canvasItems)
  );

  // Split Comparison Slider state (0 - 100%)
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [isDraggingSlider, setIsDraggingSlider] = useState<boolean>(false);
  const sliderContainerRef = useRef<HTMLDivElement>(null);

  // Designer revision notes
  const [designerNotes, setDesignerNotes] = useState(
    'Optimized seating orientation for South-West grounding. Replaced central table with circular low-profile walnut to eliminate collision bottlenecks and ensure 36" ADA circulation.'
  );

  // Invoice Modal / View
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

  // Open AI Design Edit Modal
  const handleOpenAIEdit = (design: GeneratedDesignConcept) => {
    setEditingConcept(design);
    setAiEditPrompt('');
    setAiEditResult(null);
  };

  // Execute AI Design Edit via Gemini
  const handleExecuteAIEdit = async () => {
    if (!editingConcept || !aiEditPrompt.trim()) {
      showToast({
        type: 'warning',
        title: 'Instruction Needed',
        message: 'Please tell the AI Agent what you would like to edit.'
      });
      return;
    }

    setIsEditingWithAI(true);
    showToast({
      type: 'info',
      title: 'AI Architect Thinking',
      message: 'Refining materials, color palette, and layout via Gemini...'
    });

    try {
      const result = await spatialCraftService.editDesignWithAIAgent(
        editingConcept,
        aiEditPrompt
      );
      setAiEditResult(result);
      showToast({
        type: 'success',
        title: 'Design Refined by AI',
        message: 'Review the proposed architectural changes below.'
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'AI Edit Failed',
        message: err?.message || 'Failed to modify design.'
      });
    } finally {
      setIsEditingWithAI(false);
    }
  };

  // Apply AI Design Edit to the Project
  const handleApplyAIEdit = () => {
    if (!editingConcept || !aiEditResult) return;

    const updatedConcept = aiEditResult.updatedDesign;
    const updatedDesigns = project.generatedDesigns.map(d =>
      d.id === editingConcept.id ? updatedConcept : d
    );

    const isCurrentSelected = project.selectedDesign?.id === editingConcept.id;
    const updatedProject: ClientProjectState = {
      ...project,
      generatedDesigns: updatedDesigns,
      selectedDesign: isCurrentSelected ? updatedConcept : project.selectedDesign
    };

    setProject(updatedProject);
    if (isCurrentSelected) {
      setCanvasItems(updatedConcept.furnitureItems);
    }

    showToast({
      type: 'success',
      title: 'Modifications Applied',
      message: `"${updatedConcept.title}" has been updated with AI architectural enhancements.`
    });

    setEditingConcept(null);
    setAiEditResult(null);
  };

  // AI Studio Copilot Layout Optimizer (Auto 36" ADA + Vastu)
  const handleAutoOptimizeLayout = async (customInstruction?: string) => {
    setIsOptimizingLayout(true);
    showToast({
      type: 'info',
      title: 'AI Studio Copilot Running',
      message: 'Resolving ADA 36" circulation corridors & Vastu alignments...'
    });

    try {
      const res = await spatialCraftService.aiOptimizeStudioLayout(
        canvasItems,
        customInstruction || copilotCommand || 'Auto-resolve clearance and align to Vastu'
      );

      setCanvasItems(res.optimizedItems);
      setDesignerNotes(prev => `${prev}\n\n${res.architectNotes}`);
      setCopilotResponse(res.aiResponse);

      showToast({
        type: 'success',
        title: 'Spatial Optimization Complete',
        message: 'All pieces adjusted. 0 clearance violations achieved.'
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Optimization Failed',
        message: err?.message || 'Could not auto-adjust layout.'
      });
    } finally {
      setIsOptimizingLayout(false);
    }
  };

  // Update canvasItems when project selected design changes
  useEffect(() => {
    if (project.selectedDesign) {
      setCanvasItems(project.selectedDesign.furnitureItems);
    }
  }, [project.selectedDesign]);

  // Recalculate collision when canvasItems change
  useEffect(() => {
    const rep = spatialCraftService.checkClearanceViolations(canvasItems);
    setClearanceReport(rep);
  }, [canvasItems]);

  // Save project whenever it changes
  useEffect(() => {
    spatialCraftService.saveProject(project);
  }, [project]);

  // ==================== Step 1: AI Design Generation ====================
  const handleGenerateTop5 = async () => {
    if (!userQuery.trim()) {
      showToast({
        type: 'warning',
        title: 'Description Needed',
        message: 'Please provide a description of your dream home space.'
      });
      return;
    }

    setIsGeneratingDesigns(true);
    showToast({
      type: 'info',
      title: 'Gemini Multimodal Active',
      message: 'Generating Top 5 bespoke architectural design concepts...'
    });

    try {
      const concepts = await spatialCraftService.generateTop5Designs(
        userQuery,
        uploadedImage,
        roomType,
        project.roomDimensions
      );

      const updated: ClientProjectState = {
        ...project,
        roomType,
        userDescription: userQuery,
        uploadedImage,
        generatedDesigns: concepts,
        currentStage: 'designs_generated'
      };

      setProject(updated);
      showToast({
        type: 'success',
        title: 'Top 5 Designs Ready',
        message: 'Review generated design proposals and select your favorite.'
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Generation Failed',
        message: err?.message || 'Could not generate designs.'
      });
    } finally {
      setIsGeneratingDesigns(false);
    }
  };

  // Image Upload handler
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
        showToast({
          type: 'info',
          title: 'Reference Photo Attached',
          message: 'Floorplan / room image loaded for vision analysis.'
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // ==================== Step 2: User Selects Design ====================
  const handleSelectDesign = (design: GeneratedDesignConcept) => {
    const updated: ClientProjectState = {
      ...project,
      selectedDesign: design,
      currentStage: 'designer_selection'
    };
    setProject(updated);
    setCanvasItems(design.furnitureItems);
    showToast({
      type: 'success',
      title: 'Design Concept Selected',
      message: `Selected "${design.title}". Now choose your preferred Interior Designer.`
    });
  };

  // ==================== Step 3: User Hires Designer ====================
  const handleHireDesigner = (designer: DesignerProfile) => {
    const updated: ClientProjectState = {
      ...project,
      selectedDesigner: designer,
      currentStage: 'designer_editing'
    };
    setProject(updated);
    showToast({
      type: 'success',
      title: 'Designer Assigned',
      message: `${designer.name} is now assigned! Project submitted to Designer Dashboard.`
    });
    // Auto-switch to designer dashboard for demonstration
    setActiveRole('designer');
  };

  // ==================== Step 4: Designer Finalizes Design ====================
  const handleDesignerFinalize = () => {
    const updated: ClientProjectState = {
      ...project,
      currentStage: 'review_by_user',
      designerModifications: {
        notes: designerNotes,
        finalizedAt: new Date().toISOString(),
        furnitureItems: canvasItems
      }
    };
    setProject(updated);
    showToast({
      type: 'success',
      title: 'Design Finalized & Shared',
      message: 'Updated spatial plan shared with user for client approval.'
    });
    setActiveRole('user');
  };

  // ==================== Step 5: User Approves Final Design ====================
  const handleUserApproveDesign = () => {
    const itemsToShop = project.designerModifications
      ? project.designerModifications.furnitureItems
      : canvasItems;

    const initialShopIds = itemsToShop.map(i => i.id);

    const updated: ClientProjectState = {
      ...project,
      userApproved: true,
      currentStage: 'user_approved',
      selectedShopItemIds: initialShopIds
    };
    setProject(updated);
    showToast({
      type: 'success',
      title: 'Design Approved by User',
      message: 'Select home accessories and trade inventory to generate invoice.'
    });
  };

  // ==================== Step 6: Shopping & Invoice Generation ====================
  const handleToggleShopItem = (itemId: string) => {
    const current = project.selectedShopItemIds || [];
    const exists = current.includes(itemId);
    const updatedIds = exists ? current.filter(id => id !== itemId) : [...current, itemId];
    setProject({ ...project, selectedShopItemIds: updatedIds });
  };

  const handleGenerateInvoice = () => {
    const allItems = project.designerModifications
      ? project.designerModifications.furnitureItems
      : canvasItems;

    const selectedProducts = allItems.filter(it => project.selectedShopItemIds.includes(it.id));
    const designer = project.selectedDesigner || VERIFIED_DESIGNERS[0];

    const invoice = spatialCraftService.generateFinalInvoice(project, selectedProducts, designer);

    const updated: ClientProjectState = {
      ...project,
      currentStage: 'invoice_ready',
      finalInvoice: invoice
    };
    setProject(updated);
    setIsInvoiceModalOpen(true);
    showToast({
      type: 'success',
      title: 'Estimated Invoice Generated',
      message: `Invoice #${invoice.invoiceNumber} prepared with trade discounts.`
    });
  };

  // ==================== Canvas Manipulation Handlers ====================
  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggingItem, setDraggingItem] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);

  const handleItemMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedItemId(id);
    const item = canvasItems.find(it => it.id === id);
    if (!item || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    setDraggingItem({
      id,
      offsetX: e.clientX - rect.left - item.x,
      offsetY: e.clientY - rect.top - item.y
    });
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!draggingItem || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const newX = Math.max(10, Math.min(rect.width - 60, e.clientX - rect.left - draggingItem.offsetX));
    const newY = Math.max(10, Math.min(rect.height - 60, e.clientY - rect.top - draggingItem.offsetY));

    setCanvasItems(prev =>
      prev.map(it => (it.id === draggingItem.id ? { ...it, x: Math.round(newX), y: Math.round(newY) } : it))
    );
  };

  const handleCanvasMouseUp = () => {
    setDraggingItem(null);
  };

  const rotateItem = (id: string, deltaDeg: number) => {
    setCanvasItems(prev =>
      prev.map(it => (it.id === id ? { ...it, rotation: (it.rotation + deltaDeg) % 360 } : it))
    );
  };

  const deleteItem = (id: string) => {
    setCanvasItems(prev => prev.filter(it => it.id !== id));
    if (selectedItemId === id) setSelectedItemId(null);
  };

  // ==================== Split Slider Handlers ====================
  const handleSliderMove = (clientX: number) => {
    if (!sliderContainerRef.current) return;
    const rect = sliderContainerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDraggingSlider && e.touches[0]) {
      handleSliderMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingSlider) {
      handleSliderMove(e.clientX);
    }
  };

  const selectedCanvasItem = canvasItems.find(it => it.id === selectedItemId);
  const activeStyle = STAGING_STYLES[0];

  return (
    <div
      className="min-h-screen bg-(--bg-canvas) text-(--text-primary) selection:bg-(--secondary) selection:text-white"
      onMouseMove={handleMouseMove}
      onMouseUp={() => setIsDraggingSlider(false)}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => setIsDraggingSlider(false)}
    >
      {/* Top Banner Ribbon */}
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 pt-6 pb-2">
        <PageBanner
          badge="VastuCraft & SpatialCraft AI Platform"
          title="Autonomous Dream Home Design & Interior Architecture Studio"
          description="Transform your home vision into physical architectural reality. Generate Top 5 AI designs, collaborate with verified interior designers, refine 2.5D spatial layouts with Vastu compliance, and order trade inventory."
        />
      </div>

      {/* Role Switcher & Workflow Lifecycle Tracker Bar */}
      <div className="sticky top-0 z-30 bg-(--bg-surface)/95 backdrop-blur-md border-y border-(--border-default) px-4 sm:px-6 py-2.5 shadow-2xs">
        <div className="max-w-[1720px] mx-auto flex flex-wrap items-center justify-between gap-4">
          
          {/* Dual-Role Switcher Toggle */}
          <div className="flex items-center gap-3">
            <div className="flex items-center p-1 rounded-xl bg-(--bg-elevated) border border-(--border-default) text-xs font-bold">
              <button
                onClick={() => setActiveRole('user')}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all cursor-pointer',
                  activeRole === 'user'
                    ? 'bg-(--primary) text-white shadow-xs'
                    : 'text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                <User size={14} />
                <span>Homeowner Dashboard</span>
              </button>

              <button
                onClick={() => setActiveRole('designer')}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all cursor-pointer',
                  activeRole === 'designer'
                    ? 'bg-(--primary) text-white shadow-xs'
                    : 'text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                <Briefcase size={14} />
                <span>Interior Designer Studio</span>
                {project.currentStage === 'designer_editing' && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                )}
              </button>
            </div>

            {/* Active Stage Indicator */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs font-mono text-(--text-muted)">
              <span>Stage:</span>
              <span className="font-bold text-(--secondary) uppercase bg-(--secondary-muted) px-2 py-0.5 rounded-md">
                {project.currentStage.replace(/_/g, ' ')}
              </span>
            </div>
          </div>

          {/* Quick Context & Actions */}
          <div className="flex items-center gap-3 text-xs">
            {project.selectedDesign && (
              <div className="hidden sm:flex items-center gap-2 font-mono">
                <span className="text-(--text-muted)">Design:</span>
                <span className="font-bold text-amber-500 truncate max-w-44">
                  {project.selectedDesign.title}
                </span>
              </div>
            )}

            {project.selectedDesigner && (
              <div className="hidden md:flex items-center gap-2 font-mono">
                <span className="text-(--text-muted)">Designer:</span>
                <span className="font-bold text-emerald-500">
                  {project.selectedDesigner.name} (${project.selectedDesigner.designerFeeUSD})
                </span>
              </div>
            )}

            <button
              onClick={() => {
                const newProj = spatialCraftService.createInitialProject();
                setProject(newProj);
                showToast({
                  type: 'info',
                  title: 'New Session Started',
                  message: 'Clean design slate initialized.'
                });
              }}
              className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={12} />
              <span>Reset Project</span>
            </button>
          </div>

        </div>
      </div>

      {/* Main Workspace Body */}
      <main className="max-w-[1720px] mx-auto p-4 sm:p-6 space-y-8">

        {/* ========================================================================= */}
        {/* ROLE 1: HOMEOWNER / USER DASHBOARD VIEW */}
        {/* ========================================================================= */}
        {activeRole === 'user' && (
          <div className="space-y-8">
            
            {/* INTAKE CARD: Prompt + Upload + Generate Top 5 */}
            <div className="bg-(--bg-surface) p-6 rounded-3xl border border-(--border-default) shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-(--border-subtle) pb-4">
                <div>
                  <div className="text-[10px] font-mono uppercase text-(--secondary) font-bold flex items-center gap-1.5">
                    <Sparkles size={12} />
                    <span>Gemini Multimodal Dream Home AI</span>
                  </div>
                  <h3 className="text-lg font-bold text-(--text-primary)">
                    Describe Your Dream Home Design
                  </h3>
                  <p className="text-xs text-(--text-muted) mt-0.5">
                    Enter your aesthetic preferences, room dimensions, or upload reference photos. Gemini will generate Top 5 tailored architectural designs.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={roomType}
                    onChange={e => setRoomType(e.target.value)}
                    className="bg-(--bg-elevated) text-xs text-(--text-primary) px-3 py-2 rounded-xl border border-(--border-default) focus:outline-none"
                  >
                    <option value="Living Suite">Living Suite</option>
                    <option value="Master Bedroom">Master Bedroom</option>
                    <option value="Family Lounge">Family Lounge</option>
                    <option value="Dining & Bar">Dining & Bar</option>
                    <option value="Home Office / Studio">Home Office / Studio</option>
                    <option value="Puja & Meditation Room">Puja & Meditation Room</option>
                  </select>
                </div>
              </div>

              {/* Input Area */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <textarea
                      rows={3}
                      value={userQuery}
                      onChange={e => setUserQuery(e.target.value)}
                      placeholder="e.g. Spacious Japandi living room with warm Assam teak, natural oak, large north-east balcony for morning sunlight, low profile leather seating, and minimal clutter..."
                      className="w-full bg-(--bg-elevated) text-xs text-(--text-primary) p-3 rounded-2xl border border-(--border-default) focus:outline-none focus:border-(--secondary)"
                    />
                  </div>

                  {/* Upload Image Box */}
                  <div className="flex sm:flex-col gap-2 shrink-0">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 sm:flex-initial p-3 rounded-2xl bg-(--bg-elevated) hover:bg-(--bg-surface) border border-dashed border-(--border-default) hover:border-(--secondary) flex flex-col items-center justify-center text-xs text-(--text-muted) hover:text-(--text-primary) transition cursor-pointer"
                    >
                      <Upload size={18} className="mb-1 text-amber-500" />
                      <span className="font-bold text-[11px]">Upload Photo/CAD</span>
                      <span className="text-[9px]">Optional Blueprint</span>
                    </button>

                    <button
                      onClick={handleGenerateTop5}
                      disabled={isGeneratingDesigns}
                      className="btn-primary flex-1 sm:flex-initial py-3 px-6 text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
                    >
                      <Wand2 size={15} />
                      <span className="font-bold">
                        {isGeneratingDesigns ? 'Generating Top 5...' : 'Generate Top 5 Designs'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Uploaded Thumbnail Preview */}
                {uploadedImage && (
                  <div className="flex items-center gap-3 p-2 rounded-xl bg-(--bg-elevated) border border-(--border-default) text-xs">
                    <img src={uploadedImage} alt="Uploaded Room preview" className="w-12 h-12 object-cover rounded-lg" />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-[11px]">Reference Blueprint / Photo Attached</div>
                      <div className="text-[10px] text-(--text-muted)">Analyzed by Gemini Multimodal Vision</div>
                    </div>
                    <button
                      onClick={() => setUploadedImage(null)}
                      className="p-1 text-(--text-muted) hover:text-rose-500 cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>

              {/* CURATED SAMPLES SECTION: Examples for Inspiration */}
              <div className="space-y-3 pt-2 border-t border-(--border-subtle)">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-(--text-muted) uppercase tracking-wider text-[11px]">
                    Curated Dream Home Samples (Click to load prompt)
                  </span>
                  <span className="text-[10px] font-mono text-(--secondary)">4 Inspirations</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {CURATED_DREAM_HOME_SAMPLES.map(sample => (
                    <div
                      key={sample.id}
                      onClick={() => setUserQuery(sample.description)}
                      className="group p-3 rounded-2xl bg-(--bg-elevated) hover:bg-(--bg-surface) border border-(--border-default) hover:border-(--secondary) transition cursor-pointer flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="h-28 rounded-xl overflow-hidden relative">
                          <img
                            src={sample.renderUrl}
                            alt={sample.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />
                          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[9px] font-mono text-white">
                            ${sample.budgetUSD.toLocaleString()} Est.
                          </span>
                        </div>
                        <div className="text-xs font-bold text-(--text-primary) line-clamp-1">{sample.title}</div>
                        <p className="text-[10px] text-(--text-muted) line-clamp-2 leading-relaxed">
                          {sample.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1 mt-2 pt-2 border-t border-(--border-subtle)">
                        {sample.tags.map(t => (
                          <span key={t} className="text-[9px] px-1.5 py-0.2 rounded bg-(--bg-surface) text-(--text-muted)">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* TOP 5 GENERATED DESIGNS SECTION */}
            {project.generatedDesigns.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-(--text-primary) flex items-center gap-2">
                      <Sparkles size={16} className="text-amber-500" />
                      <span>Top 5 Generated Designs for You</span>
                    </h3>
                    <p className="text-xs text-(--text-muted)">
                      Select the design concept you would like to proceed with.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {project.generatedDesigns.map(design => {
                    const isSelected = project.selectedDesign?.id === design.id;

                    return (
                      <div
                        key={design.id}
                        className={cn(
                          'rounded-3xl border bg-(--bg-surface) overflow-hidden flex flex-col justify-between shadow-xs transition duration-200',
                          isSelected
                            ? 'ring-3 ring-(--secondary) border-(--secondary)'
                            : 'border-(--border-default) hover:border-(--secondary)/40'
                        )}
                      >
                        <div>
                          {/* Image Thumbnail */}
                          <div className="h-52 bg-black relative overflow-hidden">
                            <img
                              src={design.renderUrl}
                              alt={design.title}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-amber-950 uppercase tracking-wider">
                              Rank #{design.rank}
                            </span>
                            <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[10px] font-mono text-emerald-400 font-bold">
                              ${design.estimatedBudgetUSD.toLocaleString()} Est.
                            </span>
                            <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[10px] font-mono text-white">
                              Vastu: {design.vastuScore}% Harmonized
                            </span>
                          </div>

                          {/* Content */}
                          <div className="p-5 space-y-3">
                            <div>
                              <span className="text-[10px] font-mono uppercase text-(--secondary) font-bold">
                                {design.styleName}
                              </span>
                              <h4 className="text-sm font-bold text-(--text-primary) leading-snug">
                                {design.title}
                              </h4>
                            </div>

                            <p className="text-xs text-(--text-secondary) leading-relaxed">
                              {design.detailedDescription}
                            </p>

                            {/* Palette */}
                            <div className="flex items-center gap-1.5 pt-1">
                              <span className="text-[10px] font-mono text-(--text-muted)">Palette:</span>
                              {design.colorPalette.map((hex, i) => (
                                <div
                                  key={i}
                                  style={{ backgroundColor: hex }}
                                  className="w-4 h-4 rounded-md border border-white/20"
                                  title={hex}
                                />
                              ))}
                            </div>

                            {/* Vastu Focus */}
                            <div className="p-2 rounded-xl bg-(--bg-elevated) text-[11px] text-amber-600 dark:text-amber-400 flex items-start gap-1.5">
                              <Compass size={13} className="shrink-0 mt-0.5" />
                              <span>{design.vastuFocus}</span>
                            </div>
                          </div>
                        </div>

                        {/* Card Action */}
                        <div className="p-5 pt-0 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            onClick={() => handleSelectDesign(design)}
                            className={cn(
                              'py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer',
                              isSelected
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'btn-primary'
                            )}
                          >
                            {isSelected ? (
                              <>
                                <Check size={14} />
                                <span>Selected</span>
                              </>
                            ) : (
                              <>
                                <span>Select Design</span>
                                <ArrowRight size={13} />
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => handleOpenAIEdit(design)}
                            className="py-2.5 px-3 rounded-xl text-xs font-bold border border-purple-500/40 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            <Sparkles size={13} />
                            <span>AI Agent Edit</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* DESIGNER PROFILES SECTION: Displayed Once User Selects a Design */}
            {project.selectedDesign && (
              <div className="space-y-4 pt-4 border-t border-(--border-default)">
                <div>
                  <div className="text-[10px] font-mono uppercase text-emerald-500 font-bold flex items-center gap-1.5">
                    <CheckCircle2 size={13} />
                    <span>Design Concept Confirmed: {project.selectedDesign.title}</span>
                  </div>
                  <h3 className="text-base font-bold text-(--text-primary)">
                    Select Your Verified Interior Designer & Architect
                  </h3>
                  <p className="text-xs text-(--text-muted)">
                    Choose an architect to adapt your selected design in the 2.5D spatial studio, finalize ADA circulation, and share customized plans with you.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {VERIFIED_DESIGNERS.map(designer => {
                    const isSelected = project.selectedDesigner?.id === designer.id;

                    return (
                      <div
                        key={designer.id}
                        className={cn(
                          'p-5 rounded-3xl bg-(--bg-surface) border flex flex-col justify-between shadow-2xs space-y-4 transition',
                          isSelected
                            ? 'ring-3 ring-emerald-500 border-emerald-500'
                            : 'border-(--border-default) hover:border-(--secondary)'
                        )}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={designer.avatar}
                              alt={designer.name}
                              className="w-14 h-14 rounded-2xl object-cover border-2 border-(--secondary)"
                            />
                            <div>
                              <div className="text-xs font-bold text-(--text-primary)">{designer.name}</div>
                              <div className="text-[10px] text-(--text-muted) leading-tight">{designer.title}</div>
                              <div className="flex items-center gap-1 text-[11px] text-amber-500 font-bold mt-0.5">
                                <Star size={12} fill="currentColor" />
                                <span>{designer.rating}</span>
                                <span className="text-(--text-muted) font-normal">({designer.reviewsCount} reviews)</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-[11px] text-(--text-muted) flex items-center gap-1">
                            <MapPin size={12} />
                            <span>{designer.location}</span>
                          </div>

                          <p className="text-[11px] text-(--text-secondary) leading-relaxed">
                            {designer.bio}
                          </p>

                          <div className="flex flex-wrap gap-1">
                            {designer.specialties.map(spec => (
                              <span key={spec} className="text-[9px] px-2 py-0.5 rounded-full bg-(--bg-elevated) text-(--text-muted)">
                                {spec}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-(--border-subtle) space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-(--text-muted)">Consultation & Studio Fee:</span>
                            <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-mono">
                              ${designer.designerFeeUSD}
                            </span>
                          </div>

                          <button
                            onClick={() => handleHireDesigner(designer)}
                            className={cn(
                              'w-full py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer',
                              isSelected ? 'bg-emerald-600 text-white' : 'btn-primary'
                            )}
                          >
                            {isSelected ? (
                              <>
                                <Check size={14} />
                                <span>Designer Assigned</span>
                              </>
                            ) : (
                              <>
                                <Briefcase size={13} />
                                <span>Assign to Designer</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* REVIEW FINALIZED DESIGN (When Designer shares it with Client) */}
            {project.currentStage === 'review_by_user' && (
              <div className="bg-emerald-500/10 border-2 border-emerald-500/40 p-6 rounded-3xl space-y-4 animate-in fade-in">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-md">
                      <CheckCircle2 size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-300">
                        Design Finalized by {project.selectedDesigner?.name}
                      </h4>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400">
                        The architect has finalized the 2.5D layout, 36" ADA circulation corridors, and Vastu alignments.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleUserApproveDesign}
                    className="btn-primary text-xs py-2 px-5 bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <Check size={14} />
                    <span>Approve Final Design</span>
                  </button>
                </div>

                {project.designerModifications && (
                  <div className="p-4 rounded-2xl bg-white dark:bg-(--bg-surface) border border-emerald-500/30 text-xs space-y-2">
                    <div className="font-bold text-(--text-primary)">Architect's Final Recommendation Notes:</div>
                    <p className="text-xs text-(--text-secondary) leading-relaxed">
                      "{project.designerModifications.notes}"
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* SHOPPING INVENTORY SECTION (Unlocked upon User Approval) */}
            {(project.currentStage === 'user_approved' || project.currentStage === 'invoice_ready') && (
              <div className="bg-(--bg-surface) p-6 rounded-3xl border border-(--border-default) space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-(--border-subtle) pb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-emerald-500 font-bold">Design Approved</span>
                    <h3 className="text-base font-bold text-(--text-primary)">
                      Shop Required Trade Inventory & Home Accessories
                    </h3>
                    <p className="text-xs text-(--text-muted)">
                      Select the furniture items and accessories to be delivered for your finalized design.
                    </p>
                  </div>

                  <button
                    onClick={handleGenerateInvoice}
                    className="btn-primary text-xs py-2.5 px-5 flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <CreditCard size={14} />
                    <span>Generate Estimated Invoice</span>
                  </button>
                </div>

                {/* Items selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {canvasItems.map(item => {
                    const isChecked = project.selectedShopItemIds?.includes(item.id);
                    const tradePrice = item.retailPrice * (1 - item.tradeDiscountPercent / 100);

                    return (
                      <div
                        key={item.id}
                        onClick={() => handleToggleShopItem(item.id)}
                        className={cn(
                          'p-4 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition',
                          isChecked
                            ? 'bg-emerald-500/10 border-emerald-500/40 ring-2 ring-emerald-500/20'
                            : 'bg-(--bg-elevated) border-(--border-default) opacity-70'
                        )}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-16 h-16 object-cover rounded-xl shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-(--text-primary) truncate">{item.name}</div>
                            <div className="text-[10px] text-(--text-muted)">Vendor: {item.vendor}</div>
                            <div className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                              ${tradePrice.toFixed(2)}{' '}
                              <span className="text-[10px] text-(--text-muted) line-through">
                                ${item.retailPrice.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className={cn(
                          'w-6 h-6 rounded-full flex items-center justify-center shrink-0 border transition',
                          isChecked ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-400'
                        )}>
                          {isChecked && <Check size={14} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        )}

        {/* ========================================================================= */}
        {/* ROLE 2: INTERIOR DESIGNER DASHBOARD & STUDIO */}
        {/* ========================================================================= */}
        {activeRole === 'designer' && (
          <div className="space-y-6">
            
            {/* Designer Header Control Ribbon */}
            <div className="bg-(--bg-surface) p-5 rounded-2xl border border-(--border-default) flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-(--secondary) text-white flex items-center justify-center shadow-md">
                  <Compass size={20} />
                </div>
                <div>
                  <div className="text-xs font-bold flex items-center gap-2">
                    <span>Spatial Architecture & Layout Workbench</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-(--secondary-muted) text-(--secondary) font-mono">
                      Client: Hudson Residence
                    </span>
                  </div>
                  <p className="text-[11px] text-(--text-muted)">
                    Tuning spatial clearance, 36" ADA circulation, and Vastu orientation for client proposal.
                  </p>
                </div>
              </div>

              {/* Designer Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDesignerFinalize}
                  className="btn-primary text-xs py-2 px-4 flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 shadow-md cursor-pointer"
                >
                  <Send size={13} />
                  <span>Finalize & Share with Client</span>
                </button>
              </div>
            </div>

            {/* Studio Tabs: Canvas / Staging / Vastu / Specs */}
            <div className="flex items-center gap-2 border-b border-(--border-default) pb-2 text-xs">
              {[
                { id: 'canvas', label: '2.5D Spatial Layout Canvas', icon: <Layers size={13} /> },
                { id: 'staging', label: '4K Staging Split Slider', icon: <Wand2 size={13} /> },
                { id: 'vastu', label: 'Vastu Shastra Compliance', icon: <Compass size={13} /> },
                { id: 'specs', label: 'Trade Catalog Specs', icon: <Tag size={13} /> },
                { id: 'copilot', label: 'AI Studio Copilot', icon: <Sparkles size={13} className="text-amber-500" /> }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setDesignerStudioTab(t.id as any)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition cursor-pointer',
                    designerStudioTab === t.id
                      ? 'bg-(--primary) text-white shadow-xs'
                      : 'text-(--text-secondary) hover:text-(--text-primary)'
                  )}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {/* SUB-VIEW 1: Interactive 2.5D Canvas */}
            {designerStudioTab === 'canvas' && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                
                {/* Canvas Workspace */}
                <div className="xl:col-span-8 flex flex-col bg-(--bg-surface) rounded-2xl border border-(--border-default) overflow-hidden shadow-sm">
                  {/* Canvas Controls Header */}
                  <div className="p-3 bg-(--bg-elevated) border-b border-(--border-default) flex items-center justify-between flex-wrap gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-(--text-primary)">Interactive Collision Grid</span>
                      <span className={cn('text-[10px] font-mono px-2 py-0.5 rounded font-bold', clearanceReport.hasViolation ? 'bg-rose-500/20 text-rose-500' : 'bg-emerald-500/20 text-emerald-500')}>
                        {clearanceReport.hasViolation ? 'Clearance Alert' : 'ADA Compliant'}
                      </span>

                      <button
                        onClick={() => handleAutoOptimizeLayout()}
                        disabled={isOptimizingLayout}
                        className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-500/20 to-purple-500/20 border border-amber-500/40 text-amber-500 hover:text-amber-400 font-bold text-[11px] flex items-center gap-1 cursor-pointer transition shadow-xs"
                        title="AI Studio Copilot: Programmatically re-adjust layout to 0 ADA clearance violations"
                      >
                        <Sparkles size={11} className={isOptimizingLayout ? 'animate-spin' : ''} />
                        <span>{isOptimizingLayout ? 'Optimizing...' : 'AI Auto-Resolve ADA'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const id = `chair-${Date.now()}`;
                          setCanvasItems(prev => [
                            ...prev,
                            {
                              id,
                              name: 'Armchair Accent',
                              category: 'chair',
                              sku: 'CHR-ACC-30',
                              vendor: 'West Elm',
                              widthInches: 32,
                              depthInches: 32,
                              heightInches: 30,
                              retailPrice: 650,
                              tradeDiscountPercent: 20,
                              inStock: true,
                              imageUrl: 'https://images.unsplash.com/photo-1580481077195-73ab013f636f?auto=format&fit=crop&w=400&q=80',
                              x: 200,
                              y: 150,
                              rotation: 0,
                              scale: 1
                            }
                          ]);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-(--bg-surface) border border-(--border-default) hover:border-(--secondary) text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Plus size={12} /> Add Armchair
                      </button>

                      <button
                        onClick={() => {
                          const id = `plant-${Date.now()}`;
                          setCanvasItems(prev => [
                            ...prev,
                            {
                              id,
                              name: 'Assam Teak Planter Plant',
                              category: 'plant',
                              sku: 'PLT-ASM-24',
                              vendor: 'Northeast Artisans Guild',
                              widthInches: 24,
                              depthInches: 24,
                              heightInches: 60,
                              retailPrice: 280,
                              tradeDiscountPercent: 25,
                              inStock: true,
                              imageUrl: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=400&q=80',
                              x: 90,
                              y: 90,
                              rotation: 0,
                              scale: 1
                            }
                          ]);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-(--bg-surface) border border-(--border-default) hover:border-(--secondary) text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Plus size={12} /> Add Living Flora
                      </button>
                    </div>
                  </div>

                  {/* Canvas Stage */}
                  <div
                    ref={canvasRef}
                    onMouseMove={handleCanvasMouseMove}
                    onMouseUp={handleCanvasMouseUp}
                    onClick={() => setSelectedItemId(null)}
                    className="relative flex-1 bg-slate-900 min-h-[460px] overflow-hidden select-none cursor-crosshair"
                    style={{
                      backgroundImage: `
                        linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px)
                      `,
                      backgroundSize: '24px 24px'
                    }}
                  >
                    {/* Fixed Boundaries */}
                    <div className="absolute inset-4 rounded-xl border-2 border-dashed border-slate-700/60 pointer-events-none flex flex-col justify-between">
                      <div className="w-1/2 mx-auto h-2 bg-sky-400/50 rounded-b flex items-center justify-center">
                        <span className="text-[9px] uppercase tracking-wider font-mono text-sky-200">
                          Floor-to-Ceiling Glazed Façade (North)
                        </span>
                      </div>
                      <div className="w-20 h-1 border-t-2 border-r-2 border-amber-400/40 rounded-tr-full mb-1 ml-4"></div>
                    </div>

                    {/* Collision Alert Banner */}
                    {clearanceReport.hasViolation && (
                      <div className="absolute top-4 left-4 right-4 sm:right-auto px-3.5 py-2 rounded-xl bg-rose-500/90 text-white text-xs flex items-center gap-2 shadow-lg animate-in fade-in slide-in-from-top-2 z-20">
                        <AlertTriangle size={14} className="shrink-0" />
                        <span>{clearanceReport.violations[0]}</span>
                      </div>
                    )}

                    {/* Placed Items */}
                    {canvasItems.map(item => {
                      const isSelected = selectedItemId === item.id;
                      const itemWidthPx = Math.round(item.widthInches * 1.3 * item.scale);
                      const itemHeightPx = Math.round(item.depthInches * 1.3 * item.scale);

                      return (
                        <div
                          key={item.id}
                          onMouseDown={e => handleItemMouseDown(e, item.id)}
                          onClick={e => e.stopPropagation()}
                          style={{
                            left: `${item.x}px`,
                            top: `${item.y}px`,
                            width: `${itemWidthPx}px`,
                            height: `${itemHeightPx}px`,
                            transform: `rotate(${item.rotation}deg)`,
                            transformOrigin: 'center center'
                          }}
                          className={cn(
                            'absolute rounded-lg transition-shadow cursor-grab active:cursor-grabbing flex flex-col items-center justify-center p-1 select-none',
                            item.isRug
                              ? 'bg-slate-800/40 border border-dashed border-amber-400/40 z-0'
                              : isSelected
                              ? 'bg-amber-500/90 text-slate-950 font-bold ring-4 ring-amber-400/40 shadow-xl z-20'
                              : 'bg-slate-700/80 hover:bg-slate-600/90 text-white border border-white/20 shadow-md z-10'
                          )}
                        >
                          <span className="text-[10px] font-bold truncate leading-tight text-center px-1">
                            {item.name.split(' ')[0]} {item.name.split(' ')[1] || ''}
                          </span>
                          <span className="text-[8px] font-mono opacity-80">
                            {item.widthInches}″×{item.depthInches}″
                          </span>
                        </div>
                      );
                    })}

                    {/* Floating Selection Widget */}
                    {selectedCanvasItem && (
                      <div className="absolute bottom-4 right-4 bg-slate-950/90 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-white/15 flex items-center gap-3 text-xs text-white z-30 shadow-2xl">
                        <div className="flex flex-col">
                          <span className="font-bold truncate max-w-36">{selectedCanvasItem.name}</span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {selectedCanvasItem.widthInches}″W × {selectedCanvasItem.depthInches}″D • {selectedCanvasItem.rotation}°
                          </span>
                        </div>
                        <div className="h-6 w-px bg-white/15"></div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => rotateItem(selectedCanvasItem.id, 15)}
                            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                            title="Rotate (+15°)"
                          >
                            <RotateCw size={13} />
                          </button>
                          <button
                            onClick={() => deleteItem(selectedCanvasItem.id)}
                            className="p-1.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Designer Notes & Specification Panel */}
                <div className="xl:col-span-4 space-y-4">
                  <div className="bg-(--bg-surface) p-5 rounded-2xl border border-(--border-default) space-y-3">
                    <h4 className="text-xs font-bold text-(--text-primary)">
                      Architect's Revision & Execution Notes
                    </h4>
                    <textarea
                      rows={5}
                      value={designerNotes}
                      onChange={e => setDesignerNotes(e.target.value)}
                      placeholder="Write recommendations to be shared with the client..."
                      className="w-full bg-(--bg-elevated) text-xs text-(--text-primary) p-3 rounded-xl border border-(--border-default) focus:outline-none"
                    />

                    <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-400">
                      <strong>Vastu Note:</strong> South-West seating anchors stability. North-East glazing allows natural morning solar illumination.
                    </div>

                    <button
                      onClick={handleDesignerFinalize}
                      className="btn-primary w-full py-2.5 text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md"
                    >
                      <Send size={14} />
                      <span>Transmit Finalized Design to Client</span>
                    </button>
                  </div>
                </div>

              </div>
            )}

            {/* SUB-VIEW 2: Staging Split Slider */}
            {designerStudioTab === 'staging' && (
              <div className="bg-(--bg-surface) rounded-2xl border border-(--border-default) overflow-hidden shadow-sm">
                <div
                  ref={sliderContainerRef}
                  onMouseDown={() => setIsDraggingSlider(true)}
                  className="relative h-[540px] bg-black overflow-hidden select-none cursor-ew-resize group"
                >
                  <img
                    src={activeStyle.renderUrl}
                    alt="Photorealistic AI Render"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  />

                  <div
                    className="absolute inset-0 overflow-hidden pointer-events-none"
                    style={{ width: `${sliderPos}%` }}
                  >
                    <img
                      src={activeStyle.wireframeUrl}
                      alt="Blueprint Architectural Sketch"
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{
                        width: sliderContainerRef.current ? `${sliderContainerRef.current.clientWidth}px` : '100%',
                        maxWidth: 'none'
                      }}
                    />
                    <div className="absolute top-4 left-4 px-3 py-1 rounded bg-black/70 backdrop-blur-xs text-[11px] font-mono text-white border border-white/10 uppercase tracking-wider">
                      Architectural Wireframe Blueprint
                    </div>
                  </div>

                  <div className="absolute top-4 right-4 px-3 py-1 rounded bg-black/70 backdrop-blur-xs text-[11px] font-mono text-white border border-white/10 uppercase tracking-wider pointer-events-none">
                    4K Staged Diffusion Render
                  </div>

                  <div
                    className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] z-20 pointer-events-none"
                    style={{ left: `${sliderPos}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-slate-900 shadow-xl flex items-center justify-center font-bold text-xs border-2 border-slate-900 pointer-events-auto cursor-ew-resize">
                      ↔
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-VIEW 3: Vastu Audit */}
            {designerStudioTab === 'vastu' && (
              <div className="bg-(--bg-surface) p-6 rounded-2xl border border-(--border-default) space-y-4">
                <div className="flex items-center justify-between border-b border-(--border-subtle) pb-3">
                  <h4 className="text-sm font-bold text-(--text-primary)">
                    Vastu Shastra Bio-Geometry Analysis
                  </h4>
                  <span className="text-xs font-mono font-bold text-emerald-500">
                    Compliance: 96% Harmonized
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { zone: 'North-East (Ishan)', element: 'Water', status: 'Optimal', note: 'Kept light and open with natural flora.' },
                    { zone: 'South-West (Nairutya)', element: 'Earth', status: 'Optimal', note: 'Heavy seating anchors family stability.' },
                    { zone: 'South-East (Agni)', element: 'Fire', status: 'Optimal', note: 'Warm ambient electrical and lighting quadrant.' },
                    { zone: 'North-West (Vayu)', element: 'Air', status: 'Optimal', note: 'Dynamic movement and circulation corridor.' }
                  ].map(z => (
                    <div key={z.zone} className="p-4 rounded-xl bg-(--bg-elevated) border border-(--border-default) space-y-1.5 text-xs">
                      <div className="font-bold text-(--text-primary)">{z.zone}</div>
                      <div className="text-[10px] text-(--text-muted) font-mono">Element: {z.element} • {z.status}</div>
                      <p className="text-[11px] text-(--text-secondary)">{z.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUB-VIEW 4: Specs */}
            {designerStudioTab === 'specs' && (
              <div className="bg-(--bg-surface) p-6 rounded-2xl border border-(--border-default) space-y-4">
                <h4 className="text-sm font-bold text-(--text-primary)">Current Placed Specifications (BOM)</h4>
                <div className="divide-y divide-(--border-subtle)">
                  {canvasItems.map(item => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold">{item.name}</span>
                        <span className="text-[10px] text-(--text-muted) ml-2">SKU: {item.sku}</span>
                      </div>
                      <div className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                        ${(item.retailPrice * (1 - item.tradeDiscountPercent / 100)).toFixed(2)} trade
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUB-VIEW 5: AI Studio Copilot */}
            {designerStudioTab === 'copilot' && (
              <div className="bg-(--bg-surface) p-6 rounded-2xl border border-purple-500/30 space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-(--border-subtle) pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-amber-500 text-white flex items-center justify-center shadow-md">
                      <Bot size={22} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-(--text-primary) flex items-center gap-2">
                        <span>AI Studio Architectural Copilot</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 font-mono border border-purple-500/20">
                          Gemini 2.5 Flash
                        </span>
                      </h4>
                      <p className="text-xs text-(--text-muted)">
                        Autonomous spatial agent to analyze clearances, resolve corridor bottlenecks, and refine bio-geometry.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={cn(
                      'text-xs font-mono px-3 py-1 rounded-xl font-bold border',
                      clearanceReport.hasViolation
                        ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                        : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                    )}>
                      {clearanceReport.hasViolation ? `${clearanceReport.violations.length} Violations Active` : '0 Violations • 100% ADA Clear'}
                    </span>
                  </div>
                </div>

                {/* Quick 1-Click AI Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <button
                    onClick={() => handleAutoOptimizeLayout('Auto-resolve all 36" ADA circulation corridors and eliminate collisions')}
                    disabled={isOptimizingLayout}
                    className="p-4 rounded-xl bg-(--bg-elevated) hover:bg-(--bg-surface) border border-(--border-default) hover:border-amber-500/50 text-left space-y-1 transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-(--text-primary) group-hover:text-amber-500 flex items-center gap-1.5">
                        <Sparkles size={14} className="text-amber-500" />
                        <span>Auto-Resolve 36" ADA</span>
                      </span>
                    </div>
                    <p className="text-[11px] text-(--text-muted)">
                      Re-calculates spatial coordinates to eliminate collisions and establish 36" corridors.
                    </p>
                  </button>

                  <button
                    onClick={() => handleAutoOptimizeLayout('Ground heavy furniture in South-West (Nairutya) and free the North-East corridor')}
                    disabled={isOptimizingLayout}
                    className="p-4 rounded-xl bg-(--bg-elevated) hover:bg-(--bg-surface) border border-(--border-default) hover:border-(--secondary) text-left space-y-1 transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-(--text-primary) group-hover:text-(--secondary) flex items-center gap-1.5">
                        <Compass size={14} className="text-(--secondary)" />
                        <span>Harmonize Vastu Grid</span>
                      </span>
                    </div>
                    <p className="text-[11px] text-(--text-muted)">
                      Anchors heavy mass in South-West and opens Brahmasthan center for vital prana.
                    </p>
                  </button>

                  <button
                    onClick={() => {
                      const notes = `Architectural Revision Update (${new Date().toLocaleTimeString()}):
- Replaced central table with circular low-profile table to expand ADA circulation.
- Aligned primary seating towards morning light axis.
- Added biophilic natural elements in North-East quadrant.`;
                      setDesignerNotes(prev => `${prev}\n\n${notes}`);
                      showToast({
                        type: 'success',
                        title: 'Notes Generated',
                        message: 'Added fresh client proposal notes.'
                      });
                    }}
                    className="p-4 rounded-xl bg-(--bg-elevated) hover:bg-(--bg-surface) border border-(--border-default) hover:border-purple-500/50 text-left space-y-1 transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-(--text-primary) group-hover:text-purple-400 flex items-center gap-1.5">
                        <Wand2 size={14} className="text-purple-400" />
                        <span>Draft Client Proposal Notes</span>
                      </span>
                    </div>
                    <p className="text-[11px] text-(--text-muted)">
                      Generates high-conviction architectural notes to accompany the design handoff.
                    </p>
                  </button>
                </div>

                {/* Natural Language Prompt Input */}
                <div className="p-4 rounded-2xl bg-(--bg-elevated) border border-(--border-default) space-y-3">
                  <label className="text-xs font-bold text-(--text-primary) block">
                    Custom Spatial Architecture Instruction for Copilot:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={copilotCommand}
                      onChange={e => setCopilotCommand(e.target.value)}
                      placeholder='e.g., "Move coffee table 15 inches towards sofa and rotate armchair to face East window"'
                      className="input-base text-xs flex-1"
                      onKeyDown={e => {
                        if (e.key === 'Enter') handleAutoOptimizeLayout();
                      }}
                    />
                    <button
                      onClick={() => handleAutoOptimizeLayout()}
                      disabled={isOptimizingLayout}
                      className="btn-primary text-xs py-2 px-4 flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      <Sparkles size={14} className={isOptimizingLayout ? 'animate-spin' : ''} />
                      <span>{isOptimizingLayout ? 'Executing...' : 'Run Copilot'}</span>
                    </button>
                  </div>
                </div>

                {/* Copilot Response output */}
                {copilotResponse && (
                  <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30 text-xs space-y-1.5">
                    <div className="font-bold text-purple-400 flex items-center gap-1.5">
                      <Bot size={14} />
                      <span>Copilot Execution Report:</span>
                    </div>
                    <p className="text-xs text-(--text-secondary) leading-relaxed">{copilotResponse}</p>
                  </div>
                )}
              </div>
            )}

          </div>
        )}

      </main>

      {/* ========================================================================= */}
      {/* FINAL INVOICE MODAL */}
      {/* ========================================================================= */}
      {isInvoiceModalOpen && project.finalInvoice && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-(--bg-surface) w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-(--border-default) shadow-2xl p-6 sm:p-8 space-y-6 animate-in fade-in zoom-in-95">
            
            {/* Invoice Header */}
            <div className="flex items-start justify-between border-b border-(--border-default) pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase text-amber-500 font-bold">Verified Trade Invoice</span>
                <h3 className="text-xl font-bold text-(--text-primary)">
                  Invoice #{project.finalInvoice.invoiceNumber}
                </h3>
                <p className="text-xs text-(--text-muted) font-mono mt-0.5">
                  Date: {new Date(project.finalInvoice.date).toLocaleDateString()} • Architect: {project.finalInvoice.designerName}
                </p>
              </div>
              <button
                onClick={() => setIsInvoiceModalOpen(false)}
                className="p-1 rounded-xl text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Client & Project Details */}
            <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-(--bg-elevated) text-xs">
              <div>
                <span className="text-(--text-muted) block text-[10px] uppercase font-mono">Billed To:</span>
                <strong className="text-sm font-bold text-(--text-primary)">{project.finalInvoice.clientName}</strong>
                <div className="text-[11px] text-(--text-muted)">The Hudson Penthouse Suite</div>
              </div>
              <div className="text-right">
                <span className="text-(--text-muted) block text-[10px] uppercase font-mono">Architectural Lead:</span>
                <strong className="text-sm font-bold text-(--text-primary)">{project.finalInvoice.designerName}</strong>
                <div className="text-[11px] text-(--text-muted)">7SistersLabs Spatial Partner</div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-(--border-default) text-[10px] font-mono uppercase text-(--text-muted)">
                    <th className="py-2">Item Description</th>
                    <th className="py-2">Vendor / SKU</th>
                    <th className="py-2 text-right">Trade Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-(--border-subtle)">
                  {/* Designer Fee */}
                  <tr className="bg-amber-500/5">
                    <td className="py-2.5 font-bold text-(--text-primary)">
                      Professional Architectural & Vastu Consultation Fee
                    </td>
                    <td className="py-2.5 text-(--text-muted) font-mono">
                      {project.finalInvoice.designerName}
                    </td>
                    <td className="py-2.5 text-right font-mono font-bold text-(--text-primary)">
                      ${project.finalInvoice.designerFee.toFixed(2)}
                    </td>
                  </tr>

                  {/* Products */}
                  {project.finalInvoice.lineItems.map((item, idx) => (
                    <tr key={idx} className="hover:bg-(--bg-elevated)/40">
                      <td className="py-2.5 font-semibold text-(--text-primary)">{item.name}</td>
                      <td className="py-2.5 text-(--text-muted) font-mono text-[11px]">{item.sku}</td>
                      <td className="py-2.5 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        ${item.total.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Financial Summary */}
            <div className="p-4 rounded-2xl bg-(--bg-elevated) font-mono text-xs space-y-1.5 border border-(--border-default)">
              <div className="flex justify-between text-(--text-muted)">
                <span>Products Retail Subtotal:</span>
                <span>${project.finalInvoice.productsSubtotalRetail.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-amber-500 font-bold">
                <span>Trade Discount Savings:</span>
                <span>-${project.finalInvoice.tradeDiscountSavings.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-(--text-secondary)">
                <span>Designer Consultation Fee:</span>
                <span>${project.finalInvoice.designerFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-(--text-muted)">
                <span>White-Glove Shipping & Assembly:</span>
                <span>${project.finalInvoice.shippingAndHandling.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-(--text-muted)">
                <span>Sales Tax (8.875%):</span>
                <span>${project.finalInvoice.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-bold border-t border-(--border-default) pt-2 text-(--text-primary)">
                <span>Total Estimated Payable:</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  ${project.finalInvoice.grandTotal.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Cryptographic Audit Seal */}
            <div className="text-[10px] font-mono text-(--text-muted) break-all p-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle)">
              Cryptographic Audit Seal: {project.finalInvoice.sha256Seal}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => window.print()}
                className="btn-outline text-xs py-2 px-4 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer size={14} />
                <span>Print Invoice</span>
              </button>

              <button
                onClick={() => {
                  showToast({
                    type: 'success',
                    title: 'Payment Processed',
                    message: '50% deposit confirmed. Order dispatched to trade wholesalers.'
                  });
                  setIsInvoiceModalOpen(false);
                }}
                className="btn-primary text-xs py-2.5 px-6 flex items-center gap-2 cursor-pointer shadow-md"
              >
                <CreditCard size={14} />
                <span>Proceed to Payment ($50% Deposit)</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* AI AGENT DESIGN EDITING MODAL */}
      {/* ========================================================================= */}
      {editingConcept && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-(--bg-surface) w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-purple-500/40 shadow-2xl p-6 sm:p-8 space-y-6 animate-in fade-in zoom-in-95">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-(--border-default) pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-amber-500 text-white flex items-center justify-center shadow-lg">
                  <Sparkles size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-(--text-primary)">
                      AI Interior Architect Agent
                    </h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 font-mono border border-purple-500/20">
                      Gemini 2.5 Flash
                    </span>
                  </div>
                  <p className="text-xs text-(--text-muted)">
                    Editing Concept #{editingConcept.rank}: <strong className="text-(--text-primary)">{editingConcept.title}</strong>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setEditingConcept(null)}
                className="p-1 rounded-xl text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Concept Snapshot Preview */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-(--bg-elevated) border border-(--border-default)">
              <img
                src={editingConcept.renderUrl}
                alt={editingConcept.title}
                className="w-20 h-20 object-cover rounded-xl shrink-0"
              />
              <div className="min-w-0 space-y-1">
                <span className="text-[10px] font-mono text-purple-400 uppercase font-bold">
                  {editingConcept.styleName}
                </span>
                <div className="text-sm font-bold text-(--text-primary) truncate">
                  {editingConcept.title}
                </div>
                <div className="text-xs text-(--text-muted) flex items-center gap-3 font-mono">
                  <span>Est: ${editingConcept.estimatedBudgetUSD.toLocaleString()}</span>
                  <span>Vastu: {editingConcept.vastuScore}%</span>
                </div>
              </div>
            </div>

            {/* Instruction Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-(--text-primary) flex items-center justify-between">
                <span>Tell the AI Agent how to modify or enhance this design:</span>
                <span className="text-[10px] font-normal text-(--text-muted)">Natural language prompt</span>
              </label>
              <textarea
                rows={3}
                value={aiEditPrompt}
                onChange={e => setAiEditPrompt(e.target.value)}
                placeholder='e.g., "Make it more biophilic with large indoor fiddle leaf plants, switch sofa to cognac Italian leather, and ensure warm earthy tones."'
                className="input-base text-xs w-full resize-none p-3"
              />
            </div>

            {/* Quick Suggestion Pills */}
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-mono text-(--text-muted)">Quick Modification Prompts:</span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  '🌿 Add biophilic plants & raw stone',
                  '🪵 Northeast Assam teak & Meghalaya cane',
                  '🛋️ Swap sofa to dark cognac leather',
                  '🎨 Warm terracotta & olive palette',
                  '💰 Optimize for budget under $11,000',
                  '🧭 Maximize morning light Vastu flow'
                ].map(prompt => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setAiEditPrompt(prompt)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-(--bg-elevated) hover:bg-purple-500/10 hover:border-purple-500/40 border border-(--border-default) text-(--text-secondary) transition cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleExecuteAIEdit}
              disabled={isEditingWithAI || !aiEditPrompt.trim()}
              className="w-full btn-primary text-xs py-2.5 flex items-center justify-center gap-2 cursor-pointer shadow-md bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white disabled:opacity-50"
            >
              <Sparkles size={14} className={isEditingWithAI ? 'animate-spin' : ''} />
              <span>{isEditingWithAI ? 'Gemini AI Modifying Design...' : 'Generate AI Modifications'}</span>
            </button>

            {/* AI Modification Results Preview */}
            {aiEditResult && (
              <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 space-y-4 animate-in fade-in">
                <div className="flex items-center justify-between border-b border-purple-500/20 pb-2">
                  <span className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
                    <CheckCircle2 size={14} />
                    <span>AI Modifications Ready</span>
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">
                    ${aiEditResult.updatedDesign.estimatedBudgetUSD.toLocaleString()} Est. • Vastu {aiEditResult.updatedDesign.vastuScore}%
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-bold text-(--text-primary)">
                    {aiEditResult.updatedDesign.title}
                  </div>
                  <p className="text-xs text-(--text-secondary) leading-relaxed">
                    {aiEditResult.aiExplanation}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono text-[10px] text-(--text-muted)">New Palette:</span>
                  <div className="flex items-center gap-1">
                    {aiEditResult.updatedDesign.colorPalette.map((hex, i) => (
                      <div
                        key={i}
                        style={{ backgroundColor: hex }}
                        className="w-4 h-4 rounded-md border border-white/20"
                        title={hex}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 text-[10px]">
                  {aiEditResult.updatedDesign.materials.map(m => (
                    <span key={m} className="px-2 py-0.5 rounded bg-(--bg-surface) text-(--text-secondary) border border-(--border-subtle)">
                      {m}
                    </span>
                  ))}
                </div>

                <button
                  onClick={handleApplyAIEdit}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-md"
                >
                  <Check size={14} />
                  <span>Apply AI Modifications to Design</span>
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default SpatialCraftView;
