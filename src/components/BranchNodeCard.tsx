import { motion } from 'motion/react';
import { ArrowDown, GitBranch } from 'lucide-react';
import { NODE_DEPTH_SPRING, UI_SPRING } from '../data/motionPresets';
import { BranchOption, CaseCoordKey, SpatialRect } from '../data/workflowData';

interface BranchNodeCardProps {
  rect: SpatialRect;
  branch: BranchOption;
  selectedCaseKey: CaseCoordKey;
  isSelected: boolean;
  isFocused: boolean;
  isOverview?: boolean;
  maxCardHeight?: number;
  onSelectBranch: () => void;
  onSelectCaseAndFollow: (caseKey: CaseCoordKey) => void;
}

export function BranchNodeCard({
  rect,
  branch,
  selectedCaseKey,
  isSelected,
  isFocused,
  isOverview = false,
  maxCardHeight,
  onSelectBranch,
  onSelectCaseAndFollow,
}: BranchNodeCardProps) {
  const targetOpacity =
    isFocused && isSelected
      ? 1
      : isSelected
      ? isOverview
        ? 0.96
        : 0.68
      : isOverview
      ? 0.55
      : isFocused
      ? 0.42
      : 0.28;

  const targetScale =
    isFocused && isSelected
      ? 1
      : isSelected
      ? isOverview
        ? 1
        : 0.968
      : 0.945;

  return (
    <motion.article
      id={`branch-${branch.id}`}
      onClick={onSelectBranch}
      data-card-scroll={maxCardHeight ? 'true' : undefined}
      style={{
        left: rect.x - rect.width / 2,
        top: rect.y - rect.height / 2,
        width: rect.width,
        minHeight: maxCardHeight ? Math.min(rect.height, maxCardHeight) : rect.height,
        maxHeight: maxCardHeight,
      }}
      initial={{ opacity: 0, y: 18, scale: 0.95 }}
      animate={{
        opacity: targetOpacity,
        scale: targetScale,
        y: 0,
      }}
      whileHover={
        !(isFocused && isSelected) && !isOverview
          ? { opacity: isSelected ? 0.92 : 0.78, scale: 0.982 }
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
          : 'bg-[#F8F9FA] dark:bg-[#191B20] border-[#DCE0E5] dark:border-[#2C3038]'
      }`}
    >
      {/* Clear Top Step Header */}
      <div
        className={`sticky top-0 z-10 shrink-0 px-4 md:px-5 py-2.5 md:py-3 rounded-t-[15px] flex items-center justify-between gap-3 ${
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
          <GitBranch className="w-3.5 h-3.5" />
          <span>Step 4 · {branch.conditionLabel}</span>
        </span>
        <span className="text-[11px] font-medium truncate">
          {branch.shortTitle}
        </span>
      </div>

      <div className="p-4 md:p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-base font-bold text-[#1E2025] dark:text-[#F4F5F7]">
            Pick a {branch.shortTitle} example
          </div>
          <p className="mt-0.5 text-xs text-[#525866] dark:text-[#A1A7B3]">
            Click any project below to see how it works.
          </p>
        </div>

        <div onClick={(e) => e.stopPropagation()} className="mt-3 space-y-2">
          {branch.caseStudies.map((cs) => {
            const isCaseActive = isSelected && selectedCaseKey === cs.coordKey;
            return (
              <motion.button
                key={cs.coordKey}
                type="button"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.985 }}
                transition={UI_SPRING}
                onClick={() => onSelectCaseAndFollow(cs.coordKey)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors duration-150 flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2025] dark:focus-visible:ring-[#FACC15] ${
                  isCaseActive
                    ? 'bg-[#FEF9C3]/80 dark:bg-[#FACC15]/15 border-[#EAB308] dark:border-[#FACC15] text-[#1E2025] dark:text-white'
                    : 'bg-[#F8F9FA] dark:bg-[#23262D] border-[#DCE0E5] dark:border-[#343842] hover:border-[#1E2025]/40 dark:hover:border-white/30 text-[#1E2025] dark:text-[#F4F5F7]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[#CA8A04] dark:text-[#FACC15] tabular-nums">
                    {cs.routeLabel}
                  </div>
                  <div className="text-xs md:text-sm font-bold leading-snug">
                    {cs.title}
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10.5px] font-semibold shrink-0 whitespace-nowrap ${
                    isCaseActive
                      ? 'bg-[#FACC15] text-[#181A1F]'
                      : 'bg-white dark:bg-[#1E2025] border border-[#DCE0E5] dark:border-[#343842] text-[#1E2025] dark:text-[#F4F5F7]'
                  }`}
                >
                  <span>View Project</span>
                  <ArrowDown className="w-3 h-3" />
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.article>
  );
}
