# Graph Report - sito-chiesa-san-marco  (2026-11-12)

## Corpus Check
- 776 files · ~2,175,376 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 4, .css 3, .example 1)

## Summary
- 4536 nodes · 11870 edges · 221 communities (168 shown, 53 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 403 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `639c22c9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Vendored React DOM Hooks
- Vendored React Reconciler Begin
- buildPageMetadata
- performWorkOnRoot
- Vendored React DOM Resources
- Vendored React Commit Effects
- User Registration & Admin Users
- Admin Auth & Password Reset
- DS Bundle Components
- react
- callback/route.ts
- In-Memory Content Store
- oauth-identities.ts
- Vendored React Events
- Login Rate Limiting
- export/route.ts
- libreria/[slug]/page.tsx
- riferimento.py
- Vendored React Core
- OAuth Providers Design
- App Layout & Admin Login
- Vendored React State Dispatch
- calendario.ts
- PWA Install Store
- Navbar.tsx
- Admin Content API Routes
- Admin Dashboard Content Pages
- Liturgical Rules Resolver
- Admin Metrics & StatTile
- Admin Security Architecture
- (dashboard)/layout.tsx
- Avvisi API & Push
- Email & Registration Flows
- Site Export Script
- Mongo Content Layer
- Password Reset Plan
- DS Preview Review Harness
- Vendored React Child Reconciler
- SidebarDock.tsx
- Vendored prop-types
- Admin Iscrizioni Export
- Lint & Dev Tooling
- Admin Calendar Content Editor
- jdn.ts
- Coptic Calendar UI
- Vendored React Complete Work
- DS General Component Previews
- Coptic Calendar Docs
- Public UI Review & Orari
- Prayer Requests & Event Reminders API
- Day Content API & Hook
- session.ts
- db.ts
- adminFetch
- ICU Message Parser
- Calendar Home Card & Clock
- Coptic-Gregorian Converter UI
- Location & Sun Panel
- Runtime Dependencies
- send-email.ts
- Mongo Client Connection
- PWA Install & Notification UI
- Public Events List
- Redis Rate Limit & Revocation
- Security/UX Audit Plan
- Admin Statistics Page
- _common.py
- audit-log.ts
- Section Visibility
- Email Verification Resend
- Home Page & Footer
- OAuth Setup Docs
- MongoDB Cold Start Docs
- README & Offline Page
- complete-registration/route.ts
- Avvisi Public Pages
- TypeScript Config
- Security, Bug and Technical Issues Audit (2026-09-27)
- DS Profile & PWA Previews
- renderRootConcurrent
- vitest
- Admin Contenuti Tab
- start/route.ts
- consent.ts
- confronta.py
- General Component Screenshots
- re
- beginWork
- privacy/page.tsx
- ICU Message Format Types
- Vendored React Hydration Diff
- npm Scripts
- Profile Page
- Auth Provider & Minified DS
- i18n Audit Script v2
- i18n Audit Texts Script
- (main)/preghiere/page.tsx
- push-subscriptions.ts
- esporta-sito.mjs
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
- ref_node_crypto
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
- (main)/layout.tsx
- Admin Audit Log Page
- confronto-algoritmi/calendario_copto.py
- Task 6: Provider adapters (Google, Facebook) via arctic
- Email Service Setup
- PWA Icons (Church Seal)
- useSectionAccess.ts
- Vercel Config
- Notification Screenshots
- SidebarDock
- Prettier Config
- test-mongodb.js
- dock-items.ts
- Rapporto di analisi del sito San Marco {#rapporto}
- Message Catalog Tests
- Admin UI Screenshots
- Church Logo & Identity
- LanguageSwitcher.tsx
- Mobile-first visual review (2026-09-28)
- YouTube Section Screenshot
- iOS Install Screenshot
- React Shim
- Fake Navigation
- Graphics Refresh Plan
- Small: FacebookIcon screenshot
- Small: UrgentAvvisiBanner screenshot 
- Small: Hero 'Chiesa Copta Ortodossa d
- IconaQRSection
- Small: "node_modules/object-assign/in
- Small: "node_modules/react-qr-code/li
- Small: "node_modules/react-qr-code/li
- chi-siamo/page.tsx
- Small: Note: migration of event gathe
- Small: newsletter.ts
- Small: postcss.config.mjs
- Small: Next.js Wordmark Logo
- Small: css.d.ts
- Small: Admin statistics (aggregate co
- Small: File Icon (document glyph SVG)
- Small: Globe Icon (web/world glyph SV
- Small: Browser Window Icon (SVG)
- Come far crescere il sito senza rompere nulla {#guida}
- bcryptjs
- Documentazione per diagrammi (Archify)
- QuickAccessCard.tsx
- fin.sh

## God Nodes (most connected - your core abstractions)
1. `"node_modules/react-dom/cjs/react-dom-client.development.js"()` - 709 edges
2. `next` - 138 edges
3. `adminFetch()` - 112 edges
4. `react` - 106 edges
5. `getDb()` - 93 edges
6. `lucide-react` - 88 edges
7. `next-intl` - 83 edges
8. `vitest` - 80 edges
9. `showToast()` - 79 edges
10. `requireAdminSession()` - 67 edges

## Surprising Connections (you probably didn't know these)
- `Replace Native alert() with AdminToast (Task 8)` --references--> `showToast()`  [EXTRACTED]
  docs/superpowers/plans/2026-09-12-security-ux-graphics-audit.md → src/components/admin/AdminToast.tsx
- `Dove si aggiunge un contenuto gestito dall'admin? {#contenuto}` --references--> `adminFetch()`  [INFERRED]
  docs/architettura/src/guida.archify.md → src/lib/admin/fetch-with-auth-redirect.ts
- `Il grafo Graphify coincide con il codice? {#graphify}` --references--> `adminFetch()`  [INFERRED]
  docs/architettura/src/rapporto.archify.md → src/lib/admin/fetch-with-auth-redirect.ts
- `Redirect to Login on 401 in Client Fetches (Task 9)` --references--> `adminFetch()`  [EXTRACTED]
  docs/superpowers/plans/2026-09-12-security-ux-graphics-audit.md → src/lib/admin/fetch-with-auth-redirect.ts
- `Dove si aggiunge un contenuto gestito dall'admin? {#contenuto}` --references--> `isSuperAdmin()`  [INFERRED]
  docs/architettura/src/guida.archify.md → src/lib/auth/permissions.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Admin Authentication Hardening** — docs_superpowers_plans_2026_09_12_security_ux_graphics_audit_remove_jwt_secret_fallback, docs_superpowers_plans_2026_09_12_security_ux_graphics_audit_protect_admin_api_routes, docs_superpowers_plans_2026_09_12_security_ux_graphics_audit_section_visibility_refactor, docs_superpowers_plans_2026_09_12_security_ux_graphics_audit_dashboard_layout_guard, docs_superpowers_plans_2026_09_12_security_ux_graphics_audit_admin_fetch_401_redirect [EXTRACTED 1.00]
- **Guest preview session renders auth gates locked** — ds_bundle_readme_dspreviewprovider, ds_bundle_components_auth_admingate_admingate_prompt_admingateprops, ds_bundle_components_auth_guestgate_guestgate_prompt_guestgateprops [EXTRACTED 1.00]
- **Email dispatch layer (Resend implemented, Brevo stubbed)** — docs_superpowers_plans_2026_09_15_password_reset_email_service_get_resend_client, docs_superpowers_plans_2026_09_15_password_reset_email_service_send_via_brevo, docs_superpowers_plans_2026_09_15_password_reset_email_service_render_reset_password_email, docs_superpowers_plans_2026_09_15_password_reset_email_service_stub_email_templates, docs_superpowers_plans_2026_09_15_password_reset_email_service_send_password_reset_email, docs_superpowers_plans_2026_09_15_password_reset_email_service_send_email_stubs [EXTRACTED 1.00]
- **Forgot/reset password end-to-end flow** — docs_superpowers_plans_2026_09_15_password_reset_email_service_login_modal_link, docs_superpowers_plans_2026_09_15_password_reset_email_service_forgot_password_page, docs_superpowers_plans_2026_09_15_password_reset_email_service_forgot_password_route, docs_superpowers_plans_2026_09_15_password_reset_email_service_create_password_reset_token, docs_superpowers_plans_2026_09_15_password_reset_email_service_send_password_reset_email, docs_superpowers_plans_2026_09_15_password_reset_email_service_reset_password_page, docs_superpowers_plans_2026_09_15_password_reset_email_service_reset_password_route [EXTRACTED 1.00]
- **passwordChangedAt session invalidation mechanism** — docs_superpowers_plans_2026_09_15_password_reset_email_service_user_profile_type, docs_superpowers_plans_2026_09_15_password_reset_email_service_set_password_changed_at, docs_superpowers_plans_2026_09_15_password_reset_email_service_validate_user_session, docs_superpowers_plans_2026_09_15_password_reset_email_service_delete_all_user_sessions, docs_superpowers_plans_2026_09_15_password_reset_email_service_change_password_route, docs_superpowers_plans_2026_09_15_password_reset_email_service_reset_password_route [EXTRACTED 1.00]
- **MongoDB cold-start resilience measures** — mongodb_cold_start_fix_extended_timeouts, mongodb_cold_start_fix_retry_exponential_backoff, mongodb_cold_start_fix_serverless_connection_pool, mongodb_cold_start_fix_periodic_health_check, mongodb_cold_start_fix_withdbretry_wrapper, mongodb_cold_start_fix_vercel_maxduration [EXTRACTED 1.00]
- **Linked accounts management (status, link, unlink guard)** — docs_superpowers_plans_2026_09_14_oauth_providers_linked_accounts_section, docs_superpowers_plans_2026_09_14_oauth_providers_route_oauth_status, docs_superpowers_plans_2026_09_14_oauth_providers_route_oauth_unlink, docs_superpowers_plans_2026_09_14_oauth_providers_unlink_last_method_guard, docs_superpowers_plans_2026_09_14_oauth_providers_oauth_identities_collection, docs_superpowers_plans_2026_09_14_oauth_providers_haspassword_field [EXTRACTED 1.00]
- **OAuth start/callback intent flow (login, register, link)** — docs_superpowers_plans_2026_09_14_oauth_providers_route_oauth_start, docs_superpowers_plans_2026_09_14_oauth_providers_route_oauth_callback, docs_superpowers_plans_2026_09_14_oauth_providers_oauth_flow_cookie, docs_superpowers_plans_2026_09_14_oauth_providers_oauth_intent, docs_superpowers_plans_2026_09_14_oauth_providers_linked_session_hash, docs_superpowers_plans_2026_09_14_oauth_providers_state_and_pkce [EXTRACTED 1.00]
- **OAuth provisional registration + mandatory quiz flow** — docs_superpowers_plans_2026_09_14_oauth_providers_pending_oauth_registrations_collection, docs_superpowers_plans_2026_09_14_oauth_providers_oauth_pending_cookie, docs_superpowers_plans_2026_09_14_oauth_providers_route_oauth_pending, docs_superpowers_plans_2026_09_14_oauth_providers_route_oauth_complete_registration, docs_superpowers_plans_2026_09_14_oauth_providers_registermodal_oauth_quiz_mode, docs_superpowers_plans_2026_09_14_oauth_providers_mandatory_registration_quiz [EXTRACTED 1.00]
- **OAuth Provider Login/Registration Flow** — docs_superpowers_specs_2026_09_14_oauth_providers_design_start_route, docs_superpowers_specs_2026_09_14_oauth_providers_design_callback_route, docs_superpowers_specs_2026_09_14_oauth_providers_design_complete_registration_route, docs_superpowers_specs_2026_09_14_oauth_providers_design_oauth_flow_cookie, docs_superpowers_specs_2026_09_14_oauth_providers_design_oauth_pending_cookie, docs_superpowers_specs_2026_09_14_oauth_providers_design_pending_oauth_registrations [EXTRACTED 1.00]
- **Password Reset Flow** — docs_superpowers_specs_2026_09_15_password_reset_email_service_design_forgot_password_endpoint, docs_superpowers_specs_2026_09_15_password_reset_email_service_design_reset_password_endpoint, docs_superpowers_specs_2026_09_15_password_reset_email_service_design_password_reset_tokens, docs_superpowers_specs_2026_09_15_password_reset_email_service_design_password_changed_at, docs_superpowers_specs_2026_09_15_password_reset_email_service_design_resend_provider, docs_superpowers_specs_2026_09_15_password_reset_email_service_design_forgot_reset_pages [EXTRACTED 1.00]
- **Transactional email flows** — project_context_email_service, project_context_password_reset_flow, project_context_event_emails, project_context_email_verification [EXTRACTED 1.00]
- **Google/Facebook OAuth flow** — project_context_oauth_google_facebook, project_context_oauth_flow_cookies, project_context_oauth_identities, project_context_pending_oauth_registrations, project_context_oauth_registration_flow, project_context_oauth_link_flow [EXTRACTED 1.00]
- **Session invalidation mechanisms** — project_context_admin_token_denylist_redis, project_context_password_changed_at_invalidation, project_context_pca_claim, project_context_admin_password_changes, project_context_revoked_user_sessions [EXTRACTED 1.00]
- **PWA component group (install + push notifications)** — ds_bundle_components_pwa_installappbutton_installappbutton_prompt_installappbutton, ds_bundle_components_pwa_iosinstallsteps_iosinstallsteps_prompt_iosinstallsteps, ds_bundle_components_pwa_notificationprompt_notificationprompt_prompt_notificationprompt, ds_bundle_components_pwa_pushtoggle_pushtoggle_prompt_pushtoggle [EXTRACTED 1.00]
- **San Marco seal iconography and identity** — public_logo_san_marco_logo_san_marco, public_logo_san_marco_saint_mark_the_evangelist, public_logo_san_marco_lion_of_saint_mark, public_logo_san_marco_diocesi_copta_ortodossa_di_milano, public_logo_san_marco_chiesa_di_san_marco_l_apostolo [EXTRACTED 1.00]
- **Homepage hero to quick-access navigation** — ds_bundle_components_general_scrolldownhint_scrolldownhint_prompt_scrolldownhint, ds_bundle_components_general_quickaccesscard_quickaccesscard_prompt_quickaccesscard, ds_bundle_components_general_youtubelivesection_youtubelivesection_prompt_youtubelivesection [INFERRED 0.65]
- **Access gating and auth UI** — ds_bundle__screenshots_contact_sheet_1_admingate, ds_bundle__screenshots_contact_sheet_1_guestgate, ds_bundle__screenshots_contact_sheet_1_emailverificationstatus, ds_bundle__screenshots_contact_sheet_1_googleicon, ds_bundle__screenshots_contact_sheet_1_facebookicon [INFERRED 0.75]
- **Admin notice (avvisi) management UI feedback** — ds_bundle__screenshots_admin__admintoast, ds_bundle__screenshots_admin__confirmmodal, ds_bundle__screenshots_auth__admingate [INFERRED 0.75]
- **Card-based content navigation components** — ds_bundle__screenshots_general__quickaccesscard, ds_bundle__screenshots_general__relatedresourcecard, ds_bundle__screenshots_general__preghieraexpand, ds_bundle__screenshots_general__iconaqrsection [INFERRED 0.75]
- **Components reading locale catalogue / i18n context** — ds_bundle_components_general_mobilemenubutton_mobilemenubutton_prompt_mobilemenubutton, ds_bundle_components_general_youtubelivesection_youtubelivesection_prompt_youtubelivesection, ds_bundle_components_legal_legaldocument_legaldocument_prompt_legaldocument, dspreviewprovider [INFERRED 0.75]
- **PWA install and push notification UI** — ds_bundle__screenshots_contact_sheet_1_installappbutton, ds_bundle__screenshots_contact_sheet_1_iosinstallsteps, ds_bundle__screenshots_contact_sheet_2_pushtoggle, ds_bundle__screenshots_contact_sheet_2_notificationprompt [INFERRED 0.75]
- **Push notification opt-in components** — ds_bundle_components_pwa_notificationprompt_notificationprompt_prompt_notificationprompt, ds_bundle_components_pwa_pushtoggle_pushtoggle_prompt_pushtoggle, ds_bundle_components_profile_emailverificationstatus_emailverificationstatus_prompt_chiesasanmarco_ds_bundle [INFERRED 0.75]
- **Admin statistics visualisation components** — ds_bundle__screenshots_contact_sheet_1_barlist, ds_bundle__screenshots_contact_sheet_1_columnchart, ds_bundle__screenshots_contact_sheet_2_stattile, ds_bundle__screenshots_contact_sheet_1_eventregistrations [INFERRED 0.85]
- **Admin session and login security controls** — admin_setup_bcrypt_password_hashing, admin_setup_login_rate_limiter, admin_setup_session_cookie_policy, redis_setup_admin_token_revocation, security_bug_audit_h_01_stale_admin_sessions, security_bug_audit_admin_password_changes [INFERRED 0.85]
- **Admin dashboard chart components** — ds_bundle_components_charts_barlist_barlist_prompt_barlistprops, ds_bundle_components_charts_columnchart_columnchart_prompt_columnchartprops, ds_bundle_components_charts_eventregistrations_eventregistrations_prompt_eventregistrationsprops, ds_bundle_components_charts_stattile_stattile_prompt_stattileprops [INFERRED 0.85]
- **Preview render QA (review page and contact sheets)** — ds_bundle__review_preview_review_page, ds_bundle__screenshots__contact_sheet_1_render_check_sheet, ds_bundle__screenshots__contact_sheet_2_render_check_sheet, ds_bundle_components_admin_admintoast_admintoast_dscard_preview_harness [INFERRED 0.85]
- **create-next-app default boilerplate public assets** — public_file_file_icon, public_globe_globe_icon, public_next_next_js_wordmark, public_vercel_vercel_triangle_logo, public_window_window_icon [INFERRED 0.85]
- **Admin statistics chart components sharing terracotta single-hue styling** — ds_bundle__screenshots_charts__barlist, ds_bundle__screenshots_charts__columnchart, ds_bundle__screenshots_charts__eventregistrations, ds_bundle__screenshots_terracotta_accent_palette [INFERRED 0.85]
- **PWA app icon set (manifest icons, maskable, apple-touch, badge)** — public_icons_apple_touch_icon, public_icons_badge_96, public_icons_icon_192, public_icons_icon_512, public_icons_maskable_192, public_icons_maskable_512 [INFERRED 0.85]
- **PWA install and push notification UI components** — ds_bundle__screenshots_pwa__iosinstallsteps_iosinstallsteps, ds_bundle__screenshots_pwa__notificationprompt_notificationprompt, ds_bundle__screenshots_pwa__pushtoggle_pushtoggle [INFERRED 0.85]
- **Assessment prompt family (P0-P3 findings, 30-60-90 plan)** — _github_prompts_code_quality_assessment_it_prompt, _github_prompts_code_quality_followup_prompt, _github_prompts_security_assessment_prompt, _github_prompts_security_assessment_followup_prompt [INFERRED 0.95]

## Communities (221 total, 53 thin omitted)

### Community 0 - "Vendored React DOM Hooks"
Cohesion: 0.03
Nodes (118): "node_modules/react-dom/cjs/react-dom-client.development.js"(), actionStateReducer(), areHookInputsEqual(), attachSuspenseRetryListeners(), basicStateReducer(), batchedUpdates$1(), checkIfUseWrappedInAsyncCatch(), commitRootWhenReady() (+110 more)

### Community 1 - "Vendored React Reconciler Begin"
Cohesion: 0.06
Nodes (63): attemptEarlyBailoutIfNoScheduledUpdate(), bailoutOffscreenComponent(), buildHydrationDiffNode(), canHydrateHydrationBoundary(), canHydrateInstance(), canHydrateTextInstance(), createFiberFromDehydratedFragment(), deferHiddenOffscreenComponent() (+55 more)

### Community 2 - "buildPageMetadata"
Cohesion: 0.12
Nodes (24): generateMetadata(), FesteAnnoPage(), generateMetadata(), CalendarioPage(), generateMetadata(), generateMetadata(), generateMetadata(), IconePage() (+16 more)

### Community 3 - "performWorkOnRoot"
Cohesion: 0.08
Nodes (45): cancelCallback(), checkIfRootIsPrerendering(), clearContainerSparingly(), commitBeforeMutationEffects(), commitDoubleInvokeEffectsInDEV(), commitRoot(), computeExpirationTime(), containsNode() (+37 more)

### Community 4 - "Vendored React DOM Resources"
Cohesion: 0.04
Nodes (88): accumulateSuspenseyCommitOnFiber(), acquireResource(), addTrappedEventListener(), adoptPreloadPropsForScript(), adoptPreloadPropsForStylesheet(), camelize(), checkAttributeStringCoercion(), checkControlledValueProps() (+80 more)

### Community 5 - "Vendored React Commit Effects"
Cohesion: 0.07
Nodes (86): bubbleNestedEffectDurations(), callCallback(), callGetSnapshotBeforeUpdates(), captureCommitPhaseError(), clearHydrationBoundary(), commitActivityHydrationCallbacks(), commitAttachRef(), commitCachePassiveMountEffect() (+78 more)

### Community 6 - "User Registration & Admin Users"
Cohesion: 0.07
Nodes (53): Task 8: OAuth callback route, GET(), GET(), requestUrlFromHeaders(), afterCallbacks, consumeActionLimit, startEmailVerification, validBody (+45 more)

### Community 7 - "Admin Auth & Password Reset"
Cohesion: 0.12
Nodes (32): DELETE(), PUT(), requireSuperAdmin(), GET(), POST(), requireSuperAdmin(), PATCH(), POST() (+24 more)

### Community 8 - "DS Bundle Components"
Cohesion: 0.03
Nodes (42): AdminGate(), assemble(), AvvisoLink(), ColumnChart(), detectIos(), detectStandalone(), EmailVerificationStatus(), emit() (+34 more)

### Community 9 - "react"
Cohesion: 0.03
Nodes (59): AdminToastProps, ConfirmModalProps, AdminGateProps, FacebookIconProps, GoogleIconProps, GuestGateProps, UrgentAvvisiBannerProps, BarListProps (+51 more)

### Community 10 - "callback/route.ts"
Cohesion: 0.16
Nodes (20): errorRedirect(), GET(), handleGet(), isSupportedProvider(), purgeIfOrphaned(), relativeLocation(), replayCallback(), successRedirect() (+12 more)

### Community 11 - "In-Memory Content Store"
Cohesion: 0.07
Nodes (61): addEvento(), addFilePrivato(), addIcona(), addLibro(), addOrario(), addPreghiera(), deleteEvento(), deleteIcona() (+53 more)

### Community 12 - "oauth-identities.ts"
Cohesion: 0.14
Nodes (24): Task 2: oauth_identities Mongo layer, GET(), handleGet(), handlePost(), POST(), VALID_PROVIDERS, col(), countOAuthIdentitiesByUserId() (+16 more)

### Community 13 - "Vendored React Events"
Cohesion: 0.05
Nodes (57): accumulateEnterLeaveListenersForEvent(), accumulateOrCreateContinuousQueuedReplayableEvent(), accumulateTwoPhaseListeners(), acquireSingletonInstance(), assertIsMounted(), attemptContinuousHydration(), attemptExplicitHydrationTarget(), attemptReplayContinuousQueuedEvent() (+49 more)

### Community 14 - "Login Rate Limiting"
Cohesion: 0.09
Nodes (34): Quali regole non vanno dimenticate? {#regole}, next, POST(), POST(), consumeEmailVerificationToken, markEmailVerified, POST(), afterCallbacks (+26 more)

### Community 15 - "export/route.ts"
Cohesion: 0.12
Nodes (23): Debug Session: registrations export failing on Vercel, createPdfTextSanitizer (replace unencodable chars with ?), PDF export column selection (columns= param), pdf-lib WinAnsi encoding failure on non-Latin characters (Arabic/Coptic), withDbRetry Operation Wrapper, pdf-lib@^1.17.1, pdf-lib, buildPdfBuffer() (+15 more)

### Community 16 - "libreria/[slug]/page.tsx"
Cohesion: 0.10
Nodes (31): ContattiPage(), generateMetadata(), IconaDetailPage(), Props, revalidate, LibreriaPage(), revalidate, generateMetadata() (+23 more)

### Community 17 - "riferimento.py"
Cohesion: 0.13
Nodes (15): coptic_epoch_rd(), coptic_is_leap(), _coptic_month_len(), _coptic_next(), coptic_odometer(), _coptic_prev(), decode(), easter_table_rd() (+7 more)

### Community 18 - "Vendored React Core"
Cohesion: 0.05
Nodes (35): "node_modules/react/cjs/react.development.js"(), aggregateErrors(), checkKeyStringCoercion(), cloneAndReplaceKey(), defineKeyPropWarningGetter(), elementRefGetterWithDeprecationWarning(), enqueueTask(), escape() (+27 more)

### Community 19 - "OAuth Providers Design"
Cohesion: 0.10
Nodes (38): backfill-has-password script, UserProfile.hasPassword field, IP Rate Limiting on OAuth Start, LinkedAccountsSection (/profilo Accessi collegati), linkedSessionHash (SHA-256 of user_session), LoginModal provider buttons, Manual OAuth Browser Verification Checklist (17 scenarios), oauthError redirect codes (+30 more)

### Community 20 - "App Layout & Admin Login"
Cohesion: 0.05
Nodes (36): ADMIN_REQUEST_FILTER_OPTIONS, AGE_GROUP_OPTIONS, AGE_LABELS, getCallerRuolo(), ROLE_FILTER_OPTIONS, ROLE_LABELS, UserPublic, arabicFont (+28 more)

### Community 21 - "Vendored React State Dispatch"
Cohesion: 0.06
Nodes (60): attemptHydrationAtCurrentPriority(), captureCommitPhaseErrorOnRoot(), chainThenableValue(), checkIfSnapshotChanged(), createRootErrorUpdate(), createUpdate(), dispatchActionState(), dispatchOptimisticSetState() (+52 more)

### Community 22 - "calendario.ts"
Cohesion: 0.06
Nodes (77): mongodb, DELETE(), GET(), PUT(), DELETE(), GET(), POST(), PUT() (+69 more)

### Community 23 - "PWA Install Store"
Cohesion: 0.09
Nodes (39): BeforeInstallPromptEvent, canOfferInstall(), detectIos(), detectStandalone(), emit(), initInstallStore(), InstallPlatform, InstallState (+31 more)

### Community 24 - "Navbar.tsx"
Cohesion: 0.18
Nodes (10): UserMenu(), MobileMenuButton(), Navbar(), Props, SidebarContext, SidebarContextValue, useSidebar(), titlesConfig (+2 more)

### Community 25 - "Admin Content API Routes"
Cohesion: 0.10
Nodes (50): Dove si aggiunge un contenuto gestito dall'admin? {#contenuto}, H-04 Admin content CRUD without runtime validation (mass assignment), DELETE(), POST(), PUT(), DELETE(), GET(), POST() (+42 more)

### Community 26 - "Admin Dashboard Content Pages"
Cohesion: 0.07
Nodes (33): AdminAvvisiPage(), fetchData(), handleDelete(), handleSubmit(), openEdit(), togglePublished(), Avviso, emptyForm (+25 more)

### Community 27 - "Liturgical Rules Resolver"
Cohesion: 0.08
Nodes (47): Props, LocalizedText, copticFixedKey(), copticKey(), pad(), CalendarConfig, compute(), DEFAULT_CONFIG (+39 more)

### Community 28 - "Admin Metrics & StatTile"
Cohesion: 0.05
Nodes (43): Admin dashboard metrics (Iscritti totali, Nuovi questo mese, Eventi pubblicati, Notifiche attive), StatTile ARow variant (2x2 grid), StatTile Default variant, StatTile component screenshot, StatTile StringValue variant (Prossima liturgia dom 05/10), StatTile WithoutDetail variant, AdminGate, AdminToast (+35 more)

### Community 29 - "Admin Security Architecture"
Cohesion: 0.06
Nodes (34): Per-action rate limits (action_rate_limits), Admin audit log (admin_audit_log), admin_session JWT cookie, Admin to user link via shared username, Facebook Graph appsecret_proof, Cookie-based i18n (single URL per page, no locale prefix), Lazy MongoDB connection without unhandledRejection, OAuth/email audit (2026-09-26) (+26 more)

### Community 30 - "(dashboard)/layout.tsx"
Cohesion: 0.26
Nodes (6): AdminDashboardLayout(), AdminMobileMenuButton(), AdminSidebar(), AdminToast(), AdminTopbarTitle(), titleMap

### Community 31 - "Avvisi API & Push"
Cohesion: 0.10
Nodes (38): clip(), POST(), DELETE(), GET(), POST(), PUT(), unauthorized(), GET() (+30 more)

### Community 32 - "Email & Registration Flows"
Cohesion: 0.10
Nodes (31): Email service (Resend + Brevo, send-email.ts), Email verification (email_verification_tokens), Event seat capacity check with post-insert recheck, Event registration confirmation and reminder emails, Event registration ownership (createdByUserId) and contact redaction, GENERIC_RESPONSE, POST(), requestLocale() (+23 more)

### Community 33 - "Site Export Script"
Cohesion: 0.12
Nodes (12): dispatch(), FakeCache, FakeCacheStorage, FakeEvent, FakeRequest, Handler, keyOf(), loadWorker() (+4 more)

### Community 34 - "Mongo Content Layer"
Cohesion: 0.12
Nodes (44): AdminDashboardPage(), giorniMap, GET(), getDb(), addEvento(), addFilePrivato(), addIcona(), addLibro() (+36 more)

### Community 35 - "Password Reset Plan"
Cohesion: 0.08
Nodes (34): Password Reset + Email Service Implementation Plan, POST /api/auth/change-password, createPasswordResetToken, deleteAllUserSessions, deleteUserSession honest stub, README and PROJECT_CONTEXT.md documentation update, Email environment variables (RESEND_API_KEY, BREVO_API_KEY, EMAIL_FROM_*, EMAIL_REPLY_TO), email.resetPassword translation namespace (it/ar) (+26 more)

### Community 36 - "DS Preview Review Harness"
Cohesion: 0.15
Nodes (33): Design-system preview review page (26 components), Render check contact sheet 1/2 (components 1-16), Render check contact sheet 2/2 (components 17-26), AdminToast preview card (admin), dsCard preview harness (window.__dsPreview, single/grid/column modes), AdminToastProps (prompt doc), ConfirmModal preview card (admin), ConfirmModalProps (prompt doc) (+25 more)

### Community 37 - "Vendored React Child Reconciler"
Cohesion: 0.17
Nodes (38): coerceRef(), createChildReconciler(), createChild(), deleteChild(), deleteRemainingChildren(), mapRemainingChildren(), placeChild(), placeSingleChild() (+30 more)

### Community 38 - "SidebarDock.tsx"
Cohesion: 0.19
Nodes (12): CANDIDATES, HASH_SECTION_IDS, infoSection, mobileDockMenuItem, modeToggleItems, primarySection, SidebarItem, SidebarItemType (+4 more)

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
Cohesion: 0.11
Nodes (33): AdminCalendarioPage(), Tab, TABS, AdminUser, emptyForm, FormData, listeners, ToastMessage (+25 more)

### Community 43 - "jdn.ts"
Cohesion: 0.27
Nodes (15): cache, copticEaster(), copticEasterJdn(), easterJdnForCopticYear(), fdiv(), gregorianMonthLength(), isGregorianLeapYear(), isoKeyOfJdn() (+7 more)

### Community 44 - "Coptic Calendar UI"
Cohesion: 0.15
Nodes (30): CalendarioCopto(), goToday(), setManualFrom(), shiftDay(), showCopticDay(), switchMode(), Mode, parseDateInput() (+22 more)

### Community 45 - "Vendored React Complete Work"
Cohesion: 0.11
Nodes (32): bubbleProperties(), claimNextRetryLane(), completeWork(), cutOffTailIfNeeded(), describeAncestors(), describeDiff(), emitPendingHydrationWarnings(), findAncestor() (+24 more)

### Community 46 - "DS General Component Previews"
Cohesion: 0.14
Nodes (32): window.ChiesaSanMarco DS bundle (_ds_bundle.js), BackLink preview card, BackLink component, BackLinkProps, FooterAccordion preview card, FooterAccordion component, FooterAccordionProps, IconaQRSection preview card (+24 more)

### Community 47 - "Coptic Calendar Docs"
Cohesion: 0.12
Nodes (31): Coptic-Gregorian Calendar Documentation, Certain Liturgical Rules (fasts and feasts), Civil Day vs Liturgical Day (sunset boundary), Coptic Calendar Conversion (epoch JDN 1825030), 13 Coptic Months (Tut ... Nassi), Day Content Keys (coptic, iso, fixed, movable, seasonal), Year Feasts Page /calendario/feste, CalendarioHomeCard (home page card) (+23 more)

### Community 48 - "Public UI Review & Orari"
Cohesion: 0.16
Nodes (20): NextCelebrationCardProps, celebrationKey(), CelebrationRow(), Celebrazione, OrariTable(), OrariTableProps, TodayBadge(), getMinute() (+12 more)

### Community 49 - "Prayer Requests & Event Reminders API"
Cohesion: 0.13
Nodes (28): DELETE(), GET(), PATCH(), STATE_LABELS, unauthorized(), authorized(), GET(), maxDuration (+20 more)

### Community 50 - "Day Content API & Hook"
Cohesion: 0.10
Nodes (29): GET(), Props, DayReadings(), Section, sectionsOf(), cache, cacheKey(), EMPTY (+21 more)

### Community 51 - "session.ts"
Cohesion: 0.09
Nodes (38): Redis Setup - Rate Limiting and Admin Token Revocation, Admin JWT Revocation on Logout (admin_revoked:{token}), Redis key schema (ratelimit:login, ratelimit:request, admin_revoked) with INCR+EXPIRE, Upstash Redis (REST API) shared state, M-01 Rate limit keyed on spoofable X-Forwarded-For, POST(), POST(), POST() (+30 more)

### Community 52 - "db.ts"
Cohesion: 0.06
Nodes (63): Note: ha_pagato column for event registrations, event_registrations MongoDB collection, ha_pagato boolean payment field (default false), PATCH /api/admin/iscrizioni?id= payment toggle (strict boolean validation), H-02 Unescaped regex exposes other users' registrations, countIscrittiInRegistrations(), DELETE(), GET() (+55 more)

### Community 53 - "adminFetch"
Cohesion: 0.05
Nodes (65): GestioneAdminPage(), handleApproveRequest(), handleApproveSuperAdminRequest(), handleDelete(), handleRejectRequest(), handleRejectSuperAdminRequest(), handleSave(), handleToggle() (+57 more)

### Community 54 - "ICU Message Parser"
Cohesion: 0.21
Nodes (35): bump(), bumpIf(), bumpSpace(), bumpTo(), bumpUntil(), char(), clonePosition(), createLocation() (+27 more)

### Community 55 - "Calendar Home Card & Clock"
Cohesion: 0.11
Nodes (32): CalendarioHomeCard(), todayLabel(), Props, dayHref(), FesteAnno(), entryName(), KIND_STYLE, localized() (+24 more)

### Community 56 - "Coptic-Gregorian Converter UI"
Cohesion: 0.22
Nodes (20): CopticToGregorian(), DayCard(), dtf(), formatCoptic(), formatGregorian(), formatGregorianWith(), formatNumber(), formatShortGregorian() (+12 more)

### Community 57 - "Location & Sun Panel"
Cohesion: 0.09
Nodes (32): DayCardProps, applyCustom(), locate(), Props, LocationSource, PRESET_LOCATIONS, cachedValue, CalendarPrefs (+24 more)

### Community 58 - "Runtime Dependencies"
Cohesion: 0.07
Nodes (27): dependencies, agentation@^3.0.2, arctic@^3.7.0, date-fns@^4.4.0, lucide-react@^0.575.0, mongodb@^7.1.1, next@16.3.6, next-intl@^4.14.7 (+19 more)

### Community 59 - "send-email.ts"
Cohesion: 0.09
Nodes (42): BrevoSendParams, BrevoSendResult, sendViaBrevo(), getResendClient(), deliverEmail(), EmailCategory, OutgoingEmail, renderAndDeliver() (+34 more)

### Community 60 - "Mongo Client Connection"
Cohesion: 0.22
Nodes (11): closeExistingClient(), createClientConnection(), getClient(), getClientPromise(), getMongoClient(), globalForMongo, initializeClientPromise(), isConnectionFailure() (+3 more)

### Community 61 - "PWA Install & Notification UI"
Cohesion: 0.12
Nodes (21): canOfferInstall(), currentPushSubscription(), InstallAppButton(), IosInstallSteps(), NotificationPrompt(), dismiss(), enable(), pushSupported() (+13 more)

### Community 62 - "Public Events List"
Cohesion: 0.08
Nodes (15): EventiPage(), generateMetadata(), revalidate, emptyForm, EventiList(), handleSubmit(), validate(), extractSurname() (+7 more)

### Community 63 - "Redis Rate Limit & Revocation"
Cohesion: 0.17
Nodes (13): POST /api/auth/reset-password, POST(), col(), ensureIndexes(), hashToken(), isUserSessionTokenRevoked(), revokeUserSessionToken(), createIndex (+5 more)

### Community 64 - "Security/UX Audit Plan"
Cohesion: 0.13
Nodes (13): Security/UX/Graphics Audit Implementation Plan, In-Memory Rate-Limit and Token Revocation Limits (Task 5), PROJECT_CONTEXT.md Post-Audit Update (Task 15), Audit of Analogous Issues on Public APIs (Task 7), Public Sections Empty States Check (Task 10), Light UI Refinements on Public Site IT/AR (Task 12), Follow-up Prompt: Public Site Graphics Refinements, RTL via [data-locale=ar] with Hardcoded dir=ltr (+5 more)

### Community 65 - "Admin Statistics Page"
Cohesion: 0.16
Nodes (18): AdminStatistichePage(), load(), Card(), monthLabels(), ROLE_LABELS, SimpleTable(), Statistics, BarList() (+10 more)

### Community 66 - "_common.py"
Cohesion: 0.08
Nodes (4): emit(), _lines(), seq_messages(), src()

### Community 67 - "audit-log.ts"
Cohesion: 0.10
Nodes (35): Centralized admin dashboard layout guard, GET(), GET(), POST(), adminUpdate, approve(), GET(), POST() (+27 more)

### Community 68 - "Section Visibility"
Cohesion: 0.09
Nodes (34): metadata, SuperAdminPermissionsPage(), AdminSectionsPage(), metadata, GET(), GET(), PUT(), RouteParams (+26 more)

### Community 69 - "Email Verification Resend"
Cohesion: 0.36
Nodes (9): col(), consumeEmailVerificationToken(), createEmailVerificationToken(), EMAIL_VERIFICATION_HOURS, EMAIL_VERIFICATION_RESEND_SECONDS, ensureIndexes(), hashToken(), secondsUntilNextVerificationEmail() (+1 more)

### Community 70 - "Home Page & Footer"
Cohesion: 0.16
Nodes (14): HomePage(), revalidate, ManageCookiesButton(), Footer(), FooterAccordion(), HashLink(), Props, NextCelebrationCard() (+6 more)

### Community 71 - "OAuth Setup Docs"
Cohesion: 0.12
Nodes (20): Google/Facebook Login Setup Guide, Facebook Login App Setup, Google Cloud OAuth Client Setup, Semantic Design Tokens (globals.css), Design: Google and Facebook Login/Registration, Apple Sign In (Reserved, Not Implemented), arctic OAuth Library, GET /api/auth/oauth/[provider]/callback (+12 more)

### Community 72 - "MongoDB Cold Start Docs"
Cohesion: 0.18
Nodes (15): MongoDB Cold Start Fix Summary, MongoDB Atlas Network Access 0.0.0.0/0 (dynamic Vercel IPs), MongoServerSelectionError (30s server selection timeout), Vercel Serverless Cold Start, Vercel functions maxDuration 60s (src/app/api/**), MongoDB Cold Start Troubleshooting Guide, connectWithRetry (maxAttempts 3, backoffFactor 2), Connection string w=majority / retryWrites (+7 more)

### Community 73 - "README & Offline Page"
Cohesion: 0.12
Nodes (22): PWA Offline Fallback Page, Auto reload on 'online' event / Retry button, Lists service-worker cached pages (sm-pages-* caches), Locale cookie IT/AR text and dir switch, README - Chiesa Copta Ortodossa di San Marco (Milano), Admin Panel (content, registrations, statistics, activity log, roles), Bilingual Italian/Arabic site with RTL layout, Event Registrations with confirmation and reminder emails (+14 more)

### Community 74 - "complete-registration/route.ts"
Cohesion: 0.10
Nodes (30): Task 3: pending_oauth_registrations Mongo layer, generateAvailableUsername(), handlePost(), isDuplicateKeyError(), POST(), afterCallbacks, startEmailVerification, validPending (+22 more)

### Community 75 - "Avvisi Public Pages"
Cohesion: 0.22
Nodes (13): AvvisiPage(), toAvvisoViews(), AvvisiHomeSection(), AvvisoItem(), AvvisoLink(), AvvisoView, LEVEL_STYLES, readDismissed() (+5 more)

### Community 76 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 77 - "Security, Bug and Technical Issues Audit (2026-09-27)"
Cohesion: 0.07
Nodes (34): Prompt: Code Quality Assessment (P0-P3, 30-60-90 plan), Prompt: Code Quality Fix + Follow-up Analysis, Prompt: Debug Admin CRUD (step-by-step diagnosis), In-memory globalThis data store (src/lib/data/store.ts), Admin CRUD symptom-to-cause table (401/403/404/200 no effect), Prompt: Security Assessment with Secondary Analysis, Prompt: Security/Compliance Assessment (P0-P3, containment, 30-60-90), Admin Setup Guide (Supabase Auth) (+26 more)

### Community 78 - "DS Profile & PWA Previews"
Cohesion: 0.22
Nodes (17): EmailVerificationStatus Preview Card, window.ChiesaSanMarco DS bundle (_ds_bundle.js), DsPreviewProvider, EmailVerificationStatus, EmailVerificationStatusProps, InstallAppButton Preview Card, InstallAppButton, InstallAppButtonProps (+9 more)

### Community 79 - "renderRootConcurrent"
Cohesion: 0.11
Nodes (35): addFiberToLanesMap(), attachPingListener(), completeUnitOfWork(), createCapturedValueAtFiber(), createClassErrorUpdate(), enqueueCapturedUpdate(), finishQueueingConcurrentUpdates(), getSuspendedThenable() (+27 more)

### Community 80 - "vitest"
Cohesion: 0.07
Nodes (18): vitest, body, insert, call(), findUserByIdFull, secondsUntilNextVerificationEmail, startEmailVerification, validateUserSession (+10 more)

### Community 81 - "Admin Contenuti Tab"
Cohesion: 0.25
Nodes (17): ContenutiTab(), openFromList(), search(), convert(), contentKeysFor(), COPTIC_EPOCH_JDN, copticMonthLength(), copticNewYearJdn() (+9 more)

### Community 82 - "start/route.ts"
Cohesion: 0.21
Nodes (18): Task 5: OAuth flow cookies (oauth_flow, oauth_pending), resolveCallback(), errorRedirect(), GET(), handleGet(), isSupportedProvider(), hashSessionToken(), OAuthFlowPayload (+10 more)

### Community 83 - "consent.ts"
Cohesion: 0.16
Nodes (16): revalidate, ConsentGateProps, CookieBanner(), YouTubeData, YouTubeVideo, CONSENT_COOKIE, CONSENT_VERSION, ConsentChoice (+8 more)

### Community 84 - "confronta.py"
Cohesion: 0.15
Nodes (8): carica_python(), durata(), esporta_sito(), fmt_c(), fmt_rd(), main(), easter_dateutil_rd(), julian_date_of_rd()

### Community 85 - "General Component Screenshots"
Cohesion: 0.12
Nodes (16): IconaQRSection screenshot, Copia link action, /icone/[slug] icon detail route, Scarica QR download action, MobileMenuButton screenshot, Mobile top bar with serif page title, PreghieraExpand screenshot, Salmo 50 (+8 more)

### Community 86 - "re"
Cohesion: 0.15
Nodes (8): gate_of(), node_id(), describe(), nid(), nid(), summary(), guard_of(), count()

### Community 87 - "beginWork"
Cohesion: 0.08
Nodes (56): addObjectDiffToProperties(), addObjectToProperties(), addValueToProperties(), applyDerivedStateFromProps(), bailoutHooks(), bailoutOnAlreadyFinishedWork(), beginWork(), callComponentWillReceiveProps() (+48 more)

### Community 88 - "privacy/page.tsx"
Cohesion: 0.15
Nodes (16): AR_COPY, CookiePolicyPage(), generateMetadata(), IT_COPY, AR_COPY, generateMetadata(), IDS, IT_COPY (+8 more)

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
Cohesion: 0.14
Nodes (7): ProfiloPage(), closeAdminEdit(), closeEdit(), handleAdminEditSubmit(), handleEditSubmit(), translateProfileError(), LinkedAccountsSection()

### Community 93 - "Auth Provider & Minified DS"
Cohesion: 0.19
Nodes (11): AuthProvider(), clearOfflinePageCache(), DsPreviewProvider(), l(), s(), E3(), l3(), S2() (+3 more)

### Community 94 - "i18n Audit Script v2"
Cohesion: 0.21
Nodes (9): collectHardcodedStrings(), collectTranslationKeys(), flatten(), fs, getTranslatorNamespaces(), main(), path, ts (+1 more)

### Community 95 - "i18n Audit Texts Script"
Cohesion: 0.15
Nodes (11): entries, files, fs, grouped, ignores, items, path, ts (+3 more)

### Community 96 - "(main)/preghiere/page.tsx"
Cohesion: 0.18
Nodes (14): PreghierePage(), revalidate, PreghieraExpand(), Props, Preghiera, PreghiereTabs(), Props, Video (+6 more)

### Community 97 - "push-subscriptions.ts"
Cohesion: 0.06
Nodes (43): Admin content validation whitelist, Announcements (avvisi), Chiesa di San Marco website (Coptic Orthodox Church of Milan), Legacy Supabase compatibility layer (store.ts), MongoDB content layer (content.ts collections), Public read layer (db.ts, unstable_cache 60s), Web push notifications (push_subscriptions, VAPID), Push notification VAPID configuration diagnosis (+35 more)

### Community 98 - "esporta-sito.mjs"
Cohesion: 0.11
Nodes (7): from, here, last, lib, lines, [out, fromArg, toArg], to

### Community 99 - "Event Reminders Job"
Cohesion: 0.23
Nodes (12): registrationRecipient(), sendRegistrationReminder(), ReminderRunResult, runEventReminders(), claimIscrizioneReminder, getEventi, getIscrizioniWithoutReminder, releaseIscrizioneReminder (+4 more)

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
Cohesion: 0.31
Nodes (8): collectHardcodedStrings(), collectTranslationKeys(), flatten(), fs, main(), path, ts, walk()

### Community 108 - "Legacy Supabase Client"
Cohesion: 0.18
Nodes (9): @supabase/supabase-js@^2.98.0, dotenv@^17.3.1, dotenv, @supabase/supabase-js, supabase, main(), runTests(), supabase (+1 more)

### Community 109 - "ref_node_crypto"
Cohesion: 0.20
Nodes (10): arctic, buildFacebookAdapter(), buildGoogleAdapter(), callbackUrl(), getProviderAdapter(), OAuthProfile, ProviderAdapter, SUPPORTED_PROVIDERS (+2 more)

### Community 110 - "OAuth & Auth State"
Cohesion: 0.25
Nodes (7): AuthContext client auth state (guest/user/admin), oauth_flow / oauth_pending signed cookies, Google/Facebook OAuth login and registration, oauth_identities collection, OAuth account linking flow, OAuth new registration flow with quiz, pending_oauth_registrations collection (TTL 24h)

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
Cohesion: 0.19
Nodes (7): AdminEventiPage(), fetchData(), handleDelete(), handleSubmit(), slugify(), emptyForm, Evento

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

### Community 138 - "(main)/layout.tsx"
Cohesion: 0.21
Nodes (10): Prompt: Improve Navbar + Sidebar Graphics, Scroll-direction-aware fixed navbar fade (hysteresis, reduced motion), MainLayout(), EmailVerifyBanner(), OAuthNoticeBanner(), MobileDock(), getLabel(), getShortLabel() (+2 more)

### Community 139 - "Admin Audit Log Page"
Cohesion: 0.25
Nodes (7): ACTION_LABELS, ACTION_STYLES, AdminRegistroPage(), AuditEntry, emptyFilters, ENTITY_LABELS, formatDateTime()

### Community 140 - "confronto-algoritmi/calendario_copto.py"
Cohesion: 0.21
Nodes (8): easter_rd(), julian_to_rd(), rd_to_coptic(), show(), easter_rd(), julian_to_rd(), rd_to_coptic(), show()

### Community 141 - "Task 6: Provider adapters (Google, Facebook) via arctic"
Cohesion: 0.31
Nodes (10): Apple provider (reserved, not implemented), arctic (OAuth library), Facebook OAuth provider (Graph API /me), Google OAuth provider, OAuth callback URLs (/api/auth/oauth/{provider}/callback), GOOGLE_/FACEBOOK_ CLIENT_ID/SECRET env vars, PROJECT_CONTEXT.md OAuth documentation, ProviderAdapter / OAuthProfile interface (+2 more)

### Community 142 - "Email Service Setup"
Cohesion: 0.29
Nodes (10): Email Service Setup Guide (Resend + Brevo), Sender Domain DNS (SPF/DKIM/DMARC), EMAIL_FROM_AUTH Required in Production, provider_not_configured Graceful Skip, oauthError=provider_unavailable Fallback, Design: Password Reset + Email Service (Resend/Brevo), Brevo (events/communications email), Email Module src/lib/email (+2 more)

### Community 143 - "PWA Icons (Church Seal)"
Cohesion: 0.32
Nodes (8): Apple Touch Icon (church seal, 180px), Notification Badge Icon 96px (monochrome white), PWA Icon 192px (church seal), PWA Icon 512px (church seal), Seal: Diocesi Copta Ortodossa di Milano - Chiesa di San Marco l'Apostolo, St. Mark the Evangelist with Lion (engraving), PWA Maskable Icon 192px (padded seal), PWA Maskable Icon 512px (padded seal)

### Community 144 - "useSectionAccess.ts"
Cohesion: 0.38
Nodes (6): loadVisibilities(), SECTION_ACCESS_TIMEOUT_MS, useSectionAccess(), useSectionAccessResolver(), accessForRole(), viewerRole()

### Community 145 - "Vercel Config"
Cohesion: 0.25
Nodes (7): buildCommand, crons, framework, functions, src/app/api/**, headers, maxDuration

### Community 146 - "Notification Screenshots"
Cohesion: 0.29
Nodes (6): NotificationPrompt (screenshot), NotificationPrompt.prompt.md, Impostazioni notifiche settings card, PushToggle notifications-blocked state, PushToggle (screenshot), NotificationPromptProps

### Community 147 - "SidebarDock"
Cohesion: 0.39
Nodes (8): SidebarDock(), canShow(), getAccessForSection(), getLabel(), getUserRole(), handleAction(), isActive(), renderItem()

### Community 148 - "Prettier Config"
Cohesion: 0.29
Nodes (6): plugins, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 149 - "test-mongodb.js"
Cohesion: 0.25
Nodes (4): MongoDB connection test scripts (test-mongodb.js, test-mongodb-vercel.ps1), dotenv, path, testConnection()

### Community 150 - "dock-items.ts"
Cohesion: 0.50
Nodes (6): DOCK_PRIORITY, DOCK_SLOTS, dockCandidates(), pickDockItems(), ids(), RoleAccessType

### Community 151 - "Rapporto di analisi del sito San Marco {#rapporto}"
Cohesion: 0.29
Nodes (6): Cosa fare adesso? {#azioni}, Cosa ho corretto? {#corretti}, Cosa propongo, senza averlo fatto? {#proposte}, Dove sono gli altri documenti da aggiornare? {#documenti}, Il grafo Graphify coincide con il codice? {#graphify}, Rapporto di analisi del sito San Marco {#rapporto}

### Community 152 - "Message Catalog Tests"
Cohesion: 0.29
Nodes (4): arMessages, flatten(), itMessages, Tree

### Community 153 - "Admin UI Screenshots"
Cohesion: 0.33
Nodes (6): AdminToast screenshot, Success toast (Avviso pubblicato correttamente), ConfirmModal screenshot, Destructive delete confirmation (Elimina avviso), AdminGate screenshot, Admin-only access notice

### Community 154 - "Church Logo & Identity"
Cohesion: 0.70
Nodes (5): Chiesa di San Marco l'Apostolo, Diocesi Copta Ortodossa di Milano, Lion of Saint Mark (evangelist symbol), Logo Chiesa di San Marco (circular seal), Saint Mark the Evangelist (haloed, writing with quill)

### Community 155 - "LanguageSwitcher.tsx"
Cohesion: 0.48
Nodes (5): LanguageSwitcher(), handleSwitch(), Props, setLocale(), Locale

### Community 156 - "Mobile-first visual review (2026-09-28)"
Cohesion: 0.40
Nodes (5): Mobile-first visual review (2026-09-28), Privacy and Terms of Service pages (GDPR), Hardcoded dir=ltr limitation for Arabic RTL, YouTube latest-video preview fix (embeddable filter), YouTube home section redesign (click-to-load nocookie player)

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

### Community 165 - "IconaQRSection"
Cohesion: 0.29
Nodes (3): IconaQRSection(), IconaQRSection(), subscribeNoop()

### Community 169 - "chi-siamo/page.tsx"
Cohesion: 0.33
Nodes (4): AR_COPY, Copy, generateMetadata(), IT_COPY

### Community 215 - "Come far crescere il sito senza rompere nulla {#guida}"
Cohesion: 0.50
Nodes (3): Come far crescere il sito senza rompere nulla {#guida}, Cosa controllare prima di un push su main? {#controlli}, Dove si aggiunge una sezione pubblica? {#sezione}

## Ambiguous Edges - Review These
- `mongo/content.ts` → `In-memory globalThis data store (src/lib/data/store.ts)`  [AMBIGUOUS]
  .github/prompts/debug-admin-crud.prompt.md · relation: conceptually_related_to
- `Seal: Diocesi Copta Ortodossa di Milano - Chiesa di San Marco l'Apostolo` → `Notification Badge Icon 96px (monochrome white)`  [AMBIGUOUS]
  public/icons/badge-96.png · relation: conceptually_related_to

## Knowledge Gaps
- **121 isolated node(s):** `GuestGate locked overlay (blurred content + lock icon + 'Accedi o registrati' CTA)`, `BarList demographic breakdowns (age bands, language Italiano/Arabo, city of residence)`, `ColumnChart peak/last value labelling (monthly trend, liturgy time slots)`, `Concluded event shown dimmed ('concluso')`, `Paid vs unpaid stacked bar per event (Pagate / Da pagare)` (+116 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1173 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **53 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `User Registration & Admin Users`, `Admin Auth & Password Reset`, `callback/route.ts`, `oauth-identities.ts`, `Login Rate Limiting`, `export/route.ts`, `useSectionAccess.ts`, `calendario.ts`, `PWA Install Store`, `dock-items.ts`, `Admin Content API Routes`, `Message Catalog Tests`, `Liturgical Rules Resolver`, `Admin Security Architecture`, `Avvisi API & Push`, `Email & Registration Flows`, `Site Export Script`, `Mongo Content Layer`, `Lint & Dev Tooling`, `jdn.ts`, `Public UI Review & Orari`, `Prayer Requests & Event Reminders API`, `Day Content API & Hook`, `session.ts`, `db.ts`, `Calendar Home Card & Clock`, `Location & Sun Panel`, `send-email.ts`, `Mongo Client Connection`, `Redis Rate Limit & Revocation`, `audit-log.ts`, `Section Visibility`, `Email Verification Resend`, `complete-registration/route.ts`, `Admin Contenuti Tab`, `start/route.ts`, `push-subscriptions.ts`, `Event Reminders Job`, `Legacy Supabase Client`, `ref_node_crypto`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `"node_modules/react-dom/cjs/react-dom-client.development.js"()` (e.g. with `basicStateReducer()` and `defaultOnDefaultTransitionIndicator()`) actually correct?**
  _`"node_modules/react-dom/cjs/react-dom-client.development.js"()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **What connects `GuestGate locked overlay (blurred content + lock icon + 'Accedi o registrati' CTA)`, `BarList demographic breakdowns (age bands, language Italiano/Arabo, city of residence)`, `ColumnChart peak/last value labelling (monthly trend, liturgy time slots)` to the rest of the system?**
  _121 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Vendored React DOM Hooks` be split into smaller, more focused modules?**
  _Cohesion score 0.025095852213314743 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Login Rate Limiting` to `buildPageMetadata`, `User Registration & Admin Users`, `Admin Auth & Password Reset`, `react`, `callback/route.ts`, `oauth-identities.ts`, `export/route.ts`, `libreria/[slug]/page.tsx`, `App Layout & Admin Login`, `calendario.ts`, `PWA Install Store`, `Navbar.tsx`, `Admin Content API Routes`, `LanguageSwitcher.tsx`, `Admin Security Architecture`, `(dashboard)/layout.tsx`, `Avvisi API & Push`, `Email & Registration Flows`, `Mongo Content Layer`, `SidebarDock.tsx`, `Lint & Dev Tooling`, `chi-siamo/page.tsx`, `Prayer Requests & Event Reminders API`, `Day Content API & Hook`, `session.ts`, `db.ts`, `Calendar Home Card & Clock`, `Runtime Dependencies`, `Public Events List`, `Redis Rate Limit & Revocation`, `audit-log.ts`, `Section Visibility`, `Home Page & Footer`, `complete-registration/route.ts`, `Avvisi Public Pages`, `vitest`, `start/route.ts`, `consent.ts`, `privacy/page.tsx`, `QuickAccessCard.tsx`, `(main)/preghiere/page.tsx`, `push-subscriptions.ts`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `mongo/content.ts` and `In-memory globalThis data store (src/lib/data/store.ts)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `Seal: Diocesi Copta Ortodossa di Milano - Chiesa di San Marco l'Apostolo` and `Notification Badge Icon 96px (monochrome white)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._