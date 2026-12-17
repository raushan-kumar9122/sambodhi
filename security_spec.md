# Sambodhi Retreat CMS — Security Specification (Phase 0)

## 1. Core Data Invariants
1. **Strict Zero-Trust Default**: All unmatched paths are denied (`allow read, write: if false`).
2. **Verified Identity**: All authenticated administrative access requires `request.auth != null && request.auth.token.email_verified == true`.
3. **No Self-Assigned Roles**: Users cannot self-assign `SUPER_ADMIN` or elevated roles. Only the bootstrapped Super Admin (`roadydigital@gmail.com` with `email_verified == true`) or an active `SUPER_ADMIN` in `adminUsers` can create/modify staff accounts or invitations. Invited staff can only activate their own `adminUsers/{uid}` profile matching an active `adminInvites/{inviteId}` document.
4. **Public vs. Draft Isolation**: Public visitors can read only `status == 'published'` (or `status == 'approved'` for testimonials, `visibility == 'published'` for settings, `visibility == 'public'` for mediaAssets). All drafts, archived items, staff accounts, invites, activity logs, and booking enquiries are strictly inaccessible to the public.
5. **Booking Enquiry PII Isolation**: Public visitors can only `create` a `bookingEnquiries` document with `status == 'new'`, empty `internalNotes`, valid field sizes, and `createdAt == request.time`. Reading, listing, updating, or deleting enquiries is strictly restricted to active staff with booking privileges (`SUPER_ADMIN`, `ADMIN`, `BOOKING_MANAGER`, or `permissions.bookings == true`).
6. **Terminal State Locking**: Once a `bookingEnquiries` document reaches `status == 'archived'`, non-admin staff cannot mutate it; only `SUPER_ADMIN` or `ADMIN` can override.
7. **Immutable Audit Trail & Page Revisions**: `activityLogs` are strictly append-only (`update` and `delete` forbidden for all roles) and require `actorUid == request.auth.uid` and `createdAt == request.time`. `cmsPages/{pageId}/revisions/{revisionId}` enforces the Master Gate (`exists()` on parent page) and forbids `update`.
8. **Temporal & Key Integrity**: Every `create` validates `hasAll` + `hasOnly`, string/list size limits, `isValidId()` on path variables, and `createdAt == request.time` / `updatedAt == request.time`. Every `update` validates `isValid[Entity](incoming())`, `incoming().createdAt == existing().createdAt`, `incoming().updatedAt == request.time`, and `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Privilege Escalation**: Authenticated non-admin creates `/adminUsers/{uid}` with `role: "SUPER_ADMIN"`.
2. **Unverified Admin Email Spoof**: User with `email: "roadydigital@gmail.com"` and `email_verified: false` reads `/bookingEnquiries`.
3. **Public PII Scraping**: Anonymous user executes `list` or `get` on `/bookingEnquiries`.
4. **Draft Leak**: Anonymous user reads `/cmsPages/home-draft` where `status: "draft"` or `/cmsSettings/theme_draft` where `visibility: "draft"`.
5. **Booking Status Injection**: Anonymous user creates `/bookingEnquiries/e1` with `status: "confirmed"` or non-empty `internalNotes`.
6. **Shadow Field Injection**: Staff updates `/accommodations/tree-cottages` with extra key `isAdminOverride: true`.
7. **Timestamp Forgery**: Staff creates `/cmsPages/about` with backdated client `createdAt` (`!= request.time`).
8. **Audit Log Tampering**: Super Admin attempts to `update` or `delete` `/activityLogs/log1`.
9. **ID Poisoning**: Attacker writes `/bookingEnquiries/../../invalid$id` or 200-char ID.
10. **Value Poisoning**: Booking Manager updates `/bookingEnquiries/e1` setting `internalNotes` to a 5,000-character string or numeric type.
11. **Terminal State Bypass**: Booking Manager tries to mutate an `archived` booking enquiry back to `confirmed`.
12. **Orphaned Page Revision**: Editor attempts to create `/cmsPages/nonexistent-page/revisions/rev1`.
