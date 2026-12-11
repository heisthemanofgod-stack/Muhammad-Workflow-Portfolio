import { motion } from 'motion/react';
import { ArrowDown, Play, Zap } from 'lucide-react';
import { NODE_DEPTH_SPRING } from '../data/motionPresets';
import { SpatialRect, TRIGGER_DATA } from '../data/workflowData';

interface TriggerNodeProps {
  rect: SpatialRect;
  isFocused: boolean;
  isOverview?: boolean;
  onFocus: () => void;
  onLaunchWorkflow: () => void;
  onJumpToBooking: () => void;
}

export function TriggerNode({
  rect,
  isFocused,
  isOverview = false,
  onFocus,
  onLaunchWorkflow,
  onJumpToBooking,
}: TriggerNodeProps) {
  return (
    <motion.article
      id="trigger"
      onClick={onFocus}
      style={{
        left: rect.x - rect.width / 2,
        top: rect.y - rect.height / 2,
        width: rect.width,
        minHeight: rect.height,
      }}
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{
        opacity: isFocused ? 1 : isOverview ? 0.95 : 0.44,
        scale: isFocused ? 1 : isOverview ? 1 : 0.955,
        y: 0,
      }}
      whileHover={!isFocused && !isOverview ? { opacity: 0.88, scale: 0.982 } : undefined}
      transition={NODE_DEPTH_SPRING}
      className={`absolute rounded-2xl bg-white dark:bg-[#1E2025] border transition-[border-color,box-shadow,background-color] duration-300 ${
        isFocused
          ? 'border-[#1E2025] dark:border-[#FACC15] shadow-[0_24px_56px_-16px_rgba(30,32,37,0.2)] dark:shadow-[0_24px_56px_-16px_rgba(0,0,0,0.65)] ring-4 ring-[#FACC15]/35'
          : 'border-[#DCE0E5] dark:border-[#2E323B] cursor-pointer'
      }`}
    >
      {/* Clear Top Step Header */}
      <div className="px-5 py-3 bg-[#1E2025] dark:bg-[#141619] text-white rounded-t-[15px] flex items-center justify-between gap-3">
        <span className="text-xs font-semibold tracking-tight text-[#FACC15]">
          {TRIGGER_DATA.stepTitle}
        </span>
        <Zap className="w-3.5 h-3.5 text-[#FACC15]" />
      </div>

      {/* Airy Body */}
      <div className="p-6 md:p-7">
        <h1 className="text-2xl md:text-[32px] font-bold leading-[1.15] tracking-tight text-[#1E2025] dark:text-[#F4F5F7] [text-wrap:balance]">
          {TRIGGER_DATA.headline}
        </h1>
        <p className="mt-3 text-sm md:text-[15px] leading-relaxed text-[#525866] dark:text-[#A1A7B3]">
          {TRIGGER_DATA.subheadline}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onLaunchWorkflow();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs md:text-sm font-semibold text-[#181A1F] bg-[#FACC15] hover:bg-[#FDE047] active:scale-[0.98] rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{TRIGGER_DATA.primaryCta}</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onJumpToBooking();
            }}
            className="px-4 py-2.5 text-xs md:text-sm font-medium text-[#1E2025] dark:text-[#F4F5F7] hover:bg-[#F3F4F6] dark:hover:bg-[#2A2D35] border border-[#DCE0E5] dark:border-[#343842] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {TRIGGER_DATA.secondaryCta}
          </button>
        </div>

        <div className="mt-6 pt-4 border-t border-[#E6E8EC] dark:border-[#2E323B] space-y-1">
          <div className="text-[11px] font-medium text-[#525866] dark:text-[#A1A7B3]">
            {TRIGGER_DATA.guideHint}
          </div>
          <div className="text-xs font-medium text-[#646A75] dark:text-[#9CA3AF]">
            {TRIGGER_DATA.stackSummary}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
