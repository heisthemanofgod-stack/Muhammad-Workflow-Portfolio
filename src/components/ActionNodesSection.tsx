import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  Check,
  Database,
  FileText,
  MessageSquare,
  PhoneCall,
  RefreshCw,
  Workflow,
} from 'lucide-react';
import {
  FADE_SLIDE_TRANSITION,
  NODE_DEPTH_SPRING,
  UI_SPRING,
} from '../data/motionPresets';
import {
  BRANCH_OPTIONS,
  BranchId,
  SERVICES_LIST,
  ServiceSpec,
  SpatialRect,
} from '../data/workflowData';

interface ActionNodesSectionProps {
  rect: SpatialRect;
  isFocused: boolean;
  isOverview?: boolean;
  maxCardHeight?: number;
  selectedBranch: BranchId;
  selectedActionIds: string[];
  onFocus: () => void;
  onToggleAction: (actionId: string) => void;
  onSelectAllBranchActions: (actionIds: string[]) => void;
  onProceedToPipeline: () => void;
}

function renderServiceIcon(iconName: ServiceSpec['iconName']) {
  const props = { className: 'w-3.5 h-3.5' };
  switch (iconName) {
    case 'database':
      return <Database {...props} />;
    case 'workflow':
      return <Workflow {...props} />;
    case 'phone':
      return <PhoneCall {...props} />;
    case 'sync':
      return <RefreshCw {...props} />;
    case 'file':
      return <FileText {...props} />;
    case 'message':
      return <MessageSquare {...props} />;
  }
}

export function ActionNodesSection({
  rect,
  isFocused,
  isOverview = false,
  maxCardHeight,
  selectedBranch,
  selectedActionIds,
  onFocus,
  onToggleAction,
  onSelectAllBranchActions,
  onProceedToPipeline,
}: ActionNodesSectionProps) {
  const activeBranchObj =
    BRANCH_OPTIONS.find((b) => b.id === selectedBranch) ?? BRANCH_OPTIONS[0];

  const branchServices = SERVICES_LIST.filter((s) => s.branchId === selectedBranch);
  const selectedBranchServices = branchServices.filter((s) =>
    selectedActionIds.includes(s.id)
  );
  const activeServices =
    selectedBranchServices.length > 0 ? selectedBranchServices : [branchServices[0]];
  const allSelected = selectedBranchServices.length === branchServices.length;

  return (
    <motion.article
      id="actions"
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
          Step 6 · Select Services
        </span>
        <span className="text-[11px] font-medium text-[#CBD5E1] truncate">
          {activeBranchObj.shortTitle}
        </span>
      </div>

      <div className="p-4 md:p-5 flex-1 flex flex-col justify-between">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selectedBranch}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={FADE_SLIDE_TRANSITION}
          >
            <div className="flex items-start md:items-center justify-between gap-2.5 md:gap-3">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg md:text-2xl font-bold tracking-tight text-[#1E2025] dark:text-[#F4F5F7] leading-snug">
                  {activeBranchObj.actionHeading}
                </h2>
                <p className="mt-0.5 text-[11px] sm:text-xs md:text-sm text-[#525866] dark:text-[#A1A7B3] leading-snug">
                  {activeBranchObj.actionSubtitle}
                </p>
              </div>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={UI_SPRING}
                onClick={(e) => {
                  e.stopPropagation();
                  onProceedToPipeline();
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3 md:px-4 py-2 min-h-[38px] md:min-h-[40px] text-xs font-semibold text-[#181A1F] bg-[#FACC15] hover:bg-[#FDE047] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Preview Plan</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </motion.button>
            </div>

            {/* Multi-Select Toolbar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-2.5 md:mt-3 flex items-center justify-between gap-2 text-xs"
            >
              <span className="font-semibold text-[#525866] dark:text-[#A1A7B3] tabular-nums">
                {activeServices.length} of {branchServices.length} selected
              </span>
              <button
                type="button"
                onClick={() =>
                  onSelectAllBranchActions(
                    allSelected ? [branchServices[0].id] : branchServices.map((s) => s.id)
                  )
                }
                className="py-1 font-semibold text-[#CA8A04] dark:text-[#FACC15] hover:underline cursor-pointer whitespace-nowrap"
              >
                {allSelected ? 'Keep 1 selected' : `Select All (${branchServices.length})`}
              </button>
            </div>

            {/* Multi-Selectable Numbered Hairline Service Tiles */}
            <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-2.5">
              {branchServices.map((service, idx) => {
                const isSelected = selectedActionIds.includes(service.id);

                return (
                  <motion.button
                    key={service.id}
                    type="button"
                    aria-pressed={isSelected}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      ...UI_SPRING,
                      delay: idx * 0.04,
                    }}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleAction(service.id);
                    }}
                    className={`group text-left rounded-xl p-2 md:p-3 border transition-colors duration-150 flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2025] dark:focus-visible:ring-[#FACC15] ${
                      isSelected
                        ? 'bg-[#FEF9C3]/75 dark:bg-[#FACC15]/15 border-[#EAB308] dark:border-[#FACC15]'
                        : 'bg-[#F8F9FA] dark:bg-[#23262D] border-[#DCE0E5] dark:border-[#343842] hover:border-[#1E2025]/40 dark:hover:border-white/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 md:gap-2">
                        <span
                          className={`text-[10.5px] md:text-[11px] font-bold tabular-nums shrink-0 ${
                            isSelected
                              ? 'text-[#CA8A04] dark:text-[#FACC15]'
                              : 'text-[#646A75] dark:text-[#9CA3AF]'
                          }`}
                        >
                          {service.num}
                        </span>
                        <div className="h-px flex-1 bg-[#DCE0E5] dark:bg-[#343842]" />
                        <span
                          className={`w-6 h-6 md:w-7 md:h-7 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-[#1E2025] dark:bg-[#FACC15] border-[#1E2025] dark:border-[#FACC15] text-[#FACC15] dark:text-[#181A1F]'
                              : 'bg-white dark:bg-[#1E2025] border-[#DCE0E5] dark:border-[#343842] text-[#646A75] dark:text-[#9CA3AF]'
                          }`}
                        >
                          {renderServiceIcon(service.iconName)}
                        </span>
                      </div>

                      <h3 className="mt-1.5 md:mt-2.5 text-[11.5px] md:text-sm font-bold leading-snug text-[#1E2025] dark:text-[#F4F5F7]">
                        {service.title}
                      </h3>
                      <p className="mt-0.5 md:mt-1 text-[10px] md:text-[11px] leading-snug text-[#525866] dark:text-[#A1A7B3] line-clamp-2 md:line-clamp-3">
                        {service.summary}
                      </p>
                    </div>

                    <div className="mt-1.5 md:mt-2.5 pt-1.5 md:pt-2 border-t border-[#E6E8EC]/80 dark:border-[#343842] flex items-center justify-between gap-1.5">
                      <span className="text-[9.5px] md:text-[10px] font-medium text-[#646A75] dark:text-[#9CA3AF] truncate">
                        {service.tools}
                      </span>
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[#1E2025] dark:bg-[#FACC15] border-[#1E2025] dark:border-[#FACC15] text-[#FACC15] dark:text-[#181A1F]'
                            : 'border-[#CBD5E1] dark:border-[#4B5563] bg-white dark:bg-[#1E2025]'
                        }`}
                      >
                        <AnimatePresence initial={false}>
                          {isSelected && (
                            <motion.span
                              key="check"
                              initial={{ scale: 0.4, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.4, opacity: 0 }}
                              transition={{ duration: 0.14 }}
                              className="flex items-center justify-center"
                            >
                              <Check className="w-3 h-3" />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.article>
  );
}
