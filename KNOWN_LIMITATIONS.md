# Known Limitations

## RC1 Limitations

### Unsupported Future Modules

The following modules are not part of RC1 production scope:

- Billing
- Pharmacy / Medicines
- Laboratory / Medical Tests
- ICU
- Non-ICU
- IPD
- Inventory
- Notifications

Their code may remain in the repository for future development, but they are not production-supported workflows.

### Direct URL Access To Future Routes

Unsupported future routes still exist in the frontend route table for compatibility with future work. They are hidden from the sidebar and dashboard quick actions, but direct URL navigation may still render those future module pages.

Recommended future work: add an explicit production route guard or unavailable page for unsupported modules after approval.

### Header Notifications

The header notification dropdown uses static sample notification content. The Notifications module is not implemented for RC1.

Recommended future work: hide the notification dropdown or connect it to the approved Notifications backend module when that module is implemented.

### Profile Menu Metadata

Some profile dropdown fields, such as role label, phone, department, and join date, are display placeholders derived from frontend defaults rather than a complete user profile API.

Recommended future work: align profile metadata with the IAM/user profile backend contract.

### Frontend Token Storage

The frontend stores access and refresh tokens in `localStorage`. This matches the current implementation, but browser storage is more exposed to XSS than an HttpOnly secure cookie strategy.

Recommended future work: review token storage strategy before high-risk production deployment.

### Frontend Type Debt

Some frontend files still contain broad response unwrapping and limited `any` usage. These areas passed lint/build but should be tightened in a future DTO hardening sprint.

### Backend README Staleness

The backend README still contains Sprint 2-era wording even though backend modules through Sprint 3B are implemented.

Recommended future work: update backend module summary documentation before final production release.

