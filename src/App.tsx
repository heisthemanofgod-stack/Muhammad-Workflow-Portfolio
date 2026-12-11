import { PointerEvent, TouchEvent, WheelEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, animate, motion, useMotionValue, useTransform } from 'motion/react';
import { ActionNodesSection } from './components/ActionNodesSection';
import { BookingNode, BookingReceipt } from './components/BookingNode';
import { BookingSuccessModal } from './components/BookingSuccessModal';
import { BranchNodeCard } from './components/BranchNodeCard';
import { CanvasCables } from './components/CanvasCables';
import { CanvasGridBackground } from './components/CanvasGridBackground';
import { CanvasJunctionButton } from './components/CanvasJunctionButton';
import { CaseActionNode } from './components/CaseActionNode';
import { ConditionNode } from './components/ConditionNode';
import { DispatchNodeCard } from './components/DispatchNodeCard';
import { DriverControls } from './components/DriverControls';
import { InformationNode } from './components/InformationNode';
import { PipelineNodeCard } from './components/PipelineNodeCard';
import { TopBar } from './components/TopBar';
import { TriggerNode } from './components/TriggerNode';
import {
  CAMERA_OVERVIEW_SPRING,
  CAMERA_OVERVIEW_ZOOM_SPRING,
  CAMERA_STEP_SPRING,
  CAMERA_STEP_ZOOM_SPRING,
  CAMERA_ZOOM_SPRING,
} from './data/motionPresets';
import {
  ALL_CASE_STUDIES,
  BRANCH_OPTIONS,
  BranchId,
  CaseCoordKey,
  DISPATCH_NODES,
  DispatchCoordKey,
  PROJECT_GOALS,
  PROJECT_TIMELINES,
  SERVICES_LIST,
  StepId,
  WORKFLOW_STEPS,
  getSpatialLayout,
} from './data/workflowData';

const STORAGE_KEY = 'abdullah_booking_receipt_v1';
const THEME_STORAGE_KEY = 'abdullah_theme_v1';

function createIcsContent(receipt: BookingReceipt): string {
  const [timePart, meridiem] = receipt.timeSlot.split(' ');
  const [rawHour, rawMin] = timePart.split(':').map(Number);
  let hour24 = rawHour;
  if (meridiem === 'PM' && rawHour !== 12) hour24 += 12;
  if (meridiem === 'AM' && rawHour === 12) hour24 = 0;

  const dateCompact = receipt.isoDate.replace(/-/g, '');
  const startHH = String(hour24).padStart(2, '0');
  const startMM = String(rawMin).padStart(2, '0');
  const endTotalMins = hour24 * 60 + rawMin + 15;
  const endHH = String(Math.floor(endTotalMins / 60)).padStart(2, '0');
  const endMM = String(endTotalMins % 60).padStart(2, '0');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Muhammad Abdullah//Discovery Call//EN',
    'BEGIN:VEVENT',
    `UID:${receipt.referenceId}@mabdullahriyazz.vercel.app`,
    `DTSTART:${dateCompact}T${startHH}${startMM}00`,
    `DTEND:${dateCompact}T${endHH}${endMM}00`,
    `SUMMARY:Discovery Call with Muhammad Abdullah (${receipt.branchTitle})`,
    `DESCRIPTION:Topic: ${receipt.focusModule}. Company: ${receipt.company}. Phone: ${receipt.phone || 'N/A'}. Reference: ${receipt.referenceId}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [navDirection, setNavDirection] = useState(1);
  const [maxStepReached, setMaxStepReached] = useState(0);
  const [selectedBranch, setSelectedBranch] = useState<BranchId>('ai');
  const [selectedCaseKey, setSelectedCaseKey] = useState<CaseCoordKey>('case_01');
  const [selectedDispatchKey, setSelectedDispatchKey] =
    useState<DispatchCoordKey>('dispatch_prep');
  const [projectGoal, setProjectGoal] = useState<string>(PROJECT_GOALS[1]);
  const [projectTimeline, setProjectTimeline] = useState<string>(PROJECT_TIMELINES[0]);
  const [selectedActionIds, setSelectedActionIds] = useState<string[]>(['ai-voice']);

  const selectedBranchServices = useMemo(() => {
    const branchServices = SERVICES_LIST.filter((s) => s.branchId === selectedBranch);
    const matched = branchServices.filter((s) => selectedActionIds.includes(s.id));
    return matched.length > 0 ? matched : [branchServices[0]];
  }, [selectedBranch, selectedActionIds]);

  const focusModule = useMemo(
    () => selectedBranchServices.map((s) => s.title).join(' + '),
    [selectedBranchServices]
  );

  const [viewMode, setViewMode] = useState<'focus' | 'overview' | 'freepan'>('focus');
  const [zoomMultiplier, setZoomMultiplier] = useState(1);
  const [freePan, setFreePan] = useState({ x: 0, y: 0, zoom: 1.1 });

  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const [confirmedBooking, setConfirmedBooking] = useState<BookingReceipt | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as BookingReceipt) : null;
    } catch {
      return null;
    }
  });
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const isDraggingRef = useRef(false);
  const didDragRef = useRef(false);
  const dragOriginRef = useRef({ clientX: 0, clientY: 0, panX: 0, panY: 0 });
  const touchOriginRef = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
    isPanning: boolean;
    scrollEl: HTMLElement | null;
    startScrollTop: number;
  } | null>(null);

  const lastWheelAtRef = useRef(0);
  const wheelGestureLockedRef = useRef(false);
  const wheelCooldownUntilRef = useRef(0);
  const wheelAccumRef = useRef(0);
  const lastWheelDirRef = useRef(0);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    const handleResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = viewport.width < 768;
  const layout = useMemo(() => getSpatialLayout(isMobile), [isMobile]);

  const getTargetRect = useCallback(
    (
      stepIdx: number,
      branchId: BranchId,
      caseKey: CaseCoordKey,
      dispatchKey: DispatchCoordKey
    ) => {
      const stepId = WORKFLOW_STEPS[stepIdx]?.id ?? 'trigger';
      if (stepId === 'branch') {
        return branchId === 'crm'
          ? layout.nodes.branch_crm
          : branchId === 'ai'
          ? layout.nodes.branch_ai
          : layout.nodes.branch_omnichannel;
      }
      if (stepId === 'caseAction') {
        return layout.nodes[caseKey];
      }
      if (stepId === 'pipeline') {
        return layout.nodes.pipeline;
      }
      if (stepId === 'dispatch') {
        return layout.nodes[dispatchKey];
      }
      return layout.nodes[stepId];
    },
    [layout]
  );

  const camera = useMemo(() => {
    const vw = viewport.width;
    const vh = viewport.height;

    if (viewMode === 'freepan') {
      const safeZoom = Math.max(0.1, freePan.zoom);
      return {
        x: freePan.x,
        y: freePan.y,
        zoom: freePan.zoom,
        targetX: (vw / 2 - freePan.x) / safeZoom,
        targetY: (vh / 2 - freePan.y) / safeZoom,
        screenAnchorY: vh / 2,
        mobileMaxCardHeight: undefined as number | undefined,
      };
    }

    if (viewMode === 'overview') {
      const overviewZoom = Math.max(
        0.095,
        Math.min((vw - 48) / (layout.canvasWidth - 80), (vh - 138) / (layout.canvasHeight - 120))
      );
      const centerX = layout.canvasWidth / 2;
      const centerY = layout.canvasHeight / 2;
      return {
        x: vw / 2 - centerX * overviewZoom,
        y: vh / 2 - centerY * overviewZoom,
        zoom: overviewZoom,
        targetX: centerX,
        targetY: centerY,
        screenAnchorY: vh / 2,
        mobileMaxCardHeight: undefined as number | undefined,
      };
    }

    const rect = getTargetRect(
      activeStepIndex,
      selectedBranch,
      selectedCaseKey,
      selectedDispatchKey
    );
    const hasTopReturnBtn = activeStepIndex >= 3 && activeStepIndex <= 7;
    const extraTopRoom = hasTopReturnBtn ? 64 : 0;
    const extraBottomRoom = !isMobile && activeStepIndex === 8 ? 48 : 0;

    // Strict unobstructed viewport bounds: below fixed TopBar and above floating DriverControls
    const safeTop = isMobile ? 64 : 78;
    const safeBottom = isMobile ? 74 : 92;
    const safeHeight = Math.max(240, vh - safeTop - safeBottom);
    const safeCenterY = safeTop + safeHeight / 2;

    if (isMobile) {
      const horizontalPadding = 24;
      const fitW = (vw - horizontalPadding) / rect.width;
      const baseFocusZoom = Math.max(0.76, Math.min(fitW, 1.08));
      const finalZoom = Math.max(0.55, Math.min(1.6, baseFocusZoom * zoomMultiplier));

      // Cap tall focused cards so they never clip behind TopBar/DriverControls on short phones
      const maxCardScreenH = Math.max(200, safeHeight - extraTopRoom * finalZoom - 8);
      const maxCardCanvasH = Math.floor(maxCardScreenH / finalZoom);
      const visibleCardHeight = Math.min(rect.height, maxCardCanvasH);
      const cardTop = rect.y - rect.height / 2;
      const visibleCenterY = cardTop + visibleCardHeight / 2;
      const groupCenterY = visibleCenterY - extraTopRoom / 2;

      return {
        x: vw / 2 - rect.x * finalZoom,
        y: safeCenterY - groupCenterY * finalZoom,
        zoom: finalZoom,
        targetX: rect.x,
        targetY: groupCenterY,
        screenAnchorY: safeCenterY,
        mobileMaxCardHeight: maxCardCanvasH,
      };
    }

    const horizontalPadding = 140;
    const groupHeight = rect.height + extraTopRoom + extraBottomRoom;
    const groupCenterY = rect.y - extraTopRoom / 2 + extraBottomRoom / 2;

    const fitW = (vw - horizontalPadding) / rect.width;
    const fitH = safeHeight / groupHeight;
    const baseFocusZoom = Math.max(0.66, Math.min(Math.min(fitW, fitH), 1.18));
    const finalZoom = Math.max(0.5, Math.min(1.8, baseFocusZoom * zoomMultiplier));

    return {
      x: vw / 2 - rect.x * finalZoom,
      y: safeCenterY - groupCenterY * finalZoom,
      zoom: finalZoom,
      targetX: rect.x,
      targetY: groupCenterY,
      screenAnchorY: safeCenterY,
      mobileMaxCardHeight: undefined as number | undefined,
    };
  }, [
    activeStepIndex,
    freePan,
    getTargetRect,
    isMobile,
    layout.canvasHeight,
    layout.canvasWidth,
    selectedBranch,
    selectedCaseKey,
    selectedDispatchKey,
    viewMode,
    viewport.height,
    viewport.width,
    zoomMultiplier,
  ]);

  const vwMV = useMotionValue(viewport.width);
  const camTargetX = useMotionValue(camera.targetX);
  const camTargetY = useMotionValue(camera.targetY);
  const camAnchorY = useMotionValue(camera.screenAnchorY);
  const camZoom = useMotionValue(camera.zoom);

  useEffect(() => {
    vwMV.set(viewport.width);
  }, [viewport.width, vwMV]);

  const camX = useTransform(
    [vwMV, camTargetX, camZoom],
    ([vw, tx, z]) => (vw as number) / 2 - (tx as number) * (z as number)
  );
  const camY = useTransform(
    [camAnchorY, camTargetY, camZoom],
    ([ay, ty, z]) => (ay as number) - (ty as number) * (z as number)
  );

  useEffect(() => {
    if (viewMode === 'freepan' && isDraggingRef.current) {
      camTargetX.set(camera.targetX);
      camTargetY.set(camera.targetY);
      camAnchorY.set(camera.screenAnchorY);
      camZoom.set(camera.zoom);
      return;
    }

    const posTransition =
      viewMode === 'overview'
        ? CAMERA_OVERVIEW_SPRING
        : zoomMultiplier !== 1
        ? CAMERA_ZOOM_SPRING
        : CAMERA_STEP_SPRING;

    const zoomTransition =
      viewMode === 'overview'
        ? CAMERA_OVERVIEW_ZOOM_SPRING
        : zoomMultiplier !== 1
        ? CAMERA_ZOOM_SPRING
        : CAMERA_STEP_ZOOM_SPRING;

    const ctrlX = animate(camTargetX, camera.targetX, posTransition);
    const ctrlY = animate(camTargetY, camera.targetY, posTransition);
    const ctrlA = animate(camAnchorY, camera.screenAnchorY, posTransition);
    const ctrlZ = animate(camZoom, camera.zoom, zoomTransition);

    return () => {
      ctrlX.stop();
      ctrlY.stop();
      ctrlA.stop();
      ctrlZ.stop();
    };
  }, [
    camera.targetX,
    camera.targetY,
    camera.screenAnchorY,
    camera.zoom,
    viewMode,
    zoomMultiplier,
    camTargetX,
    camTargetY,
    camAnchorY,
    camZoom,
  ]);

  const navigateToStepIndex = useCallback((nextIdx: number) => {
    const clamped = Math.max(0, Math.min(WORKFLOW_STEPS.length - 1, nextIdx));
    setActiveStepIndex((prev) => {
      if (clamped !== prev) {
        setNavDirection(clamped > prev ? 1 : -1);
      }
      return clamped;
    });
    setMaxStepReached((prev) => Math.max(prev, clamped));
    setViewMode('focus');
    setZoomMultiplier(1);
  }, []);

  const navigateToStepId = useCallback(
    (stepId: StepId) => {
      const idx = WORKFLOW_STEPS.findIndex((s) => s.id === stepId);
      if (idx !== -1) {
        navigateToStepIndex(idx);
      }
    },
    [navigateToStepIndex]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (isTyping) return;

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        navigateToStepIndex(activeStepIndex + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateToStepIndex(activeStepIndex - 1);
      } else if (e.key.toLowerCase() === 'o') {
        e.preventDefault();
        setViewMode((prev) => (prev === 'overview' ? 'focus' : 'overview'));
      } else if (e.key === 'Escape' && showReceiptModal) {
        setShowReceiptModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeStepIndex, navigateToStepIndex, showReceiptModal]);

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (showReceiptModal) return;

    const target = e.target as HTMLElement | null;
    if (target?.tagName === 'TEXTAREA') return;

    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = -e.deltaY * 0.0022;
      if (viewMode === 'freepan') {
        setFreePan((prev) => ({
          ...prev,
          zoom: Math.max(0.25, Math.min(1.8, prev.zoom + delta)),
        }));
      } else {
        setZoomMultiplier((prev) => Math.max(0.6, Math.min(1.5, prev + delta)));
      }
      return;
    }

    if (viewMode === 'freepan') {
      setFreePan((prev) => ({
        ...prev,
        x: prev.x - e.deltaX,
        y: prev.y - e.deltaY,
      }));
      return;
    }

    if (Math.abs(e.deltaY) < 4) return;

    const now = Date.now();
    const gapSinceLastEvent = now - lastWheelAtRef.current;
    lastWheelAtRef.current = now;

    if (gapSinceLastEvent > 145) {
      wheelGestureLockedRef.current = false;
      wheelAccumRef.current = 0;
    }

    const dir = e.deltaY > 0 ? 1 : -1;

    if (
      dir !== lastWheelDirRef.current &&
      Math.abs(e.deltaY) >= 12 &&
      now >= wheelCooldownUntilRef.current
    ) {
      wheelGestureLockedRef.current = false;
      wheelAccumRef.current = 0;
    }

    lastWheelDirRef.current = dir;

    if (wheelGestureLockedRef.current || now < wheelCooldownUntilRef.current) {
      return;
    }

    wheelAccumRef.current += e.deltaY;

    if (Math.abs(wheelAccumRef.current) >= 42) {
      wheelAccumRef.current = 0;
      wheelGestureLockedRef.current = true;
      wheelCooldownUntilRef.current = now + 680;

      if (viewMode === 'overview') {
        setViewMode('focus');
      } else {
        navigateToStepIndex(activeStepIndex + dir);
      }
    }
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (showReceiptModal || e.touches.length !== 1) {
      touchOriginRef.current = null;
      return;
    }

    // Do not hijack horizontal scrollers (e.g., 20-day booking date strip) or form inputs
    if (
      target?.closest('input, textarea, select, [data-hscroll="true"]') ||
      (viewMode === 'focus' && target?.closest('button, a, label'))
    ) {
      touchOriginRef.current = null;
      return;
    }

    const scrollContainer = target?.closest('[data-card-scroll="true"]') as HTMLElement | null;
    const isScrollable =
      Boolean(scrollContainer) &&
      scrollContainer!.scrollHeight > scrollContainer!.clientHeight + 4;

    touchOriginRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      panX: camX.get(),
      panY: camY.get(),
      isPanning: false,
      scrollEl: isScrollable ? scrollContainer : null,
      startScrollTop: isScrollable ? scrollContainer!.scrollTop : 0,
    };
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    const origin = touchOriginRef.current;
    if (!origin || e.touches.length !== 1) return;
    if (viewMode !== 'freepan' && viewMode !== 'overview') return;

    const dx = e.touches[0].clientX - origin.x;
    const dy = e.touches[0].clientY - origin.y;

    if (!origin.isPanning && Math.hypot(dx, dy) > 8) {
      origin.isPanning = true;
      isDraggingRef.current = true;
      didDragRef.current = true;
      const liveZoom = Math.max(0.1, camZoom.get());
      const nextX = origin.panX + dx;
      const nextY = origin.panY + dy;
      camAnchorY.set(viewport.height / 2);
      camTargetX.set((viewport.width / 2 - nextX) / liveZoom);
      camTargetY.set((viewport.height / 2 - nextY) / liveZoom);
      setViewMode('freepan');
      setFreePan({ x: nextX, y: nextY, zoom: liveZoom });
      return;
    }

    if (origin.isPanning) {
      const nextX = origin.panX + dx;
      const nextY = origin.panY + dy;
      const liveZoom = Math.max(0.1, camZoom.get());
      camAnchorY.set(viewport.height / 2);
      camTargetX.set((viewport.width / 2 - nextX) / liveZoom);
      camTargetY.set((viewport.height / 2 - nextY) / liveZoom);
      setFreePan((prev) => ({ ...prev, x: nextX, y: nextY }));
    }
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const origin = touchOriginRef.current;
    touchOriginRef.current = null;
    if (!origin || e.changedTouches.length === 0) return;

    if (origin.isPanning) {
      isDraggingRef.current = false;
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 60);
      return;
    }

    if (viewMode !== 'focus') return;

    const dx = e.changedTouches[0].clientX - origin.x;
    const dy = e.changedTouches[0].clientY - origin.y;

    if (Math.abs(dy) > 54 && Math.abs(dy) > Math.abs(dx) * 1.2) {
      const stepDelta = dy < 0 ? 1 : -1;
      if (origin.scrollEl) {
        const el = origin.scrollEl;
        const atTop = origin.startScrollTop <= 2 && el.scrollTop <= 2;
        const atBottom =
          origin.startScrollTop + el.clientHeight >= el.scrollHeight - 4 &&
          el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
        // Let the user scroll inside tall cards first; only jump steps at edges
        if ((stepDelta < 0 && !atTop) || (stepDelta > 0 && !atBottom)) {
          return;
        }
      }
      navigateToStepIndex(activeStepIndex + stepDelta);
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, select, label') || showReceiptModal) {
      return;
    }
    isDraggingRef.current = true;
    didDragRef.current = false;
    dragOriginRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: camX.get(),
      panY: camY.get(),
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragOriginRef.current.clientX;
    const dy = e.clientY - dragOriginRef.current.clientY;
    if (!didDragRef.current && Math.hypot(dx, dy) > 6) {
      didDragRef.current = true;
      const nextX = dragOriginRef.current.panX + dx;
      const nextY = dragOriginRef.current.panY + dy;
      const liveZoom = Math.max(0.1, camZoom.get());
      camAnchorY.set(viewport.height / 2);
      camTargetX.set((viewport.width / 2 - nextX) / liveZoom);
      camTargetY.set((viewport.height / 2 - nextY) / liveZoom);
      setViewMode('freepan');
      setFreePan({
        x: nextX,
        y: nextY,
        zoom: liveZoom,
      });
      return;
    }
    if (didDragRef.current) {
      const nextX = dragOriginRef.current.panX + dx;
      const nextY = dragOriginRef.current.panY + dy;
      const liveZoom = Math.max(0.1, camZoom.get());
      camAnchorY.set(viewport.height / 2);
      camTargetX.set((viewport.width / 2 - nextX) / liveZoom);
      camTargetY.set((viewport.height / 2 - nextY) / liveZoom);
      setFreePan((prev) => ({
        ...prev,
        x: nextX,
        y: nextY,
      }));
    }
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 40);
  };

  const handleFocusIfNotDragged = (stepIdx: number) => {
    if (didDragRef.current) return;
    navigateToStepIndex(stepIdx);
  };

  const handleSelectBranch = (branchId: BranchId, followToBranch = false) => {
    if (didDragRef.current) return;
    setSelectedBranch(branchId);
    const branch = BRANCH_OPTIONS.find((b) => b.id === branchId);
    if (branch) {
      const existingCase = branch.caseStudies.find(
        (cs) => cs.coordKey === selectedCaseKey
      );
      if (!existingCase && branch.caseStudies.length > 0) {
        const firstCase = branch.caseStudies[0];
        setSelectedCaseKey(firstCase.coordKey);
        setSelectedActionIds([firstCase.linkedServiceId]);
      } else if (existingCase) {
        setSelectedActionIds([existingCase.linkedServiceId]);
      }
    }
    if (followToBranch) {
      navigateToStepIndex(3);
    }
  };

  const handleSelectCase = (caseKey: CaseCoordKey, followToCaseAction = true) => {
    if (didDragRef.current) return;
    const matchedCase = ALL_CASE_STUDIES.find((c) => c.coordKey === caseKey);
    if (matchedCase) {
      setSelectedBranch(matchedCase.branchId);
      setSelectedCaseKey(matchedCase.coordKey);
      setSelectedActionIds([matchedCase.linkedServiceId]);
    }
    if (followToCaseAction) {
      navigateToStepIndex(4);
    }
  };

  const handleToggleAction = (actionId: string) => {
    setSelectedActionIds((prev) => {
      const exists = prev.includes(actionId);
      if (exists) {
        // Keep at least 1 selected so Email/SMS/Booking always has a topic
        return prev.length > 1 ? prev.filter((id) => id !== actionId) : prev;
      }
      return [...prev, actionId];
    });
  };

  const handleDownloadIcs = (receipt: BookingReceipt) => {
    const ics = createIcsContent(receipt);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `abdullah-discovery-${receipt.referenceId}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleBookingConfirmed = (receipt: BookingReceipt) => {
    setConfirmedBooking(receipt);
    setShowReceiptModal(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(receipt));
    } catch {
      // Ignore storage errors
    }
  };

  const handleResetBooking = () => {
    setConfirmedBooking(null);
    setShowReceiptModal(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const activeBranchRect =
    selectedBranch === 'crm'
      ? layout.nodes.branch_crm
      : selectedBranch === 'ai'
      ? layout.nodes.branch_ai
      : layout.nodes.branch_omnichannel;
  const activeCaseRect = layout.nodes[selectedCaseKey];
  const activeDispatchRect = layout.nodes[selectedDispatchKey];

  return (
    <MotionConfig reducedMotion="user">
      <div
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-full h-dvh overflow-hidden workflow-canvas-bg text-[#1E2025] dark:text-[#F4F5F7] select-none cursor-grab active:cursor-grabbing transition-colors duration-300"
      >
        <CanvasGridBackground isDark={isDark} camX={camX} camY={camY} camZoom={camZoom} />

        {/* Subtle first-person lens peripheral depth vignette when driving in focus mode */}
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-[5] transition-opacity duration-500 ${
            viewMode === 'overview' ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            background: isDark
              ? 'radial-gradient(ellipse at center, transparent 54%, rgba(10, 12, 16, 0.52) 100%)'
              : 'radial-gradient(ellipse at center, transparent 58%, rgba(30, 32, 37, 0.08) 100%)',
          }}
        />

        <TopBar
          activeStepIndex={activeStepIndex}
          totalSteps={WORKFLOW_STEPS.length}
          onJumpToStep={navigateToStepId}
        />

        {/* Downward 9-Step Spatial Camera World (21 Nodes) */}
        <motion.div
          style={{
            width: layout.canvasWidth,
            height: layout.canvasHeight,
            transformOrigin: '0 0',
            x: camX,
            y: camY,
            scale: camZoom,
          }}
          className="relative z-10 will-change-transform select-text"
        >
          <CanvasCables
            layout={layout}
            maxStepReached={maxStepReached}
            selectedBranch={selectedBranch}
            selectedCaseKey={selectedCaseKey}
            selectedDispatchKey={selectedDispatchKey}
            bookingConfirmed={Boolean(confirmedBooking)}
            isDark={isDark}
          />

          <TriggerNode
            rect={layout.nodes.trigger}
            isFocused={viewMode === 'focus' && activeStepIndex === 0}
            isOverview={viewMode === 'overview'}
            maxCardHeight={activeStepIndex === 0 ? camera.mobileMaxCardHeight : undefined}
            onFocus={() => handleFocusIfNotDragged(0)}
            onLaunchWorkflow={() => navigateToStepIndex(1)}
            onJumpToBooking={() => navigateToStepId('booking')}
          />

          <InformationNode
            rect={layout.nodes.information}
            isFocused={viewMode === 'focus' && activeStepIndex === 1}
            isOverview={viewMode === 'overview'}
            maxCardHeight={activeStepIndex === 1 ? camera.mobileMaxCardHeight : undefined}
            onFocus={() => handleFocusIfNotDragged(1)}
            onNext={() => navigateToStepIndex(2)}
          />

          <ConditionNode
            rect={layout.nodes.condition}
            isFocused={viewMode === 'focus' && activeStepIndex === 2}
            isOverview={viewMode === 'overview'}
            maxCardHeight={activeStepIndex === 2 ? camera.mobileMaxCardHeight : undefined}
            selectedBranch={selectedBranch}
            onFocus={() => handleFocusIfNotDragged(2)}
            onSelectBranchAndFollow={(branchId) => handleSelectBranch(branchId, true)}
          />

          {/* Step 4: 3 Branch Sub-Condition Nodes */}
          {BRANCH_OPTIONS.map((branch) => {
            const coordKey =
              branch.id === 'crm'
                ? 'branch_crm'
                : branch.id === 'ai'
                ? 'branch_ai'
                : 'branch_omnichannel';
            return (
              <BranchNodeCard
                key={branch.id}
                rect={layout.nodes[coordKey]}
                branch={branch}
                selectedCaseKey={selectedCaseKey}
                isSelected={branch.id === selectedBranch}
                isFocused={viewMode === 'focus' && activeStepIndex === 3}
                isOverview={viewMode === 'overview'}
                maxCardHeight={
                  activeStepIndex === 3 && branch.id === selectedBranch
                    ? camera.mobileMaxCardHeight
                    : undefined
                }
                onSelectBranch={() => handleSelectBranch(branch.id, true)}
                onSelectCaseAndFollow={(caseKey) => handleSelectCase(caseKey, true)}
              />
            );
          })}

          {/* Step 5: 9 Separate Individual Case Action Nodes */}
          {ALL_CASE_STUDIES.map((cs) => (
            <CaseActionNode
              key={cs.coordKey}
              rect={layout.nodes[cs.coordKey]}
              caseStudy={cs}
              isBranchActive={cs.branchId === selectedBranch}
              isSelected={cs.coordKey === selectedCaseKey}
              isFocused={viewMode === 'focus' && activeStepIndex === 4}
              isOverview={viewMode === 'overview'}
              maxCardHeight={
                activeStepIndex === 4 && cs.coordKey === selectedCaseKey
                  ? camera.mobileMaxCardHeight
                  : undefined
              }
              onSelectAndFocus={() => handleSelectCase(cs.coordKey, true)}
              onProceedToActions={() => navigateToStepIndex(5)}
            />
          ))}

          {/* Step 6: Multi-Select Service Actions Node */}
          <ActionNodesSection
            rect={layout.nodes.actions}
            isFocused={viewMode === 'focus' && activeStepIndex === 5}
            isOverview={viewMode === 'overview'}
            maxCardHeight={activeStepIndex === 5 ? camera.mobileMaxCardHeight : undefined}
            selectedBranch={selectedBranch}
            selectedActionIds={selectedActionIds}
            onFocus={() => handleFocusIfNotDragged(5)}
            onToggleAction={handleToggleAction}
            onSelectAllBranchActions={setSelectedActionIds}
            onProceedToPipeline={() => navigateToStepIndex(6)}
          />

          {/* Step 7: Live Flow Blueprint Simulator & Router */}
          <PipelineNodeCard
            rect={layout.nodes.pipeline}
            selectedBranch={selectedBranch}
            selectedServices={selectedBranchServices}
            selectedDispatchKey={selectedDispatchKey}
            isFocused={viewMode === 'focus' && activeStepIndex === 6}
            isOverview={viewMode === 'overview'}
            maxCardHeight={activeStepIndex === 6 ? camera.mobileMaxCardHeight : undefined}
            onFocus={() => handleFocusIfNotDragged(6)}
            onSelectDispatchAndFollow={(dispatchKey) => {
              if (didDragRef.current) return;
              setSelectedDispatchKey(dispatchKey);
              navigateToStepIndex(7);
            }}
          />

          {/* Step 8: 3 Widely Spaced Action Route Nodes (Email Brief / Call Prep / WhatsApp) */}
          {DISPATCH_NODES.map((dNode) => (
            <DispatchNodeCard
              key={dNode.coordKey}
              rect={layout.nodes[dNode.coordKey]}
              node={dNode}
              selectedBranch={selectedBranch}
              selectedServices={selectedBranchServices}
              projectGoal={projectGoal}
              projectTimeline={projectTimeline}
              isSelected={dNode.coordKey === selectedDispatchKey}
              isFocused={viewMode === 'focus' && activeStepIndex === 7}
              isOverview={viewMode === 'overview'}
              maxCardHeight={
                activeStepIndex === 7 && dNode.coordKey === selectedDispatchKey
                  ? camera.mobileMaxCardHeight
                  : undefined
              }
              onSelectGoal={setProjectGoal}
              onSelectTimeline={setProjectTimeline}
              onSelect={() => {
                if (didDragRef.current) return;
                setSelectedDispatchKey(dNode.coordKey);
                navigateToStepIndex(7);
              }}
              onProceedToBooking={() => navigateToStepIndex(8)}
            />
          ))}

          {/* Step 9: Final Booking Node */}
          <BookingNode
            rect={layout.nodes.booking}
            isFocused={viewMode === 'focus' && activeStepIndex === 8}
            isOverview={viewMode === 'overview'}
            maxCardHeight={activeStepIndex === 8 ? camera.mobileMaxCardHeight : undefined}
            selectedBranch={selectedBranch}
            selectedServices={selectedBranchServices}
            projectGoal={projectGoal}
            projectTimeline={projectTimeline}
            focusModule={focusModule}
            confirmedBooking={confirmedBooking}
            onFocus={() => handleFocusIfNotDragged(8)}
            onBookingConfirmed={handleBookingConfirmed}
            onResetBooking={handleResetBooking}
            onOpenReceiptModal={() => setShowReceiptModal(true)}
            onDownloadIcs={handleDownloadIcs}
          />

          {/* Playful Circular Rotating Return Buttons with smooth enter/exit fade */}
          <CanvasJunctionButton
            x={isMobile ? activeBranchRect.x - activeBranchRect.width / 2 + 2 : activeBranchRect.x - 92}
            y={activeBranchRect.y - activeBranchRect.height / 2 - (isMobile ? 34 : 38)}
            align={isMobile ? 'left' : 'center'}
            label="Change Focus"
            sublabel="Step 3 ↑"
            visible={viewMode === 'freepan' || (viewMode === 'focus' && activeStepIndex === 3)}
            onClick={() => navigateToStepIndex(2)}
          />

          <CanvasJunctionButton
            x={isMobile ? activeCaseRect.x - activeCaseRect.width / 2 + 2 : activeCaseRect.x - 92}
            y={activeCaseRect.y - activeCaseRect.height / 2 - (isMobile ? 34 : 38)}
            align={isMobile ? 'left' : 'center'}
            label="Other Examples"
            sublabel="Step 4 ↑"
            visible={viewMode === 'freepan' || (viewMode === 'focus' && activeStepIndex === 4)}
            onClick={() => navigateToStepIndex(3)}
          />

          <CanvasJunctionButton
            x={isMobile ? layout.nodes.actions.x - layout.nodes.actions.width / 2 + 2 : layout.nodes.actions.x - 96}
            y={layout.nodes.actions.y - layout.nodes.actions.height / 2 - (isMobile ? 34 : 38)}
            align={isMobile ? 'left' : 'center'}
            label="Change Focus"
            sublabel="Step 3 ↑"
            visible={viewMode === 'freepan' || (viewMode === 'focus' && activeStepIndex === 5)}
            onClick={() => navigateToStepIndex(2)}
          />

          <CanvasJunctionButton
            x={isMobile ? layout.nodes.pipeline.x - layout.nodes.pipeline.width / 2 + 2 : layout.nodes.pipeline.x - 96}
            y={layout.nodes.pipeline.y - layout.nodes.pipeline.height / 2 - (isMobile ? 34 : 38)}
            align={isMobile ? 'left' : 'center'}
            label="Edit Services"
            sublabel="Step 6 ↑"
            visible={viewMode === 'freepan' || (viewMode === 'focus' && activeStepIndex === 6)}
            onClick={() => navigateToStepIndex(5)}
          />

          <CanvasJunctionButton
            x={isMobile ? activeDispatchRect.x - activeDispatchRect.width / 2 + 2 : activeDispatchRect.x - 92}
            y={activeDispatchRect.y - activeDispatchRect.height / 2 - (isMobile ? 34 : 38)}
            align={isMobile ? 'left' : 'center'}
            label="Other Options"
            sublabel="Step 7 ↑"
            visible={viewMode === 'freepan' || (viewMode === 'focus' && activeStepIndex === 7)}
            onClick={() => navigateToStepIndex(6)}
          />
        </motion.div>

        <DriverControls
          layout={layout}
          activeStepIndex={activeStepIndex}
          navDirection={navDirection}
          selectedBranch={selectedBranch}
          selectedCaseKey={selectedCaseKey}
          selectedDispatchKey={selectedDispatchKey}
          viewMode={viewMode}
          currentZoom={camera.zoom}
          cameraX={camera.x}
          cameraY={camera.y}
          viewportWidth={viewport.width}
          viewportHeight={viewport.height}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          onPrev={() => navigateToStepIndex(activeStepIndex - 1)}
          onNext={() => navigateToStepIndex(activeStepIndex + 1)}
          onJumpToStep={navigateToStepId}
          onZoomIn={() => {
            if (viewMode === 'freepan') {
              setFreePan((p) => ({ ...p, zoom: Math.min(1.8, p.zoom + 0.14) }));
            } else {
              setViewMode('focus');
              setZoomMultiplier((z) => Math.min(1.5, z + 0.14));
            }
          }}
          onZoomOut={() => {
            if (viewMode === 'freepan') {
              setFreePan((p) => ({ ...p, zoom: Math.max(0.25, p.zoom - 0.14) }));
            } else {
              setViewMode('focus');
              setZoomMultiplier((z) => Math.max(0.6, z - 0.14));
            }
          }}
          onToggleOverview={() =>
            setViewMode((prev) => (prev === 'overview' ? 'focus' : 'overview'))
          }
          onRefocus={() => {
            setViewMode('focus');
            setZoomMultiplier(1);
          }}
        />

        <AnimatePresence>
          {showReceiptModal && confirmedBooking && (
            <BookingSuccessModal
              receipt={confirmedBooking}
              onClose={() => setShowReceiptModal(false)}
              onDownloadIcs={handleDownloadIcs}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
