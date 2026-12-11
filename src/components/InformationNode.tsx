import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, Cpu, Database, MessageSquare } from 'lucide-react';
import { NODE_DEPTH_SPRING } from '../data/motionPresets';
import { ABOUT_DATA, PROFILE_CONTACT, SpatialRect } from '../data/workflowData';

interface InformationNodeProps {
  rect: SpatialRect;
  isFocused: boolean;
  isOverview?: boolean;
  onFocus: () => void;
  onNext: () => void;
}

function renderPillarIcon(index: string) {
  const cls = 'w-3.5 h-3.5';
  if (index === '01') return <Database className={cls} />;
  if (index === '02') return <MessageSquare className={cls} />;
  return <Cpu className={cls} />;
}

export function InformationNode({
  rect,
  isFocused,
  isOverview = false,
  onFocus,
  onNext,
}: InformationNodeProps) {
  const [imgError, setImgError] = useState(false);
  const [monochromePortrait, setMonochromePortrait] = useState(false);

  return (
    <motion.article
      id="information"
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
          {ABOUT_DATA.stepTitle}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#FACC15] hover:text-[#FDE047] transition-colors whitespace-nowrap cursor-pointer"
        >
          <span>Choose Focus</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMonochromePortrait((prev) => !prev);
            }}
            aria-label="Muhammad Abdullah portrait — tap to toggle color or monochrome"
            className="group w-24 h-28 sm:w-28 sm:h-32 rounded-2xl overflow-hidden border-2 border-[#EAB308]/75 dark:border-[#FACC15]/70 bg-[#1E2025] shrink-0 flex items-center justify-center shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
          >
            {imgError ? (
              <span className="text-xl font-bold text-[#FACC15]">MA</span>
            ) : (
              <img
                src={PROFILE_CONTACT.portraitUrl}
                alt={PROFILE_CONTACT.name}
                onError={() => setImgError(true)}
                className={`w-full h-full object-cover object-[50%_18%] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] ${
                  monochromePortrait ? 'grayscale contrast-[1.06]' : 'grayscale-0 contrast-100'
                }`}
              />
            )}
          </button>

          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#646A75] dark:text-[#9CA3AF]">
              {PROFILE_CONTACT.name} · {PROFILE_CONTACT.role}
            </div>
            <h2 className="mt-1 text-xl md:text-2xl font-bold tracking-tight text-[#1E2025] dark:text-[#F4F5F7] [text-wrap:balance]">
              {ABOUT_DATA.title}
            </h2>
            <p className="mt-1.5 text-xs md:text-sm leading-relaxed text-[#525866] dark:text-[#A1A7B3]">
              {ABOUT_DATA.bio}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
          {ABOUT_DATA.pillars.map((pillar) => (
            <div
              key={pillar.index}
              className="rounded-xl border border-[#E6E8EC] dark:border-[#2E323B] bg-[#F8F9FA] dark:bg-[#23262D] p-3.5"
            >
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#CA8A04] dark:text-[#FACC15] tabular-nums shrink-0">
                  {pillar.index}
                </span>
                <div className="h-px flex-1 bg-[#DCE0E5] dark:bg-[#343842]" />
                <span className="w-6 h-6 rounded-full bg-white dark:bg-[#1E2025] border border-[#DCE0E5] dark:border-[#343842] flex items-center justify-center text-[#1E2025] dark:text-[#FACC15] shrink-0">
                  {renderPillarIcon(pillar.index)}
                </span>
              </div>
              <h3 className="mt-2.5 text-xs md:text-sm font-bold text-[#1E2025] dark:text-[#F4F5F7]">
                {pillar.title}
              </h3>
              <p className="mt-0.5 text-[11px] leading-snug text-[#525866] dark:text-[#A1A7B3]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </motion.article>
  );
}
