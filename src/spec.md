# Specification

## Summary
**Goal:** Add a visible Admin Dashboard shortcut button to the main site header that links to the existing `#/admin` route.

**Planned changes:**
- Update the header navigation to include an English-labeled "Admin" shortcut button/link pointing to `#/admin`.
- Style the shortcut to match the existing header CTA (consistent Tailwind classes, spacing, and hover/focus behavior) and ensure it remains usable on common screen sizes.
- Ensure navigation preserves the current hash-based routing behavior so the URL hash becomes exactly `#/admin` and the admin page renders via existing app routing.

**User-visible outcome:** Users can click an "Admin" shortcut in the site header on the marketing/home page to navigate directly to the Admin Dashboard at `#/admin`.
