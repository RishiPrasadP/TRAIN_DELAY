---
name: RailPulse AI
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#44474c'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#75777d'
  outline-variant: '#c5c6cd'
  surface-tint: '#525f75'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#0e1c2f'
  on-primary-container: '#77849c'
  inverse-primary: '#bac7e1'
  secondary: '#426086'
  on-secondary: '#ffffff'
  secondary-container: '#b3d1fd'
  on-secondary-container: '#3b5a7f'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#00174b'
  on-tertiary-container: '#497cff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d6e3fe'
  primary-fixed-dim: '#bac7e1'
  on-primary-fixed: '#0e1c2f'
  on-primary-fixed-variant: '#3a475c'
  secondary-fixed: '#d3e4ff'
  secondary-fixed-dim: '#aac9f4'
  on-secondary-fixed: '#001c38'
  on-secondary-fixed-variant: '#29486d'
  tertiary-fixed: '#dbe1ff'
  tertiary-fixed-dim: '#b4c5ff'
  on-tertiary-fixed: '#00174b'
  on-tertiary-fixed-variant: '#003ea8'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-xl-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-xs:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.04em
  metric-mono:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-desktop: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1.25rem
  space-xl: 2rem
---

## Brand & Style

RailPulse AI is an enterprise-grade railway intelligence and predictive dispatch suite engineered for Southern Railway’s high-density Chennai division corridor (MAS – MS – TBM – CGL). 

The platform bridges operational precision with modern predictive intelligence. It targets railway section controllers, station dispatchers, and zonal operations executives who process complex, fast-moving telemetry in high-stakes environments. The interface must communicate unwavering stability, absolute data fidelity, and swift situational awareness.

The design movement is **Modern Technical SaaS** anchored by dense, structured information architecture. It eliminates ornamental friction in favor of razor-sharp data hierarchy, high-legibility tabular telemetry, and decisive operational status signaling. High-contrast typography paired with functional, muted slate backgrounds delivers prolonged viewing comfort across 24/7 network operations center (NOC) environments.

## Colors

The color architecture enforces operational rigor through an intentional hierarchy between structural framing, interactive primary targets, and vital status telemetry:

- **Primary Canvas & Structural Nav (`#0B192C`):** Deep Navy anchors navigation bars, primary visual anchors, and critical high-level dashboards, projecting authoritative operational control.
- **Secondary Surfaces & Headers (`#1E3E62`):** Deep slate-blue provides tonal elevation for sub-headers, focused table headers, and secondary panel chrome.
- **Interactive Accents (`#2563EB`, `#0056B3`):** Royal Blue directs operator focus toward interactive controls, selected filters, active station hubs, and system triggers.
- **Neutral Palette (`#F8FAFC`, `#F1F5F9`, `#E2E8F0`, `#64748B`):** Base canvas surfaces use Slate Light Grey (`#F8FAFC`) with structural containment panels in `#F1F5F9` and hairline division lines in `#E2E8F0`. Operational metadata and secondary typography leverage `#64748B`.
- **Telemetry Indicators (Strict Semantic Rules):**
  - **On-Time / Normal:** Emerald Green (`#10B981` base, `#059669` dark text). Used strictly for schedules running within ±2 mins of baseline.
  - **Moderate Delay / Advisory:** Warning Amber (`#F59E0B` base, `#D97706` dark text). Designates delays between 3 to 15 mins or single-block signal holds.
  - **Severe Disruption / Alert:** Crimson Red (`#EF4444`). Reserved exclusively for critical cascading delays exceeding 15 mins, interlocking faults, or platform conflicts.

## Typography

Inter serves as the sole typographic engine to ensure clean rendering, optical balance, and exceptional legibility across dense dashboard grids.

- **Tabular Figures & Metrics:** For timetable listings, delay deltas, ETA counters, and platform numbers, apply tabular figures (`font-feature-settings: 'tnum' 1, 'cv05' 1`) using the `metric-mono` and `label-sm` styles to eliminate vertical jitter across real-time data refreshes.
- **Hierarchy & Case Usage:** Station junction codes (e.g., `MAS`, `MS`, `TBM`, `CGL`) and train headcodes must be set in uppercase using `label-xs` or `label-sm` with a `+0.04em` tracking offset for rapid scanning.
- **Contrast & Legibility:** Minimum text contrast ratio against `#F8FAFC` and `#FFFFFF` cards is kept above 4.5:1 for body copy and 7:1 for critical delay telemetry.

## Layout & Spacing

The layout is built on a high-density, 12-column responsive fluid grid designed to display concurrent data streams (live section line topologies, dispatch logs, and prediction cards) without unnecessary scrolling.

- **Breakpoints & Grids:**
  - **Desktop (≥1280px):** 12 columns with `1.5rem` gutters and `2rem` outer canvas margin. Multi-pane layout: persistent corridor navigation (2 cols), live train grid (7 cols), and AI explainability/prediction inspector (3 cols).
  - **Tablet / Operational Console (768px – 1279px):** 8 columns with `1rem` gutters and `1.5rem` outer margin. Predictive side panel converts to a slide-over drawer.
  - **Mobile Field View (<768px):** 4 columns with `0.75rem` gutters and `1rem` outer margin. Stacks corridor nodes sequentially; metrics collapse to single-stat priority tiles.
- **Spacing Rhythm:** Internal card structures utilize a compact `0.75rem` (`space-md`) rhythm to optimize vertical visual real estate for high line-capacity displays.

## Elevation & Depth

To maintain high data clarity under bright operating room screens, the design system utilizes **low-contrast structural borders and clean tonal layering** rather than diffuse or blurry dropshadows:

- **Surface Levels:**
  - **Layer 0 (Canvas Base):** Slate Light Grey (`#F8FAFC`).
  - **Layer 1 (Card & Module Tier):** Pure White (`#FFFFFF`) with a 1px solid perimeter border (`#E2E8F0`).
  - **Layer 2 (Hover & Inset Panels):** `#F1F5F9` surfaces for data sub-sections, nested tabular cells, and filter bars.
  - **Layer 3 (Modal / Real-Time Alert Overlays):** `#FFFFFF` paired with an ultra-crisp border (`#CBD5E1`) and a functional, focused elevation shadow: `0 4px 6px -1px rgba(11, 25, 44, 0.08), 0 2px 4px -2px rgba(11, 25, 44, 0.04)`.
- **Division Technique:** Panels, header dividers, and table rows are partitioned exclusively via hairline 1px borders (`#E2E8F0`), maintaining structural boundaries across continuous live updates.

## Shapes

The shape system is set to **Level 1 (Soft)**. This subtle curvature introduces contemporary polish while maintaining an orderly, dense technical layout.

- **Component Containers & Data Cards:** `0.25rem` (4px) corner radius. Maximizes internal usable space and preserves alignment against grid lines.
- **Status Badges & Pill Metrics:** `0.25rem` (4px) rounded corners for structural tags; full pill rounding (`9999px`) is reserved exclusively for real-time live connection indicators and priority pulse pings.
- **Buttons & Input Targets:** Uniform `0.25rem` (4px) radius to maintain cohesive geometry alongside tabular cells.

## Components

### Buttons & Interactive Controls
- **Primary:** Background `#0B192C`, text `#FFFFFF`, border 1px solid `#0B192C`. On hover: `#1E3E62`.
- **Accent Action:** Background `#2563EB`, text `#FFFFFF`. Hover: `#1D4ED8`. Focus outline: 2px `#2563EB` offset by 2px.
- **Secondary / Outline:** Background `#FFFFFF`, text `#1E3E62`, border 1px solid `#CBD5E1`. Hover: `#F1F5F9`.
- **Dimensions:** Compact 32px height for dashboard controls; standard 40px height for primary forms.

### Status Badges
- **Structure:** 11px font size, uppercase, semi-bold (`label-xs`), padding `2px 8px`, border radius `4px`.
- **On-Time (MAS/MS normal):** Background `#ECFDF5`, text `#065F46`, border 1px solid `#A7F3D0`.
- **Advisory Delay (3-15m):** Background `#FFFBEB`, text `#92400E`, border 1px solid `#FDE68A`.
- **Severe Delay (>15m):** Background `#FEF2F2`, text `#991B1B`, border 1px solid `#FECACA`.

### ML Feature Contribution Bars
Used in the AI prediction drawer to reveal feature weights behind calculated delay probabilities (e.g., *Signal Clearance at Tambaram*, *Preceding EMU Congestion*):
- **Track Base:** 6px height, background `#E2E8F0`, rounded 3px.
- **Fill Indicator:** Dynamic percentage fill colored by impact direction: `#EF4444` (delay factor) vs `#10B981` (recovery factor).
- **Labeling:** Preceded by factor title (`label-sm`) and followed by right-aligned delta contribution (`+4.2 min`, `metric-mono`).

### Data Tables & Telemetry Lists
- **Headers:** Background `#F8FAFC`, uppercase `label-xs` in `#64748B`, 1px solid bottom border (`#E2E8F0`). Height 36px.
- **Rows:** Zebra striping alternate `#FFFFFF` and `#F8FAFC`. Active train tracking highlighted with 2px solid left border in `#2563EB`.
- **Cell Padding:** Vertical `8px`, horizontal `12px` for dense data packing without row crowding.

### Lucide Icon Styling
- Rendered at uniform 16px × 16px size for inline telemetry and 20px × 20px for section navigation.
- Stroke width fixed at `1.75px` to maintain visual weight parity with `Inter` text at 400 and 500 weights.
- Color dynamically matches context: `#64748B` default, `#2563EB` active, or status-tinted.

### Cards & Station Corridor Overview
- **Station Nodes:** Node cards representing MAS, MS, TBM, and CGL with dynamic line connection bars.
- Station headers display 3-letter station callouts with a secondary counter indicating trains currently in section.