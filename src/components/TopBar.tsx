import { AnimatePresence, motion } from 'motion/react';
import { CAMERA_STEP_SPRING, FADE_SLIDE_TRANSITION, UI_SPRING } from '../data/motionPresets';
import { StepId, WORKFLOW_STEPS } from '../data/workflowData';

interface TopBarProps {
  activeStepIndex: number;
  totalSteps: number;
  onJumpToStep: (stepId: StepId) => void;
}

const NAV_LINKS: { id: StepId; label: string; stepIndex: number }[] = [
  { id: 'trigger', label: 'Start', stepIndex: 0 },
  { id: 'information', label: 'About', stepIndex: 1 },
  { id: 'condition', label: 'Focus', stepIndex: 2 },
  { id: 'actions', label: 'Services', stepIndex: 5 },
  { id: 'pipeline', label: 'Plan', stepIndex: 6 },
  { id: 'dispatch', label: 'Connect', stepIndex: 7 },
];

export function TopBar({ activeStepIndex, totalSteps, onJumpToStep }: TopBarProps) {
  const progressRatio = (activeStepIndex + 1) / totalSteps;
  const activeStep = WORKFLOW_STEPS[activeStepIndex] ?? WORKFLOW_STEPS[0];

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 bg-white/92 dark:bg-[#1A1C21]/92 backdrop-blur-md border-b border-[#DCE0E5] dark:border-[#2C3038] transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#trigger"
          onClick={(e) => {
            e.preventDefault();
            onJumpToStep('trigger');
          }}
          className="text-base sm:text-lg font-bold tracking-tight text-[#1E2025] dark:text-[#F4F5F7] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] rounded-sm"
        >
          Muhammad Abdullah
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Workflow steps" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const isCurrent =
              activeStepIndex === item.stepIndex ||
              (item.id === 'condition' &&
                (activeStepIndex === 3 || activeStepIndex === 4));
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onJumpToStep(item.id);
                }}
                className={`relative text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] ${
                  isCurrent
                    ? 'text-[#1E2025] dark:text-white font-semibold'
                    : 'text-[#646A75] dark:text-[#9CA3AF] hover:text-[#1E2025] dark:hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {isCurrent && (
                  <motion.div
                    layoutId="topbar-active-underline"
                    transition={UI_SPRING}
                    className="absolute left-0 right-0 -bottom-[1px] h-0.5 bg-[#FACC15] rounded-full"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={activeStep.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={FADE_SLIDE_TRANSITION}
              className="md:hidden text-xs font-semibold text-[#1E2025] dark:text-[#F4F5F7] whitespace-nowrap"
            >
              {Number(activeStep.index)}. {activeStep.shortLabel}
            </motion.span>
          </AnimatePresence>
          <button
            type="button"
            onClick={() => onJumpToStep('booking')}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#181A1F] bg-[#FACC15] hover:bg-[#FDE047] active:scale-[0.98] rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2025] dark:focus-visible:ring-[#FACC15]"
          >
            Book a Call
          </button>
        </div>
      </div>

      {/* Sunshine Yellow workflow progress bar */}
      <div className="h-[2.5px] w-full bg-[#E6E8EC] dark:bg-[#262930] overflow-hidden" aria-hidden="true">
        <motion.div
          className="h-full w-full bg-[#FACC15] origin-left"
          initial={false}
          animate={{ scaleX: progressRatio }}
          transition={CAMERA_STEP_SPRING}
        />
      </div>
    </header>
  );
}
