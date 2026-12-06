---
name: Preview capture routing
description: Distinguish screenshot-helper routing failures from actual app failures in this workspace.
---

A refused connection from the app-preview screenshot helper is not proof the app is down if the actual development preview URL still loads.

**Why:** The helper repeatedly targeted an unavailable localhost port while the managed web service and actual preview URL worked correctly in a browser.

**How to apply:** Confirm the real preview URL before changing workflows or routing. When the problem is confined to the capture helper, capture the working preview with a controlled browser instead of reconfiguring the app.
