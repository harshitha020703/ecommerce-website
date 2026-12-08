# Security Specification — BHAGAWAN DRESSES Inventory Admin

## 1. Data Invariants
1. **Product Catalog (`products/{productId}`)**:
   - `productId` must match `^[a-zA-Z0-9_\-]+$` (length `<= 64`).
   - Public shoppers (`unauthenticated` or any signed-in user) may `get` and `list` `/products` up to client pagination limits (`100`).
   - Only verified shop admins (`email_verified == true` and either the bootstrapped owner email or a matching entry in `/staff_emails/{sanitizedEmail}`) may `create`, `update`, or `delete` products.
   - `updatedAt` must equal `request.time` (server timestamp); `createdAt` is immutable after creation.
   - `price` must be `> 0 && <= 250000`; `stockCount` must be `>= 0 && <= 10000`.
   - `primaryImage` (if present) must be `<= 350000` bytes so documents stay safely under Firestore's 1 MiB cap.
   - Shadow fields outside the blueprint schema are rejected via `keys().hasAll(...)` and `keys().hasOnly(...)`.
2. **Staff Allowlist (`staff_emails/{staffKey}`)**:
   - Strictly isolated from public reads (`allow get`: only self-check for verified signed-in staff or owner; `allow list`: owner-only).
   - Only the bootstrapped store owner (`bhagawandresses5@gmail.com` with `email_verified == true`) may `create` or `delete` staff access entries.
   - `staffKey` must equal `email.lower().replace('[^a-z0-9]', '_')` so spoofed keys cannot grant unauthorized access.
3. **Default Deny**:
   - All other paths (`/{document=**}`) deny `read` and `write`.

## 2. Dirty Dozen Attack Payloads (All Expected: `PERMISSION_DENIED`)
1. Unauthenticated `create` on `/products/bd-hack-1`.
2. Signed-in non-admin shopper (`shopper@gmail.com`) `create` on `/products/bd-hack-2`.
3. Signed-in user with unverified email (`email_verified: false`) matching admin email attempting `update`.
4. Admin sending a shadow/ghost field (`isVerified: true`) on `/products` `create` or `update`.
5. Negative price injection (`price: -500`) by client.
6. Oversized image blob (`primaryImage` > 350 KB) attempting resource exhaustion.
7. Oversized `productId` (`> 128` chars) or invalid symbols (`../bad`).
8. Invalid `categorySlug` (`"electronics"`) outside `['men', 'women', 'kids']`.
9. Client forging `updatedAt` timestamp instead of `request.time`.
10. Non-owner staff trying to `create` or `delete` `/staff_emails/attacker_gmail_com` to escalate another account.
11. Unauthenticated or non-admin shopper attempting `get` or `list` on `/staff_emails` (PII scrape).
12. `update` mutating immutable `id` or `createdAt` fields on `/products/{productId}`.
