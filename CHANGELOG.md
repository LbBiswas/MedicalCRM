# Changelog

All notable project changes are documented here.

## RC1 - 2026-07-20

### Added

- RC1 deployment guidance.
- RC1 release notes.
- Known limitations document.
- Production readiness checklist documentation.

### Changed

- Frontend production pages are lazy-loaded at route level.
- Vite production build uses safe manual chunk splitting.
- Supported dashboard data is loaded from backend-backed module APIs.
- Supported navigation is limited to production-ready modules.

### Fixed

- React hook dependency warnings in appointment, department, and patient forms/pages.
- Large frontend bundle warning by splitting route and vendor chunks.

### Validated

- Authentication
- Dashboard
- Patients
- Patient Details
- Doctors
- Departments
- Appointments
- Medical Records
- Logout
- Lazy-loaded route navigation

### Known Limitations

See `KNOWN_LIMITATIONS.md`.

