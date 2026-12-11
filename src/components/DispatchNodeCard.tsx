import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  Check,
  Copy,
  Mail,
  MessageCircle,
  MessageSquare,
  SlidersHorizontal,
} from 'lucide-react';
import { NODE_DEPTH_SPRING, UI_SPRING } from '../data/motionPresets';
import {
  BRANCH_OPTIONS,
  BranchId,
  DispatchNodeSpec,
  PROFILE_CONTACT,
  PROJECT_GOALS,
  PROJECT_TIMELINES,
  ServiceSpec,
  SpatialRect,
} from '../data/workflowData';

interface DispatchNodeCardProps {
  rect: SpatialRect;
  node: DispatchNodeSpec;
  selectedBranch: BranchId;
  selectedServices: ServiceSpec[];
  projectGoal: string;
  projectTimeline: string;
  isSelected: boolean;
  isFocused: boolean;
  isOverview?: boolean;
  maxCardHeight?: number;
  onSelectGoal: (goal: string) => void;
  onSelectTimeline: (timeline: string) => void;
  onSelect: () => void;
  onProceedToBooking: () => void;
}

function renderChannelIcon(channel: DispatchNodeSpec['channel']) {
  const cls = 'w-3.5 h-3.5';
  if (channel === 'email') return <Mail className={cls} />;
  if (channel === 'prep') return <SlidersHorizontal className={cls} />;
  return <MessageCircle className={cls} />;
}

export function DispatchNodeCard({
  rect,
  node,
  selectedBranch,
  selectedServices,
  projectGoal,
  projectTimeline,
  isSelected,
  isFocused,
  isOverview = false,
  maxCardHeight,
  onSelectGoal,
  onSelectTimeline,
  onSelect,
  onProceedToBooking,
}: DispatchNodeCardProps) {
  const [copiedScope, setCopiedScope] = useState(false);

  const activeBranchObj =
    BRANCH_OPTIONS.find((b) => b.id === selectedBranch) ?? BRANCH_OPTIONS[0];
  const combinedTitleList = selectedServices.map((s) => s.title).join(', ');

  const emailSubject = encodeURIComponent(
    `${activeBranchObj.shortTitle} — ${combinedTitleList}`
  );
  const emailBody = encodeURIComponent(
    `Hi Muhammad Abdullah,\n\nI'd like help with:\n- ${selectedServices
      .map((s) => s.title)
      .join('\n- ')}\n\nPath: ${activeBranchObj.shortTitle}\nGoal: ${projectGoal}\nTimeline: ${projectTimeline}\n`
  );
  const chatBody = encodeURIComponent(
    `Hi Abdullah, interested in ${combinedTitleList} (${activeBranchObj.shortTitle}). Goal: ${projectGoal} (${projectTimeline}).`
  );

  const handleCopyScope = () => {
    const scopeText = `Path: ${activeBranchObj.shortTitle}\nServices: ${combinedTitleList}\nGoal: ${projectGoal} · Timeline: ${projectTimeline}`;
    navigator.clipboard?.writeText(scopeText).then(() => {
      setCopiedScope(true);
      window.setTimeout(() => setCopiedScope(false), 1800);
    });
  };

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
      id={node.coordKey}
      onClick={onSelect}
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
          ? 'bg-white dark:bg-[#1E2025] border-[#1E2025] dark:border-[#FACC15] shadow-[0_24px_56px_-16px_rgba(30,32,37,0.2)] dark:shadow-[0_24px_56px_-16px_rgba(0,0,0,0.65)] ring-4 ring-[#FACC15]/35'
          : isSelected
          ? 'bg-white dark:bg-[#1E2025] border-[#EAB308]'
          : 'bg-[#F8F9FA] dark:bg-[#191B20] border-[#DCE0E5] dark:border-[#2C3038]'
      }`}
    >
      {/* Clear Top Step Header */}
      <div
        className={`sticky top-0 z-10 shrink-0 px-4 md:px-5 py-2.5 md:py-3 rounded-t-[15px] flex items-center justify-between gap-2 ${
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
          {renderChannelIcon(node.channel)}
          <span>Step 8 · {node.stepBadge}</span>
        </span>
        <span className="text-[11px] font-medium truncate">{node.pathLabel}</span>
      </div>

      <div className="p-4 md:p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base md:text-lg font-bold text-[#1E2025] dark:text-[#F4F5F7] leading-snug">
            {node.title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#525866] dark:text-[#A1A7B3]">
            {node.subtitle}
          </p>

          <div onClick={(e) => e.stopPropagation()} className="mt-3.5 space-y-2.5">
            {node.channel === 'email' && (
              <>
                <div className="rounded-xl p-2.5 bg-[#F8F9FA] dark:bg-[#141619] border border-[#E6E8EC] dark:border-[#2E323B] text-[11px] text-[#525866] dark:text-[#A1A7B3] space-y-0.5">
                  <div className="font-semibold text-[#1E2025] dark:text-[#F4F5F7] truncate">
                    To: {PROFILE_CONTACT.email}
                  </div>
                  <div className="truncate">
                    Scope: {combinedTitleList} ({projectTimeline})
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`mailto:${PROFILE_CONTACT.email}?subject=${emailSubject}&body=${emailBody}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#181A1F] bg-[#FACC15] hover:bg-[#FDE047] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send Email</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyScope}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1E2025] dark:text-white bg-[#F3F4F6] dark:bg-[#2A2D35] hover:bg-[#E5E7EB] dark:hover:bg-[#343842] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copiedScope ? (
                      <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedScope ? 'Copied' : node.secondaryLabel}</span>
                  </button>
                </div>
              </>
            )}

            {node.channel === 'prep' && (
              <div className="space-y-2.5">
                <div>
                  <div className="text-[10.5px] font-semibold text-[#646A75] dark:text-[#9CA3AF] mb-1">
                    What&apos;s your main goal?
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {PROJECT_GOALS.map((goal) => {
                      const active = goal === projectGoal;
                      return (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => onSelectGoal(goal)}
                          className={`px-2 py-1.5 rounded-lg border text-[10.5px] font-semibold leading-tight transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1E2025] dark:bg-[#FACC15] border-[#1E2025] dark:border-[#FACC15] text-[#FACC15] dark:text-[#181A1F]'
                              : 'bg-[#F8F9FA] dark:bg-[#23262D] border-[#DCE0E5] dark:border-[#343842] text-[#1E2025] dark:text-[#F4F5F7]'
                          }`}
                        >
                          {goal}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-[10.5px] font-semibold text-[#646A75] dark:text-[#9CA3AF] mb-1">
                    When do you want to start?
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {PROJECT_TIMELINES.map((tl) => {
                      const active = tl === projectTimeline;
                      return (
                        <button
                          key={tl}
                          type="button"
                          onClick={() => onSelectTimeline(tl)}
                          className={`px-2 py-1.5 rounded-lg border text-[10.5px] font-semibold leading-tight transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#FEF9C3] dark:bg-[#FACC15]/20 border-[#EAB308] dark:border-[#FACC15] text-[#1E2025] dark:text-[#FACC15]'
                              : 'bg-[#F8F9FA] dark:bg-[#23262D] border-[#DCE0E5] dark:border-[#343842] text-[#1E2025] dark:text-[#F4F5F7]'
                          }`}
                        >
                          {tl}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {node.channel === 'whatsapp' && (
              <>
                <div className="rounded-xl p-2.5 bg-[#F8F9FA] dark:bg-[#141619] border border-[#E6E8EC] dark:border-[#2E323B] text-[11px] text-[#525866] dark:text-[#A1A7B3] space-y-0.5">
                  <div className="font-semibold text-[#1E2025] dark:text-[#F4F5F7]">
                    {PROFILE_CONTACT.phoneDisplay} · PKT
                  </div>
                  <div className="truncate">
                    Message: {combinedTitleList}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`https://wa.me/${PROFILE_CONTACT.phoneDigits}?text=${chatBody}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#181A1F] bg-[#FACC15] hover:bg-[#FDE047] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={`sms:+${PROFILE_CONTACT.phoneDigits}?body=${chatBody}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1E2025] dark:text-white bg-[#F3F4F6] dark:bg-[#2A2D35] hover:bg-[#E5E7EB] dark:hover:bg-[#343842] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{node.secondaryLabel}</span>
                  </a>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#E6E8EC] dark:border-[#2E323B] flex items-center justify-between gap-2">
          <span className="text-[10.5px] font-medium text-[#646A75] dark:text-[#9CA3AF] truncate">
            {node.channel === 'prep' ? 'Added to your Step 9 notes' : 'Or pick a call time next'}
          </span>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={UI_SPRING}
            onClick={(e) => {
              e.stopPropagation();
              onProceedToBooking();
            }}
            className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSelected
                ? 'bg-[#FACC15] hover:bg-[#FDE047] text-[#181A1F]'
                : 'bg-[#E5E7EB] dark:bg-[#2A2D35] hover:bg-[#D1D5DB] dark:hover:bg-[#343842] text-[#1E2025] dark:text-white'
            }`}
          >
            <span>Book a Call</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
