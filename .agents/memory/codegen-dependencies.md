---
name: Codegen dependency compatibility
description: An Orval/execa dependency constraint that is not apparent from its version range
---

Do not jump cross-spawn from major 7 to major 8 to resolve a package-firewall
block in the Orval dependency chain.

**Why:** Execa's default import of cross-spawn fails at runtime on major 8
because it no longer supplies that default export. Updating within major 7
resolves the blocked older release without changing the import contract.

**How to apply:** If refreshing codegen dependencies, preserve the major-7 import
contract unless the parent Execa integration has also been made compatible.
