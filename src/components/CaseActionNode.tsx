import { motion } from 'motion/react';
import { ArrowDown, ArrowRight, Layers } from 'lucide-react';
import { NODE_DEPTH_SPRING } from '../data/motionPresets';
import { CaseStudyItem, SpatialRect } from '../data/workflowData';

interface CaseActionNodeProps {
  rect: SpatialRect;
  caseStudy: CaseStudyItem;
  isBranchActive: boolean;
  isSelected: boolean;
  isFocused: boolean;
  isOverview?: boolean;
  maxCardHeight?: number;
  onSelectAndFocus: () => void;
  onProceedToActions: () => void;
}

export function CaseActionNode({
  rect,
  caseStudy,
  isBranchActive,
  isSelected,
  isFocused,
  isOverview = false,
  maxCardHeight,
  onSelectAndFocus,
  onProceedToActions,
}: CaseActionNodeProps) {
  const targetOpacity =
    isFocused && isSelected
      ? 1
      : isSelected
      ? isOverview
        ? 0.96
        : 0.7
      : isBranchActive
      ? isOverview
        ? 0.76
        : isFocused
        ? 0.7
        : 0.48
      : isOverview
      ? 0.42
      : 0.24;

  const targetScale =
    isFocused && isSelected
      ? 1
      : isSelected
      ? isOverview
        ? 1
        : 0.968
      : isBranchActive
      ? 0.955
      : 0.935;

  return (
    <motion.article
      id={caseStudy.coordKey}
      onClick={onSelectAndFocus}
      data-card-scroll={maxCardHeight ? 'true' : undefined}
      style={{
        left: rect.x - rect.width / 2,
        top: rect.y - rect.height / 2,
        width: rect.width,
        minHeight: maxCardHeight ? Math.min(rect.height, maxCardHeight) : rect.height,
        maxHeight: maxCardHeight,
      }}
      initial={{ opacity: 0, y: 18, scale: 0.94 }}
      animate={{
        opacity: targetOpacity,
        scale: targetScale,
        y: 0,
      }}
      whileHover={
        !(isFocused && isSelected) && !isOverview
          ? { opacity: isBranchActive ? 0.94 : 0.68, scale: isBranchActive ? 0.985 : 0.955 }
          : undefined
      }
      transition={NODE_DEPTH_SPRING}
      className={`absolute rounded-2xl border transition-[border-color,box-shadow,background-color] duration-300 cursor-pointer flex flex-col ${
        maxCardHeight ? 'overflow-y-auto overscroll-contain no-scrollbar' : ''
      } ${
        isFocused && isSelected
          ? 'bg-white dark:bg-[#1E2025] border-[#1E2025] dark:border-[#FACC15] shadow-[0_20px_50px_-15px_rgba(30,32,37,0.16)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)] ring-4 ring-[#FACC15]/35'
          : isSelected
          ? 'bg-white dark:bg-[#1E2025] border-[#EAB308]'
          : isBranchActive
          ? 'bg-white dark:bg-[#1E2025] border-[#DCE0E5] dark:border-[#2E323B]'
          : 'bg-[#F8F9FA] dark:bg-[#191B20] border-[#DCE0E5] dark:border-[#2C3038]'
      }`}
    >
      {/* Clear Top Step Header */}
      <div
        className={`sticky top-0 z-10 shrink-0 px-4 py-2.5 rounded-t-[15px] flex items-center justify-between gap-2 ${
          isSelected
            ? 'bg-[#1E2025] dark:bg-[#141619] text-white'
            : 'bg-[#EAECEF] dark:bg-[#23262D] text-[#525866] dark:text-[#9CA3AF]'
        }`}
      >
        <span
          className={`text-xs font-semibold tracking-tight inline-flex items-center gap-1.5 ${
            isSelected ? 'text-[#FACC15]' : 'text-[#525866] dark:text-[#9CA3AF]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Step 5 · Real Project</span>
        </span>
        <span className="text-[11px] font-bold tabular-nums">
          Example {caseStudy.num}
        </span>
      </div>

      <div className="p-4 md:p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base md:text-lg font-bold text-[#1E2025] dark:text-[#F4F5F7] leading-snug">
            {caseStudy.title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#525866] dark:text-[#A1A7B3]">
            {caseStudy.summary}
          </p>

          <div className="mt-3.5 space-y-2">
            <div className="rounded-lg px-3 py-2 bg-[#F8F9FA] dark:bg-[#141619] border border-[#E6E8EC] dark:border-[#2E323B]">
              <div className="text-[10px] font-bold text-[#646A75] dark:text-[#9CA3AF]">
                The Problem
              </div>
              <p className="mt-0.5 text-[11px] leading-snug text-[#1E2025] dark:text-[#E5E7EB]">
                {caseStudy.challenge}
              </p>
            </div>
            <div className="rounded-lg px-3 py-2 bg-[#FEF9C3]/50 dark:bg-[#FACC15]/10 border border-[#EAB308]/45 dark:border-[#FACC15]/35">
              <div className="text-[10px] font-bold text-[#CA8A04] dark:text-[#FACC15]">
                How We Solved It
              </div>
              <p className="mt-0.5 text-[11px] leading-snug text-[#1E2025] dark:text-[#F4F5F7]">
                {caseStudy.architecture}
              </p>
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-1 text-[10.5px] font-semibold text-[#1E2025] dark:text-[#F4F5F7]">
            {caseStudy.flow.map((step, i) => (
              <span key={step} className="inline-flex items-center gap-1 whitespace-nowrap">
                <span>{step}</span>
                {i < caseStudy.flow.length - 1 && (
                  <ArrowRight className="w-3 h-3 text-[#CA8A04] dark:text-[#FACC15]" />
                )}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#E6E8EC] dark:border-[#2E323B] flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[#646A75] dark:text-[#9CA3AF] truncate">
            {caseStudy.tools}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onProceedToActions();
            }}
            className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSelected
                ? 'bg-[#FACC15] hover:bg-[#FDE047] text-[#181A1F]'
                : 'bg-[#E5E7EB] dark:bg-[#2A2D35] hover:bg-[#D1D5DB] dark:hover:bg-[#343842] text-[#1E2025] dark:text-white'
            }`}
          >
            <span>Pick Services</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
