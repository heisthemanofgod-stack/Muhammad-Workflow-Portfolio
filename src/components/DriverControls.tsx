import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  LocateFixed,
  Maximize2,
  Minus,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import { FADE_SLIDE_TRANSITION } from '../data/motionPresets';
import {
  ALL_CASE_STUDIES,
  BranchId,
  CaseCoordKey,
  DispatchCoordKey,
  SpatialLayout,
  StepId,
  WORKFLOW_STEPS,
} from '../data/workflowData';

interface DriverControlsProps {
  layout: SpatialLayout;
  activeStepIndex: number;
  navDirection?: number;
  selectedBranch: BranchId;
  selectedCaseKey: CaseCoordKey;
  selectedDispatchKey: DispatchCoordKey;
  viewMode: 'focus' | 'overview' | 'freepan';
  currentZoom: number;
  cameraX: number;
  cameraY: number;
  viewportWidth: number;
  viewportHeight: number;
  isDark: boolean;
  onToggleTheme: () => void;
  onPrev: () => void;
  onNext: () => void;
  onJumpToStep: (stepId: StepId) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleOverview: () => void;
  onRefocus: () => void;
}

const DISPATCH_KEYS: DispatchCoordKey[] = [
  'dispatch_email',
  'dispatch_prep',
  'dispatch_whatsapp',
];

export function DriverControls({
  layout,
  activeStepIndex,
  navDirection = 1,
  selectedBranch,
  selectedCaseKey,
  selectedDispatchKey,
  viewMode,
  currentZoom,
  cameraX,
  cameraY,
  viewportWidth,
  viewportHeight,
  isDark,
  onToggleTheme,
  onPrev,
  onNext,
  onJumpToStep,
  onZoomIn,
  onZoomOut,
  onToggleOverview,
  onRefocus,
}: DriverControlsProps) {
  const currentStep = WORKFLOW_STEPS[activeStepIndex] ?? WORKFLOW_STEPS[0];
  const zoomPercent = Math.round(currentZoom * 100);

  const mapW = 96;
  const mapH = Math.round((layout.canvasHeight / layout.canvasWidth) * mapW);
  const scaleX = mapW / layout.canvasWidth;
  const scaleY = mapH / layout.canvasHeight;

  const viewRectX = Math.max(0, (-cameraX / currentZoom) * scaleX);
  const viewRectY = Math.max(0, (-cameraY / currentZoom) * scaleY);
  const viewRectW = Math.min(mapW, (viewportWidth / currentZoom) * scaleX);
  const viewRectH = Math.min(mapH, (viewportHeight / currentZoom) * scaleY);

  const { nodes } = layout;

  const miniNodes: { id: StepId; rect: typeof nodes.trigger; active: boolean }[] = [
    { id: 'trigger', rect: nodes.trigger, active: activeStepIndex === 0 },
    { id: 'information', rect: nodes.information, active: activeStepIndex === 1 },
    { id: 'condition', rect: nodes.condition, active: activeStepIndex === 2 },
    {
      id: 'branch',
      rect:
        selectedBranch === 'crm'
          ? nodes.branch_crm
          : selectedBranch === 'ai'
          ? nodes.branch_ai
          : nodes.branch_omnichannel,
      active: activeStepIndex === 3,
    },
    {
      id: 'caseAction',
      rect: nodes[selectedCaseKey],
      active: activeStepIndex === 4,
    },
    { id: 'actions', rect: nodes.actions, active: activeStepIndex === 5 },
    { id: 'pipeline', rect: nodes.pipeline, active: activeStepIndex === 6 },
    { id: 'dispatch', rect: nodes[selectedDispatchKey], active: activeStepIndex === 7 },
    { id: 'booking', rect: nodes.booking, active: activeStepIndex === 8 },
  ];

  return (
    <>
      {/* Bottom Floating Driver Dock with Theme Toggle */}
      <div className="fixed bottom-[max(0.625rem,env(safe-area-inset-bottom))] sm:bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-[96vw]">
        <div className="flex items-center gap-0.5 sm:gap-1.5 px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-xl bg-[#1E2025] dark:bg-[#262930] text-white border border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.28)]">
          <button
            type="button"
            onClick={onPrev}
            disabled={activeStepIndex === 0 && viewMode === 'focus'}
            aria-label="Previous step"
            title="Previous step"
            className="p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-[#CBD5E1] hover:text-white hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-default"
          >
            <ChevronUp className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onRefocus}
            title="Center view on current step"
            className="px-1.5 sm:px-2 py-1 min-h-[36px] inline-flex items-center rounded-lg hover:bg-white/10 text-left transition-colors whitespace-nowrap shrink-0 cursor-pointer overflow-hidden"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={currentStep.id}
                initial={{ opacity: 0, y: navDirection >= 0 ? 8 : -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: navDirection >= 0 ? -8 : 8 }}
                transition={FADE_SLIDE_TRANSITION}
                className="inline-flex items-center"
              >
                <span className="text-xs font-bold text-[#FACC15] tabular-nums">
                  <span className="hidden sm:inline">Step </span>
                  {Number(currentStep.index)}/{WORKFLOW_STEPS.length}
                </span>
                <span className="ml-1.5 text-xs font-medium text-white sm:hidden max-w-[76px] truncate">
                  {currentStep.shortLabel}
                </span>
                <span className="ml-2 text-xs font-medium text-white hidden sm:inline">
                  {currentStep.label}
                </span>
              </motion.span>
            </AnimatePresence>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={activeStepIndex === WORKFLOW_STEPS.length - 1 && viewMode === 'focus'}
            aria-label="Next step"
            title="Next step"
            className="p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-[#CBD5E1] hover:text-white hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-default"
          >
            <ChevronDown className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-white/15 mx-0.5" aria-hidden="true" />

          <button
            type="button"
            onClick={onZoomOut}
            aria-label="Zoom out"
            title="Zoom out"
            className="p-2 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer hidden sm:inline-flex"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <span className="text-[11px] font-medium text-[#E5E7EB] tabular-nums w-10 text-center hidden md:inline">
            {zoomPercent}%
          </span>

          <button
            type="button"
            onClick={onZoomIn}
            aria-label="Zoom in"
            title="Zoom in"
            className="p-2 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer hidden sm:inline-flex"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={viewMode === 'freepan' ? onRefocus : onToggleOverview}
            title={
              viewMode === 'overview'
                ? 'Zoom back into current step'
                : viewMode === 'freepan'
                ? 'Center back on current step'
                : 'See full tour map'
            }
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'overview'
                ? 'bg-[#FACC15] text-[#181A1F]'
                : 'bg-white/10 hover:bg-white/15 text-white'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {viewMode === 'overview' ? (
                <motion.span
                  key="overview"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex items-center gap-1.5"
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  <span>Zoom In</span>
                </motion.span>
              ) : viewMode === 'freepan' ? (
                <motion.span
                  key="freepan"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex items-center gap-1.5"
                >
                  <LocateFixed className="w-3.5 h-3.5 text-[#FACC15]" />
                  <span>Recenter</span>
                </motion.span>
              ) : (
                <motion.span
                  key="focus"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex items-center gap-1.5"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Full Map</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <div className="h-4 w-px bg-white/15 mx-0.5" aria-hidden="true" />

          {/* Dark / Light Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Light Theme' : 'Dark Theme'}
            className="p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-[#FACC15] hover:bg-white/10 transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Desktop Vertical Spatial Minimap */}
      <aside
        aria-label="Tour map"
        className="hidden lg:block fixed bottom-5 right-5 z-40 rounded-xl bg-white/95 dark:bg-[#1E2025]/95 backdrop-blur-md border border-[#DCE0E5] dark:border-[#2E323B] p-2.5 shadow-[0_12px_30px_rgba(30,32,37,0.12)] transition-colors duration-300"
      >
        <div className="text-[10px] font-semibold text-[#525866] dark:text-[#A1A7B3] mb-1.5 text-center">
          Tour Map
        </div>

        <svg
          width={mapW}
          height={mapH}
          viewBox={`0 0 ${mapW} ${mapH}`}
          className="rounded-lg bg-[#F3F4F6] dark:bg-[#141619] border border-[#E2E5EA] dark:border-[#2C3038] overflow-hidden"
        >
          {/* Inactive branches & sibling cases */}
          {selectedBranch !== 'crm' && (
            <rect
              x={(nodes.branch_crm.x - nodes.branch_crm.width / 2) * scaleX}
              y={(nodes.branch_crm.y - nodes.branch_crm.height / 2) * scaleY}
              width={Math.max(4, nodes.branch_crm.width * scaleX)}
              height={Math.max(4, nodes.branch_crm.height * scaleY)}
              rx="1.5"
              fill={isDark ? '#2E323B' : '#CBD5E1'}
            />
          )}
          {selectedBranch !== 'ai' && (
            <rect
              x={(nodes.branch_ai.x - nodes.branch_ai.width / 2) * scaleX}
              y={(nodes.branch_ai.y - nodes.branch_ai.height / 2) * scaleY}
              width={Math.max(4, nodes.branch_ai.width * scaleX)}
              height={Math.max(4, nodes.branch_ai.height * scaleY)}
              rx="1.5"
              fill={isDark ? '#2E323B' : '#CBD5E1'}
            />
          )}
          {selectedBranch !== 'omnichannel' && (
            <rect
              x={(nodes.branch_omnichannel.x - nodes.branch_omnichannel.width / 2) * scaleX}
              y={(nodes.branch_omnichannel.y - nodes.branch_omnichannel.height / 2) * scaleY}
              width={Math.max(4, nodes.branch_omnichannel.width * scaleX)}
              height={Math.max(4, nodes.branch_omnichannel.height * scaleY)}
              rx="1.5"
              fill={isDark ? '#2E323B' : '#CBD5E1'}
            />
          )}

          {ALL_CASE_STUDIES.filter((cs) => cs.coordKey !== selectedCaseKey).map((cs) => {
            const rect = nodes[cs.coordKey];
            return (
              <rect
                key={cs.coordKey}
                x={(rect.x - rect.width / 2) * scaleX}
                y={(rect.y - rect.height / 2) * scaleY}
                width={Math.max(4, rect.width * scaleX)}
                height={Math.max(4, rect.height * scaleY)}
                rx="1.5"
                fill={isDark ? '#2E323B' : '#CBD5E1'}
              />
            );
          })}

          {DISPATCH_KEYS.filter((k) => k !== selectedDispatchKey).map((k) => {
            const rect = nodes[k];
            return (
              <rect
                key={k}
                x={(rect.x - rect.width / 2) * scaleX}
                y={(rect.y - rect.height / 2) * scaleY}
                width={Math.max(4, rect.width * scaleX)}
                height={Math.max(4, rect.height * scaleY)}
                rx="1.5"
                fill={isDark ? '#2E323B' : '#CBD5E1'}
              />
            );
          })}

          {miniNodes.map((n) => (
            <rect
              key={n.id}
              x={(n.rect.x - n.rect.width / 2) * scaleX}
              y={(n.rect.y - n.rect.height / 2) * scaleY}
              width={Math.max(6, n.rect.width * scaleX)}
              height={Math.max(5, n.rect.height * scaleY)}
              rx="1.5"
              fill={n.active ? '#EAB308' : isDark ? '#F4F5F7' : '#1E2025'}
              opacity={n.active ? 1 : 0.72}
              className="cursor-pointer transition-opacity hover:opacity-100"
              onClick={() => onJumpToStep(n.id)}
            />
          ))}

          <rect
            x={viewRectX}
            y={viewRectY}
            width={Math.max(8, viewRectW)}
            height={Math.max(8, viewRectH)}
            fill="rgba(250, 204, 21, 0.16)"
            stroke={isDark ? '#FACC15' : '#1E2025'}
            strokeWidth="1.25"
            rx="1.5"
            className="pointer-events-none"
          />
        </svg>
      </aside>
    </>
  );
}
