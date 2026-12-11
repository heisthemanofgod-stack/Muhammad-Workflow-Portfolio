import { motion } from 'motion/react';
import { ArrowDown, Check, GitBranch } from 'lucide-react';
import { NODE_DEPTH_SPRING, UI_SPRING } from '../data/motionPresets';
import {
  BRANCH_OPTIONS,
  BranchId,
  CONDITION_PROMPT,
  SpatialRect,
} from '../data/workflowData';

interface ConditionNodeProps {
  rect: SpatialRect;
  isFocused: boolean;
  isOverview?: boolean;
  maxCardHeight?: number;
  selectedBranch: BranchId;
  onFocus: () => void;
  onSelectBranchAndFollow: (branchId: BranchId) => void;
}

export function ConditionNode({
  rect,
  isFocused,
  isOverview = false,
  maxCardHeight,
  selectedBranch,
  onFocus,
  onSelectBranchAndFollow,
}: ConditionNodeProps) {
  return (
    <motion.article
      id="condition"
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
        <span className="text-xs font-semibold tracking-tight text-[#FACC15]">
          {CONDITION_PROMPT.stepTitle}
        </span>
        <GitBranch className="w-3.5 h-3.5 text-[#FACC15]" />
      </div>

      <div className="p-4 md:p-6 flex-1 flex flex-col justify-between">
        <div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-[#1E2025] dark:text-[#F4F5F7] [text-wrap:balance]">
            {CONDITION_PROMPT.title}
          </h2>
          <p className="mt-1 md:mt-1.5 text-xs md:text-sm text-[#525866] dark:text-[#A1A7B3]">
            {CONDITION_PROMPT.subtitle}
          </p>
        </div>

        <div className="mt-3 md:mt-5 grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-3">
          {BRANCH_OPTIONS.map((option) => {
            const isSelected = option.id === selectedBranch;
            return (
              <motion.button
                key={option.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.975 }}
                transition={UI_SPRING}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectBranchAndFollow(option.id);
                }}
                className={`group text-left p-2.5 md:p-4 rounded-xl border transition-colors duration-150 flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2025] dark:focus-visible:ring-[#FACC15] ${
                  isSelected
                    ? 'bg-[#FEF9C3]/80 dark:bg-[#FACC15]/15 border-[#EAB308] dark:border-[#FACC15] text-[#1E2025] dark:text-white'
                    : 'bg-[#F8F9FA] dark:bg-[#262930] border-[#DCE0E5] dark:border-[#343842] hover:border-[#1E2025]/40 dark:hover:border-white/30 text-[#1E2025] dark:text-[#F4F5F7]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10.5px] md:text-[11px] font-semibold text-[#646A75] dark:text-[#9CA3AF]">
                      {option.pathLabel}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#CA8A04] dark:text-[#FACC15]" />}
                  </div>
                  <div className="mt-0.5 md:mt-1 text-sm font-bold text-[#1E2025] dark:text-white">
                    {option.shortTitle}
                  </div>
                  <p className="mt-0.5 md:mt-1 text-[11px] md:text-xs leading-snug text-[#525866] dark:text-[#A1A7B3]">
                    {option.questionAnswer}
                  </p>
                </div>

                <div className="mt-2 md:mt-3 pt-2 md:pt-2.5 border-t border-[#E6E8EC] dark:border-[#343842] inline-flex items-center gap-1 text-xs font-semibold text-[#1E2025] dark:text-[#FACC15]">
                  <span>See Examples</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.article>
  );
}
