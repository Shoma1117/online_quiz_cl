# Tasks: Frontend Redesign - NEON NOIR Aesthetic

**Input**: Design plan from `/root/.claude/plans/binary-greeting-deer.md`
**Tech Stack**: Next.js 15.5.2, React 19, Tailwind CSS 4.x, shadcn/ui

**Tests**: Tests are NOT explicitly requested. Run `npm run test:ci` after each phase to ensure no regressions.

**Organization**: Tasks are grouped by component type to enable independent implementation and visual verification.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which component group this task belongs to (US1-US6)
- Include exact file paths in descriptions

## Path Conventions

- **Client app**: `client/src/`
- **UI Components**: `client/src/components/ui/`
- **Shared Components**: `client/src/components/shared/`
- **Page Containers**: `client/src/app/*/_containers/`

---

## Phase 1: Setup (Design System Foundation)

**Purpose**: Establish dark theme, color system, animations, and typography

- [ ] T001 Backup existing globals.css to globals.css.backup in client/src/app/
- [ ] T002 Rewrite CSS variables with NEON NOIR color palette (dark theme, neon accents) in client/src/app/globals.css
- [ ] T003 Add custom keyframe animations (fadeInUp, scaleIn, glowReveal, neonPulse, urgentPulse) in client/src/app/globals.css
- [ ] T004 Add animation utility classes (.animate-fade-in-up, .animate-scale-in, etc.) in client/src/app/globals.css
- [ ] T005 Add stagger delay utilities (.stagger-1 through .stagger-5) in client/src/app/globals.css
- [ ] T006 Add prefers-reduced-motion media query for accessibility in client/src/app/globals.css
- [ ] T007 Add text glow utilities (.text-glow-cyan, .text-glow-magenta, .text-glow-gold) in client/src/app/globals.css
- [ ] T008 Add mesh gradient background to body in client/src/app/globals.css
- [ ] T009 Add Rajdhani font import from Google Fonts in client/src/app/layout.tsx
- [ ] T010 Apply dark theme classes and font variables to body in client/src/app/layout.tsx
- [ ] T011 Verify dark theme renders correctly with `npm run dev`

**Checkpoint**: Design system foundation complete - dark theme, colors, animations ready

---

## Phase 2: Foundational (Base UI Components)

**Purpose**: Update shadcn/ui components with NEON NOIR styling

**⚠️ CRITICAL**: Complete Phase 1 before starting. Base components affect all screens.

### US1: Button Component

- [ ] T012 [P] [US1] Add `neon` variant (cyan glow, dark text, hover scale) in client/src/components/ui/button.tsx
- [ ] T013 [P] [US1] Add `danger` variant (magenta glow, white text) in client/src/components/ui/button.tsx
- [ ] T014 [P] [US1] Add `ghost-neon` variant (transparent, cyan border, glow on hover) in client/src/components/ui/button.tsx
- [ ] T015 [US1] Update existing variants to use new color system in client/src/components/ui/button.tsx

### US2: Card Component

- [ ] T016 [P] [US2] Add variant prop to Card component (default, elevated, citizen, insider, success) in client/src/components/ui/card.tsx
- [ ] T017 [US2] Update default Card style with glass morphism (dark bg, backdrop-blur, subtle border) in client/src/components/ui/card.tsx
- [ ] T018 [US2] Add entrance animation (animate-fade-in-up) to Card in client/src/components/ui/card.tsx

### US3: Input Component

- [ ] T019 [P] [US3] Update Input with dark background and white/10 border in client/src/components/ui/input.tsx
- [ ] T020 [US3] Add neon cyan focus ring and glow shadow on focus in client/src/components/ui/input.tsx

**Checkpoint**: Base UI components complete - Buttons glow, Cards have glass effect, Inputs are dark

---

## Phase 3: Shared Components

**Purpose**: Update reusable components across all screens

### US4: Timer Component

- [ ] T021 [P] [US4] Redesign Timer with circular container and ring in client/src/components/shared/timer/presentational.tsx
- [ ] T022 [US4] Add status-based colors (cyan normal, gold warning, red urgent) in client/src/components/shared/timer/presentational.tsx
- [ ] T023 [US4] Add neon-pulse animation for warning state in client/src/components/shared/timer/presentational.tsx
- [ ] T024 [US4] Add urgent-pulse animation for urgent state in client/src/components/shared/timer/presentational.tsx

### US5: Toast Component

- [ ] T025 [P] [US5] Update Toast with dark background and neon accent borders in client/src/components/shared/toast/presentational.tsx
- [ ] T026 [US5] Add type-specific glow shadows (error=red, success=lime, warning=gold) in client/src/components/shared/toast/presentational.tsx
- [ ] T027 [US5] Add slide-in entrance animation in client/src/components/shared/toast/presentational.tsx

### US6: Connection Status Component

- [ ] T028 [P] [US6] Update with dark surface background and subtle border in client/src/components/shared/connection-status/presentational.tsx
- [ ] T029 [US6] Add neon accent for reconnecting state in client/src/components/shared/connection-status/presentational.tsx

### US7: Chat Panel Component

- [ ] T030 [P] [US7] Update message bubbles with dark/glass styling in client/src/components/shared/chat-panel/presentational.tsx
- [ ] T031 [US7] Add gradient background for own messages (cyan-based) in client/src/components/shared/chat-panel/presentational.tsx
- [ ] T032 [US7] Add slide-in animation for new messages in client/src/components/shared/chat-panel/presentational.tsx

**Checkpoint**: Shared components complete - Timer glows, Toast animates, Chat has new style

---

## Phase 4: High-Impact Screens (Dramatic Moments)

**Purpose**: Create memorable visual experiences for key game moments

### US8: Role Reveal Screen

- [ ] T033 [P] [US8] Add role-based Card variant (citizen=cyan glow, insider=magenta glow) in client/src/app/room/[roomId]/_containers/role-reveal/presentational.tsx
- [ ] T034 [US8] Style role name with Rajdhani font and text-glow effect in client/src/app/room/[roomId]/_containers/role-reveal/presentational.tsx
- [ ] T035 [US8] Add scale-in entrance animation for card in client/src/app/room/[roomId]/_containers/role-reveal/presentational.tsx
- [ ] T036 [US8] Add glow-reveal animation for role text in client/src/app/room/[roomId]/_containers/role-reveal/presentational.tsx
- [ ] T037 [US8] Style topic display with elevated card and gold accent in client/src/app/room/[roomId]/_containers/role-reveal/presentational.tsx
- [ ] T038 [US8] Update confirm button to neon (citizen) or danger (insider) variant in client/src/app/room/[roomId]/_containers/role-reveal/presentational.tsx

### US9: Result Screen

- [ ] T039 [P] [US9] Add winner announcement with large Rajdhani text and glow in client/src/app/room/[roomId]/_containers/result-screen/presentational.tsx
- [ ] T040 [US9] Add winner-based Card styling (citizen=cyan border, insider=magenta border) in client/src/app/room/[roomId]/_containers/result-screen/presentational.tsx
- [ ] T041 [US9] Style correct answer display with gold accent border in client/src/app/room/[roomId]/_containers/result-screen/presentational.tsx
- [ ] T042 [US9] Style insider reveal with magenta text-glow effect in client/src/app/room/[roomId]/_containers/result-screen/presentational.tsx
- [ ] T043 [US9] Add staggered fade-in animation for vote results in client/src/app/room/[roomId]/_containers/result-screen/presentational.tsx
- [ ] T044 [US9] Update action buttons with neon/ghost-neon variants in client/src/app/room/[roomId]/_containers/result-screen/presentational.tsx

**Checkpoint**: High-impact screens complete - Role reveal is dramatic, Results are celebratory

---

## Phase 5: Flow Screens (User Journey)

**Purpose**: Update screens that guide users through the game flow

### US10: Name Form Screen

- [ ] T045 [P] [US10] Add game title "INSIDER GAME" with Rajdhani font and text-glow in client/src/app/_containers/name-form/presentational.tsx
- [ ] T046 [US10] Wrap form in elevated Card variant in client/src/app/_containers/name-form/presentational.tsx
- [ ] T047 [US10] Update submit button to neon variant in client/src/app/_containers/name-form/presentational.tsx
- [ ] T048 [US10] Add fade-in-up entrance animation in client/src/app/_containers/name-form/presentational.tsx

### US11: Lobby Screen

- [ ] T049 [P] [US11] Add lobby header with Rajdhani styling in client/src/app/lobby/_containers/lobby/presentational.tsx
- [ ] T050 [US11] Update create room button to neon variant in client/src/app/lobby/_containers/lobby/presentational.tsx

### US12: Room List Screen

- [ ] T051 [P] [US12] Update room cards with glass styling and hover glow in client/src/app/lobby/_containers/room-list/presentational.tsx
- [ ] T052 [US12] Add staggered entrance animation for room cards in client/src/app/lobby/_containers/room-list/presentational.tsx
- [ ] T053 [US12] Style "満員" badge with magenta/danger colors in client/src/app/lobby/_containers/room-list/presentational.tsx
- [ ] T054 [US12] Add player count indicator with visual bar in client/src/app/lobby/_containers/room-list/presentational.tsx

### US13: Waiting Room Screen

- [ ] T055 [P] [US13] Create PlayerAvatar component with initial and gradient background in client/src/app/room/[roomId]/_containers/waiting-room/presentational.tsx
- [ ] T056 [US13] Style player list items with dark surface and avatar in client/src/app/room/[roomId]/_containers/waiting-room/presentational.tsx
- [ ] T057 [US13] Update host badge with gold gradient styling in client/src/app/room/[roomId]/_containers/waiting-room/presentational.tsx
- [ ] T058 [US13] Add scale-in animation for player join in client/src/app/room/[roomId]/_containers/waiting-room/presentational.tsx
- [ ] T059 [US13] Update start game button with neon-pulse animation when ready in client/src/app/room/[roomId]/_containers/waiting-room/presentational.tsx

### US14: Create Room Modal

- [ ] T060 [P] [US14] Update DialogContent with elevated glass styling in client/src/app/lobby/_containers/create-room-modal/presentational.tsx
- [ ] T061 [US14] Style DialogOverlay with deeper blur and dark tint in client/src/app/lobby/_containers/create-room-modal/presentational.tsx
- [ ] T062 [US14] Update form inputs with dark styling in client/src/app/lobby/_containers/create-room-modal/presentational.tsx
- [ ] T063 [US14] Update buttons to neon/ghost-neon variants in client/src/app/lobby/_containers/create-room-modal/presentational.tsx

**Checkpoint**: Flow screens complete - Entry to waiting room has consistent NEON NOIR style

---

## Phase 6: Interaction Screens (Gameplay)

**Purpose**: Update screens where active gameplay occurs

### US15: Question Phase Screen

- [ ] T064 [P] [US15] Update insider indicator card with magenta border and subtle glow in client/src/app/room/[roomId]/_containers/question-phase/presentational.tsx
- [ ] T065 [US15] Style correct answer display with lime/success glow in client/src/app/room/[roomId]/_containers/question-phase/presentational.tsx
- [ ] T066 [US15] Update Q&A message styling with dark bubbles in client/src/app/room/[roomId]/_containers/question-phase/presentational.tsx
- [ ] T067 [US15] Style answer badges (はい=lime, いいえ=red, other=muted) with neon colors in client/src/app/room/[roomId]/_containers/question-phase/presentational.tsx
- [ ] T068 [US15] Update answer result feedback with success/error glow in client/src/app/room/[roomId]/_containers/question-phase/presentational.tsx
- [ ] T069 [US15] Update input fields and buttons with dark/neon styling in client/src/app/room/[roomId]/_containers/question-phase/presentational.tsx

### US16: Voting Phase Screen

- [ ] T070 [P] [US16] Update phase header with Rajdhani font and purple/voting theme in client/src/app/room/[roomId]/_containers/voting-phase/presentational.tsx
- [ ] T071 [US16] Style player cards with glass effect and hover glow in client/src/app/room/[roomId]/_containers/voting-phase/presentational.tsx
- [ ] T072 [US16] Add selection glow effect when hovering vote target in client/src/app/room/[roomId]/_containers/voting-phase/presentational.tsx
- [ ] T073 [US16] Style voted state with cyan checkmark and border in client/src/app/room/[roomId]/_containers/voting-phase/presentational.tsx
- [ ] T074 [US16] Update vote buttons to neon variant in client/src/app/room/[roomId]/_containers/voting-phase/presentational.tsx

**Checkpoint**: Interaction screens complete - Gameplay feels immersive and themed

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final quality improvements and validation

- [ ] T075 Run `npm run test:ci` to verify all tests pass
- [ ] T076 Run `npm run build` to verify production build succeeds
- [ ] T077 Run `npm run lint` to verify no linting errors
- [ ] T078 Visual review of all screens with `npm run dev`
- [ ] T079 Test prefers-reduced-motion by enabling in system settings
- [ ] T080 Test dark/light mode toggle if light mode is preserved
- [ ] T081 Review component accessibility (contrast ratios, focus states)
- [ ] T082 Update CLAUDE.md or README with new design system documentation (optional)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies - Start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 - BLOCKS all component updates
- **Phase 3-6 (Components/Screens)**: All depend on Phase 2 completion
  - Can proceed in parallel or priority order
- **Phase 7 (Polish)**: Depends on all prior phases

### Component Group Dependencies

- **US1-US3 (Base UI)**: Can start in parallel after Phase 1
- **US4-US7 (Shared)**: Can start in parallel after Phase 2
- **US8-US9 (High-Impact)**: Can start in parallel after Phase 2
- **US10-US14 (Flow)**: Can start in parallel after Phase 2
- **US15-US16 (Interaction)**: Can start in parallel after Phase 2

### Within Each Component Group

- Tasks marked [P] can run in parallel
- Sequential tasks depend on their preceding task

---

## Parallel Execution Examples

### Phase 1: Setup (Sequential - Single File)

```bash
# T001 → T002 → T003 → ... → T011 (sequential, same files)
```

### Phase 2: Base UI Components (Parallel Files)

```bash
# After Phase 1 complete, launch in parallel:
Task: T012-T015 (button.tsx)
Task: T016-T018 (card.tsx)
Task: T019-T020 (input.tsx)
```

### Phase 3: Shared Components (Parallel Files)

```bash
# After Phase 2 complete, launch in parallel:
Task: T021-T024 (timer/presentational.tsx)
Task: T025-T027 (toast/presentational.tsx)
Task: T028-T029 (connection-status/presentational.tsx)
Task: T030-T032 (chat-panel/presentational.tsx)
```

### Phases 4-6: Screens (All Parallel After Phase 2)

```bash
# All screen files are independent - maximum parallelization possible
# Each screen can be assigned to different team members
```

---

## Implementation Strategy

### MVP First (Design System + Base Components)

1. Complete Phase 1: Setup (Design System)
2. Complete Phase 2: Base UI Components
3. **STOP and VALIDATE**: Visual check with `npm run dev`
4. All screens will already look better due to CSS variable changes

### Incremental Delivery

1. Setup + Base UI → Immediate visual improvement
2. Add Shared Components → Timer, Toast, Chat upgraded
3. Add High-Impact Screens → Role Reveal, Results are dramatic
4. Add Flow Screens → Entry experience polished
5. Add Interaction Screens → Gameplay feels complete

### Parallel Team Strategy

With multiple developers:

1. One developer: Phase 1 (Setup)
2. Once Phase 1 done, split:
   - Developer A: Phase 2 (Base UI)
   - Developer B: Phase 3 (Shared Components)
3. Once Base UI done:
   - Developer A: Phase 4 (High-Impact)
   - Developer B: Phase 5 (Flow)
   - Developer C: Phase 6 (Interaction)

---

## Summary

| Metric | Count |
|--------|-------|
| **Total Tasks** | 82 |
| **Phase 1 (Setup)** | 11 |
| **Phase 2 (Base UI)** | 9 |
| **Phase 3 (Shared)** | 12 |
| **Phase 4 (High-Impact)** | 12 |
| **Phase 5 (Flow)** | 19 |
| **Phase 6 (Interaction)** | 11 |
| **Phase 7 (Polish)** | 8 |
| **Parallelizable Tasks** | 24 (marked [P]) |
| **Files to Modify** | 18 |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to component group for traceability
- Verify visual appearance after each phase with `npm run dev`
- Run `npm run test:ci` after modifying each component to catch regressions
- Commit after each task or logical group for easy rollback
- The design system (Phase 1) provides the biggest visual impact with minimal effort
