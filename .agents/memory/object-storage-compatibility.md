---
name: App Storage SDK compatibility
description: Replit sidecar credentials require the compatible Google Storage SDK major.
---

Keep the Google Storage SDK compatible with Replit's documented sidecar credential setup; the working combination uses Storage major 7 and Google Auth major 9.

**Why:** Storage major 9 with Google Auth major 11 attempted project-ID discovery despite the template's empty project ID and failed with “Unable to detect a Project Id.” The same sidecar configuration worked with the compatible earlier majors.

**How to apply:** Before upgrading these SDK majors, run a real private upload/read/delete round trip. Do not replace the sidecar credential configuration with manually managed Google keys to work around an SDK incompatibility.
