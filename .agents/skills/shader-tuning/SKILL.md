---
name: shader-tuning
description: >-
  Specialized guide and equations for tuning Three.js GLSL shaders, vertex parallax,
  filament flow speed, audio-reactive deformation, and WebGL rendering performance for TARS avatar.
---

# Shader Tuning & WebGL FX Guide for TARS

Use this skill when modifying visual aesthetics, filament colors, glow intensity, or audio-driven vertex deformation.

---

## 1. Shader Uniforms Reference

| Uniform | Default | Visual Effect |
| :--- | :--- | :--- |
| `uTime` | Continuous (sec) | Drives filament undulating flow speed. |
| `uScale` | 0.98 (Idle), 6.4 (Zoom) | Global scale multiplier around origin. |
| `uOffsetY` | -0.05 (Center), -1.40 (Head) | Vertical camera focal center alignment. |
| `uManifestProgress` | 0.0 (Dormant) -> 1.0 (Awake) | Corner-to-center particle convergence. |
| `uFlowSpeed` | 0.55 | Speed of filament thread waves. |
| `uDisplacementStrength`| 0.010 | Amplitude of living noise displacement. |
| `uGlowIntensity` | 0.45 (Idle) -> 2.4 (Warp) | Cyan glow bloom and quantum corona radiance. |
| `uThemeColor` | vec3(0.75, 0.90, 1.00) | Glacial Ice / Platinum core filament hue. |
| `uSecondaryColor` | vec3(0.40, 0.65, 0.92) | Arctic electric cyan highlights. |

---

## 2. Vertex Parallax & Motion Guidelines
- Keep mouse parallax subtle: `vec2 mouseOffset = (uMouse - 0.5) * 0.015;`
- Avoid harsh bobbing or nod oscillations; preserve poised, dignified regal posture.