# TARS AI Development Rules & Best Practices

1. **Maintain High Frame Rate (60 FPS)**:
   - Perform expensive calculations inside Web Workers or requestAnimationFrame loops.
   - Avoid creating new Three.js geometry/materials per frame; update existing uniforms directly.

2. **Zero-Loss Voice Pipeline**:
   - Never clear transcribed speech buffers until the user explicitly releases the Push-to-Talk key or hits submit.
   - Speech recognition must pause while TTS output is active to prevent echo feedback loop.

3. **Responsive Cyberpunk Glassmorphism**:
   - Keep HUD elements aligned with responsive percentages and CSS Grid units.
   - Ensure the canvas viewport scales cleanly on both 1080p and 4K displays.