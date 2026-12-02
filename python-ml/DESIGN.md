---
version: 1.0
name: AI-SOC Telemetry Design System
sources:
  - https://github.com/VoltAgent/awesome-design-md (voltagent, linear.app)
  - https://github.com/nexu-io/open-design (redesign-skill, frontend-design)
  - https://github.com/floating-ui/floating-ui
---

# AI-SOC LAB — `DESIGN.md`

## 1. Visual Direction
A high-density, dark-telemetry Security Operations Center interface inspired by **VoltAgent** and **Linear**. Near-black void charcoal surfaces paired with crisp `1px` hairline borders, `tabular-nums` monospace telemetry, and a single primary emerald accent (`#00d992`) for active controls and healthy baselines, reserving crimson (`#ef4444`) and amber (`#f59e0b`) exclusively for threat anomalies and elevated risk alerts.

## 2. Color Tokens
- `--canvas`: `#0b0c0e` (tinted void-charcoal, never pure `#000000`)
- `--surface-1`: `#111317` (sidebar, header, primary cards)
- `--surface-2`: `#16191f` (nested cards, inputs, table headers)
- `--surface-3`: `#1c2028` (hover surfaces, floating popovers)
- `--hairline`: `#242832` (`1px solid` structural framing)
- `--hairline-strong`: `#313744`
- `--primary`: `#00d992` (VoltAgent Emerald accent)
- `--primary-dim`: `rgba(0, 217, 146, 0.12)`
- `--ink`: `#f3f4f6`
- `--ink-muted`: `#9ca3af`
- `--ink-subtle`: `#6b7280`
- `--threat-critical`: `#ef4444`
- `--threat-warning`: `#f59e0b`

## 3. Typography
- **Display & Headings:** `Space Grotesk` / `Outfit`, weights `500`–`600`, tight negative tracking (`-0.025em`), `text-wrap: balance`.
- **Telemetry & Code:** `JetBrains Mono` with `font-variant-numeric: tabular-nums` on all scores, IP addresses, ports, timestamps, and metrics.

## 4. Interactive Layer (`@floating-ui/dom`)
- **Tooltips (`data-tooltip`):** Auto-positioned via `FloatingUIDOM.computePosition` (`offset`, `flip`, `shift`) across KPI cards, sensor badges, and feature tags.
- **Popovers (`[data-mitre-tech]`):** Interactive anchored popovers with directional arrows on MITRE ATT&CK cells displaying Splunk SPL rules and one-click simulation triggers.
