# Deployment Parity Checklist - Draft Version 4 to Live

This document ensures Draft Version 4 is promoted to live/production with full parity and no configuration drift.

## Pre-Deployment Verification

### 1. Code Parity
- ✅ Verify the exact commit/tag used for Draft Version 4
- ✅ Confirm all frontend source files match Draft v4
- ✅ Confirm all static assets are present in `frontend/public/assets/generated/`

### 2. Asset Verification
**CRITICAL: The following assets MUST be present in `frontend/public/assets/generated/` before build:**

Required assets for production deployment:
- ✅ `sr-financial-hero.dim_1600x900.png` - Hero section image (1600×900px)
  - Referenced in: `frontend/src/pages/MarketingHome.tsx` (line 50)
  - Path: `frontend/public/assets/generated/sr-financial-hero.dim_1600x900.png`
  
- ✅ `sr-financial-logo.dim_512x512.png` - Logo image (512×512px)
  - Referenced in: `frontend/src/components/layout/SiteHeader.tsx` (lines 14, 54)
  - Path: `frontend/public/assets/generated/sr-financial-logo.dim_512x512.png`
  
- ✅ `sr-financial-service-icons.dim_1024x256.png` - Service icons strip (1024×256px)
  - Referenced in: `frontend/src/components/sections/ServicesSection.tsx` (line 53)
  - Path: `frontend/public/assets/generated/sr-financial-service-icons.dim_1024x256.png`

**Asset Verification Steps:**
1. Ensure `frontend/public/assets/generated/` directory exists
2. Copy all three image files from workspace assets to `frontend/public/assets/generated/`
3. Verify file names match exactly (case-sensitive)
4. Verify file dimensions match specifications above
5. Test local build to confirm assets are bundled correctly

### 3. Production Build Configuration
- ✅ Verify production canister IDs are correctly configured
- ✅ Verify environment variables match production requirements
- ✅ Confirm `frontend/env.json` contains correct production backend canister ID
- ✅ Run `pnpm prebuild` to regenerate backend bindings for production
- ✅ Run production build: `pnpm build:skip-bindings`
- ✅ Verify `frontend/dist/assets/generated/` contains all three images after build

### 4. Routing & Navigation Smoke Tests
After deployment to live, verify:
- ✅ Marketing homepage loads successfully at root URL
- ✅ Hero image displays correctly (no 404 errors)
- ✅ Logo displays in header (desktop and mobile)
- ✅ Service icons strip displays in services section
- ✅ Hash-based routing works: `#/admin` navigates to admin dashboard
- ✅ Hash-based routing with query params works: `#/admin?status=new`
- ✅ Admin Dashboard link in header navigates correctly
- ✅ "Apply Now" and "Free Consultation" buttons scroll to form
- ✅ Form submission creates leads in production backend

### 5. Authentication & Authorization
- ✅ Internet Identity login flow works on production
- ✅ Admin users can access admin dashboard
- ✅ Non-admin users see appropriate access control messages
- ✅ User profile setup modal appears for first-time users
- ✅ Logout clears cached data correctly

### 6. Cross-Browser & Device Testing
- ✅ Test on Chrome, Firefox, Safari
- ✅ Test on mobile devices (iOS Safari, Android Chrome)
- ✅ Test on tablet devices
- ✅ Verify responsive layout on all breakpoints
- ✅ Verify all images load and scale correctly on all devices

### 7. Performance & SEO
- ✅ Verify page title: "S.R Financial Solutions - Fast & Reliable Loan Services"
- ✅ Verify meta description is present
- ✅ Check Lighthouse scores (Performance, Accessibility, Best Practices, SEO)
- ✅ Verify all images load correctly (check Network tab for 404s)
- ✅ Check for console errors
- ✅ Verify image optimization and loading performance

## Deployment Constraints

**CRITICAL: This is a deployment-only request. No feature, UI, or routing changes are permitted.**

- ❌ Do NOT modify application features
- ❌ Do NOT change UI components or styling
- ❌ Do NOT alter routing logic
- ❌ Do NOT modify backend state schema
- ❌ Do NOT add new functionality

## Common Deployment Issues & Solutions

### Issue: Missing Static Assets (404 errors for images)
**Cause:** Assets not present in `frontend/public/assets/generated/` before build
**Solution:** 
1. Verify all three required images are in `frontend/public/assets/generated/`
2. Rebuild with `pnpm build:skip-bindings`
3. Verify `frontend/dist/assets/generated/` contains the images
4. Redeploy

### Issue: Assets Present Locally But Missing in Production
**Cause:** Assets not committed to repository or not included in deployment package
**Solution:**
1. Ensure `frontend/public/assets/generated/` is NOT in `.gitignore`
2. Commit all asset files to repository
3. Verify deployment script includes `frontend/public/` directory
4. Redeploy

## Rollback Plan

If issues are discovered post-deployment:
1. Document the specific issue
2. Revert to previous production version
3. Investigate root cause in staging/draft environment
4. Fix and re-test before re-deploying

## Sign-Off

- [ ] All pre-deployment checks completed
- [ ] All three required assets verified in `frontend/public/assets/generated/`
- [ ] Production build successful with assets included
- [ ] Smoke tests passed (including image loading)
- [ ] Ready for live deployment

---

**Deployment Date:** _____________  
**Deployed By:** _____________  
**Draft Version:** 4  
**Production Canister ID:** _____________

## Post-Deployment Verification

After successful deployment, verify:
- [ ] Homepage loads without errors
- [ ] Hero image displays: `/assets/generated/sr-financial-hero.dim_1600x900.png`
- [ ] Logo displays: `/assets/generated/sr-financial-logo.dim_512x512.png`
- [ ] Service icons display: `/assets/generated/sr-financial-service-icons.dim_1024x256.png`
- [ ] No 404 errors in browser console
- [ ] All functionality works as expected
