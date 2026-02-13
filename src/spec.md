# Specification

## Summary
**Goal:** Fix the current build/deployment failure so the app can be built and deployed to the Internet Computer network successfully again, while maintaining production-deployment parity.

**Planned changes:**
- Diagnose and resolve the root cause of the deployment/build failure (e.g., missing/misconfigured files or configuration drift) so a clean build + deploy completes without errors.
- Run and satisfy the production deployment parity checklist in `frontend/DEPLOYMENT-LIVE.md`, ensuring required referenced static assets are present and post-deploy smoke tests pass (`#/`, `#/admin`, and `#/admin?...`).
- Limit changes strictly to what is required for deployment success (no feature, UI, routing, or backend schema changes as part of the fix).

**User-visible outcome:** The application deploys successfully to the Internet Computer network, and the deployed site loads correctly for the marketing homepage and admin routes with all required static assets available.
