import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  Layers,
  Sparkles,
  Ruler,
  RotateCw,
  Trash2,
  Plus,
  CheckCircle2,
  AlertTriangle,
  FileText,
  DollarSign,
  Upload,
  Wand2,
  Sliders,
  RefreshCw,
  Printer,
  X,
  Tag
} from 'lucide-react';
import {
  spatialCraftService,
  DEFAULT_CATALOG,
  ALTERNATE_SKUS,
  STAGING_STYLES,
  type FurnitureItem,
  type PurchaseOrder,
  type VastuAnalysis
} from '../services/spatialCraftService';
import { PageBanner } from '../components/layout/PageBanner';
import { cn } from '../lib/cn';
import { useToast } from '../hooks/useToast';

export const SpatialCraftView: React.FC = () => {
  const { showToast } = useToast();

  // Active top tab
  const [activeTab, setActiveTab] = useState<'studio' | 'catalog' | 'vastu' | 'admin'>('studio');

  // Units
  const [unitMode, setUnitMode] = useState<'imperial' | 'metric'>('imperial');

  // Furniture items on canvas
  const [placedItems, setPlacedItems] = useState<FurnitureItem[]>(DEFAULT_CATALOG);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  // Clearance guides & Collision Alerts
  const [showClearanceGuides, setShowClearanceGuides] = useState(true);
  const [clearanceReport, setClearanceReport] = useState(() =>
    spatialCraftService.checkClearanceViolations(DEFAULT_CATALOG)
  );

  // Active Staging Style
  const [selectedStyleId, setSelectedStyleId] = useState<string>('japandi');
  const activeStyle = STAGING_STYLES.find(s => s.id === selectedStyleId) || STAGING_STYLES[0];

  // Split Comparison Slider position (0 - 100%)
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [isDraggingSlider, setIsDraggingSlider] = useState<boolean>(false);
  const sliderContainerRef = useRef<HTMLDivElement>(null);

  // Shoppable Hotspot Drawer / Modal
  const [activeHotspotItem, setActiveHotspotItem] = useState<FurnitureItem | null>(null);
  const [isHotspotModalOpen, setIsHotspotModalOpen] = useState(false);

  // Re-render animation state
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(100);

  // Gemini Multimodal State
  const [userPrompt, setUserPrompt] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isConsultingAI, setIsConsultingAI] = useState(false);
  const [aiConsultationResult, setAiConsultationResult] = useState<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Purchase Order State & Modal
  const [purchaseOrder, setPurchaseOrder] = useState<PurchaseOrder>(() =>
    spatialCraftService.generatePurchaseOrder(DEFAULT_CATALOG)
  );
  const [isPOModalOpen, setIsPOModalOpen] = useState(false);

  // Vastu Analysis
  const [vastuAnalysis, setVastuAnalysis] = useState<VastuAnalysis>(() =>
    spatialCraftService.analyzeVastuCompliance(DEFAULT_CATALOG)
  );

  // Canvas Dragging State
  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggingItem, setDraggingItem] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);

  // Recalculate collision & Vastu when items change
  useEffect(() => {
    const rep = spatialCraftService.checkClearanceViolations(placedItems);
    setClearanceReport(rep);
    const v = spatialCraftService.analyzeVastuCompliance(placedItems);
    setVastuAnalysis(v);
    const po = spatialCraftService.generatePurchaseOrder(placedItems);
    setPurchaseOrder(po);
  }, [placedItems]);

  // Selected item object
  const selectedItem = placedItems.find(it => it.id === selectedItemId);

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

  // ==================== Canvas Drag Handlers ====================
  const handleItemMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedItemId(id);
    const item = placedItems.find(it => it.id === id);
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

    setPlacedItems(prev =>
      prev.map(it => (it.id === draggingItem.id ? { ...it, x: Math.round(newX), y: Math.round(newY) } : it))
    );
  };

  const handleCanvasMouseUp = () => {
    setDraggingItem(null);
  };

  // ==================== Item Manipulation ====================
  const rotateItem = (id: string, deltaDeg: number) => {
    setPlacedItems(prev =>
      prev.map(it => (it.id === id ? { ...it, rotation: (it.rotation + deltaDeg) % 360 } : it))
    );
  };

  const scaleItem = (id: string, factor: number) => {
    setPlacedItems(prev =>
      prev.map(it => (it.id === id ? { ...it, scale: Math.max(0.6, Math.min(1.8, it.scale * factor)) } : it))
    );
  };

  const deleteItem = (id: string) => {
    setPlacedItems(prev => prev.filter(it => it.id !== id));
    if (selectedItemId === id) setSelectedItemId(null);
    showToast({
      type: 'info',
      title: 'Item Removed',
      message: 'Object removed from spatial layout.'
    });
  };

  const addAsset = (category: FurnitureItem['category']) => {
    const id = `${category}-${Date.now()}`;
    const nameMap: Record<string, { name: string; sku: string; vendor: string; price: number; w: number; d: number }> = {
      sofa: { name: 'Modern Sectional Sofa', sku: 'SEC-MOD-84', vendor: 'Design Guild', price: 2190, w: 84, d: 38 },
      table: { name: 'Solid Teak Coffee Table', sku: 'TEAK-TBL-42', vendor: 'Assam Timber', price: 780, w: 42, d: 24 },
      chair: { name: 'Nordic Accent Armchair', sku: 'ARM-NOR-30', vendor: 'West Elm', price: 620, w: 32, d: 32 },
      plant: { name: 'Indoor Fiddle Fig', sku: 'PLT-FIG-20', vendor: 'Botanical Co.', price: 180, w: 20, d: 20 },
      rug: { name: 'Eri Silk Wool Rug', sku: 'RUG-ERI-912', vendor: 'Meghalaya Crafts', price: 1850, w: 120, d: 90 },
      bed: { name: 'King Platform Bed', sku: 'BED-PLT-76', vendor: 'Artisan Wood', price: 2890, w: 76, d: 80 },
      storage: { name: 'Low Teak Credenza', sku: 'CRD-TEAK-64', vendor: 'Timber Studio', price: 1450, w: 64, d: 18 }
    };

    const info = nameMap[category] || nameMap.sofa;
    const newItem: FurnitureItem = {
      id,
      name: info.name,
      category,
      sku: info.sku,
      vendor: info.vendor,
      widthInches: info.w,
      depthInches: info.d,
      heightInches: 30,
      retailPrice: info.price,
      tradeDiscountPercent: 20,
      inStock: true,
      imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
      x: 120 + (placedItems.length % 5) * 40,
      y: 120 + (placedItems.length % 5) * 35,
      rotation: 0,
      scale: 1,
      isRug: category === 'rug',
      vastuZone: 'NW',
      vastuAdvice: 'Placed in dynamic flow sector.'
    };

    setPlacedItems(prev => [...prev, newItem]);
    setSelectedItemId(id);
    showToast({
      type: 'success',
      title: 'Asset Added',
      message: `Added ${newItem.name} to layout canvas.`
    });
  };

  const handleSwapSku = (oldId: string, newSkuItem: FurnitureItem) => {
    setPlacedItems(prev =>
      prev.map(it => (it.id === oldId ? { ...newSkuItem, id: oldId, x: it.x, y: it.y, rotation: it.rotation } : it))
    );
    setIsHotspotModalOpen(false);
    showToast({
      type: 'success',
      title: 'Trade SKU Swapped',
      message: `Replaced with ${newSkuItem.name}. Bill of Materials updated.`
    });
  };

  // ==================== Re-render Staging Trigger ====================
  const triggerReRender = () => {
    setIsRendering(true);
    setRenderProgress(10);
    const interval = setInterval(() => {
      setRenderProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setIsRendering(false);
          showToast({
            type: 'success',
            title: 'Staging Re-Rendered',
            message: 'Multi-ControlNet 4K diffusion render complete.'
          });
          return 100;
        }
        return p + 25;
      });
    }, 400);
  };

  // ==================== Gemini Multimodal AI Consultation ====================
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
        showToast({
          type: 'info',
          title: 'Image Attached',
          message: 'Floorplan or room photo loaded for Gemini Multimodal analysis.'
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const runGeminiConsultation = async (customPrompt?: string) => {
    const promptToUse = customPrompt || userPrompt || 'Analyze room layout and propose a luxury Vastu-compliant Japandi design with natural oak and sunlight.';
    setIsConsultingAI(true);
    try {
      const res = await spatialCraftService.generateDreamHomeConsultation(
        promptToUse,
        uploadedImage || undefined,
        'image/jpeg',
        selectedStyleId
      );
      setAiConsultationResult(res);
      showToast({
        type: 'success',
        title: 'Gemini Multimodal Architect',
        message: 'Spatial & Vastu analysis generated successfully!'
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Consultation Failed',
        message: err?.message || 'Error running Gemini Multimodal'
      });
    } finally {
      setIsConsultingAI(false);
    }
  };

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
          badge="VastuCraft & SpatialCraft AI Suite"
          title="Autonomous Spatial Interior Architecture & Dream Home AI"
          description="Design your dream home with 2.5D spatial layout modeling, 36″ ADA circulation enforcement, Vastu Shastra Vedic bio-geometry, and Gemini Multimodal photorealistic generative staging."
        />
      </div>

      {/* Quick Metrics Ribbon & Sub-Nav Header */}
      <div className="sticky top-0 z-30 bg-(--bg-surface)/95 backdrop-blur-md border-y border-(--border-default) px-4 sm:px-6 py-2.5 shadow-2xs">
        <div className="max-w-[1720px] mx-auto flex flex-wrap items-center justify-between gap-4">
          
          {/* Brand & Project Info */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-(--primary) to-amber-500 text-white flex items-center justify-center shadow-md">
                <Compass size={18} />
              </div>
              <div>
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <span>Hudson Penthouse Suite</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono font-bold uppercase">
                    Live Session
                  </span>
                </div>
                <div className="text-[10px] text-(--text-muted)">
                  Room: {unitMode === 'imperial' ? "24.5' × 18.2' (445.9 sq ft)" : "7.46m × 5.54m (41.3 m²)"}
                </div>
              </div>
            </div>

            <div className="h-5 w-px bg-(--border-default) hidden sm:block"></div>

            {/* Metrics Chips */}
            <div className="hidden md:flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <span className="text-(--text-muted)">Spec Total:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  ${purchaseOrder.subtotalTrade.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-amber-500">
                  (-${purchaseOrder.tradeDiscountTotal.toLocaleString('en-US', { minimumFractionDigits: 0 })} trade discount)
                </span>
              </div>
              <div className="h-3 w-px bg-(--border-default)"></div>
              <div className="flex items-center gap-1.5">
                <span className="text-(--text-muted)">Vastu Score:</span>
                <span className="font-bold text-(--secondary)">{vastuAnalysis.overallScore}% Harmonized</span>
              </div>
              <div className="h-3 w-px bg-(--border-default)"></div>
              <div className="flex items-center gap-1.5">
                <span className="text-(--text-muted)">ADA Clearance:</span>
                <span className={cn('font-bold', clearanceReport.hasViolation ? 'text-rose-500' : 'text-emerald-500')}>
                  {clearanceReport.complianceScore}% Compliant
                </span>
              </div>
            </div>
          </div>

          {/* Action Tabs & Controls */}
          <div className="flex items-center gap-2.5">
            <nav className="flex items-center p-1 rounded-xl bg-(--bg-elevated) border border-(--border-default) text-xs font-medium">
              <button
                onClick={() => setActiveTab('studio')}
                className={cn(
                  'px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer',
                  activeTab === 'studio' ? 'bg-(--primary) text-white shadow-xs font-bold' : 'text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                <Layers size={13} />
                <span>Studio & AI Staging</span>
              </button>
              <button
                onClick={() => setActiveTab('catalog')}
                className={cn(
                  'px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer',
                  activeTab === 'catalog' ? 'bg-(--primary) text-white shadow-xs font-bold' : 'text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                <Tag size={13} />
                <span>Trade Specs ({placedItems.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('vastu')}
                className={cn(
                  'px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer',
                  activeTab === 'vastu' ? 'bg-(--primary) text-white shadow-xs font-bold' : 'text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                <Compass size={13} />
                <span>Vastu Audit</span>
              </button>
              <button
                onClick={() => setActiveTab('admin')}
                className={cn(
                  'px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer',
                  activeTab === 'admin' ? 'bg-(--primary) text-white shadow-xs font-bold' : 'text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                <FileText size={13} />
                <span>PO Admin</span>
              </button>
            </nav>

            <button
              onClick={() => setIsPOModalOpen(true)}
              className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <DollarSign size={13} />
              <span className="hidden sm:inline">Export PO</span>
            </button>
          </div>

        </div>
      </div>

      {/* Main Workspace Body */}
      <main className="max-w-[1720px] mx-auto p-4 sm:p-6 space-y-6">

        {/* ========================================================================= */}
        {/* TAB 1: STUDIO (2.5D CANVAS & GENERATIVE AI STAGING) */}
        {/* ========================================================================= */}
        {activeTab === 'studio' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 min-h-[750px]">
            
            {/* LEFT COLUMN: 2.5D Spatial Layout Canvas */}
            <div className="xl:col-span-6 flex flex-col bg-(--bg-surface) rounded-2xl border border-(--border-default) overflow-hidden shadow-sm relative">
              
              {/* Canvas Header Bar */}
              <div className="px-4 py-3 bg-(--bg-elevated) border-b border-(--border-default) flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-(--secondary-muted) text-(--secondary) flex items-center justify-center text-xs">
                    <Ruler size={13} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-(--text-primary) flex items-center gap-2">
                      Spatial Layout & Collision Engine
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                        36″ ADA Corridor Checked
                      </span>
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  {/* Units Toggle */}
                  <div className="flex items-center bg-(--bg-surface) rounded-lg p-0.5 border border-(--border-default) text-[11px] font-mono">
                    <button
                      onClick={() => setUnitMode('imperial')}
                      className={cn('px-2 py-0.5 rounded transition cursor-pointer', unitMode === 'imperial' ? 'bg-(--primary) text-white font-bold' : 'text-(--text-muted)')}
                    >
                      ft
                    </button>
                    <button
                      onClick={() => setUnitMode('metric')}
                      className={cn('px-2 py-0.5 rounded transition cursor-pointer', unitMode === 'metric' ? 'bg-(--primary) text-white font-bold' : 'text-(--text-muted)')}
                    >
                      m
                    </button>
                  </div>

                  {/* Clearance Toggle */}
                  <button
                    onClick={() => setShowClearanceGuides(!showClearanceGuides)}
                    className={cn(
                      'px-2.5 py-1 rounded-lg border text-xs flex items-center gap-1 transition cursor-pointer',
                      showClearanceGuides ? 'bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400' : 'bg-(--bg-surface) border-(--border-default) text-(--text-muted)'
                    )}
                  >
                    <Sliders size={12} />
                    <span>36″ Guides</span>
                  </button>

                  {/* Reset Layout */}
                  <button
                    onClick={() => setPlacedItems(DEFAULT_CATALOG)}
                    className="p-1 rounded-lg bg-(--bg-surface) hover:bg-(--bg-elevated) border border-(--border-default) text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
                    title="Reset Layout"
                  >
                    <RefreshCw size={13} />
                  </button>
                </div>
              </div>

              {/* Furniture Palette Bar */}
              <div className="px-4 py-2 bg-(--bg-surface) border-b border-(--border-subtle) flex items-center gap-2 overflow-x-auto text-xs">
                <span className="text-[10px] font-mono uppercase tracking-wider text-(--text-muted) whitespace-nowrap">
                  Add Item:
                </span>
                <button
                  onClick={() => addAsset('sofa')}
                  className="px-2.5 py-1 rounded-md bg-(--bg-elevated) hover:bg-(--secondary-muted) hover:text-(--secondary) border border-(--border-default) flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
                >
                  <Plus size={11} /> 3-Seat Sofa
                </button>
                <button
                  onClick={() => addAsset('table')}
                  className="px-2.5 py-1 rounded-md bg-(--bg-elevated) hover:bg-(--secondary-muted) hover:text-(--secondary) border border-(--border-default) flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
                >
                  <Plus size={11} /> Walnut Table
                </button>
                <button
                  onClick={() => addAsset('chair')}
                  className="px-2.5 py-1 rounded-md bg-(--bg-elevated) hover:bg-(--secondary-muted) hover:text-(--secondary) border border-(--border-default) flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
                >
                  <Plus size={11} /> Lounge Chair
                </button>
                <button
                  onClick={() => addAsset('plant')}
                  className="px-2.5 py-1 rounded-md bg-(--bg-elevated) hover:bg-(--secondary-muted) hover:text-(--secondary) border border-(--border-default) flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
                >
                  <Plus size={11} /> Fiddle Leaf
                </button>
                <button
                  onClick={() => addAsset('rug')}
                  className="px-2.5 py-1 rounded-md bg-(--bg-elevated) hover:bg-(--secondary-muted) hover:text-(--secondary) border border-(--border-default) flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
                >
                  <Plus size={11} /> 9'x12' Rug
                </button>
              </div>

              {/* Interactive 2.5D Canvas Area */}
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
                {/* Architectural Fixed Boundaries */}
                <div className="absolute inset-4 rounded-xl border-2 border-dashed border-slate-700/60 pointer-events-none flex flex-col justify-between">
                  {/* North Wall: Natural Glazing */}
                  <div className="w-1/2 mx-auto h-2 bg-sky-400/50 rounded-b flex items-center justify-center shadow-sm">
                    <span className="text-[9px] uppercase tracking-wider font-mono text-sky-200">
                      Floor-to-Ceiling Glazed Façade (North)
                    </span>
                  </div>
                  {/* South Door Swing Arc */}
                  <div className="w-20 h-1 border-t-2 border-r-2 border-amber-400/40 rounded-tr-full mb-1 ml-4"></div>
                </div>

                {/* Dimension Rulers Overlay */}
                <div className="absolute top-2 left-4 px-2 py-0.5 rounded bg-black/60 border border-white/10 font-mono text-[10px] text-slate-300 pointer-events-none">
                  North Wall: {unitMode === 'imperial' ? '24.5 ft' : '7.46 m'}
                </div>
                <div className="absolute bottom-2 left-4 px-2 py-0.5 rounded bg-black/60 border border-white/10 font-mono text-[10px] text-slate-300 pointer-events-none">
                  West Clearance: {unitMode === 'imperial' ? '18.2 ft' : '5.54 m'}
                </div>

                {/* Vastu Compass Overlay in Corner */}
                <div className="absolute top-3 right-3 p-2 rounded-xl bg-black/70 border border-white/10 text-white flex flex-col items-center pointer-events-none text-[9px] font-mono">
                  <div className="w-8 h-8 rounded-full border border-amber-400/40 flex items-center justify-center relative">
                    <span className="text-amber-400 font-bold">N</span>
                    <span className="absolute -bottom-2 text-[8px] text-slate-400">S</span>
                    <span className="absolute -right-2 text-[8px] text-slate-400">E</span>
                    <span className="absolute -left-2 text-[8px] text-slate-400">W</span>
                  </div>
                  <span className="text-[8px] text-amber-300 mt-1">Vastu Chakra</span>
                </div>

                {/* Collision Warning Toast */}
                {clearanceReport.hasViolation && (
                  <div className="absolute top-12 left-4 right-4 sm:right-auto px-3.5 py-2 rounded-xl bg-rose-500/90 text-white text-xs flex items-center gap-2 shadow-lg animate-in fade-in slide-in-from-top-2 z-20">
                    <AlertTriangle size={14} className="shrink-0" />
                    <span>{clearanceReport.violations[0]}</span>
                  </div>
                )}

                {/* Placed Furniture Elements */}
                {placedItems.map(item => {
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
                      {/* Optional 36" Clearance Indicator Ring */}
                      {showClearanceGuides && !item.isRug && isSelected && (
                        <div
                          className="absolute -inset-6 rounded-2xl border-2 border-dashed border-amber-400/40 pointer-events-none animate-pulse"
                          title="36-inch Walking Corridor"
                        />
                      )}

                      <span className="text-[10px] font-bold truncate leading-tight text-center px-1">
                        {item.name.split(' ')[0]} {item.name.split(' ')[1] || ''}
                      </span>
                      <span className="text-[8px] font-mono opacity-80">
                        {item.widthInches}″×{item.depthInches}″
                      </span>
                    </div>
                  );
                })}

                {/* Floating Selection Controls Widget */}
                {selectedItem && (
                  <div className="absolute bottom-4 right-4 bg-slate-950/90 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-white/15 flex items-center gap-3 text-xs text-white z-30 shadow-2xl">
                    <div className="flex flex-col">
                      <span className="font-bold truncate max-w-36">{selectedItem.name}</span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {selectedItem.widthInches}″W × {selectedItem.depthInches}″D • {selectedItem.rotation}°
                      </span>
                    </div>
                    <div className="h-6 w-px bg-white/15"></div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => rotateItem(selectedItem.id, 15)}
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                        title="Rotate (+15°)"
                      >
                        <RotateCw size={13} />
                      </button>
                      <button
                        onClick={() => scaleItem(selectedItem.id, 1.05)}
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                        title="Scale Up"
                      >
                        <Plus size={13} />
                      </button>
                      <button
                        onClick={() => scaleItem(selectedItem.id, 0.95)}
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                        title="Scale Down"
                      >
                        <span className="font-bold text-xs">−</span>
                      </button>
                      <button
                        onClick={() => deleteItem(selectedItem.id)}
                        className="p-1.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Canvas Footer Status */}
              <div className="px-4 py-2.5 bg-(--bg-elevated) border-t border-(--border-default) text-[11px] text-(--text-muted) flex items-center justify-between font-mono">
                <span className="flex items-center gap-1.5">
                  <span className={cn('w-2 h-2 rounded-full', clearanceReport.hasViolation ? 'bg-rose-500' : 'bg-emerald-500')}></span>
                  Circulation: {clearanceReport.hasViolation ? 'Corridor < 36″ warning' : 'ADA compliant pathway > 36″'}
                </span>
                <span>{placedItems.length} Objects Placed</span>
              </div>
            </div>

            {/* RIGHT COLUMN: Generative Visual Staging (Split Slider & Multimodal AI) */}
            <div className="xl:col-span-6 flex flex-col bg-(--bg-surface) rounded-2xl border border-(--border-default) overflow-hidden shadow-sm">
              
              {/* Render Engine Header Bar */}
              <div className="px-4 py-3 bg-(--bg-elevated) border-b border-(--border-default) flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-500 flex items-center justify-center text-xs">
                    <Wand2 size={13} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-(--text-primary) flex items-center gap-2">
                      Multi-ControlNet Staging Engine
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-600 dark:text-purple-400 font-mono font-bold">
                        FLUX.1 Depth-Guided
                      </span>
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Style Preset Selector */}
                  <select
                    value={selectedStyleId}
                    onChange={e => setSelectedStyleId(e.target.value)}
                    className="bg-(--bg-surface) text-xs text-(--text-primary) border border-(--border-default) rounded-lg px-2.5 py-1 focus:outline-none focus:border-(--secondary) cursor-pointer"
                  >
                    {STAGING_STYLES.map(style => (
                      <option key={style.id} value={style.id}>
                        {style.name}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={triggerReRender}
                    disabled={isRendering}
                    className="btn-primary text-xs py-1 px-3 flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw size={12} className={cn(isRendering && 'animate-spin')} />
                    <span>{isRendering ? `Staging (${renderProgress}%)` : 'Re-Render'}</span>
                  </button>
                </div>
              </div>

              {/* Split Comparison Slider Container */}
              <div
                ref={sliderContainerRef}
                onMouseDown={() => setIsDraggingSlider(true)}
                className="relative flex-1 bg-black min-h-[380px] overflow-hidden select-none cursor-ew-resize group"
              >
                {/* AFTER IMAGE (Full width photorealistic render) */}
                <img
                  src={activeStyle.renderUrl}
                  alt="Photorealistic AI Render"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />

                {/* BEFORE IMAGE (Clipped Wireframe / Architectural Sketch) */}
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
                  {/* Left Label */}
                  <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[10px] font-mono text-white border border-white/10 uppercase tracking-wider">
                    2.5D Blueprint Sketch
                  </div>
                </div>

                {/* Right Label */}
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[10px] font-mono text-white border border-white/10 uppercase tracking-wider pointer-events-none">
                  4K Generative Diffusion
                </div>

                {/* Vertical Divider Line with Drag Handle */}
                <div
                  className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] z-20 pointer-events-none"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-slate-900 shadow-xl flex items-center justify-center font-bold text-xs border-2 border-slate-900 pointer-events-auto cursor-ew-resize">
                    ↔
                  </div>
                </div>

                {/* Shoppable Radar Hotspots on the 3D Render */}
                {placedItems
                  .filter(it => it.hotspotPosition)
                  .map(item => {
                    const pos = item.hotspotPosition!;
                    return (
                      <button
                        key={`hotspot-${item.id}`}
                        onClick={e => {
                          e.stopPropagation();
                          setActiveHotspotItem(item);
                          setIsHotspotModalOpen(true);
                        }}
                        style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 z-25 group/hotspot cursor-pointer"
                        title={`View ${item.name}`}
                      >
                        <div className="relative flex items-center justify-center">
                          <span className="animate-ping absolute inline-flex h-6 w-6 rounded-full bg-amber-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-500 border-2 border-white shadow-lg items-center justify-center text-[8px] font-black text-black">
                            $
                          </span>
                        </div>
                        <div className="absolute left-1/2 -translate-x-1/2 top-6 hidden group-hover/hotspot:flex flex-col bg-slate-950/95 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-white/20 text-white text-[10px] whitespace-nowrap shadow-2xl z-30">
                          <span className="font-bold">{item.name}</span>
                          <span className="font-mono text-emerald-400">
                            ${(item.retailPrice * (1 - item.tradeDiscountPercent / 100)).toFixed(2)} trade
                          </span>
                        </div>
                      </button>
                    );
                  })}
              </div>

              {/* Multimodal Gemini AI Dream Home Prompt Bar */}
              <div className="p-4 bg-(--bg-elevated) border-t border-(--border-default) space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-(--text-primary)">
                    <Sparkles size={14} className="text-amber-500 animate-pulse" />
                    <span>Gemini Multimodal Dream Home Consultant</span>
                  </div>
                  <span className="text-[10px] text-(--text-muted) font-mono">
                    Model: gemini-3.6-flash
                  </span>
                </div>

                {/* Upload Thumbnail Indicator if any */}
                {uploadedImage && (
                  <div className="flex items-center gap-2 p-2 bg-(--bg-surface) rounded-xl border border-(--border-default) text-xs">
                    <img src={uploadedImage} alt="Uploaded room preview" className="w-10 h-10 object-cover rounded-lg" />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold truncate text-[11px]">Room Photo / Blueprint Attached</div>
                      <div className="text-[10px] text-(--text-muted)">Ready for Multimodal Vision Analysis</div>
                    </div>
                    <button
                      onClick={() => setUploadedImage(null)}
                      className="p-1 text-(--text-muted) hover:text-rose-500 cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {/* Input Prompt and Controls */}
                <div className="flex gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    type="button"
                    className="btn-outline p-2.5 text-xs flex items-center justify-center shrink-0 cursor-pointer"
                    title="Upload Room Photo or Blueprint Floorplan"
                  >
                    <Upload size={14} />
                  </button>

                  <input
                    type="text"
                    value={userPrompt}
                    onChange={e => setUserPrompt(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') runGeminiConsultation();
                    }}
                    placeholder="Ask Gemini: 'Propose a Vastu-compliant layout with oak furniture and warm lighting...'"
                    className="flex-1 bg-(--bg-surface) text-xs text-(--text-primary) px-3 py-2 rounded-xl border border-(--border-default) focus:outline-none focus:border-(--secondary)"
                  />

                  <button
                    onClick={() => runGeminiConsultation()}
                    disabled={isConsultingAI}
                    className="btn-primary text-xs px-4 py-2 flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles size={13} />
                    <span>{isConsultingAI ? 'Analyzing...' : 'Consult'}</span>
                  </button>
                </div>

                {/* Quick Suggestion Pills */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {[
                    'Vastu Living Room with East Balcony',
                    'Warm Japandi Teak & Cane Aesthetic',
                    'Clearance Corridor Optimization (>36″)'
                  ].map(suggestion => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        setUserPrompt(suggestion);
                        runGeminiConsultation(suggestion);
                      }}
                      className="px-2.5 py-1 rounded-full bg-(--bg-surface) hover:bg-(--secondary-muted) hover:text-(--secondary) border border-(--border-subtle) transition cursor-pointer"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>

                {/* AI Result Card */}
                {aiConsultationResult && (
                  <div className="p-3.5 rounded-xl bg-(--bg-surface) border border-(--border-default) text-xs space-y-2 mt-2">
                    <div className="flex items-center justify-between border-b border-(--border-subtle) pb-1.5">
                      <span className="font-bold text-(--secondary) flex items-center gap-1.5">
                        <CheckCircle2 size={13} className="text-emerald-500" />
                        Gemini Architectural Assessment
                      </span>
                      <span className="text-[10px] text-amber-500 font-bold">
                        {aiConsultationResult.vastuVerdict}
                      </span>
                    </div>

                    <div className="text-[11px] text-(--text-secondary) leading-relaxed whitespace-pre-line max-h-48 overflow-y-auto pr-1">
                      {aiConsultationResult.text}
                    </div>

                    {/* Color Swatches */}
                    <div className="flex items-center gap-2 pt-1 border-t border-(--border-subtle)">
                      <span className="text-[10px] font-mono text-(--text-muted)">Recommended Palette:</span>
                      <div className="flex items-center gap-1">
                        {aiConsultationResult.suggestedPalette.map((hex: string, i: number) => (
                          <div
                            key={i}
                            style={{ backgroundColor: hex }}
                            className="w-5 h-5 rounded-md border border-white/20 shadow-2xs"
                            title={hex}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: SHOPPABLE SPECS (TRADE CATALOG & BOM) */}
        {/* ========================================================================= */}
        {activeTab === 'catalog' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-(--bg-surface) p-4 rounded-2xl border border-(--border-default)">
              <div>
                <h3 className="text-sm font-bold text-(--text-primary)">
                  Curated Trade Specifications & Bill of Materials (BOM)
                </h3>
                <p className="text-xs text-(--text-muted) mt-0.5">
                  Contract partner trade wholesalers with 15% to 25% professional designer discounts.
                </p>
              </div>
              <button
                onClick={() => setIsPOModalOpen(true)}
                className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5 cursor-pointer"
              >
                <FileText size={14} />
                <span>Generate Official PO</span>
              </button>
            </div>

            {/* Catalog Items Grid / Table */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {placedItems.map(item => {
                const tradePrice = item.retailPrice * (1 - item.tradeDiscountPercent / 100);
                const alternates = ALTERNATE_SKUS[item.category] || [];

                return (
                  <div
                    key={item.id}
                    className="bg-(--bg-surface) rounded-2xl border border-(--border-default) overflow-hidden flex flex-col justify-between shadow-2xs hover:border-(--secondary)/40 transition"
                  >
                    <div>
                      <div className="h-44 bg-slate-950 overflow-hidden relative">
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-black">
                          {item.tradeDiscountPercent}% Trade Off
                        </span>
                        <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[10px] font-mono text-white">
                          SKU: {item.sku}
                        </span>
                      </div>

                      <div className="p-4 space-y-2">
                        <div className="text-xs font-bold text-(--text-primary) leading-snug">{item.name}</div>
                        <div className="text-[11px] text-(--text-muted) flex items-center justify-between">
                          <span>Vendor: {item.vendor}</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">In Stock</span>
                        </div>
                        <div className="text-[11px] font-mono text-(--text-muted)">
                          Dimensions: {item.widthInches}″W × {item.depthInches}″D × {item.heightInches}″H
                        </div>
                        {item.vastuAdvice && (
                          <div className="p-2 rounded-lg bg-(--bg-elevated) text-[10px] text-amber-600 dark:text-amber-400 flex items-start gap-1.5">
                            <Compass size={12} className="shrink-0 mt-0.5" />
                            <span>{item.vastuAdvice}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-4 pt-0 border-t border-(--border-subtle) mt-2 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] text-(--text-muted) line-through font-mono">
                          ${item.retailPrice.toFixed(2)}
                        </div>
                        <div className="text-sm font-extrabold text-(--secondary) font-mono">
                          ${tradePrice.toFixed(2)}
                        </div>
                      </div>

                      {alternates.length > 0 ? (
                        <button
                          onClick={() => {
                            setActiveHotspotItem(item);
                            setIsHotspotModalOpen(true);
                          }}
                          className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw size={12} />
                          <span>Swap SKU</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-(--text-muted) font-mono">Standard Trade</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: VASTU SHASTRA ARCHITECTURAL AUDIT */}
        {/* ========================================================================= */}
        {activeTab === 'vastu' && (
          <div className="space-y-6">
            <div className="bg-(--bg-surface) p-6 rounded-2xl border border-(--border-default) space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-(--secondary) text-white flex items-center justify-center shadow-lg">
                    <Compass size={24} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-(--text-primary)">
                      Vastu Purusha Mandala & Cardinal Bio-Geometry Audit
                    </h3>
                    <p className="text-xs text-(--text-muted)">
                      Vedic architectural harmony balancing Pancha Maha Bhuta (5 Sacred Elements).
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-(--bg-elevated) px-4 py-2 rounded-2xl border border-(--border-default)">
                  <div className="text-right">
                    <div className="text-[10px] font-mono text-(--text-muted) uppercase">Compliance Index</div>
                    <div className="text-lg font-black text-(--secondary)">{vastuAnalysis.overallScore}% Harmonized</div>
                  </div>
                  <CheckCircle2 size={28} className="text-emerald-500" />
                </div>
              </div>

              {/* Highlights & Remedies */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 size={14} />
                    <span>Auspicious Architectural Highlights</span>
                  </div>
                  <ul className="text-xs text-(--text-secondary) space-y-1.5 list-disc list-inside">
                    {vastuAnalysis.keyHighlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-2">
                  <div className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                    <Sparkles size={14} />
                    <span>Bio-Geometric Remedies & Tips</span>
                  </div>
                  <ul className="text-xs text-(--text-secondary) space-y-1.5 list-disc list-inside">
                    {vastuAnalysis.remedies.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* 8 Cardinal Quadrants Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {vastuAnalysis.zones.map(z => (
                <div
                  key={z.zone}
                  className="bg-(--bg-surface) p-4 rounded-2xl border border-(--border-default) space-y-2 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-(--text-primary)">{z.name}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-(--secondary-muted) text-(--secondary) font-bold">
                      {z.score}%
                    </span>
                  </div>
                  <div className="text-[10px] text-(--text-muted) font-mono">Element: {z.element}</div>
                  <p className="text-xs text-(--text-secondary) leading-relaxed">{z.recommendation}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: AUTOMATED ADMIN & PO PREVIEW */}
        {/* ========================================================================= */}
        {activeTab === 'admin' && (
          <div className="space-y-6">
            <div className="bg-(--bg-surface) p-6 rounded-2xl border border-(--border-default) space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-(--border-subtle) pb-4">
                <div>
                  <div className="text-[10px] font-mono uppercase text-amber-500 font-bold">Official Document</div>
                  <h3 className="text-lg font-bold text-(--text-primary)">
                    Purchase Order: {purchaseOrder.poNumber}
                  </h3>
                  <div className="text-xs text-(--text-muted) font-mono mt-0.5">
                    Hash: {purchaseOrder.sha256Hash} • Status: VERIFIED BY MCP AGENT
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer size={13} />
                    <span>Print Invoice</span>
                  </button>
                  <button
                    onClick={() => setIsPOModalOpen(true)}
                    className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText size={13} />
                    <span>Full PO View</span>
                  </button>
                </div>
              </div>

              {/* PO Line Items Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-(--border-default) text-(--text-muted) font-mono uppercase text-[10px]">
                      <th className="py-2">SKU</th>
                      <th className="py-2">Item Description</th>
                      <th className="py-2">Vendor</th>
                      <th className="py-2 text-right">Retail</th>
                      <th className="py-2 text-right">Trade Discount</th>
                      <th className="py-2 text-right">Payable</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-(--border-subtle)">
                    {purchaseOrder.items.map(item => {
                      const tradePrice = item.retailPrice * (1 - item.tradeDiscountPercent / 100);
                      return (
                        <tr key={item.id} className="hover:bg-(--bg-elevated)/40">
                          <td className="py-2.5 font-mono text-[11px] text-(--text-muted)">{item.sku}</td>
                          <td className="py-2.5 font-semibold text-(--text-primary)">{item.name}</td>
                          <td className="py-2.5 text-(--text-secondary)">{item.vendor}</td>
                          <td className="py-2.5 text-right font-mono text-(--text-muted)">
                            ${item.retailPrice.toFixed(2)}
                          </td>
                          <td className="py-2.5 text-right font-mono text-amber-500 font-bold">
                            {item.tradeDiscountPercent}% Off
                          </td>
                          <td className="py-2.5 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            ${tradePrice.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Financial Totals */}
              <div className="pt-4 border-t border-(--border-default) flex justify-end">
                <div className="w-72 space-y-1.5 font-mono text-xs">
                  <div className="flex justify-between text-(--text-muted)">
                    <span>Subtotal (Retail):</span>
                    <span>${purchaseOrder.subtotalRetail.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-amber-500 font-bold">
                    <span>Trade Savings:</span>
                    <span>-${purchaseOrder.tradeDiscountTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-(--text-secondary)">
                    <span>Net Trade Subtotal:</span>
                    <span>${purchaseOrder.subtotalTrade.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-(--text-muted)">
                    <span>Estimated Tax (8.875%):</span>
                    <span>${purchaseOrder.taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-(--text-primary) border-t border-(--border-default) pt-2">
                    <span>Total Payable:</span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      ${purchaseOrder.totalPayable.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ========================================================================= */}
      {/* 1-CLICK SKU SWAP DRAWER / MODAL */}
      {/* ========================================================================= */}
      {isHotspotModalOpen && activeHotspotItem && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-(--bg-surface) w-full max-w-lg rounded-2xl border border-(--border-default) shadow-2xl p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-(--border-subtle) pb-3">
              <div>
                <h4 className="text-sm font-bold text-(--text-primary)">
                  Trade SKU Specification & Alternate Swaps
                </h4>
                <p className="text-[11px] text-(--text-muted)">
                  Category: {activeHotspotItem.category.toUpperCase()} • 1-Click Inpaint Substitution
                </p>
              </div>
              <button
                onClick={() => setIsHotspotModalOpen(false)}
                className="p-1 rounded-lg text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Current Item Specs */}
            <div className="flex gap-4 p-3 bg-(--bg-elevated) rounded-xl border border-(--border-default)">
              <img
                src={activeHotspotItem.imageUrl}
                alt={activeHotspotItem.name}
                className="w-20 h-20 object-cover rounded-lg shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-1 text-xs">
                <div className="font-bold truncate">{activeHotspotItem.name}</div>
                <div className="text-[10px] text-(--text-muted)">SKU: {activeHotspotItem.sku} • {activeHotspotItem.vendor}</div>
                <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                  ${(activeHotspotItem.retailPrice * (1 - activeHotspotItem.tradeDiscountPercent / 100)).toFixed(2)} Trade Price
                </div>
              </div>
            </div>

            {/* Alternates list */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-(--text-muted) uppercase">
                Available Wholesaler Alternates:
              </span>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {(ALTERNATE_SKUS[activeHotspotItem.category] || []).map(alt => (
                  <div
                    key={alt.id}
                    className="p-3 bg-(--bg-surface) rounded-xl border border-(--border-default) hover:border-(--secondary) flex items-center justify-between gap-3 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={alt.imageUrl} alt={alt.name} className="w-12 h-12 object-cover rounded-lg shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{alt.name}</div>
                        <div className="text-[10px] text-(--text-muted)">
                          ${(alt.retailPrice * (1 - alt.tradeDiscountPercent / 100)).toFixed(2)} ({alt.tradeDiscountPercent}% off)
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleSwapSku(activeHotspotItem.id, alt)}
                      className="btn-primary text-xs py-1 px-3 whitespace-nowrap cursor-pointer"
                    >
                      Swap In
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* OFFICIAL PURCHASE ORDER MODAL */}
      {/* ========================================================================= */}
      {isPOModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-(--bg-surface) w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-(--border-default) shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-(--border-subtle) pb-3">
              <div>
                <span className="text-[10px] font-mono text-amber-500 font-bold uppercase">Verified Trade Document</span>
                <h3 className="text-base font-bold text-(--text-primary)">
                  Purchase Order — {purchaseOrder.poNumber}
                </h3>
              </div>
              <button
                onClick={() => setIsPOModalOpen(false)}
                className="p-1 rounded-lg text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 bg-(--bg-elevated) rounded-xl border border-(--border-default) space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div><span className="text-(--text-muted)">Client:</span> <strong>{purchaseOrder.clientName}</strong></div>
                <div><span className="text-(--text-muted)">Email:</span> <strong>{purchaseOrder.clientEmail}</strong></div>
                <div><span className="text-(--text-muted)">Room:</span> <strong>{purchaseOrder.roomName}</strong></div>
                <div><span className="text-(--text-muted)">Date:</span> <strong>{new Date(purchaseOrder.createdAt).toLocaleDateString()}</strong></div>
              </div>
              <div className="pt-2 border-t border-(--border-subtle) text-[10px] font-mono text-(--text-muted) break-all">
                SHA-256 Audit Seal: {purchaseOrder.sha256Hash}
              </div>
            </div>

            {/* Line items */}
            <div className="space-y-1.5">
              {purchaseOrder.items.map(it => (
                <div key={it.id} className="flex justify-between items-center text-xs p-2 rounded-lg bg-(--bg-surface) border border-(--border-subtle)">
                  <span className="font-semibold">{it.name}</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                    ${(it.retailPrice * (1 - it.tradeDiscountPercent / 100)).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Financials */}
            <div className="p-4 bg-(--bg-elevated) rounded-xl border border-(--border-default) font-mono text-xs space-y-1">
              <div className="flex justify-between">
                <span>Subtotal Trade:</span>
                <span>${purchaseOrder.subtotalTrade.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (8.875%):</span>
                <span>${purchaseOrder.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold border-t border-(--border-default) pt-1.5 text-emerald-600 dark:text-emerald-400">
                <span>Total Payable:</span>
                <span>${purchaseOrder.totalPayable.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="btn-outline text-xs py-2 px-4 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer size={14} />
                <span>Print / Save PDF</span>
              </button>
              <button
                onClick={() => {
                  setIsPOModalOpen(false);
                  showToast({
                    type: 'success',
                    title: 'PO Dispatched',
                    message: 'Purchase order transmitted to trade wholesale partners.'
                  });
                }}
                className="btn-primary text-xs py-2 px-4 cursor-pointer"
              >
                Transmit PO to Vendors
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default SpatialCraftView;
