# felt V6.5.1 · Restore the last mosaic SPACE

The transition away from a visible RGB mosaic body occurred in 06045f154fabbec6c9ac1ceb40136d7c375b9856 (V5.14.0). Its parent, e63d9646fe3e3fe034dca8535b9ece1dc28a30a1 (V5.13.2), is the requested last mosaic implementation.

Copied Renderer.space exactly from e63d964. Restored the shared colour sampling/projected-cell pipeline by removing SPACE’s later early return. Removed the active SpaceSurface import/instance/reset/font invalidation; the module remains an unused historical reference. SilhouetteType, spaceType, compressToRoom, sampleBody and the 48-column body painting remain the same logic as the target revision; spatial-type.js and visual-system.js differ only in import query versions. A direct comparison confirmed the restored space method is identical.

Original order: sample RGB under segmentation → project/compress body cells and hand points → update damped SilhouetteType field → draw text → paint original-colour mosaic. Compression is horizontal and reaches 43% width at full progress; height remains unchanged. The later text-only void, contour growth and vertical collapse are inactive. Current source observations, chapter quiz, camera recovery, brand and all other scenes are retained.

Quiz circles now use min(28vw,45vh) on desktop, 31vw/38vh on narrow viewports; the three circles fit the row with their gaps. At 1280×720 the configured diameter increases from 266.4 to324px. The matching typography uses the same new diameter. Question height is capped earlier and circles sit slightly lower to preserve separation.

Pairing scan copy explicitly says to use a phone in seven languages; Traditional Chinese is exactly 以手機掃描連線. Browser observed Chinese HOLD copy, restored SPACE RGB mosaic/text and larger quiz. Regression coverage checks actual render order, original obstacle inputs and continuous width-only compression. No new physical webcam or phone-network validation.

366項自動測試全部通過。
