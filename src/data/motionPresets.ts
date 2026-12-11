import type { Transition } from 'motion/react';

// Smooth camera navigation springs for world coordinates (pixels)
export const CAMERA_STEP_SPRING: Transition = {
  type: 'spring',
  stiffness: 94,
  damping: 21,
  mass: 0.9,
  restDelta: 0.2,
};

// Dedicated scale spring for camZoom (unitless scale ~0.1..1.8 — tight restDelta prevents 1-frame zoom snaps)
export const CAMERA_STEP_ZOOM_SPRING: Transition = {
  type: 'spring',
  stiffness: 94,
  damping: 21,
  mass: 0.9,
  restDelta: 0.0004,
  restSpeed: 0.0004,
};

export const CAMERA_OVERVIEW_SPRING: Transition = {
  type: 'spring',
  stiffness: 88,
  damping: 22,
  mass: 0.95,
  restDelta: 0.2,
};

export const CAMERA_OVERVIEW_ZOOM_SPRING: Transition = {
  type: 'spring',
  stiffness: 88,
  damping: 22,
  mass: 0.95,
  restDelta: 0.0004,
  restSpeed: 0.0004,
};

export const CAMERA_ZOOM_SPRING: Transition = {
  type: 'spring',
  stiffness: 200,
  damping: 25,
  mass: 0.7,
  restDelta: 0.0004,
  restSpeed: 0.0004,
};

// Spatial node focus / depth spring
export const NODE_DEPTH_SPRING: Transition = {
  type: 'spring',
  stiffness: 180,
  damping: 24,
  mass: 0.86,
};

// Micro-interaction & UI pill/tab spring
export const UI_SPRING: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 27,
};

// Smooth entering & exiting fade preset for swappable content blocks
export const FADE_SLIDE_TRANSITION: Transition = {
  duration: 0.24,
  ease: [0.22, 1, 0.36, 1],
};
