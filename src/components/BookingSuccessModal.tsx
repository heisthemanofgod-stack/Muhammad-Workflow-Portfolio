import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, CheckCircle2, Copy, Download, X } from 'lucide-react';
import { BookingReceipt } from './BookingNode';

interface BookingSuccessModalProps {
  receipt: BookingReceipt;
  onClose: () => void;
  onDownloadIcs: (receipt: BookingReceipt) => void;
}

export function BookingSuccessModal({
  receipt,
  onClose,
  onDownloadIcs,
}: BookingSuccessModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopySummary = () => {
    const phonePart = receipt.phone ? ` · ${receipt.phone}` : '';
    const summaryText = `Discovery Call with Muhammad Abdullah\nReference: ${receipt.referenceId}\nDate & Time: ${receipt.formattedDate} · ${receipt.timeSlot} PKT\nWorkflow Path: ${receipt.branchTitle} (${receipt.focusModule})\nGuest: ${receipt.name} (${receipt.company}) — ${receipt.email}${phonePart}`;
    navigator.clipboard?.writeText(summaryText).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E2025]/65 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24, mass: 0.85 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#1E2025] border border-[#1E2025] dark:border-[#343842] shadow-2xl"
      >
        <div className="sticky top-0 z-10 px-5 sm:px-6 py-3.5 sm:py-4 bg-[#1E2025] dark:bg-[#141619] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[#4ADE80]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="text-xs font-semibold">
              Confirmed · {receipt.referenceId}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-md text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <h3 id="booking-modal-title" className="text-lg sm:text-xl font-bold text-[#1E2025] dark:text-[#F4F5F7]">
            Your call with Abdullah is booked
          </h3>
          <p className="mt-1.5 text-xs sm:text-sm text-[#525866] dark:text-[#A1A7B3]">
            Details are ready for <span className="font-medium text-[#1E2025] dark:text-white break-all">{receipt.email}</span>.
          </p>

          <div className="mt-4 sm:mt-5 pt-4 border-t border-[#E6E8EC] dark:border-[#2E323B] space-y-2.5 text-xs sm:text-sm">
            <div className="flex items-start justify-between gap-4">
              <span className="text-[#646A75] dark:text-[#9CA3AF] shrink-0">Date &amp; Time</span>
              <span className="font-semibold text-[#1E2025] dark:text-white tabular-nums text-right">
                {receipt.formattedDate} · {receipt.timeSlot} PKT
              </span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <span className="text-[#646A75] dark:text-[#9CA3AF] shrink-0">Selected Path</span>
              <span className="font-semibold text-[#1E2025] dark:text-[#FACC15] text-right">{receipt.branchTitle}</span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <span className="text-[#646A75] dark:text-[#9CA3AF] shrink-0">Guest</span>
              <span className="text-[#1E2025] dark:text-[#F4F5F7] text-right">
                {receipt.name} ({receipt.company})
              </span>
            </div>
            {receipt.phone && (
              <div className="flex items-start justify-between gap-4">
                <span className="text-[#646A75] dark:text-[#9CA3AF] shrink-0">Phone</span>
                <span className="text-[#1E2025] dark:text-[#F4F5F7] tabular-nums text-right">
                  {receipt.phone}
                </span>
              </div>
            )}
          </div>

          <div className="mt-6 grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 text-xs sm:text-sm font-semibold text-[#1E2025] dark:text-white bg-[#F3F4F6] dark:bg-[#2A2D35] hover:bg-[#E5E7EB] dark:hover:bg-[#343842] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy Summary'}</span>
            </button>
            <button
              type="button"
              onClick={() => onDownloadIcs(receipt)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 text-xs sm:text-sm font-semibold text-[#1E2025] dark:text-white bg-[#F3F4F6] dark:bg-[#2A2D35] hover:bg-[#E5E7EB] dark:hover:bg-[#343842] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download .ics</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="col-span-2 sm:col-span-1 px-5 py-2.5 sm:py-2 text-xs sm:text-sm font-semibold text-[#181A1F] bg-[#FACC15] hover:bg-[#FDE047] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
