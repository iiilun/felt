# Cursor and fallback-action regressions

Temporarily copy cursor.html and pairing.html to dist/qa/. Cursor fixture uses the actual production SVG, styles and drawHandCursor. WHITE FACE / BLACK FACE moves the same 67% cursor over each surface; NEXT PROGRESS checks a different dwell amount. Verify transparent centre, one monochrome progress stroke using backdrop difference and visible position on both faces.

Pairing fixture uses production PhonePairView and styles. Clicking the fallback action toggles data-dwelling without leaving the page, enabling simultaneous :hover and gesture-highlight inspection. Background must stay transparent. These fixtures replace only task navigation, not CSS or the cursor function. They do not test a physical camera. Remove temporary dist/qa copies before publishing.
