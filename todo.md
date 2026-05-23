# The Best Wrestler Reno — Project TODO

## Phase 1: Static Website
- [x] Hero section with headline, subhead, and CTAs
- [x] Positioning section ("This is not a recreational program")
- [x] Environment section with training philosophy
- [x] Programs section (Little Champs, World Team, Future Olympians)
- [x] Trust/Authority section ("Built on Proven Principles")
- [x] Schedule section with all session times
- [x] How It Works section (3 steps)
- [x] What to Expect section
- [x] Member Info section (what to bring, parent expectations, communication)
- [x] Final CTA section
- [x] Footer
- [x] Sticky nav with mobile hamburger menu
- [x] Scroll-reveal animations

## Phase 2: Athlete Assessment System
- [x] Multi-step assessment form (intro → step1 → step2 → result → confirmation)
- [x] Smart routing logic: age 4–8 → Little Champs, 9–13 → World Team, 14+ → Future Olympians
- [x] Instant placement result display
- [x] Confirmation screen with follow-up message template
- [x] Copy-to-clipboard for follow-up message

## Phase 3: Copy Rewrite & Optimization
- [x] Hero headline and subhead rewritten (elite, direct tone)
- [x] Positioning section added below hero
- [x] Program descriptions upgraded
- [x] How It Works rewritten ("Three Steps. That Is It.")
- [x] Assessment reframed as guided system
- [x] Final CTA strengthened with scarcity
- [x] Trust/Authority section added

## Phase 4: Full-Stack Upgrade + Parent Portal
- [x] Upgrade to full-stack (tRPC + MySQL + Manus Auth)
- [x] athlete_profiles table in database
- [x] assessment.submit tRPC procedure (protected)
- [x] assessment.myProfile tRPC procedure (protected)
- [x] admin.allProfiles and admin.updateStatus procedures
- [x] Assessment component wired to tRPC — saves to DB on confirmation
- [x] Auto-redirect to login if not authenticated when confirming assessment
- [x] Parent portal page (/portal) — protected route
- [x] Portal: placement card with all athlete details
- [x] Portal: status badge (pending / active / inactive)
- [x] Portal: schedule section for placed group
- [x] Portal: program focus items
- [x] Portal: what to bring / member info
- [x] Portal: parent expectations
- [x] Portal: coach contact + follow-up message template
- [x] Portal: "View My Portal" button on confirmation screen
- [x] TypeScript clean (0 errors)
- [x] Vitest tests: assessment.submit, myProfile, admin.allProfiles, admin forbidden
- [x] Owner notification on new assessment submission

## Phase 5: Coach Cody Admin Dashboard
- [x] Admin dashboard page (/admin) — owner/admin only
- [x] Athlete profiles table with all submitted assessments
- [x] Status update controls (Pending → Active → Inactive)
- [x] Profile detail view (athlete info, placement, contact)
- [x] Stats summary bar (total, pending, active, inactive counts)
- [x] Add /admin route to App.tsx
- [x] Vitest test for admin.updateStatus procedure
- [x] TypeScript clean

## Phase 6: Login/Logout, UX Enhancements, Auto-Registration
- [x] Assessment auto-registration: on confirmation, save to DB and redirect to portal
- [x] Show login prompt in assessment if not authenticated before submission
- [x] Auth-aware nav: show "My Portal" link when logged in, "Sign In" when not
- [x] Logout button in portal header
- [x] Logout button in admin header
- [x] Login page / redirect flow for direct /portal and /admin access
- [x] Loading spinners on assessment submission
- [x] Toast notifications for success/error states
- [x] Portal empty state if no profile found (with link back to assessment)
- [x] Admin nav link in site footer (discreet)
- [x] Mobile nav polish (close on scroll, better touch targets)
- [x] TypeScript clean

## Phase 7: Assessment Flow Bug Fixes
- [x] Add email field to assessment step 1 form
- [x] Add email column to athlete_profiles DB table and push migration
- [x] Update assessment.submit tRPC procedure to accept and store email
- [x] Persist assessment answers to localStorage before OAuth login redirect
- [x] On return from OAuth, restore assessment state from localStorage and auto-show result
- [x] After successful submission, clear localStorage and redirect to /portal
- [x] Fix: after account creation, user lands on assessment result (not home page)
- [x] Fix: portal correctly shows profile after assessment submission
- [x] TypeScript clean, all tests pass

## Phase 8: Multi-Athlete Support

- [x] athlete_profiles table: add userId foreign key linking each profile to a parent user
- [x] Push DB migration for userId column
- [x] assessment.submit: associate new profile with ctx.user.id on creation
- [x] assessment.myProfiles (plural): return all profiles for the logged-in parent
- [x] Portal: show all athletes as switchable tabs/cards
- [x] Portal: "Add Another Athlete" button that opens the assessment flow
- [x] Portal: each athlete card shows name, group, status, schedule, and follow-up message
- [x] Admin dashboard: show parent name and phone alongside each athlete row (family badge)
- [x] Update vitest tests for multi-athlete procedures (11 tests passing)
- [x] TypeScript clean, all tests pass

## Phase 9: Homepage Copy Rewrite + Programs Page

- [x] Hero: new headline "Build a disciplined, confident athlete." + updated subhead + button labels
- [x] Emotional Hook section: "Most kids don't need more activities. They need direction."
- [x] Differentiation section: rewrite "This is not a recreational program." copy
- [x] What We Build section: 4-bullet discipline/confidence/skill/habits block
- [x] How It Works: rewrite to 3-step "How to get started" with new CTA button label
- [x] Authority/Trust section: rewrite to "Built on real experience" copy
- [x] Final CTA: "Spots are limited." copy + dual buttons
- [x] Footer: simplify to "The Best Wrestler Reno · Coach Cody · Be The Best"
- [x] Remove full schedule details and program breakdowns from homepage
- [x] Create /programs page with hero, 4 program cards (Little Champs, World Team, Future Olympians, Competition Team), schedule table, and CTA
- [x] Wire /programs to nav (replace or add "Programs" link)
- [x] Assessment result screen: update header to "Your Athlete's Starting Point", add confidence builder bullets, update schedule display, add "Most athletes start this week." urgency line
- [x] Assessment form: rename submit button to "See My Athlete's Placement", rename "Start Assessment" CTAs to "Start Your Athlete's Assessment"
- [x] TypeScript clean, all tests pass

## Phase 10: Testimonials + Phone Number + SEO

- [x] Add 3-testimonial strip to homepage (between Differentiation and What We Build sections)
- [x] Testimonial 1: Julia Dreyer-Beck — "We love watching this kid work hard..."
- [x] Testimonial 2: Nikki — "So thankful that my son has Cody as a coach."
- [x] Testimonial 3: Nancy — "Love this team! Couldn't ask for a better club for Jenoah."
- [x] Add Coach Cody phone number (909) 243-9107 as tap-to-call link in footer and portal
- [x] SEO: update <title> tag in index.html
- [x] SEO: add meta description in index.html
- [x] SEO: add Open Graph tags (og:title, og:description, og:type, og:url) in index.html
- [x] TypeScript clean, all tests pass

## Phase 11: Dedicated Assessment Page + Multi-Athlete Prompt

- [x] Create /assessment page (AssessmentPage.tsx) — full-page layout with nav and footer, embeds Assessment component
- [x] Update all "Start Your Athlete's Assessment" CTAs (Hero, HowItWorks, FinalCTA, nav button) to link to /assessment instead of opening modal
- [x] Keep modal trigger on homepage as fallback for ?assessment=open (portal "Add Another Athlete" button)
- [x] Add /assessment route to App.tsx
- [x] Add multi-athlete prompt on assessment confirmation screen: "Have more than one athlete? Click here to add them from your portal."
- [x] Prompt links to /portal when authenticated, or triggers login + redirect to portal when not
- [x] TypeScript clean, all tests pass

## Phase 12: Members Page + og:image

- [x] Find hero team photo URL (already uploaded to storage)
- [x] Add og:image and twitter:image meta tags to index.html using the hero photo URL
- [x] Create /members page (MembersPage.tsx) with nav and footer, containing the Members/WhatToExpect/MemberInfo sections from Home.tsx
- [x] Remove Members section from Home.tsx
- [x] Update nav "Members" link to navigate to /members instead of scrolling
- [x] Add /members route to App.tsx
- [x] TypeScript clean, all tests pass

## Phase 13: Hero Text Visibility + Section Reorder

- [x] Add dark left-side gradient overlay to hero background so text is more legible without changing the photo or font
- [x] Move HowItWorks section to render directly after Hero (before EmotionalHook)
- [x] TypeScript clean, all tests pass

## Phase 14: Open Mat Photo + Band Link + Address

- [x] Find and upload the open mat photo to storage
- [x] Add full-width open mat photo section above HowItWorks with dark overlay matching hero style
- [x] Add Band invite link (https://band.us/n/aca3b3m30cu1T) to Members page — visible only to authenticated users, unauthenticated see a sign-in prompt
- [x] Add gym address (865 Deming Way, Sparks NV 89431) to Members page and homepage footer
- [x] TypeScript clean, all tests pass

## Phase 17: Portal Redesign + Stripe Billing

- [x] Add Stripe to project via webdev_add_feature
- [x] Create Stripe Checkout session tRPC procedure (server-side)
- [x] Create payment success/cancel routes
- [x] Add billing table to DB schema (track payment status per athlete)
- [x] Redesign Portal.tsx: athlete header (name, group badge, status chip)
- [x] Portal: column of bold action tiles (Schedule, What to Bring, Band App, Contact Coach, Pay Tuition)
- [x] Portal: Schedule tile opens modal with schedule table
- [x] Portal: What to Bring tile opens modal with gear list
- [x] Portal: Band App tile opens modal with auth-gated invite link
- [x] Portal: Contact Coach tile opens modal with phone/text link
- [x] Portal: Pay Tuition tile triggers Stripe Checkout
- [x] Multi-athlete: tabs/switcher at top, each athlete gets own tile stack
- [x] Admin: add payments tab showing payment status per athlete
- [x] TypeScript clean, all tests pass

## Phase 18: Pricing Update + Stripe Products

- [x] Update billing router with correct product prices (Little Champs $120, World Team $160, Future Olympians $249, Competition Team $50, Premium Assessment $125, Drop-In $20, Private Training $100)
- [x] Update Programs page with correct schedules (Mon & Thu for Little Champs, Mon–Thu for older groups) and prices displayed on cards
- [x] Fix Portal.tsx SCHEDULE_MAP: Little Champs Mon & Thursday (was Mon & Wed), Friday Open Mat added to all groups
- [x] Fix assessment.ts placement logic: Little Champs schedule updated to Mon & Thu + Fri Open Mat
- [x] Add "First 3 practices are free" badge to assessment confirmation screen
- [x] Add "First 3 practices are free" line below CTA button on Programs page
- [x] TypeScript clean, all 11 tests pass

## Phase 19: UX Overhaul + Admin Improvements

- [x] Remove prices from Programs page (no public pricing)
- [x] Make open-mat photo the background of the How It Works section (remove standalone photo block above it)
- [x] Fix desktop nav crowding on landscape mobile / wide viewports
- [x] Portal: replace modal pop-ups with tab-based layout (Start Here, Parent Edu, Community)
- [x] Portal: add athlete info header (name, group badge, status, next practice)
- [x] Portal: add Payment History section (shows past payments with date/amount/status)
- [x] Portal: add Drop-In tile ($20 Stripe checkout)
- [x] Portal: add Private Training tile ($100 Stripe checkout)
- [x] Portal: add Premium Assessment tile ($125 Stripe checkout)
- [x] Remove "3 free trial practices" copy from assessment confirmation and Programs page
- [x] Update messaging: "When your athlete is ready to commit, sign up by paying tuition"
- [x] Admin: add Coach Notes textarea with Save button per athlete
- [x] Admin: add Quick Actions (Call, Text) buttons in ProfileDrawer
- [x] TypeScript clean, all 11 tests pass

## Phase 20: Assessment Polish + Portal Enhancements + Admin Quick-Contact

- [x] Show recommended group price on assessment result screen (Little Champs $120, World Team $160, Future Olympians $249)
- [x] Add Competition Team add-on Stripe tile ($50/month) to portal Start Here tab
- [x] Add tap-to-call and tap-to-text icon buttons to each athlete row in Admin athletes table
- [x] Add "First Day" + "When Do I Pay?" section to portal Start Here tab
- [x] Fix assessment result screen button: renamed "Join the Team" → "View My Portal"
- [x] TypeScript clean, all 11 tests pass

## Phase 21: SEO + Program Progression + Digital Waiver

- [x] Add sitemap.xml to client/public with all site pages (tbwreno.com)
- [x] Add robots.txt to client/public pointing to sitemap
- [x] Add program progression section to Programs page (Little Champs → World Team → Future Olympians with criteria)
- [x] Add waivers table to DB schema (athleteProfileId, parentName, signedAt, ipAddress, agreedToTerms)
- [x] Add signWaiver and getWaiver procedures to server routers
- [x] Add digital waiver/consent form to portal Start Here tab (shown before Pay Tuition if not yet signed)
- [x] TypeScript clean, 11/11 tests pass

## Phase 22: Pre-Launch Critical Items

- [x] Add emergency_contacts table to DB schema and push migration
- [x] Add saveEmergencyContact and getEmergencyContactByAthleteProfileId helpers to server/db.ts
- [x] Add emergencyContact.get and emergencyContact.save procedures to routers.ts
- [x] Add emergency contact + medical info form to portal Start Here tab (collapsible, saves to DB)
- [x] Notify Coach Cody when emergency contact form is completed
- [x] Build FAQ page at /faq with accordion Q&A (5 categories: Getting Started, Programs, Pricing, First Practice, Community)
- [x] Register /faq route in App.tsx
- [x] Replace generic Authority section with Coach Cody's real bio, credentials, and philosophy quote
- [x] Notification to Coach Cody on new assessment submission (confirmed working)
- [x] Notification to Coach Cody when emergency contact form is completed
- [x] TypeScript clean, 11/11 tests pass

## Phase 23: FAQ Nav + Admin Paperwork Badges + Resend Email

- [x] Add FAQ link to homepage nav (desktop + mobile hamburger menu)
- [x] Add FAQ link to homepage footer
- [x] Admin: add Waiver and Emergency Contact status badges to each athlete row
- [x] Admin: add paperwork status indicators to ProfileDrawer detail view
- [x] Install Resend npm package and add RESEND_API_KEY secret
- [x] Add sendAssessmentConfirmation and sendWelcomeEmail helpers (server-side, lazy init)
- [x] Call sendAssessmentConfirmation in assessment.submit and sendWelcomeEmail on status → active
- [x] TypeScript clean, 11/11 tests pass

## Phase 24: Custom Email/Password Auth for Parents

- [x] Read skill templates (customAuth.ts, email.ts, Login.tsx, AcceptInvite.tsx, context-extension.md)
- [x] Add parentUsers table to DB schema with auth fields (email, passwordHash, sessionToken, resetToken, resetTokenExpiry, athleteProfileId FK)
- [x] Install bcryptjs and nanoid packages
- [x] Push DB migration
- [x] Create server/routers/customAuth.ts (register, login, me, logout, requestReset, resetPassword)
- [x] Extend server/_core/context.ts to validate custom session cookie
- [x] Suppress global OAuth redirect for /portal, /login, /register, /reset-password in main.tsx
- [x] Create useCustomAuth hook at client/src/hooks/useCustomAuth.ts
- [x] Create Login.tsx page (/login) with email + password form and forgot password link
- [x] Create Register.tsx page (/register) with email + password + confirm password form
- [x] Create ResetPassword.tsx page (/reset-password?token=)
- [x] Update assessment result screen: replace Manus OAuth button with "Create Account" → /register
- [x] Update Portal.tsx to use useCustomAuth hook instead of Manus useAuth
- [x] Register all new routes in App.tsx
- [x] TypeScript clean, all tests pass

## Phase 25: Fix Sign In Button + Brand Auth Pages

- [x] Fix Home.tsx Sign In button (desktop + mobile nav) to route to /login instead of Manus OAuth
- [x] Redesign Login.tsx with TBWR brand (Bebas Neue headline, gold accent, logo/wordmark, back-to-site link)
- [x] Redesign Register.tsx with TBWR brand (same visual language as Login)
- [x] Redesign ResetPassword.tsx with TBWR brand
- [x] Add "Back to tbwreno.com" link on all auth pages
- [x] TypeScript clean, 11/11 tests pass

## Phase 26: Portal UX Improvements

- [x] Add progress header ("Step 1 of 3") with status bar showing waiver → emergency contact → payment completion
- [x] Redesign payment buttons into a 2x2 grid with icons and brief descriptions
- [x] Wrap waiver form in a card panel (mid-tone bg, subtle border/shadow)
- [x] Wrap emergency contact form in a card panel
- [x] Wrap payment history in a card panel
- [x] TypeScript clean, 11/11 tests pass

## Phase 27: Programs, Members & Home Contrast

- [x] Programs page: add per-program accent colors, prominent age badge pills, colored schedule text
- [x] Members page: enriched Band CTA with explanation, feature list, QR code, and Band logo
- [x] Home page: fix body text contrast (0.40-0.55 range raised to 0.52-0.68), footer links improved
- [x] TypeScript clean, 11/11 tests pass
