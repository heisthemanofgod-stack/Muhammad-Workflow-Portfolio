import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { UI_SPRING } from '../data/motionPresets';

interface CanvasReturnButtonProps {
  x: number;
  y: number;
  label: string;
  sublabel?: string;
  visible?: boolean;
  align?: 'center' | 'left';
  onClick: () => void;
}

export function CanvasJunctionButton({
  x,
  y,
  label,
  sublabel,
  visible = true,
  align = 'center',
  onClick,
}: CanvasReturnButtonProps) {
  const positionTransform =
    align === 'left' ? 'translate-x-0 -translate-y-1/2' : '-translate-x-1/2 -translate-y-1/2';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={`${label}-${sublabel ?? ''}`}
          style={{ left: x, top: y }}
          initial={{ opacity: 0, scale: 0.84, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.84, y: 8 }}
          transition={UI_SPRING}
          className={`absolute ${positionTransform} z-20 flex items-center gap-2 sm:gap-2.5 pointer-events-auto`}
        >
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            transition={UI_SPRING}
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
            title={label}
            aria-label={label}
            className="group relative w-12 h-12 rounded-full flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
          >
            {/* Playful continuously rotating outer orbital ring */}
            <svg
              viewBox="0 0 64 64"
              className="absolute inset-0 w-full h-full animate-spin-slow text-[#EAB308] dark:text-[#FACC15]"
              aria-hidden="true"
            >
              <circle
                cx="32"
                cy="32"
                r="29"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeDasharray="10 6 3 6"
                strokeLinecap="round"
              />
            </svg>

            {/* Crisp Graphite & Sunshine Yellow circular core */}
            <span className="relative w-8.5 h-8.5 rounded-full bg-[#1E2025] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#181A1F] border-2 border-white dark:border-[#1E2025] shadow-[0_8px_20px_rgba(30,32,37,0.22)] flex items-center justify-center transition-colors group-hover:bg-[#FACC15] group-hover:text-[#181A1F] dark:group-hover:bg-white">
              <RotateCcw className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-rotate-45" />
            </span>
          </motion.button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
            className="px-2.5 py-1 rounded-lg bg-white/95 dark:bg-[#1E2025]/95 border border-[#DCE0E5] dark:border-[#343842] shadow-sm text-left cursor-pointer hover:border-[#EAB308] transition-colors"
          >
            <div className="text-[11px] font-bold text-[#1E2025] dark:text-[#F4F5F7] whitespace-nowrap leading-tight">
              {label}
            </div>
            {sublabel && (
              <div className="text-[9.5px] font-medium text-[#646A75] dark:text-[#FACC15] whitespace-nowrap leading-tight">
                {sublabel}
              </div>
            )}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
