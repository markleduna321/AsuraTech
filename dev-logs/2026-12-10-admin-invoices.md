# Admin Invoices

### Phase 1: Admin invoice page with saved history and branded HTML email

- **Timestamp:** 2026-12-10
- **Mode:** Edit access yes · Terminal yes
- **Persona(s) Active:** ⚙️ Backend + 🖥️ Frontend + 🎨 UI/UX
- **Files Modified/Created:**
  - `database/migrations/2026_12_10_120000_add_is_admin_to_users_table.php` — Admin flag (default false, not mass assignable)
  - `database/migrations/2026_12_10_120100_create_invoices_table.php` — Invoices with JSON line items stored in centavos
  - `app/Models/Invoice.php`, `app/Models/User.php` — Invoice model; `is_admin` boolean cast
  - `app/Policies/InvoicePolicy.php` — Designated admins only
  - `app/Http/Requests/StoreInvoiceRequest.php`, `UpdateInvoiceRequest.php` — Validation (2-decimal amounts, total > 0)
  - `app/Http/Resources/InvoiceResource.php` — JSON shape
  - `app/Services/InvoiceService.php` — Server-side totals, draft edits, atomic send claim, failure recording
  - `app/Http/Controllers/Api/InvoiceController.php` — index/show/store/update/send
  - `app/Mail/InvoiceMail.php`, `resources/views/emails/invoice.blade.php` — Table-based HTML email, CID-embedded logo
  - `config/invoices.php` — Sender name and the four settlement methods (GCash, Maya, BDO, UnionBank)
  - `routes/api.php`, `routes/web.php` — `/api/invoices*` and `/admin/invoices`
  - `routes/console.php` — `php artisan user:make-admin {email} [--revoke]`
  - `database/factories/UserFactory.php` — `admin()` state
  - `resources/js/features/invoice/invoiceApi.js`, `invoiceMath.js`; `resources/js/store/index.js` — RTK Query slice registered
  - `resources/js/pages/invoices/admin/page.jsx` + `_sections/` (InvoiceEditor, InvoicePreview, InvoiceHistory, SendConfirmModal)
  - `resources/js/pages/certificates/admin/page.jsx` — "Invoices" header link for admins
  - `tests/Feature/InvoiceTest.php` — 8 focused tests
- **Issues Encountered:** Policy returned `null` for freshly created users without the `is_admin` attribute loaded (500 instead of 403).
- **Resolution:** Policy uses strict `=== true` comparison.
- **QA Checklist Result:** ✅ Full suite 52/52 passing; Vite build compiles; rendered email visually checked. Browser-level checks of the admin page (focus trap, responsive layout) — code-level ✅, requires browser verification.
- **Next Steps:** Run `php artisan migrate`, grant admin with `php artisan user:make-admin you@example.com`, rebuild assets.
