import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  CheckCircle2,
  GitBranch,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { NODE_DEPTH_SPRING, UI_SPRING } from '../data/motionPresets';
import {
  BRANCH_OPTIONS,
  BranchId,
  DISPATCH_NODES,
  DispatchCoordKey,
  ServiceSpec,
  SpatialRect,
} from '../data/workflowData';

interface PipelineNodeCardProps {
  rect: SpatialRect;
  selectedBranch: BranchId;
  selectedServices: ServiceSpec[];
  selectedDispatchKey: DispatchCoordKey;
  isFocused: boolean;
  isOverview?: boolean;
  maxCardHeight?: number;
  onFocus: () => void;
  onSelectDispatchAndFollow: (dispatchKey: DispatchCoordKey) => void;
}

export function PipelineNodeCard({
  rect,
  selectedBranch,
  selectedServices,
  selectedDispatchKey,
  isFocused,
  isOverview = false,
  maxCardHeight,
  onFocus,
  onSelectDispatchAndFollow,
}: PipelineNodeCardProps) {
  const [traceIndex, setTraceIndex] = useState<number>(-1);
  const [isTesting, setIsTesting] = useState(false);

  const activeBranch =
    BRANCH_OPTIONS.find((b) => b.id === selectedBranch) ?? BRANCH_OPTIONS[0];

  const previewServices = selectedServices.slice(0, 3);
  const extraCount = Math.max(0, selectedServices.length - previewServices.length);

  const flowNodes = [
    { id: 'trigger', label: 'New Inquiry' },
    ...previewServices.map((s) => ({ id: s.id, label: s.title })),
    ...(extraCount > 0 ? [{ id: 'more', label: `+${extraCount} more` }] : []),
    { id: 'crm-sync', label: 'Saved in CRM' },
  ];

  const estimatedRollout =
    selectedServices.length <= 1
      ? '3–5 days'
      : selectedServices.length <= 3
      ? '1–2 weeks'
      : '2–3 weeks';

  useEffect(() => {
    setTraceIndex(-1);
    setIsTesting(false);
  }, [selectedBranch, selectedServices.length]);

  useEffect(() => {
    if (!isTesting) return;
    if (traceIndex >= flowNodes.length - 1) {
      const doneTimer = window.setTimeout(() => setIsTesting(false), 320);
      return () => window.clearTimeout(doneTimer);
    }
    const stepTimer = window.setTimeout(() => {
      setTraceIndex((prev) => prev + 1);
    }, 340);
    return () => window.clearTimeout(stepTimer);
  }, [isTesting, traceIndex, flowNodes.length]);

  const handleRunTest = () => {
    setTraceIndex(0);
    setIsTesting(true);
  };

  const hasCompletedRun = !isTesting && traceIndex >= flowNodes.length - 1;

  return (
    <motion.article
      id="pipeline"
      onClick={onFocus}
      data-card-scroll={maxCardHeight ? 'true' : undefined}
      style={{
        left: rect.x - rect.width / 2,
        top: rect.y - rect.height / 2,
        width: rect.width,
        minHeight: maxCardHeight ? Math.min(rect.height, maxCardHeight) : rect.height,
        maxHeight: maxCardHeight,
      }}
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{
        opacity: isFocused ? 1 : isOverview ? 0.95 : 0.44,
        scale: isFocused ? 1 : isOverview ? 1 : 0.955,
        y: 0,
      }}
      whileHover={!isFocused && !isOverview ? { opacity: 0.88, scale: 0.982 } : undefined}
      transition={NODE_DEPTH_SPRING}
      className={`absolute rounded-2xl bg-white dark:bg-[#1E2025] border transition-[border-color,box-shadow,background-color] duration-300 flex flex-col ${
        maxCardHeight ? 'overflow-y-auto overscroll-contain no-scrollbar' : ''
      } ${
        isFocused
          ? 'border-[#1E2025] dark:border-[#FACC15] shadow-[0_24px_56px_-16px_rgba(30,32,37,0.2)] dark:shadow-[0_24px_56px_-16px_rgba(0,0,0,0.65)] ring-4 ring-[#FACC15]/35'
          : 'border-[#DCE0E5] dark:border-[#2E323B] cursor-pointer'
      }`}
    >
      {/* Clear Top Step Header */}
      <div className="sticky top-0 z-10 shrink-0 px-4 md:px-5 py-2.5 md:py-3 bg-[#1E2025] dark:bg-[#141619] text-white rounded-t-[15px] flex items-center justify-between gap-3">
        <span className="text-xs font-semibold tracking-tight text-[#FACC15] inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Step 7 · Plan Preview</span>
        </span>
        <span className="text-[11px] font-medium text-[#CBD5E1] truncate">
          {selectedServices.length} {selectedServices.length === 1 ? 'service' : 'services'} · Est.{' '}
          {estimatedRollout}
        </span>
      </div>

      <div className="p-4 md:p-6 flex-1 flex flex-col justify-between">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 md:gap-3">
          <div>
            <h2 className="text-base sm:text-lg md:text-2xl font-bold tracking-tight text-[#1E2025] dark:text-[#F4F5F7]">
              Your {activeBranch.shortTitle} plan
            </h2>
            <p className="mt-0.5 text-[11px] sm:text-xs md:text-sm text-[#525866] dark:text-[#A1A7B3]">
              Step-by-step preview of what you picked. Test it, or choose how to connect below.
            </p>
          </div>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={UI_SPRING}
            onClick={(e) => {
              e.stopPropagation();
              handleRunTest();
            }}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              hasCompletedRun
                ? 'bg-[#15803D] text-white'
                : 'bg-[#1E2025] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#181A1F] hover:opacity-90'
            }`}
          >
            {isTesting ? (
              <span>Previewing...</span>
            ) : hasCompletedRun ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Looks Good · Replay</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Preview Flow</span>
              </>
            )}
          </motion.button>
        </div>

        {/* Live Interactive Chain Built from Selected Services */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-3 md:mt-4 p-2.5 md:p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#141619] border border-[#E6E8EC] dark:border-[#2E323B]"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {flowNodes.map((item, idx) => {
              const isCurrent = traceIndex === idx;
              const isPassed = traceIndex > idx || hasCompletedRun;
              return (
                <div key={item.id} className="inline-flex items-center gap-1.5">
                  <motion.div
                    animate={
                      isCurrent
                        ? { scale: [1, 1.05, 1] }
                        : { scale: 1 }
                    }
                    transition={{ duration: 0.25 }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                      isPassed
                        ? 'bg-[#DCFCE7] dark:bg-[#16A34A]/20 border-[#16A34A]/60 text-[#15803D] dark:text-[#4ADE80]'
                        : isCurrent
                        ? 'bg-[#FEF9C3] dark:bg-[#FACC15]/25 border-[#EAB308] text-[#1E2025] dark:text-[#FACC15]'
                        : 'bg-white dark:bg-[#23262D] border-[#DCE0E5] dark:border-[#343842] text-[#1E2025] dark:text-[#E5E7EB]'
                    }`}
                  >
                    {isPassed ? (
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                    ) : (
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          isCurrent ? 'bg-[#CA8A04] dark:bg-[#FACC15]' : 'bg-[#9CA3AF]'
                        }`}
                      />
                    )}
                    <span className="whitespace-nowrap">{item.label}</span>
                  </motion.div>
                  {idx < flowNodes.length - 1 && (
                    <ArrowRight
                      className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                        isPassed
                          ? 'text-[#16A34A] dark:text-[#4ADE80]'
                          : 'text-[#9CA3AF] dark:text-[#6B7280]'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Conditional Routing to Step 8 (Left / Center / Right) */}
        <div className="mt-3 md:mt-4 pt-3 md:pt-3.5 border-t border-[#E6E8EC] dark:border-[#2E323B]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E2025] dark:text-[#F4F5F7]">
              <GitBranch className="w-3.5 h-3.5 text-[#CA8A04] dark:text-[#FACC15]" />
              <span>How would you like to continue?</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-2.5">
            {DISPATCH_NODES.map((route) => {
              const isSelected = route.coordKey === selectedDispatchKey;
              return (
                <motion.button
                  key={route.coordKey}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.975 }}
                  transition={UI_SPRING}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDispatchAndFollow(route.coordKey);
                  }}
                  className={`text-left px-3 py-2.5 md:p-3 rounded-xl border transition-colors flex flex-row items-center justify-between gap-2 md:flex-col md:items-stretch cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2025] dark:focus-visible:ring-[#FACC15] ${
                    isSelected
                      ? 'bg-[#FEF9C3]/80 dark:bg-[#FACC15]/15 border-[#EAB308] dark:border-[#FACC15] text-[#1E2025] dark:text-white'
                      : 'bg-[#F8F9FA] dark:bg-[#262930] border-[#DCE0E5] dark:border-[#343842] hover:border-[#1E2025]/40 dark:hover:border-white/30 text-[#1E2025] dark:text-[#F4F5F7]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 md:justify-between">
                      <span className="text-[10.5px] font-semibold text-[#646A75] dark:text-[#9CA3AF]">
                        {route.pathLabel}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#CA8A04] dark:text-[#FACC15] shrink-0" />}
                    </div>
                    <div className="mt-0.5 text-xs md:text-sm font-bold truncate">{route.title}</div>
                  </div>
                  <div className="md:mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E2025] dark:text-[#FACC15] whitespace-nowrap shrink-0">
                    <span>Choose Option</span>
                    <ArrowDown className="w-3 h-3" />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
