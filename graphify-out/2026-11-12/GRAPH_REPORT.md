# Graph Report - sito-chiesa-san-marco  (2026-11-12)

## Corpus Check
- Large corpus: 625 files · ~432,866 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4448 nodes · 11696 edges · 215 communities (166 shown, 49 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 391 edges (avg confidence: 0.85)
- Token cost: 1,459,624 input · 0 output

## Community Hubs (Navigation)
- Vendored React DOM Hooks
- Vendored React Reconciler Begin
- Public Pages i18n & SEO
- Vendored React Work Loop
- Vendored React DOM Resources
- Vendored React Commit Effects
- User Registration & Admin Users
- Admin Auth & Password Reset
- DS Bundle Components
- DS Component Type Definitions
- OAuth Callback Routes
- In-Memory Content Store
- OAuth Pending Registration
- Vendored React Events
- Login Rate Limiting
- PDF Export & Mongo Retry
- Detail Pages (Icone/Libreria)
- Calendar Algorithm Comparison (Python)
- Vendored React Core
- OAuth Providers Design
- App Layout & Admin Login
- Vendored React State Dispatch
- MongoDB Schema & Config
- PWA Install Store
- Main Layout & Banners
- Admin Content API Routes
- Admin Dashboard Content Pages
- Liturgical Rules Resolver
- Admin Metrics & StatTile
- Admin Security Architecture
- Admin Dashboard Layout & Iscrizioni
- Avvisi API & Push
- Email & Registration Flows
- Site Export Script
- Mongo Content Layer
- Password Reset Plan
- DS Preview Review Harness
- Vendored React Child Reconciler
- Mobile Dock
- Vendored prop-types
- Admin Iscrizioni Export
- Lint & Dev Tooling
- Admin Calendar Content Editor
- Coptic Date Conversion
- Coptic Calendar UI
- Vendored React Complete Work
- DS General Component Previews
- Coptic Calendar Docs
- Public UI Review & Orari
- Prayer Requests & Event Reminders API
- Day Content API & Hook
- Admin Feste & Settings API
- Event Registrations Data
- Admin Users & Private Library
- ICU Message Parser
- Calendar Home Card & Clock
- Coptic-Gregorian Converter UI
- Location & Sun Panel
- Runtime Dependencies
- Email Delivery (Resend/Brevo)
- Mongo Client Connection
- PWA Install & Notification UI
- Public Events List
- Redis Rate Limit & Revocation
- Security/UX Audit Plan
- Admin Statistics Page
- Payment Status (ha_pagato)
- Admin Audit Log
- Section Visibility
- Email Verification Resend
- Home Page & Footer
- OAuth Setup Docs
- MongoDB Cold Start Docs
- README & Offline Page
- Admin Management Page
- Avvisi Public Pages
- TypeScript Config
- Legacy Supabase Admin Docs
- DS Profile & PWA Previews
- Admin Dashboard & Eventi API
- Permissions & Sections Admin
- Admin Contenuti Tab
- Email Templates
- Test Fake DB
- Security Assessment Prompts
- General Component Screenshots
- Calendar Service & Sun
- Vendored React Class Components
- Admin Avvisi Page
- ICU Message Format Types
- Vendored React Hydration Diff
- npm Scripts
- Profile Page
- Auth Provider & Minified DS
- i18n Audit Script v2
- i18n Audit Texts Script
- Admin Statistics API
- Push Subscriptions
- Registration Emails
- Event Reminders Job
- Intl Message Formatter
- DS QuickAccessCard Story
- Auth & Chart Screenshots
- Legal & Profile Screenshots
- DS ConfirmModal Story
- DS RelatedResourceCard Story
- DS StatTile Story
- i18n Audit Script
- Legacy Supabase Client
- Site Architecture Overview
- OAuth & Auth State
- Service Worker
- Minified DS Helpers
- DS AdminGate Story
- DS AdminToast Story
- DS BackLink Story
- DS BarList Story
- DS EventRegistrations Story
- DS FacebookIcon Story
- DS FooterAccordion Story
- DS GoogleIcon Story
- DS GuestGate Story
- DS InstallAppButton Story
- DS PreghieraExpand Story
- DS UrgentAvvisiBanner Story
- Next Config & CSP
- Admin Eventi Page
- Translation Compare Script
- Frontend Design Skill
- DS ColumnChart Story
- DS EmailVerificationStatus Story
- DS IconaQRSection Story
- DS IosInstallSteps Story
- DS LegalDocument Story
- DS MobileMenuButton Story
- DS PushToggle Story
- DS ScrollDownHint Story
- DS YouTubeLiveSection Story
- Admin Orari Page
- Admin Audit Log Page
- VAPID Push Config
- Push Send
- Email Service Setup
- PWA Icons (Church Seal)
- Push Send Tests
- Vercel Config
- Notification Screenshots
- ICU Number Skeleton
- Prettier Config
- Admin Icone Page
- Admin Libreria Page
- Admin Preghiere Page
- Message Catalog Tests
- Admin UI Screenshots
- Church Logo & Identity
- Reset Password Page
- VAPID Config Tests
- YouTube Section Screenshot
- iOS Install Screenshot
- React Shim
- Fake Navigation
- Graphics Refresh Plan
- Small: FacebookIcon screenshot
- Small: UrgentAvvisiBanner screenshot 
- Small: Hero 'Chiesa Copta Ortodossa d
- Small: IconaQRSection()
- Small: "node_modules/object-assign/in
- Small: "node_modules/react-qr-code/li
- Small: "node_modules/react-qr-code/li
- Small: clearContainerSparingly()
- Small: Note: migration of event gathe
- Small: newsletter.ts
- Small: postcss.config.mjs
- Small: Next.js Wordmark Logo
- Small: css.d.ts
- Small: Admin statistics (aggregate co
- Small: File Icon (document glyph SVG)
- Small: Globe Icon (web/world glyph SV
- Small: Browser Window Icon (SVG)

## God Nodes (most connected - your core abstractions)
1. `"node_modules/react-dom/cjs/react-dom-client.development.js"()` - 709 edges
2. `next` - 138 edges
3. `adminFetch()` - 110 edges
4. `react` - 106 edges
5. `getDb()` - 92 edges
6. `lucide-react` - 88 edges
7. `next-intl` - 83 edges
8. `vitest` - 79 edges
9. `showToast()` - 79 edges
10. `requireAdminSession()` - 65 edges

## Surprising Connections (you probably didn't know these)
- `Replace Native alert() with AdminToast (Task 8)` --references--> `showToast()`  [EXTRACTED]
  docs/superpowers/plans/2026-09-12-security-ux-graphics-audit.md → src/components/admin/AdminToast.tsx
- `Redirect to Login on 401 in Client Fetches (Task 9)` --references--> `adminFetch()`  [EXTRACTED]
  docs/superpowers/plans/2026-09-12-security-ux-graphics-audit.md → src/lib/admin/fetch-with-auth-redirect.ts
- `Server-Side Session Guard in Admin Dashboard Layout (Task 4)` --references--> `getAdminSession()`  [EXTRACTED]
  docs/superpowers/plans/2026-09-12-security-ux-graphics-audit.md → src/lib/auth/session.ts
- `Section-Visibility Routes Reuse Shared Auth Helper (Task 3)` --references--> `requireAdminSession()`  [EXTRACTED]
  docs/superpowers/plans/2026-09-12-security-ux-graphics-audit.md → src/lib/auth/session.ts
- `Coptic Easter (Meeus Julian Computus)` --references--> `copticEasterJdn()`  [INFERRED]
  docs/calendario.md → src/lib/calendario/easter.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Session invalidation mechanisms** — project_context_admin_token_denylist_redis, project_context_password_changed_at_invalidation, project_context_pca_claim, project_context_admin_password_changes, project_context_revoked_user_sessions [EXTRACTED 1.00]
- **Google/Facebook OAuth flow** — project_context_oauth_google_facebook, project_context_oauth_flow_cookies, project_context_oauth_identities, project_context_pending_oauth_registrations, project_context_oauth_registration_flow, project_context_oauth_link_flow [EXTRACTED 1.00]
- **Transactional email flows** — project_context_email_service, project_context_password_reset_flow, project_context_event_emails, project_context_email_verification [EXTRACTED 1.00]
- **OAuth start/callback intent flow (login, register, link)** — docs_superpowers_plans_2026_09_14_oauth_providers_route_oauth_start, docs_superpowers_plans_2026_09_14_oauth_providers_route_oauth_callback, docs_superpowers_plans_2026_09_14_oauth_providers_oauth_flow_cookie, docs_superpowers_plans_2026_09_14_oauth_providers_oauth_intent, docs_superpowers_plans_2026_09_14_oauth_providers_linked_session_hash, docs_superpowers_plans_2026_09_14_oauth_providers_state_and_pkce [EXTRACTED 1.00]
- **OAuth provisional registration + mandatory quiz flow** — docs_superpowers_plans_2026_09_14_oauth_providers_pending_oauth_registrations_collection, docs_superpowers_plans_2026_09_14_oauth_providers_oauth_pending_cookie, docs_superpowers_plans_2026_09_14_oauth_providers_route_oauth_pending, docs_superpowers_plans_2026_09_14_oauth_providers_route_oauth_complete_registration, docs_superpowers_plans_2026_09_14_oauth_providers_registermodal_oauth_quiz_mode, docs_superpowers_plans_2026_09_14_oauth_providers_mandatory_registration_quiz [EXTRACTED 1.00]
- **Linked accounts management (status, link, unlink guard)** — docs_superpowers_plans_2026_09_14_oauth_providers_linked_accounts_section, docs_superpowers_plans_2026_09_14_oauth_providers_route_oauth_status, docs_superpowers_plans_2026_09_14_oauth_providers_route_oauth_unlink, docs_superpowers_plans_2026_09_14_oauth_providers_unlink_last_method_guard, docs_superpowers_plans_2026_09_14_oauth_providers_oauth_identities_collection, docs_superpowers_plans_2026_09_14_oauth_providers_haspassword_field [EXTRACTED 1.00]
- **Forgot/reset password end-to-end flow** — docs_superpowers_plans_2026_09_15_password_reset_email_service_login_modal_link, docs_superpowers_plans_2026_09_15_password_reset_email_service_forgot_password_page, docs_superpowers_plans_2026_09_15_password_reset_email_service_forgot_password_route, docs_superpowers_plans_2026_09_15_password_reset_email_service_create_password_reset_token, docs_superpowers_plans_2026_09_15_password_reset_email_service_send_password_reset_email, docs_superpowers_plans_2026_09_15_password_reset_email_service_reset_password_page, docs_superpowers_plans_2026_09_15_password_reset_email_service_reset_password_route [EXTRACTED 1.00]
- **passwordChangedAt session invalidation mechanism** — docs_superpowers_plans_2026_09_15_password_reset_email_service_user_profile_type, docs_superpowers_plans_2026_09_15_password_reset_email_service_set_password_changed_at, docs_superpowers_plans_2026_09_15_password_reset_email_service_validate_user_session, docs_superpowers_plans_2026_09_15_password_reset_email_service_delete_all_user_sessions, docs_superpowers_plans_2026_09_15_password_reset_email_service_change_password_route, docs_superpowers_plans_2026_09_15_password_reset_email_service_reset_password_route [EXTRACTED 1.00]
- **Email dispatch layer (Resend implemented, Brevo stubbed)** — docs_superpowers_plans_2026_09_15_password_reset_email_service_get_resend_client, docs_superpowers_plans_2026_09_15_password_reset_email_service_send_via_brevo, docs_superpowers_plans_2026_09_15_password_reset_email_service_render_reset_password_email, docs_superpowers_plans_2026_09_15_password_reset_email_service_stub_email_templates, docs_superpowers_plans_2026_09_15_password_reset_email_service_send_password_reset_email, docs_superpowers_plans_2026_09_15_password_reset_email_service_send_email_stubs [EXTRACTED 1.00]
- **Admin Authentication Hardening** — docs_superpowers_plans_2026_09_12_security_ux_graphics_audit_remove_jwt_secret_fallback, docs_superpowers_plans_2026_09_12_security_ux_graphics_audit_protect_admin_api_routes, docs_superpowers_plans_2026_09_12_security_ux_graphics_audit_section_visibility_refactor, docs_superpowers_plans_2026_09_12_security_ux_graphics_audit_dashboard_layout_guard, docs_superpowers_plans_2026_09_12_security_ux_graphics_audit_admin_fetch_401_redirect [EXTRACTED 1.00]
- **OAuth Provider Login/Registration Flow** — docs_superpowers_specs_2026_09_14_oauth_providers_design_start_route, docs_superpowers_specs_2026_09_14_oauth_providers_design_callback_route, docs_superpowers_specs_2026_09_14_oauth_providers_design_complete_registration_route, docs_superpowers_specs_2026_09_14_oauth_providers_design_oauth_flow_cookie, docs_superpowers_specs_2026_09_14_oauth_providers_design_oauth_pending_cookie, docs_superpowers_specs_2026_09_14_oauth_providers_design_pending_oauth_registrations [EXTRACTED 1.00]
- **Password Reset Flow** — docs_superpowers_specs_2026_09_15_password_reset_email_service_design_forgot_password_endpoint, docs_superpowers_specs_2026_09_15_password_reset_email_service_design_reset_password_endpoint, docs_superpowers_specs_2026_09_15_password_reset_email_service_design_password_reset_tokens, docs_superpowers_specs_2026_09_15_password_reset_email_service_design_password_changed_at, docs_superpowers_specs_2026_09_15_password_reset_email_service_design_resend_provider, docs_superpowers_specs_2026_09_15_password_reset_email_service_design_forgot_reset_pages [EXTRACTED 1.00]
- **MongoDB cold-start resilience measures** — mongodb_cold_start_fix_extended_timeouts, mongodb_cold_start_fix_retry_exponential_backoff, mongodb_cold_start_fix_serverless_connection_pool, mongodb_cold_start_fix_periodic_health_check, mongodb_cold_start_fix_withdbretry_wrapper, mongodb_cold_start_fix_vercel_maxduration [EXTRACTED 1.00]
- **Admin session and login security controls** — admin_setup_bcrypt_password_hashing, admin_setup_login_rate_limiter, admin_setup_session_cookie_policy, redis_setup_admin_token_revocation, security_bug_audit_h_01_stale_admin_sessions, security_bug_audit_admin_password_changes [INFERRED 0.85]
- **Assessment prompt family (P0-P3 findings, 30-60-90 plan)** — _github_prompts_code_quality_assessment_it_prompt, _github_prompts_code_quality_followup_prompt, _github_prompts_security_assessment_prompt, _github_prompts_security_assessment_followup_prompt [INFERRED 0.95]
- **Admin dashboard chart components** — ds_bundle_components_charts_barlist_barlist_prompt_barlistprops, ds_bundle_components_charts_columnchart_columnchart_prompt_columnchartprops, ds_bundle_components_charts_eventregistrations_eventregistrations_prompt_eventregistrationsprops, ds_bundle_components_charts_stattile_stattile_prompt_stattileprops [INFERRED 0.85]
- **Guest preview session renders auth gates locked** — ds_bundle_readme_dspreviewprovider, ds_bundle_components_auth_admingate_admingate_prompt_admingateprops, ds_bundle_components_auth_guestgate_guestgate_prompt_guestgateprops [EXTRACTED 1.00]
- **Preview render QA (review page and contact sheets)** — ds_bundle__review_preview_review_page, ds_bundle__screenshots__contact_sheet_1_render_check_sheet, ds_bundle__screenshots__contact_sheet_2_render_check_sheet, ds_bundle_components_admin_admintoast_admintoast_dscard_preview_harness [INFERRED 0.85]
- **Components reading locale catalogue / i18n context** — ds_bundle_components_general_mobilemenubutton_mobilemenubutton_prompt_mobilemenubutton, ds_bundle_components_general_youtubelivesection_youtubelivesection_prompt_youtubelivesection, ds_bundle_components_legal_legaldocument_legaldocument_prompt_legaldocument, dspreviewprovider [INFERRED 0.75]
- **Homepage hero to quick-access navigation** — ds_bundle_components_general_scrolldownhint_scrolldownhint_prompt_scrolldownhint, ds_bundle_components_general_quickaccesscard_quickaccesscard_prompt_quickaccesscard, ds_bundle_components_general_youtubelivesection_youtubelivesection_prompt_youtubelivesection [INFERRED 0.65]
- **PWA component group (install + push notifications)** — ds_bundle_components_pwa_installappbutton_installappbutton_prompt_installappbutton, ds_bundle_components_pwa_iosinstallsteps_iosinstallsteps_prompt_iosinstallsteps, ds_bundle_components_pwa_notificationprompt_notificationprompt_prompt_notificationprompt, ds_bundle_components_pwa_pushtoggle_pushtoggle_prompt_pushtoggle [EXTRACTED 1.00]
- **Push notification opt-in components** — ds_bundle_components_pwa_notificationprompt_notificationprompt_prompt_notificationprompt, ds_bundle_components_pwa_pushtoggle_pushtoggle_prompt_pushtoggle, ds_bundle_components_profile_emailverificationstatus_emailverificationstatus_prompt_chiesasanmarco_ds_bundle [INFERRED 0.75]
- **Admin notice (avvisi) management UI feedback** — ds_bundle__screenshots_admin__admintoast, ds_bundle__screenshots_admin__confirmmodal, ds_bundle__screenshots_auth__admingate [INFERRED 0.75]
- **Admin statistics chart components sharing terracotta single-hue styling** — ds_bundle__screenshots_charts__barlist, ds_bundle__screenshots_charts__columnchart, ds_bundle__screenshots_charts__eventregistrations, ds_bundle__screenshots_terracotta_accent_palette [INFERRED 0.85]
- **Admin statistics visualisation components** — ds_bundle__screenshots_contact_sheet_1_barlist, ds_bundle__screenshots_contact_sheet_1_columnchart, ds_bundle__screenshots_contact_sheet_2_stattile, ds_bundle__screenshots_contact_sheet_1_eventregistrations [INFERRED 0.85]
- **Access gating and auth UI** — ds_bundle__screenshots_contact_sheet_1_admingate, ds_bundle__screenshots_contact_sheet_1_guestgate, ds_bundle__screenshots_contact_sheet_1_emailverificationstatus, ds_bundle__screenshots_contact_sheet_1_googleicon, ds_bundle__screenshots_contact_sheet_1_facebookicon [INFERRED 0.75]
- **PWA install and push notification UI** — ds_bundle__screenshots_contact_sheet_1_installappbutton, ds_bundle__screenshots_contact_sheet_1_iosinstallsteps, ds_bundle__screenshots_contact_sheet_2_pushtoggle, ds_bundle__screenshots_contact_sheet_2_notificationprompt [INFERRED 0.75]
- **Card-based content navigation components** — ds_bundle__screenshots_general__quickaccesscard, ds_bundle__screenshots_general__relatedresourcecard, ds_bundle__screenshots_general__preghieraexpand, ds_bundle__screenshots_general__iconaqrsection [INFERRED 0.75]
- **PWA install and push notification UI components** — ds_bundle__screenshots_pwa__iosinstallsteps_iosinstallsteps, ds_bundle__screenshots_pwa__notificationprompt_notificationprompt, ds_bundle__screenshots_pwa__pushtoggle_pushtoggle [INFERRED 0.85]
- **create-next-app default boilerplate public assets** — public_file_file_icon, public_globe_globe_icon, public_next_next_js_wordmark, public_vercel_vercel_triangle_logo, public_window_window_icon [INFERRED 0.85]
- **San Marco seal iconography and identity** — public_logo_san_marco_logo_san_marco, public_logo_san_marco_saint_mark_the_evangelist, public_logo_san_marco_lion_of_saint_mark, public_logo_san_marco_diocesi_copta_ortodossa_di_milano, public_logo_san_marco_chiesa_di_san_marco_l_apostolo [EXTRACTED 1.00]
- **PWA app icon set (manifest icons, maskable, apple-touch, badge)** — public_icons_apple_touch_icon, public_icons_badge_96, public_icons_icon_192, public_icons_icon_512, public_icons_maskable_192, public_icons_maskable_512 [INFERRED 0.85]

## Communities (215 total, 49 thin omitted)

### Community 0 - "Vendored React DOM Hooks"
Cohesion: 0.03
Nodes (109): "node_modules/react-dom/cjs/react-dom-client.development.js"(), actionStateReducer(), addTrappedEventListener(), areHookInputsEqual(), basicStateReducer(), checkIfUseWrappedInAsyncCatch(), copyWithDeleteImpl(), copyWithRename() (+101 more)

### Community 1 - "Vendored React Reconciler Begin"
Cohesion: 0.04
Nodes (105): applyDerivedStateFromProps(), attemptEarlyBailoutIfNoScheduledUpdate(), attemptHydrationAtCurrentPriority(), bailoutHooks(), bailoutOffscreenComponent(), bailoutOnAlreadyFinishedWork(), beginWork(), buildHydrationDiffNode() (+97 more)

### Community 2 - "Public Pages i18n & SEO"
Cohesion: 0.05
Nodes (63): Cookie-based i18n (single URL per page, no locale prefix), SEO metadata (buildPageMetadata, sitemap, robots, JSON-LD), next, next-intl, FesteAnnoPage(), generateMetadata(), CalendarioPage(), generateMetadata() (+55 more)

### Community 3 - "Vendored React Work Loop"
Cohesion: 0.04
Nodes (89): addFiberToLanesMap(), attachPingListener(), attachSuspenseRetryListeners(), cancelCallback(), checkIfRootIsPrerendering(), commitBeforeMutationEffects(), commitDoubleInvokeEffectsInDEV(), commitRoot() (+81 more)

### Community 4 - "Vendored React DOM Resources"
Cohesion: 0.05
Nodes (83): accumulateSuspenseyCommitOnFiber(), acquireResource(), adoptPreloadPropsForScript(), adoptPreloadPropsForStylesheet(), camelize(), checkAttributeStringCoercion(), checkControlledValueProps(), checkCSSPropertyStringCoercion() (+75 more)

### Community 5 - "Vendored React Commit Effects"
Cohesion: 0.08
Nodes (83): bubbleNestedEffectDurations(), callCallback(), captureCommitPhaseError(), clearHydrationBoundary(), commitActivityHydrationCallbacks(), commitAttachRef(), commitCachePassiveMountEffect(), commitCallbacks() (+75 more)

### Community 6 - "User Registration & Admin Users"
Cohesion: 0.05
Nodes (62): M-02 Admin pagination without validation or max limit, body, insert, generateAvailableUsername(), handlePost(), isDuplicateKeyError(), POST(), usernameFromEmail() (+54 more)

### Community 7 - "Admin Auth & Password Reset"
Cohesion: 0.08
Nodes (53): POST /api/auth/reset-password, M-07 Inconsistent admin password policy, POST(), GET(), POST(), adminUpdate, approve(), GET() (+45 more)

### Community 8 - "DS Bundle Components"
Cohesion: 0.03
Nodes (36): AdminGate(), assemble(), AvvisoLink(), ColumnChart(), EmailVerificationStatus(), EventRegistrations(), formatDate(), get() (+28 more)

### Community 9 - "DS Component Type Definitions"
Cohesion: 0.04
Nodes (43): AdminToastProps, ConfirmModalProps, AdminGateProps, FacebookIconProps, GoogleIconProps, GuestGateProps, UrgentAvvisiBannerProps, BarListProps (+35 more)

### Community 10 - "OAuth Callback Routes"
Cohesion: 0.07
Nodes (53): arctic, vitest, errorRedirect(), GET(), handleGet(), isSupportedProvider(), purgeIfOrphaned(), relativeLocation() (+45 more)

### Community 11 - "In-Memory Content Store"
Cohesion: 0.07
Nodes (60): addEvento(), addFilePrivato(), addIcona(), addLibro(), addOrario(), addPreghiera(), deleteEvento(), deleteIcona() (+52 more)

### Community 12 - "OAuth Pending Registration"
Cohesion: 0.06
Nodes (45): Task 2: oauth_identities Mongo layer, afterCallbacks, startEmailVerification, validPending, GET(), handleGet(), callbackResults, GET() (+37 more)

### Community 13 - "Vendored React Events"
Cohesion: 0.05
Nodes (67): accumulateEnterLeaveListenersForEvent(), accumulateOrCreateContinuousQueuedReplayableEvent(), accumulateTwoPhaseListeners(), acquireSingletonInstance(), assertIsMounted(), attemptContinuousHydration(), attemptExplicitHydrationTarget(), attemptReplayContinuousQueuedEvent() (+59 more)

### Community 14 - "Login Rate Limiting"
Cohesion: 0.08
Nodes (45): @upstash/redis@^1.38.4, @upstash/redis, M-01 Rate limit keyed on spoofable X-Forwarded-For, POST(), POST(), tryAdminLogin(), tryUserLogin(), POST() (+37 more)

### Community 15 - "PDF Export & Mongo Retry"
Cohesion: 0.07
Nodes (49): Debug Session: registrations export failing on Vercel, createPdfTextSanitizer (replace unencodable chars with ?), PDF export column selection (columns= param), pdf-lib WinAnsi encoding failure on non-Latin characters (Arabic/Coptic), withDbRetry Operation Wrapper, pdf-lib@^1.17.1, Lazy MongoDB connection without unhandledRejection, PDF WinAnsi text sanitizer for registration export (+41 more)

### Community 16 - "Detail Pages (Icone/Libreria)"
Cohesion: 0.07
Nodes (47): generateMetadata(), IconaDetailPage(), Props, revalidate, generateMetadata(), Props, revalidate, TestoSacroDetailPage() (+39 more)

### Community 17 - "Calendar Algorithm Comparison (Python)"
Cohesion: 0.06
Nodes (31): easter_rd(), julian_to_rd(), rd_to_coptic(), show(), carica_python(), durata(), esporta_sito(), fmt_c() (+23 more)

### Community 18 - "Vendored React Core"
Cohesion: 0.05
Nodes (35): "node_modules/react/cjs/react.development.js"(), aggregateErrors(), checkKeyStringCoercion(), cloneAndReplaceKey(), defineKeyPropWarningGetter(), elementRefGetterWithDeprecationWarning(), enqueueTask(), escape() (+27 more)

### Community 19 - "OAuth Providers Design"
Cohesion: 0.09
Nodes (50): Apple provider (reserved, not implemented), arctic (OAuth library), backfill-has-password script, Facebook OAuth provider (Graph API /me), Google OAuth provider, UserProfile.hasPassword field, IP Rate Limiting on OAuth Start, LinkedAccountsSection (/profilo Accessi collegati) (+42 more)

### Community 20 - "App Layout & Admin Login"
Cohesion: 0.05
Nodes (34): lucide-react, AdminLoginPage(), arabicFont, bodyFont, displayFont, dynamic, metadata, RootLayout() (+26 more)

### Community 21 - "Vendored React State Dispatch"
Cohesion: 0.06
Nodes (50): captureCommitPhaseErrorOnRoot(), chainThenableValue(), checkIfSnapshotChanged(), createCache(), dispatchActionState(), dispatchOptimisticSetState(), dispatchReducerAction(), dispatchSetState() (+42 more)

### Community 22 - "MongoDB Schema & Config"
Cohesion: 0.09
Nodes (48): mongodb, getConfigCached, getContentCached, findRule(), applySchemaValidators(), Audit, clean(), col() (+40 more)

### Community 23 - "PWA Install Store"
Cohesion: 0.09
Nodes (39): BeforeInstallPromptEvent, canOfferInstall(), detectIos(), detectStandalone(), emit(), initInstallStore(), InstallPlatform, InstallState (+31 more)

### Community 24 - "Main Layout & Banners"
Cohesion: 0.07
Nodes (32): Prompt: Improve Navbar + Sidebar Graphics, Scroll-direction-aware fixed navbar fade (hysteresis, reduced motion), L-01 Lint not clean (31 errors), MainLayout(), EmailVerifyBanner(), NOTICES, OAuthNoticeBanner(), UserMenu() (+24 more)

### Community 25 - "Admin Content API Routes"
Cohesion: 0.14
Nodes (38): POST(), PUT(), DELETE(), GET(), POST(), PUT(), DELETE(), GET() (+30 more)

### Community 26 - "Admin Dashboard Content Pages"
Cohesion: 0.06
Nodes (34): emptyForm, Evento, categorie, emptyForm, Icona, emptyForm, Libro, tipi (+26 more)

### Community 27 - "Liturgical Rules Resolver"
Cohesion: 0.08
Nodes (40): LocalizedText, DEFAULT_CONFIG, FeastRef, inRange(), LiturgicalDayInfo, memo, nativityJdn(), APOSTLES_FAST_END (+32 more)

### Community 28 - "Admin Metrics & StatTile"
Cohesion: 0.05
Nodes (43): Admin dashboard metrics (Iscritti totali, Nuovi questo mese, Eventi pubblicati, Notifiche attive), StatTile ARow variant (2x2 grid), StatTile Default variant, StatTile component screenshot, StatTile StringValue variant (Prossima liturgia dom 05/10), StatTile WithoutDetail variant, AdminGate, AdminToast (+35 more)

### Community 29 - "Admin Security Architecture"
Cohesion: 0.07
Nodes (29): Per-action rate limits (action_rate_limits), Admin audit log (admin_audit_log), admin_session JWT cookie, Admin to user link via shared username, Prayer requests (prayer_requests), SECURITY-BUG-AUDIT.md fixes (2026-09-27), Unified login flow (/api/auth/login: Supabase admin then Mongo user), user_session JWT cookie (+21 more)

### Community 30 - "Admin Dashboard Layout & Iscrizioni"
Cohesion: 0.07
Nodes (24): AdminDashboardLayout(), IscrizioniPage(), VerificaEmailPage(), AdminMobileMenuButton(), AdminSidebar(), links, AdminToast(), AdminTopbarTitle() (+16 more)

### Community 31 - "Avvisi API & Push"
Cohesion: 0.11
Nodes (37): clip(), POST(), DELETE(), GET(), POST(), PUT(), unauthorized(), checkString() (+29 more)

### Community 32 - "Email & Registration Flows"
Cohesion: 0.09
Nodes (34): Facebook Graph appsecret_proof, Email service (Resend + Brevo, send-email.ts), Email verification (email_verification_tokens), Event seat capacity check with post-insert recheck, Event registration confirmation and reminder emails, OAuth/email audit (2026-09-26), Forgot/reset password flow, Event registration ownership (createdByUserId) and contact redaction (+26 more)

### Community 33 - "Site Export Script"
Cohesion: 0.06
Nodes (19): from, here, last, lib, lines, [out, fromArg, toArg], to, dispatch() (+11 more)

### Community 34 - "Mongo Content Layer"
Cohesion: 0.14
Nodes (40): getDb(), addEvento(), addFilePrivato(), addIcona(), addLibro(), addOrario(), addPreghiera(), addVideoCorso() (+32 more)

### Community 35 - "Password Reset Plan"
Cohesion: 0.08
Nodes (34): Password Reset + Email Service Implementation Plan, POST /api/auth/change-password, createPasswordResetToken, deleteAllUserSessions, deleteUserSession honest stub, README and PROJECT_CONTEXT.md documentation update, Email environment variables (RESEND_API_KEY, BREVO_API_KEY, EMAIL_FROM_*, EMAIL_REPLY_TO), email.resetPassword translation namespace (it/ar) (+26 more)

### Community 36 - "DS Preview Review Harness"
Cohesion: 0.15
Nodes (33): Design-system preview review page (26 components), Render check contact sheet 1/2 (components 1-16), Render check contact sheet 2/2 (components 17-26), AdminToast preview card (admin), dsCard preview harness (window.__dsPreview, single/grid/column modes), AdminToastProps (prompt doc), ConfirmModal preview card (admin), ConfirmModalProps (prompt doc) (+25 more)

### Community 37 - "Vendored React Child Reconciler"
Cohesion: 0.16
Nodes (39): coerceRef(), createChildReconciler(), createChild(), deleteChild(), deleteRemainingChildren(), mapRemainingChildren(), placeChild(), placeSingleChild() (+31 more)

### Community 38 - "Mobile Dock"
Cohesion: 0.10
Nodes (27): DOCK_PRIORITY, DOCK_SLOTS, dockCandidates(), pickDockItems(), ids(), CANDIDATES, HASH_SECTION_IDS, MobileDock() (+19 more)

### Community 39 - "Vendored prop-types"
Cohesion: 0.12
Nodes (37): "node_modules/prop-types/factoryWithTypeCheckers.js"(), createAnyTypeChecker(), createArrayOfTypeChecker(), validate(), createChainableTypeChecker(), checkType(), createElementTypeChecker(), validate() (+29 more)

### Community 40 - "Admin Iscrizioni Export"
Cohesion: 0.08
Nodes (27): AdminIscrizioniPage(), backToList(), confirmPdfExport(), downloadExportFile(), familyKeyOf(), fetchDettaglio(), fetchEventi(), handleDelete() (+19 more)

### Community 41 - "Lint & Dev Tooling"
Cohesion: 0.08
Nodes (34): eslintConfig, devDependencies, babel-plugin-react-compiler@1.0.0, eslint@^9, eslint-config-next@16.3.6, prettier@^3.9.6, prettier-plugin-tailwindcss@^0.8.1, tailwindcss@^4 (+26 more)

### Community 42 - "Admin Calendar Content Editor"
Cohesion: 0.14
Nodes (29): AdminCalendarioPage(), Tab, TABS, ContentEditor(), remove(), save(), Draft, draftFrom() (+21 more)

### Community 43 - "Coptic Date Conversion"
Cohesion: 0.15
Nodes (32): convert(), dayHref(), g(), COPTIC_EPOCH_JDN, copticFixedKey(), copticKey(), copticMonthLength(), copticNewYearJdn() (+24 more)

### Community 44 - "Coptic Calendar UI"
Cohesion: 0.11
Nodes (29): CalendarioCopto(), goToday(), setManualFrom(), showCopticDay(), switchMode(), Mode, DayReadings(), Section (+21 more)

### Community 45 - "Vendored React Complete Work"
Cohesion: 0.11
Nodes (34): bubbleProperties(), claimNextRetryLane(), completeWork(), cutOffTailIfNeeded(), describeAncestors(), describeDiff(), emitPendingHydrationWarnings(), findAncestor() (+26 more)

### Community 46 - "DS General Component Previews"
Cohesion: 0.14
Nodes (32): window.ChiesaSanMarco DS bundle (_ds_bundle.js), BackLink preview card, BackLink component, BackLinkProps, FooterAccordion preview card, FooterAccordion component, FooterAccordionProps, IconaQRSection preview card (+24 more)

### Community 47 - "Coptic Calendar Docs"
Cohesion: 0.12
Nodes (31): Coptic-Gregorian Calendar Documentation, Certain Liturgical Rules (fasts and feasts), Civil Day vs Liturgical Day (sunset boundary), Coptic Calendar Conversion (epoch JDN 1825030), 13 Coptic Months (Tut ... Nassi), Day Content Keys (coptic, iso, fixed, movable, seasonal), Year Feasts Page /calendario/feste, CalendarioHomeCard (home page card) (+23 more)

### Community 48 - "Public UI Review & Orari"
Cohesion: 0.12
Nodes (26): Mobile-first visual review (2026-09-28), Privacy and Terms of Service pages (GDPR), Hardcoded dir=ltr limitation for Arabic RTL, YouTube latest-video preview fix (embeddable filter), YouTube home section redesign (click-to-load nocookie player), NextCelebrationCard(), NextCelebrationCardProps, celebrationKey() (+18 more)

### Community 49 - "Prayer Requests & Event Reminders API"
Cohesion: 0.13
Nodes (28): DELETE(), GET(), PATCH(), STATE_LABELS, unauthorized(), authorized(), GET(), maxDuration (+20 more)

### Community 50 - "Day Content API & Hook"
Cohesion: 0.12
Nodes (25): GET(), Props, cache, cacheKey(), EMPTY, useDayContent(), CONTENT_LEVELS, ContentKeys (+17 more)

### Community 51 - "Admin Feste & Settings API"
Cohesion: 0.26
Nodes (24): DELETE(), GET(), PUT(), DELETE(), GET(), POST(), PUT(), GET() (+16 more)

### Community 52 - "Event Registrations Data"
Cohesion: 0.11
Nodes (24): H-02 Unescaped regex exposes other users' registrations, getIscrizioniByUser(), deleteOne, single, stored, createIscrizione(), ensureIndexes(), escapeRegex() (+16 more)

### Community 53 - "Admin Users & Private Library"
Cohesion: 0.11
Nodes (24): AdminLibreriaPrivataPage(), fetchData(), handleDelete(), handleSubmit(), ADMIN_REQUEST_FILTER_OPTIONS, AGE_GROUP_OPTIONS, AGE_LABELS, GestioneUtentiPage() (+16 more)

### Community 54 - "ICU Message Parser"
Cohesion: 0.29
Nodes (29): bump(), bumpIf(), bumpSpace(), bumpTo(), bumpUntil(), char(), clonePosition(), createLocation() (+21 more)

### Community 55 - "Calendar Home Card & Clock"
Cohesion: 0.16
Nodes (20): CalendarioHomeCard(), todayLabel(), KIND_STYLE, ClockSnapshot, getServerSnapshot(), getSnapshot(), refresh(), useLiveClock() (+12 more)

### Community 56 - "Coptic-Gregorian Converter UI"
Cohesion: 0.19
Nodes (23): CopticToGregorian(), DayCard(), FesteAnno(), entryName(), dtf(), formatCoptic(), formatGregorian(), formatGregorianWith() (+15 more)

### Community 57 - "Location & Sun Panel"
Cohesion: 0.14
Nodes (23): parseTimeInput(), LocationPanel(), applyCustom(), locate(), Props, LocationSource, PRESET_LOCATIONS, resolveLocation() (+15 more)

### Community 58 - "Runtime Dependencies"
Cohesion: 0.07
Nodes (25): dependencies, agentation@^3.0.2, arctic@^3.7.0, bcryptjs@^3.0.3, date-fns@^4.4.0, lucide-react@^0.575.0, mongodb@^7.1.1, next@16.3.6 (+17 more)

### Community 59 - "Email Delivery (Resend/Brevo)"
Cohesion: 0.10
Nodes (21): resend@^6.28.0, resend, BrevoSendParams, BrevoSendResult, sendViaBrevo(), getResendClient(), deliverEmail(), EmailCategory (+13 more)

### Community 60 - "Mongo Client Connection"
Cohesion: 0.11
Nodes (19): closeExistingClient(), createClientConnection(), getClient(), getClientPromise(), getMongoClient(), globalForMongo, initializeClientPromise(), isConnectionFailure() (+11 more)

### Community 61 - "PWA Install & Notification UI"
Cohesion: 0.09
Nodes (26): canOfferInstall(), currentPushSubscription(), detectIos(), detectStandalone(), emit(), initInstallStore(), InstallAppButton(), IosInstallSteps() (+18 more)

### Community 62 - "Public Events List"
Cohesion: 0.09
Nodes (11): emptyForm, EventiList(), handleSubmit(), validate(), extractSurname(), FamilyMemberDraft, FamilyRole, Props (+3 more)

### Community 63 - "Redis Rate Limit & Revocation"
Cohesion: 0.13
Nodes (18): Redis Setup - Rate Limiting and Admin Token Revocation, Admin JWT Revocation on Logout (admin_revoked:{token}), Redis key schema (ratelimit:login, ratelimit:request, admin_revoked) with INCR+EXPIRE, Upstash Redis (REST API) shared state, H-03 User logout without bearer JWT revocation, POST(), col(), ensureIndexes() (+10 more)

### Community 64 - "Security/UX Audit Plan"
Cohesion: 0.11
Nodes (15): Security/UX/Graphics Audit Implementation Plan, In-Memory Rate-Limit and Token Revocation Limits (Task 5), PROJECT_CONTEXT.md Post-Audit Update (Task 15), Audit of Analogous Issues on Public APIs (Task 7), Public Sections Empty States Check (Task 10), Light UI Refinements on Public Site IT/AR (Task 12), Follow-up Prompt: Public Site Graphics Refinements, RTL via [data-locale=ar] with Hardcoded dir=ltr (+7 more)

### Community 65 - "Admin Statistics Page"
Cohesion: 0.16
Nodes (18): AdminStatistichePage(), load(), Card(), monthLabels(), ROLE_LABELS, SimpleTable(), Statistics, BarList() (+10 more)

### Community 66 - "Payment Status (ha_pagato)"
Cohesion: 0.17
Nodes (20): Note: ha_pagato column for event registrations, event_registrations MongoDB collection, ha_pagato boolean payment field (default false), PATCH /api/admin/iscrizioni?id= payment toggle (strict boolean validation), countIscrittiInRegistrations(), DELETE(), GET(), PATCH() (+12 more)

### Community 67 - "Admin Audit Log"
Cohesion: 0.15
Nodes (19): GET(), AdminUser, AUDIT_PAGE_SIZE_MAX, AuditAction, AuditActor, AuditEntry, AuditEntryInput, AuditQuery (+11 more)

### Community 68 - "Section Visibility"
Cohesion: 0.20
Nodes (18): GET(), GET(), PUT(), RouteParams, GET(), clean(), createSectionVisibility(), DEFAULT_SECTIONS (+10 more)

### Community 69 - "Email Verification Resend"
Cohesion: 0.19
Nodes (17): POST(), call(), findUserByIdFull, secondsUntilNextVerificationEmail, startEmailVerification, validateUserSession, localeFromRequest(), startEmailVerification() (+9 more)

### Community 70 - "Home Page & Footer"
Cohesion: 0.16
Nodes (13): HomePage(), revalidate, ManageCookiesButton(), Footer(), FooterAccordion(), HashLink(), Props, ScrollDownHint() (+5 more)

### Community 71 - "OAuth Setup Docs"
Cohesion: 0.12
Nodes (20): provider_not_configured Graceful Skip, Google/Facebook Login Setup Guide, Facebook Login App Setup, Google Cloud OAuth Client Setup, oauthError=provider_unavailable Fallback, Design: Google and Facebook Login/Registration, Apple Sign In (Reserved, Not Implemented), arctic OAuth Library (+12 more)

### Community 72 - "MongoDB Cold Start Docs"
Cohesion: 0.15
Nodes (13): MongoDB Cold Start Fix Summary, MongoDB Atlas Network Access 0.0.0.0/0 (dynamic Vercel IPs), MongoServerSelectionError (30s server selection timeout), Vercel Serverless Cold Start, Vercel functions maxDuration 60s (src/app/api/**), MongoDB Cold Start Troubleshooting Guide, connectWithRetry (maxAttempts 3, backoffFactor 2), Connection string w=majority / retryWrites (+5 more)

### Community 73 - "README & Offline Page"
Cohesion: 0.13
Nodes (21): PWA Offline Fallback Page, Auto reload on 'online' event / Retry button, Lists service-worker cached pages (sm-pages-* caches), Locale cookie IT/AR text and dir switch, README - Chiesa Copta Ortodossa di San Marco (Milano), Bilingual Italian/Arabic site with RTL layout, Event Registrations with confirmation and reminder emails, Web Push notifications for parish notices (avvisi) (+13 more)

### Community 74 - "Admin Management Page"
Cohesion: 0.15
Nodes (16): AdminUser, emptyForm, FormData, GestioneAdminPage(), handleApproveRequest(), handleApproveSuperAdminRequest(), handleDelete(), handleRejectRequest() (+8 more)

### Community 75 - "Avvisi Public Pages"
Cohesion: 0.20
Nodes (14): AvvisiPage(), generateMetadata(), toAvvisoViews(), AvvisiHomeSection(), AvvisoItem(), AvvisoLink(), AvvisoView, LEVEL_STYLES (+6 more)

### Community 76 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 77 - "Legacy Supabase Admin Docs"
Cohesion: 0.15
Nodes (16): Prompt: Debug Admin CRUD (step-by-step diagnosis), In-memory globalThis data store (src/lib/data/store.ts), Admin CRUD symptom-to-cause table (401/403/404/200 no effect), Admin Setup Guide (Supabase Auth), admin_sessions table (Supabase), admin_users table (Supabase), generate-hash CLI (bcrypt hash for first superadmin), Supabase Service Role Key (bypasses RLS, server-only) (+8 more)

### Community 78 - "DS Profile & PWA Previews"
Cohesion: 0.22
Nodes (17): EmailVerificationStatus Preview Card, window.ChiesaSanMarco DS bundle (_ds_bundle.js), DsPreviewProvider, EmailVerificationStatus, EmailVerificationStatusProps, InstallAppButton Preview Card, InstallAppButton, InstallAppButtonProps (+9 more)

### Community 79 - "Admin Dashboard & Eventi API"
Cohesion: 0.13
Nodes (17): Centralized admin dashboard layout guard, Post-audit security state (2026-09-12), H-04 Admin content CRUD without runtime validation (mass assignment), AdminDashboardPage(), giorniMap, DELETE(), GET(), Props (+9 more)

### Community 80 - "Permissions & Sections Admin"
Cohesion: 0.15
Nodes (15): metadata, SuperAdminPermissionsPage(), AdminSectionsPage(), metadata, AdminSectionVisibilityManager(), fetchSections(), handleToggle(), AdminSectionVisibilityManagerProps (+7 more)

### Community 81 - "Admin Contenuti Tab"
Cohesion: 0.27
Nodes (15): ContenutiTab(), openFromList(), search(), Props, shiftDay(), parseDateInput(), contentKeysFor(), copticYearLength() (+7 more)

### Community 82 - "Email Templates"
Cohesion: 0.31
Nodes (15): BookingConfirmationTemplateParams, eventDetails(), EventEmailData, renderBookingConfirmationEmail(), EventReminderTemplateParams, renderEventReminderEmail(), EmailDetail, EmailLayoutParams (+7 more)

### Community 83 - "Test Fake DB"
Cohesion: 0.17
Nodes (5): Doc, FakeCollection, FakeDb, Filter, matches()

### Community 84 - "Security Assessment Prompts"
Cohesion: 0.13
Nodes (14): Prompt: Code Quality Assessment (P0-P3, 30-60-90 plan), Prompt: Code Quality Fix + Follow-up Analysis, Prompt: Security Assessment with Secondary Analysis, Prompt: Security/Compliance Assessment (P0-P3, containment, 30-60-90), Probely security scanner domain verification file, Security, Bug and Technical Issues Audit (2026-09-27), C-01 Vulnerable runtime dependencies incl. Next.js, Audit remediation status (branch claude/eager-bardeen-h13079) (+6 more)

### Community 85 - "General Component Screenshots"
Cohesion: 0.12
Nodes (16): IconaQRSection screenshot, Copia link action, /icone/[slug] icon detail route, Scarica QR download action, MobileMenuButton screenshot, Mobile top bar with serif page title, PreghieraExpand screenshot, Salmo 50 (+8 more)

### Community 86 - "Calendar Service & Sun"
Cohesion: 0.20
Nodes (15): Props, DayCardProps, CopticDate, YMD, CivilDay, DayState, FALLBACK_SUNSET, LiturgicalDayRef (+7 more)

### Community 87 - "Vendored React Class Components"
Cohesion: 0.14
Nodes (16): addObjectDiffToProperties(), addObjectToProperties(), addValueToProperties(), callComponentWillReceiveProps(), callGetSnapshotBeforeUpdates(), commitClassSnapshot(), getArrayKind(), getComponentNameFromFiber() (+8 more)

### Community 88 - "Admin Avvisi Page"
Cohesion: 0.19
Nodes (14): AdminAvvisiPage(), fetchData(), handleDelete(), handleSubmit(), openEdit(), togglePublished(), Avviso, emptyForm (+6 more)

### Community 89 - "ICU Message Format Types"
Cohesion: 0.20
Nodes (15): formatToParts(), isArgumentElement(), isDateElement(), isDateTimeSkeleton(), isFormatXMLElementFn(), isLiteralElement(), isNumberElement(), isNumberSkeleton() (+7 more)

### Community 90 - "Vendored React Hydration Diff"
Cohesion: 0.30
Nodes (15): added(), describeElementDiff(), describeExpandedElement(), describeFiberType(), describeNode(), describePropertiesDiff(), describePropValue(), describeSiblingFiber() (+7 more)

### Community 91 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, backfill-has-password, build, dev, format, format:check, generate-hash, generate-pwa-icons (+7 more)

### Community 92 - "Profile Page"
Cohesion: 0.17
Nodes (6): ProfiloPage(), closeAdminEdit(), closeEdit(), handleAdminEditSubmit(), handleEditSubmit(), translateProfileError()

### Community 93 - "Auth Provider & Minified DS"
Cohesion: 0.19
Nodes (11): AuthProvider(), clearOfflinePageCache(), DsPreviewProvider(), l(), s(), E3(), l3(), S2() (+3 more)

### Community 94 - "i18n Audit Script v2"
Cohesion: 0.23
Nodes (9): collectHardcodedStrings(), collectTranslationKeys(), flatten(), fs, getTranslatorNamespaces(), main(), path, ts (+1 more)

### Community 95 - "i18n Audit Texts Script"
Cohesion: 0.15
Nodes (11): entries, files, fs, grouped, ignores, items, path, ts (+3 more)

### Community 96 - "Admin Statistics API"
Cohesion: 0.23
Nodes (10): GET(), AdminStatistics, AGE_GROUPS, eventDay(), EventStat, getAdminStatistics(), lastMonths(), perEvent (+2 more)

### Community 97 - "Push Subscriptions"
Cohesion: 0.27
Nodes (10): POST(), ALLOWED_PUSH_HOST_SUFFIXES, col(), deletePushSubscription(), ensureIndexes(), isAllowedPushEndpoint(), parsePushSubscription(), PushSubscriptionRecord (+2 more)

### Community 98 - "Registration Emails"
Cohesion: 0.29
Nodes (11): renderAndDeliver(), sendBookingConfirmationEmail(), sendEventReminderEmail(), registrationEmailData(), registrationRecipient(), sendRegistrationConfirmation(), sendRegistrationReminder(), base (+3 more)

### Community 99 - "Event Reminders Job"
Cohesion: 0.23
Nodes (11): ReminderRunResult, runEventReminders(), claimIscrizioneReminder, getEventi, getIscrizioniWithoutReminder, releaseIscrizioneReminder, sendRegistrationReminder, tomorrowInRome() (+3 more)

### Community 100 - "Intl Message Formatter"
Cohesion: 0.18
Nodes (8): constructor(), createDefaultFormatters(), createFastMemoizeCache(), i(), m(), memoize(), mergeConfig(), mergeConfigs()

### Community 101 - "DS QuickAccessCard Story"
Cohesion: 0.20
Nodes (4): "shim:react-shim"(), jsx2(), jsxs2(), np()

### Community 102 - "Auth & Chart Screenshots"
Cohesion: 0.24
Nodes (11): GuestGate screenshot (auth), GuestGate customMessage variant (event participants list), GuestGate locked overlay (blurred content + lock icon + 'Accedi o registrati' CTA), BarList screenshot (charts), BarList demographic breakdowns (age bands, language Italiano/Arabo, city of residence), ColumnChart screenshot (charts), ColumnChart peak/last value labelling (monthly trend, liturgy time slots), EventRegistrations screenshot (charts) (+3 more)

### Community 103 - "Legal & Profile Screenshots"
Cohesion: 0.20
Nodes (10): Collected data: name/email (account), event registrations, browser push token, LegalDocument (screenshot), Privacy policy page (Informativa), 'In questa pagina' table of contents sidebar, Termini di servizio page (Condizioni), EmailVerificationStatus (screenshot), 'Invia di nuovo il link' resend confirmation action, Email status pill badges (orange 'Email da confermare' / green 'Email confermata') (+2 more)

### Community 104 - "DS ConfirmModal Story"
Cohesion: 0.27
Nodes (8): Danger(), Loading(), Primary(), "shim:react-shim"(), jsx2(), jsxs(), np(), Stage()

### Community 105 - "DS RelatedResourceCard Story"
Cohesion: 0.22
Nodes (4): "shim:react-shim"(), jsx2(), jsxs2(), np()

### Community 106 - "DS StatTile Story"
Cohesion: 0.22
Nodes (4): "shim:react-shim"(), jsx2(), jsxs2(), np()

### Community 107 - "i18n Audit Script"
Cohesion: 0.27
Nodes (8): collectHardcodedStrings(), collectTranslationKeys(), flatten(), fs, main(), path, ts, walk()

### Community 108 - "Legacy Supabase Client"
Cohesion: 0.22
Nodes (9): @supabase/supabase-js@^2.98.0, dotenv@^17.3.1, dotenv, @supabase/supabase-js, supabase, main(), runTests(), supabase (+1 more)

### Community 109 - "Site Architecture Overview"
Cohesion: 0.20
Nodes (10): Admin content validation whitelist, Announcements (avvisi), Chiesa di San Marco website (Coptic Orthodox Church of Milan), Legacy Supabase compatibility layer (store.ts), MongoDB content layer (content.ts collections), Public read layer (db.ts, unstable_cache 60s), Web push notifications (push_subscriptions, VAPID), Push notification VAPID configuration diagnosis (+2 more)

### Community 110 - "OAuth & Auth State"
Cohesion: 0.20
Nodes (8): AuthContext client auth state (guest/user/admin), oauth_flow / oauth_pending signed cookies, Google/Facebook OAuth login and registration, oauth_identities collection, OAuth account linking flow, OAuth new registration flow with quiz, pending_oauth_registrations collection (TTL 24h), PWA (manifest, service worker, install prompts)

### Community 111 - "Service Worker"
Cohesion: 0.33
Nodes (10): cacheFirst(), CURRENT_CACHES, handleNavigation(), isCacheableResponse(), offlineFallback(), PRECACHE_URLS, staleWhileRevalidate(), trimCache() (+2 more)

### Community 112 - "Minified DS Helpers"
Cohesion: 0.33
Nodes (10): c(), f(), d3(), p3(), S2(), i2(), l2(), m2() (+2 more)

### Community 113 - "DS AdminGate Story"
Cohesion: 0.29
Nodes (7): Default(), Panel(), "shim:react-shim"(), jsx2(), jsxs(), np(), WithDescription()

### Community 114 - "DS AdminToast Story"
Cohesion: 0.29
Nodes (7): Error2(), "shim:react-shim"(), jsx2(), jsxs(), np(), Stage(), Success()

### Community 115 - "DS BackLink Story"
Cohesion: 0.24
Nodes (4): "shim:react-shim"(), jsx2(), jsxs(), np()

### Community 116 - "DS BarList Story"
Cohesion: 0.24
Nodes (4): "shim:react-shim"(), jsx2(), jsxs(), np()

### Community 117 - "DS EventRegistrations Story"
Cohesion: 0.24
Nodes (4): "shim:react-shim"(), jsx2(), jsxs(), np()

### Community 118 - "DS FacebookIcon Story"
Cohesion: 0.24
Nodes (4): "shim:react-shim"(), jsx2(), jsxs2(), np()

### Community 119 - "DS FooterAccordion Story"
Cohesion: 0.24
Nodes (4): "shim:react-shim"(), jsx2(), jsxs2(), np()

### Community 120 - "DS GoogleIcon Story"
Cohesion: 0.24
Nodes (4): "shim:react-shim"(), jsx2(), jsxs2(), np()

### Community 121 - "DS GuestGate Story"
Cohesion: 0.29
Nodes (7): CustomMessage(), Locked(), Restricted(), "shim:react-shim"(), jsx2(), jsxs2(), np()

### Community 122 - "DS InstallAppButton Story"
Cohesion: 0.29
Nodes (7): Default(), InAFooterRow(), "shim:react-shim"(), jsx2(), jsxs2(), np(), useInstallable()

### Community 123 - "DS PreghieraExpand Story"
Cohesion: 0.24
Nodes (4): "shim:react-shim"(), jsx2(), jsxs2(), np()

### Community 124 - "DS UrgentAvvisiBanner Story"
Cohesion: 0.24
Nodes (4): "shim:react-shim"(), jsx2(), jsxs(), np()

### Community 125 - "Next Config & CSP"
Cohesion: 0.20
Nodes (8): connectSrc, contentSecurityPolicy, createNextIntlPlugin, frameSrc, imgSrc, nextConfig, scriptSrc, withNextIntl

### Community 126 - "Admin Eventi Page"
Cohesion: 0.27
Nodes (5): AdminEventiPage(), fetchData(), handleDelete(), handleSubmit(), slugify()

### Community 127 - "Translation Compare Script"
Cohesion: 0.20
Nodes (9): ar, arKeys, flatten(), fs, it, itKeys, missingInAr, missingInIt (+1 more)

### Community 128 - "Frontend Design Skill"
Cohesion: 0.22
Nodes (4): Apache License 2.0 (frontend-design skill), Frontend Design Skill, Prompt: Improve UI/UX Animations, Animation patterns (fadeInUp, fadeIn, scaleIn, stagger, skeleton)

### Community 129 - "DS ColumnChart Story"
Cohesion: 0.28
Nodes (4): "shim:react-shim"(), jsx2(), jsxs(), np()

### Community 130 - "DS EmailVerificationStatus Story"
Cohesion: 0.28
Nodes (4): "shim:react-shim"(), jsx2(), jsxs(), np()

### Community 131 - "DS IconaQRSection Story"
Cohesion: 0.28
Nodes (4): "shim:react-shim"(), jsx2(), jsxs(), np()

### Community 132 - "DS IosInstallSteps Story"
Cohesion: 0.28
Nodes (4): "shim:react-shim"(), jsx2(), jsxs(), np()

### Community 133 - "DS LegalDocument Story"
Cohesion: 0.28
Nodes (4): "shim:react-shim"(), jsx2(), jsxs(), np()

### Community 134 - "DS MobileMenuButton Story"
Cohesion: 0.28
Nodes (4): "shim:react-shim"(), jsx2(), jsxs2(), np()

### Community 135 - "DS PushToggle Story"
Cohesion: 0.28
Nodes (4): "shim:react-shim"(), jsx2(), jsxs2(), np()

### Community 136 - "DS ScrollDownHint Story"
Cohesion: 0.28
Nodes (4): "shim:react-shim"(), jsx2(), jsxs2(), np()

### Community 137 - "DS YouTubeLiveSection Story"
Cohesion: 0.28
Nodes (4): "shim:react-shim"(), jsx2(), jsxs(), np()

### Community 138 - "Admin Orari Page"
Cohesion: 0.31
Nodes (5): AdminOrariPage(), fetchData(), handleAddDay(), handleDelete(), handleSave()

### Community 139 - "Admin Audit Log Page"
Cohesion: 0.25
Nodes (7): ACTION_LABELS, ACTION_STYLES, AdminRegistroPage(), AuditEntry, emptyFilters, ENTITY_LABELS, formatDateTime()

### Community 140 - "VAPID Push Config"
Cohesion: 0.36
Nodes (7): GET(), countPushSubscriptions(), checkVapidConfig(), decodeBase64Url(), getVapidConfig(), VapidCheck, VapidConfig

### Community 141 - "Push Send"
Cohesion: 0.33
Nodes (7): countPendingPushSubscriptions(), iteratePushSubscriptions(), markPushHandled(), PushNotConfiguredError, PushPayload, PushSendResult, sendPushToAll()

### Community 142 - "Email Service Setup"
Cohesion: 0.39
Nodes (8): Email Service Setup Guide (Resend + Brevo), Sender Domain DNS (SPF/DKIM/DMARC), EMAIL_FROM_AUTH Required in Production, Design: Password Reset + Email Service (Resend/Brevo), Brevo (events/communications email), Email Module src/lib/email, Standalone /forgot-password and /reset-password Pages, Resend (auth/security email)

### Community 143 - "PWA Icons (Church Seal)"
Cohesion: 0.32
Nodes (8): Apple Touch Icon (church seal, 180px), Notification Badge Icon 96px (monochrome white), PWA Icon 192px (church seal), PWA Icon 512px (church seal), Seal: Diocesi Copta Ortodossa di Milano - Chiesa di San Marco l'Apostolo, St. Mark the Evangelist with Lion (engraving), PWA Maskable Icon 192px (padded seal), PWA Maskable Icon 512px (padded seal)

### Community 144 - "Push Send Tests"
Cohesion: 0.25
Nodes (5): deletePushSubscription, sendNotification, Sub, subscriptions, TEST_VAPID

### Community 145 - "Vercel Config"
Cohesion: 0.25
Nodes (7): buildCommand, crons, framework, functions, src/app/api/**, headers, maxDuration

### Community 146 - "Notification Screenshots"
Cohesion: 0.29
Nodes (6): NotificationPrompt (screenshot), NotificationPrompt.prompt.md, Impostazioni notifiche settings card, PushToggle notifications-blocked state, PushToggle (screenshot), NotificationPromptProps

### Community 147 - "ICU Number Skeleton"
Cohesion: 0.33
Nodes (7): icuUnitToEcma(), parseConciseScientificAndEngineeringStem(), parseNotationOptions(), parseNumberSkeleton(), parseNumberSkeletonFromString(), parseSign(), parseSignificantPrecision()

### Community 148 - "Prettier Config"
Cohesion: 0.29
Nodes (6): plugins, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 149 - "Admin Icone Page"
Cohesion: 0.43
Nodes (5): AdminIconePage(), fetchData(), handleDelete(), handleSubmit(), slugify()

### Community 150 - "Admin Libreria Page"
Cohesion: 0.43
Nodes (5): AdminLibreriaPage(), fetchData(), handleDelete(), handleSubmit(), slugify()

### Community 151 - "Admin Preghiere Page"
Cohesion: 0.43
Nodes (5): AdminPreghierePage(), fetchData(), handleDelete(), handleSubmit(), slugify()

### Community 152 - "Message Catalog Tests"
Cohesion: 0.29
Nodes (4): arMessages, flatten(), itMessages, Tree

### Community 153 - "Admin UI Screenshots"
Cohesion: 0.33
Nodes (6): AdminToast screenshot, Success toast (Avviso pubblicato correttamente), ConfirmModal screenshot, Destructive delete confirmation (Elimina avviso), AdminGate screenshot, Admin-only access notice

### Community 154 - "Church Logo & Identity"
Cohesion: 0.70
Nodes (5): Chiesa di San Marco l'Apostolo, Diocesi Copta Ortodossa di Milano, Lion of Saint Mark (evangelist symbol), Logo Chiesa di San Marco (circular seal), Saint Mark the Evangelist (haloed, writing with quill)

### Community 155 - "Reset Password Page"
Cohesion: 0.60
Nodes (3): ResetPasswordFallback(), ResetPasswordForm(), ResetPasswordPage()

### Community 156 - "VAPID Config Tests"
Cohesion: 0.50
Nodes (3): b64url(), keyPair(), pair

### Community 157 - "YouTube Section Screenshot"
Cohesion: 0.50
Nodes (4): Canale YouTube dark card (video placeholder, narrow/wide layouts), Live streaming of liturgies on Coptic feast days, CTAs 'Iscriviti al canale' / 'Tutti i video', YouTubeLiveSection (screenshot)

### Community 158 - "iOS Install Screenshot"
Cohesion: 0.50
Nodes (3): IosInstallSteps inSafari variant, IosInstallSteps (screenshot), IosInstallSteps notSafari variant

### Community 159 - "React Shim"
Cohesion: 0.83
Nodes (4): "shim:react-shim"(), jsx3(), jsxs2(), np()

### Community 160 - "Fake Navigation"
Cohesion: 0.67
Nodes (3): defaultOnDefaultTransitionIndicator(), handleNavigateComplete(), startFakeNavigation()

### Community 161 - "Graphics Refresh Plan"
Cohesion: 0.50
Nodes (3): Home/hero/navbar/footer graphic refresh (2026-09-12), Inner pages graphic refresh Phase 2, Shared CSS utility classes (.input-field, .empty-state, badges, icon-box)

### Community 162 - "Small: FacebookIcon screenshot"
Cohesion: 1.00
Nodes (3): FacebookIcon screenshot, GoogleIcon screenshot, OAuth social sign-in button (Continua con ...)

### Community 163 - "Small: UrgentAvvisiBanner screenshot "
Cohesion: 0.67
Nodes (3): UrgentAvvisiBanner screenshot (avvisi), Dismissible urgent alert card (warning icon, title, body, close X), UrgentAvvisiBanner withLink variant ('Dettagli' link)

### Community 164 - "Small: Hero 'Chiesa Copta Ortodossa d"
Cohesion: 0.67
Nodes (3): Hero 'Chiesa Copta Ortodossa di San Marco' (serif title, cream background), ScrollDownHint onHero variant (circular chevron below hero title), ScrollDownHint (screenshot)

### Community 169 - "Small: clearContainerSparingly()"
Cohesion: 0.67
Nodes (3): clearContainerSparingly(), detachDeletedInstance(), detachFiberAfterEffects()

## Ambiguous Edges - Review These
- `mongo/content.ts` → `In-memory globalThis data store (src/lib/data/store.ts)`  [AMBIGUOUS]
  .github/prompts/debug-admin-crud.prompt.md · relation: conceptually_related_to
- `Notification Badge Icon 96px (monochrome white)` → `Seal: Diocesi Copta Ortodossa di Milano - Chiesa di San Marco l'Apostolo`  [AMBIGUOUS]
  public/icons/badge-96.png · relation: conceptually_related_to

## Knowledge Gaps
- **121 isolated node(s):** `Tech stack (Next.js 16, React 19, Tailwind 4, next-intl, MongoDB, Supabase)`, `Admin content validation whitelist`, `Legacy Supabase compatibility layer (store.ts)`, `AuthContext client auth state (guest/user/admin)`, `OAuth account linking flow` (+116 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1129 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **49 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Public Pages i18n & SEO` to `User Registration & Admin Users`, `Admin Auth & Password Reset`, `DS Component Type Definitions`, `OAuth Callback Routes`, `VAPID Push Config`, `OAuth Pending Registration`, `Login Rate Limiting`, `PDF Export & Mongo Retry`, `Detail Pages (Icone/Libreria)`, `App Layout & Admin Login`, `PWA Install Store`, `Main Layout & Banners`, `Admin Content API Routes`, `Reset Password Page`, `Admin Security Architecture`, `Admin Dashboard Layout & Iscrizioni`, `Avvisi API & Push`, `Email & Registration Flows`, `Mobile Dock`, `Lint & Dev Tooling`, `Prayer Requests & Event Reminders API`, `Day Content API & Hook`, `Admin Feste & Settings API`, `Calendar Home Card & Clock`, `Runtime Dependencies`, `Public Events List`, `Redis Rate Limit & Revocation`, `Payment Status (ha_pagato)`, `Admin Audit Log`, `Section Visibility`, `Email Verification Resend`, `Home Page & Footer`, `Avvisi Public Pages`, `Admin Dashboard & Eventi API`, `Permissions & Sections Admin`, `Admin Statistics API`, `Push Subscriptions`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `"node_modules/react-dom/cjs/react-dom-client.development.js"()` (e.g. with `basicStateReducer()` and `defaultOnDefaultTransitionIndicator()`) actually correct?**
  _`"node_modules/react-dom/cjs/react-dom-client.development.js"()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Tech stack (Next.js 16, React 19, Tailwind 4, next-intl, MongoDB, Supabase)`, `Admin content validation whitelist`, `Legacy Supabase compatibility layer (store.ts)` to the rest of the system?**
  _121 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Vendored React DOM Hooks` be split into smaller, more focused modules?**
  _Cohesion score 0.026396139072195412 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `OAuth Callback Routes` to `User Registration & Admin Users`, `Admin Auth & Password Reset`, `OAuth Pending Registration`, `Login Rate Limiting`, `PDF Export & Mongo Retry`, `Push Send Tests`, `MongoDB Schema & Config`, `PWA Install Store`, `Message Catalog Tests`, `Admin Content API Routes`, `Liturgical Rules Resolver`, `VAPID Config Tests`, `Admin Security Architecture`, `Avvisi API & Push`, `Email & Registration Flows`, `Site Export Script`, `Mongo Content Layer`, `Mobile Dock`, `Lint & Dev Tooling`, `Coptic Date Conversion`, `Coptic Calendar UI`, `Public UI Review & Orari`, `Prayer Requests & Event Reminders API`, `Day Content API & Hook`, `Admin Feste & Settings API`, `Event Registrations Data`, `Calendar Home Card & Clock`, `Location & Sun Panel`, `Email Delivery (Resend/Brevo)`, `Mongo Client Connection`, `Redis Rate Limit & Revocation`, `Admin Audit Log`, `Email Verification Resend`, `Admin Contenuti Tab`, `Admin Statistics API`, `Push Subscriptions`, `Registration Emails`, `Event Reminders Job`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `mongo/content.ts` and `In-memory globalThis data store (src/lib/data/store.ts)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `Notification Badge Icon 96px (monochrome white)` and `Seal: Diocesi Copta Ortodossa di Milano - Chiesa di San Marco l'Apostolo`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._