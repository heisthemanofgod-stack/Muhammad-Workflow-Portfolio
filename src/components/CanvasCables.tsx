import { motion } from 'motion/react';
import {
  BRANCH_OPTIONS,
  BranchId,
  CaseCoordKey,
  DispatchCoordKey,
  SpatialLayout,
} from '../data/workflowData';

interface CanvasCablesProps {
  layout: SpatialLayout;
  activeStepIndex: number;
  maxStepReached: number;
  selectedBranch: BranchId;
  selectedCaseKey: CaseCoordKey;
  selectedDispatchKey: DispatchCoordKey;
  bookingConfirmed: boolean;
  isDark: boolean;
}

function CablePacket({
  path,
  color = '#FACC15',
  dur = '2s',
}: {
  path: string;
  color?: string;
  dur?: string;
}) {
  return (
    <g>
      <circle r="7" fill={color} opacity="0.22">
        <animateMotion dur={dur} repeatCount="indefinite" path={path} />
      </circle>
      <circle r="3.4" fill={color}>
        <animateMotion dur={dur} repeatCount="indefinite" path={path} />
      </circle>
    </g>
  );
}

const DISPATCH_META: {
  key: DispatchCoordKey;
  portOffset: number;
}[] = [
  { key: 'dispatch_email', portOffset: -96 },
  { key: 'dispatch_prep', portOffset: 0 },
  { key: 'dispatch_whatsapp', portOffset: 96 },
];

export function CanvasCables({
  layout,
  activeStepIndex,
  maxStepReached,
  selectedBranch,
  selectedCaseKey,
  selectedDispatchKey,
  bookingConfirmed,
  isDark,
}: CanvasCablesProps) {
  const { nodes, canvasWidth, canvasHeight } = layout;
  const xCenter = nodes.trigger.x;

  const triggerBottom = nodes.trigger.y + nodes.trigger.height / 2;
  const infoTop = nodes.information.y - nodes.information.height / 2;
  const infoBottom = nodes.information.y + nodes.information.height / 2;
  const condTop = nodes.condition.y - nodes.condition.height / 2;
  const condBottom = nodes.condition.y + nodes.condition.height / 2;
  const actionsTop = nodes.actions.y - nodes.actions.height / 2;
  const actionsBottom = nodes.actions.y + nodes.actions.height / 2;
  const pipelineTop = nodes.pipeline.y - nodes.pipeline.height / 2;
  const pipelineBottom = nodes.pipeline.y + nodes.pipeline.height / 2;
  const bookingTop = nodes.booking.y - nodes.booking.height / 2;

  const cable1Active = maxStepReached >= 1;
  const cable2Active = maxStepReached >= 2;
  const branchForkActive = maxStepReached >= 3;
  const caseForkActive = maxStepReached >= 4;
  const mergeActive = maxStepReached >= 5;
  const pipelineActive = maxStepReached >= 6;
  const dispatchActive = maxStepReached >= 7;
  const finalActive = maxStepReached >= 8;

  const cable1Path = `M ${xCenter} ${triggerBottom} L ${xCenter} ${infoTop}`;
  const cable2Path = `M ${xCenter} ${infoBottom} L ${xCenter} ${condTop}`;
  const cableToPipelinePath = `M ${xCenter} ${actionsBottom} L ${nodes.pipeline.x} ${pipelineTop}`;

  const activeYellow = '#EAB308';
  const brightYellow = '#FDE047';
  const inactiveTrack = isDark ? 'rgba(244, 245, 247, 0.16)' : 'rgba(30, 32, 37, 0.16)';
  const inactiveSubTrack = isDark ? 'rgba(244, 245, 247, 0.11)' : 'rgba(30, 32, 37, 0.11)';
  const socketStroke = isDark ? '#F4F5F7' : '#1E2025';
  const socketIdleFill = isDark ? '#1E2025' : '#FFFFFF';
  const stageMarkerColor = isDark ? 'rgba(244, 245, 247, 0.18)' : 'rgba(30, 32, 37, 0.2)';

  const branchMeta: {
    id: BranchId;
    rectKey: 'branch_crm' | 'branch_ai' | 'branch_omnichannel';
    portOffset: number;
  }[] = [
    { id: 'crm', rectKey: 'branch_crm', portOffset: -96 },
    { id: 'ai', rectKey: 'branch_ai', portOffset: 0 },
    { id: 'omnichannel', rectKey: 'branch_omnichannel', portOffset: 96 },
  ];

  const activeBranchRect =
    selectedBranch === 'crm'
      ? nodes.branch_crm
      : selectedBranch === 'ai'
      ? nodes.branch_ai
      : nodes.branch_omnichannel;
  const activeCaseRect = nodes[selectedCaseKey];
  const activeDispatchRect = nodes[selectedDispatchKey];

  const activeDockPort: { x: number; y: number } | null =
    activeStepIndex === 1
      ? { x: xCenter, y: infoTop }
      : activeStepIndex === 2
      ? { x: xCenter, y: condTop }
      : activeStepIndex === 3
      ? { x: activeBranchRect.x, y: activeBranchRect.y - activeBranchRect.height / 2 }
      : activeStepIndex === 4
      ? { x: activeCaseRect.x, y: activeCaseRect.y - activeCaseRect.height / 2 }
      : activeStepIndex === 5
      ? { x: xCenter, y: actionsTop }
      : activeStepIndex === 6
      ? { x: nodes.pipeline.x, y: pipelineTop }
      : activeStepIndex === 7
      ? { x: activeDispatchRect.x, y: activeDispatchRect.y - activeDispatchRect.height / 2 }
      : activeStepIndex === 8
      ? { x: xCenter, y: bookingTop }
      : null;

  const stageMarkers = [
    { y: nodes.trigger.y - nodes.trigger.height / 2 - 22, label: '01 // START HERE' },
    { y: nodes.information.y - nodes.information.height / 2 - 22, label: '02 // ABOUT ME' },
    { y: nodes.condition.y - nodes.condition.height / 2 - 22, label: '03 // CHOOSE FOCUS' },
    { y: nodes.actions.y - nodes.actions.height / 2 - 22, label: '06 // SELECT SERVICES' },
    { y: nodes.pipeline.y - nodes.pipeline.height / 2 - 22, label: '07 // PLAN PREVIEW' },
    { y: nodes.booking.y - nodes.booking.height / 2 - 22, label: '09 // BOOK A CALL' },
  ];

  return (
    <svg
      width={canvasWidth}
      height={canvasHeight}
      viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
      fill="none"
      className="absolute inset-0 pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Blueprint stage markers etched cleanly onto the canvas */}
      {stageMarkers.map((marker) => (
        <text
          key={marker.label}
          x={xCenter + 22}
          y={marker.y}
          fill={stageMarkerColor}
          fontSize="11"
          fontWeight="700"
          letterSpacing="1.6"
        >
          {marker.label}
        </text>
      ))}

      {/* Cable 1: Step 1 Trigger -> Step 2 About Me */}
      <path d={cable1Path} stroke={inactiveTrack} strokeWidth="2.5" />
      <motion.path
        d={cable1Path}
        stroke={activeYellow}
        strokeWidth="3"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: cable1Active ? 1 : 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      />
      {cable1Active && (
        <>
          <path
            d={cable1Path}
            stroke={brightYellow}
            strokeWidth="3"
            strokeDasharray="8 24"
            className="animate-cable-flow"
          />
          <CablePacket path={cable1Path} dur="1.8s" />
        </>
      )}
      <circle cx={xCenter} cy={triggerBottom} r="5.5" fill="#FACC15" stroke={socketStroke} strokeWidth="1.5" />
      <circle cx={xCenter} cy={infoTop} r="5.5" fill={cable1Active ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.5" />

      {/* Cable 2: Step 2 About Me -> Step 3 Condition */}
      <path d={cable2Path} stroke={inactiveTrack} strokeWidth="2.5" />
      <motion.path
        d={cable2Path}
        stroke={activeYellow}
        strokeWidth="3"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: cable2Active ? 1 : 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      />
      {cable2Active && (
        <>
          <path
            d={cable2Path}
            stroke={brightYellow}
            strokeWidth="3"
            strokeDasharray="8 24"
            className="animate-cable-flow"
          />
          <CablePacket path={cable2Path} dur="1.8s" />
        </>
      )}
      <circle cx={xCenter} cy={infoBottom} r="5.5" fill={cable1Active ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.5" />
      <circle cx={xCenter} cy={condTop} r="5.5" fill={cable2Active ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.5" />

      {/* Cables 3..5: Step 3 Condition -> Step 4 Branch Conditions -> Step 5 Case Action Nodes -> Step 6 Services */}
      {branchMeta.map((bMeta) => {
        const branchRect = nodes[bMeta.rectKey];
        const branchTop = branchRect.y - branchRect.height / 2;
        const branchBottom = branchRect.y + branchRect.height / 2;
        const condPortX = xCenter + bMeta.portOffset;
        const branchForkPath =
          bMeta.portOffset === 0
            ? `M ${condPortX} ${condBottom} L ${branchRect.x} ${branchTop}`
            : `M ${condPortX} ${condBottom} C ${condPortX} ${(condBottom + branchTop) / 2}, ${branchRect.x} ${(condBottom + branchTop) / 2}, ${branchRect.x} ${branchTop}`;

        const isBranchSelected = bMeta.id === selectedBranch;
        const branchObj = BRANCH_OPTIONS.find((b) => b.id === bMeta.id)!;

        return (
          <g key={bMeta.id}>
            {/* Step 3 -> Step 4 Cable */}
            <path
              d={branchForkPath}
              stroke={isBranchSelected ? 'rgba(234, 179, 8, 0.28)' : inactiveSubTrack}
              strokeWidth={isBranchSelected ? '2.5' : '1.75'}
            />
            <motion.path
              d={branchForkPath}
              stroke={isBranchSelected ? activeYellow : inactiveTrack}
              strokeWidth={isBranchSelected ? '3' : '1.75'}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: branchForkActive ? 1 : isBranchSelected ? 0.35 : 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            />
            {isBranchSelected && branchForkActive && (
              <>
                <path
                  d={branchForkPath}
                  stroke={brightYellow}
                  strokeWidth="3"
                  strokeDasharray="8 24"
                  className="animate-cable-flow"
                />
                <CablePacket path={branchForkPath} dur="2.1s" />
              </>
            )}
            <circle cx={condPortX} cy={condBottom} r="5" fill={isBranchSelected ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.5" />
            <circle cx={branchRect.x} cy={branchTop} r="5" fill={isBranchSelected && branchForkActive ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.5" />

            {/* Step 4 -> Step 5 (3 Case Action Nodes) & Step 5 -> Step 6 */}
            {branchObj.caseStudies.map((cs, idx) => {
              const caseRect = nodes[cs.coordKey];
              const caseTop = caseRect.y - caseRect.height / 2;
              const caseBottom = caseRect.y + caseRect.height / 2;
              const subPortOffset = (idx - 1) * 76;
              const branchOutX = branchRect.x + subPortOffset;

              const caseForkPath =
                subPortOffset === 0 && Math.abs(branchOutX - caseRect.x) < 2
                  ? `M ${branchOutX} ${branchBottom} L ${caseRect.x} ${caseTop}`
                  : `M ${branchOutX} ${branchBottom} C ${branchOutX} ${(branchBottom + caseTop) / 2}, ${caseRect.x} ${(branchBottom + caseTop) / 2}, ${caseRect.x} ${caseTop}`;

              const actionsPortX = xCenter + bMeta.portOffset + (idx - 1) * 20;
              const caseMergePath =
                Math.abs(caseRect.x - actionsPortX) < 2
                  ? `M ${caseRect.x} ${caseBottom} L ${actionsPortX} ${actionsTop}`
                  : `M ${caseRect.x} ${caseBottom} C ${caseRect.x} ${(caseBottom + actionsTop) / 2}, ${actionsPortX} ${(caseBottom + actionsTop) / 2}, ${actionsPortX} ${actionsTop}`;

              const isCaseActive = isBranchSelected && selectedCaseKey === cs.coordKey;

              return (
                <g key={cs.coordKey}>
                  {/* Sub-condition fork: Step 4 -> Case */}
                  <path
                    d={caseForkPath}
                    stroke={
                      isCaseActive
                        ? 'rgba(234, 179, 8, 0.34)'
                        : isBranchSelected
                        ? 'rgba(234, 179, 8, 0.18)'
                        : inactiveSubTrack
                    }
                    strokeWidth={isCaseActive ? '2.5' : '1.5'}
                  />
                  <motion.path
                    d={caseForkPath}
                    stroke={isCaseActive ? activeYellow : inactiveTrack}
                    strokeWidth={isCaseActive ? '3' : '1.5'}
                    initial={{ pathLength: 0 }}
                    animate={{
                      pathLength: isCaseActive
                        ? caseForkActive
                          ? 1
                          : branchForkActive
                          ? 0.4
                          : 0
                        : 0,
                    }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  />
                  {isCaseActive && caseForkActive && (
                    <>
                      <path
                        d={caseForkPath}
                        stroke={brightYellow}
                        strokeWidth="3"
                        strokeDasharray="8 24"
                        className="animate-cable-flow"
                      />
                      <CablePacket path={caseForkPath} dur="2s" />
                    </>
                  )}

                  {/* Case -> Step 6 Services merge */}
                  <path
                    d={caseMergePath}
                    stroke={isCaseActive ? 'rgba(234, 179, 8, 0.3)' : inactiveSubTrack}
                    strokeWidth={isCaseActive ? '2.5' : '1.5'}
                  />
                  <motion.path
                    d={caseMergePath}
                    stroke={isCaseActive ? activeYellow : inactiveTrack}
                    strokeWidth={isCaseActive ? '3' : '1.5'}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: isCaseActive && mergeActive ? 1 : 0 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  />
                  {isCaseActive && mergeActive && (
                    <>
                      <path
                        d={caseMergePath}
                        stroke={brightYellow}
                        strokeWidth="3"
                        strokeDasharray="8 24"
                        className="animate-cable-flow"
                      />
                      <CablePacket path={caseMergePath} dur="2.1s" />
                    </>
                  )}

                  {/* Sockets */}
                  <circle cx={branchOutX} cy={branchBottom} r="4.5" fill={isCaseActive ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.4" />
                  <circle cx={caseRect.x} cy={caseTop} r="4.5" fill={isCaseActive && caseForkActive ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.4" />
                  <circle cx={caseRect.x} cy={caseBottom} r="4.5" fill={isCaseActive && caseForkActive ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.4" />
                  <circle cx={actionsPortX} cy={actionsTop} r="4.5" fill={isCaseActive && mergeActive ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.4" />
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Step 6 Services -> Step 7 Flow Blueprint */}
      <path d={cableToPipelinePath} stroke={inactiveTrack} strokeWidth="2.5" />
      <motion.path
        d={cableToPipelinePath}
        stroke={activeYellow}
        strokeWidth="3"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: pipelineActive ? 1 : 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      />
      {pipelineActive && (
        <>
          <path
            d={cableToPipelinePath}
            stroke={brightYellow}
            strokeWidth="3"
            strokeDasharray="8 24"
            className="animate-cable-flow"
          />
          <CablePacket path={cableToPipelinePath} dur="1.8s" />
        </>
      )}
      <circle cx={xCenter} cy={actionsBottom} r="5.5" fill={mergeActive ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.5" />
      <circle cx={nodes.pipeline.x} cy={pipelineTop} r="5.5" fill={pipelineActive ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.5" />

      {/* Step 7 Flow Blueprint -> Step 8 Action Routes (Left / Center / Right) -> Step 9 Booking */}
      {DISPATCH_META.map((dMeta) => {
        const dRect = nodes[dMeta.key];
        const dTop = dRect.y - dRect.height / 2;
        const dBottom = dRect.y + dRect.height / 2;
        const pipeOutX = nodes.pipeline.x + dMeta.portOffset;
        const bookingInX = xCenter + dMeta.portOffset * 0.75;

        const forkPath =
          dMeta.portOffset === 0 && Math.abs(pipeOutX - dRect.x) < 2
            ? `M ${pipeOutX} ${pipelineBottom} L ${dRect.x} ${dTop}`
            : `M ${pipeOutX} ${pipelineBottom} C ${pipeOutX} ${(pipelineBottom + dTop) / 2}, ${dRect.x} ${(pipelineBottom + dTop) / 2}, ${dRect.x} ${dTop}`;

        const mergePath =
          Math.abs(dRect.x - bookingInX) < 2
            ? `M ${dRect.x} ${dBottom} L ${bookingInX} ${bookingTop}`
            : `M ${dRect.x} ${dBottom} C ${dRect.x} ${(dBottom + bookingTop) / 2}, ${bookingInX} ${(dBottom + bookingTop) / 2}, ${bookingInX} ${bookingTop}`;

        const isRouteSelected = dMeta.key === selectedDispatchKey;
        const finalColor = bookingConfirmed ? '#16A34A' : activeYellow;
        const finalPacketColor = bookingConfirmed ? '#4ADE80' : '#FACC15';

        return (
          <g key={dMeta.key}>
            {/* Step 7 -> Step 8 */}
            <path
              d={forkPath}
              stroke={isRouteSelected ? 'rgba(234, 179, 8, 0.28)' : inactiveSubTrack}
              strokeWidth={isRouteSelected ? '2.5' : '1.75'}
            />
            <motion.path
              d={forkPath}
              stroke={isRouteSelected ? activeYellow : inactiveTrack}
              strokeWidth={isRouteSelected ? '3' : '1.75'}
              initial={{ pathLength: 0 }}
              animate={{
                pathLength: dispatchActive ? 1 : isRouteSelected && pipelineActive ? 0.35 : 0,
              }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            />
            {isRouteSelected && dispatchActive && (
              <>
                <path
                  d={forkPath}
                  stroke={brightYellow}
                  strokeWidth="3"
                  strokeDasharray="8 24"
                  className="animate-cable-flow"
                />
                <CablePacket path={forkPath} dur="2s" />
              </>
            )}

            {/* Step 8 -> Step 9 */}
            <path
              d={mergePath}
              stroke={isRouteSelected ? 'rgba(234, 179, 8, 0.28)' : inactiveSubTrack}
              strokeWidth={isRouteSelected ? '2.5' : '1.75'}
            />
            <motion.path
              d={mergePath}
              stroke={isRouteSelected ? finalColor : inactiveTrack}
              strokeWidth={isRouteSelected ? '3' : '1.75'}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: isRouteSelected && finalActive ? 1 : 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            />
            {isRouteSelected && finalActive && (
              <>
                <path
                  d={mergePath}
                  stroke={bookingConfirmed ? '#4ADE80' : brightYellow}
                  strokeWidth="3"
                  strokeDasharray="8 24"
                  className="animate-cable-flow"
                />
                <CablePacket path={mergePath} color={finalPacketColor} dur="1.9s" />
              </>
            )}

            {/* Sockets */}
            <circle cx={pipeOutX} cy={pipelineBottom} r="5" fill={isRouteSelected ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.5" />
            <circle cx={dRect.x} cy={dTop} r="5" fill={isRouteSelected && dispatchActive ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.5" />
            <circle cx={dRect.x} cy={dBottom} r="5" fill={isRouteSelected && dispatchActive ? '#FACC15' : socketIdleFill} stroke={socketStroke} strokeWidth="1.5" />
            <circle
              cx={bookingInX}
              cy={bookingTop}
              r="5"
              fill={
                isRouteSelected && bookingConfirmed
                  ? '#16A34A'
                  : isRouteSelected && finalActive
                  ? '#FACC15'
                  : socketIdleFill
              }
              stroke={socketStroke}
              strokeWidth="1.5"
            />
          </g>
        );
      })}

      {/* Focused station entry-socket beacon */}
      {activeDockPort && (
        <motion.circle
          cx={activeDockPort.x}
          cy={activeDockPort.y}
          r="13"
          stroke={bookingConfirmed && activeStepIndex === 8 ? '#4ADE80' : '#FACC15'}
          strokeWidth="1.8"
          fill="none"
          initial={{ scale: 0.65, opacity: 0.9 }}
          animate={{ scale: [0.85, 1.45, 0.85], opacity: [0.8, 0.15, 0.8] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </svg>
  );
}
