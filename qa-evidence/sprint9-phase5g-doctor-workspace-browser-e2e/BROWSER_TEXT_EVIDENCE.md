# Sprint 9 Phase 5G Doctor Workspace Browser Text Evidence

Screenshot capture limitation: the in-app browser screenshot API reported a zero-width capture surface during final artifact verification. Browser navigation and visible text extraction succeeded. This file records the browser-visible states captured during the run.

## 01 Doctor Login / Dashboard

- URL: `/dashboard`
- User shown: `Doctor Visibility A`
- Sidebar shown: `Doctor Workspace`
- Restricted summaries shown:
  - `You do not have access to appointment summaries.`
  - `You do not have access to medical record summaries.`

## 02 Doctor Workspace

- URL: `/doctor`
- Heading: `Doctor Workspace`
- Welcome: `Welcome, Doctor Visibility A`
- Doctor Context: `DOC-VIS-A`
- Recent authorized patients:
  - `AniTest Patient` / `PAT20260002`
  - `Doctor Visible Patient` / `PAT-DOCVIS-A`

## 03 Doctor Appointments

- URL: `/doctor/appointments`
- Visible appointments:
  - `VIS-DOC-A-001` / `Doctor Visible Patient` / `Checked In` / `Ready to start`
  - `APT2026000002` / `AniTest Patient` / `Scheduled` / `Available after check-in`
- Doctor B appointment `VIS-DOC-B-001` was not visible.

## 04 Authorized Appointment Detail

- URL: `/doctor/appointments/VIS-DOC-A-001`
- Appointment: `VIS-DOC-A-001`
- Status: `Checked In`
- Patient: `Doctor Visible Patient`
- Patient Number: `PAT-DOCVIS-A`
- Consultation Entry: `This appointment is checked in and eligible for consultation entry.`
- Action: `Start or Resume Consultation`

## 05 Authorized Patient Detail

- URL: `/doctor/patients/PAT-DOCVIS-A`
- Patient: `Doctor Visible Patient`
- Patient Number: `PAT-DOCVIS-A`
- Status: `Active`
- Clinical History:
  - Medical Records: `1 record(s)`
  - Prescriptions: initially `0 prescription(s)`
- Deferred state shown:
  - `Laboratory and Radiology history are still deferred here: Deferred: no Doctor Portal-safe laboratory history repository path was certified for Phase 5B.`

## 06 Mandatory Empty Clinical History

- URL: `/doctor/patients/PAT20260002`
- Patient: `AniTest Patient`
- Patient Number: `PAT20260002`
- Medical Records: `0 record(s)`
- Empty record message: `No Doctor-scoped medical records are available for this patient.`
- Prescriptions: `0 prescription(s)`
- Empty prescription message: `No Doctor-scoped prescriptions are available for this patient.`

## 07 Checked-In Consultation

- URL: `/doctor/appointments/VIS-DOC-A-001/consultation`
- Patient: `Doctor Visible Patient`
- Appointment: `VIS-DOC-A-001`
- Appointment status: `Checked In`
- Consultation status after load: `Draft`
- Version after load: `Version 1`
- Prescription panel visible.

## 08 Consultation Save Draft

- Synthetic diagnosis: `Sprint 9 Phase 5G synthetic diagnosis`
- Synthetic treatment: `Sprint 9 Phase 5G synthetic treatment plan`
- Synthetic notes: `Controlled browser QA draft save for Sprint 9 Phase 5G.`
- Save result:
  - Status changed to `In Progress`
  - Version changed to `Version 2`
  - Message shown: `Draft saved from the authoritative backend response.`

## 09 Prescription Validation

- Action: clicked `Create Prescription` with empty medicine item.
- Validation shown: `Medicine name is required for item 1.`
- No successful prescription was created from the invalid submission.

## 10 Valid Prescription Created

- Synthetic medicine: `QA Test Medicine Phase5G`
- Quantity: `3`
- Dosage: `1 tablet`
- Frequency: `Once daily`
- Duration: `3 days`
- Instructions: `Synthetic E2E test data only`
- Notes: `Sprint 9 Phase 5G controlled QA`
- Backend-confirmed UI message: `Prescription RX2026000008 created for Doctor Visible Patient.`

## 11 Prescription History

- URL: `/doctor/patients/PAT-DOCVIS-A`
- After refetch:
  - Prescriptions: `1 prescription(s)`
  - Prescription Number: `RX2026000008`
  - Item: `QA Test Medicine Phase5G · 1 tablet · Once daily · 3 days · Qty 3`
  - Notes: `Sprint 9 Phase 5G controlled QA`

## 12 Unauthorized Appointment

- URL: `/doctor/appointments/VIS-DOC-B-001`
- Result:
  - `Appointment unavailable`
  - `Appointment not found`
- No Doctor B appointment data rendered.

## 13 Unauthorized Patient

- URL: `/doctor/patients/PAT-DOCVIS-B`
- Result:
  - `Patient unavailable`
  - `Doctor is not authorized for this patient`
- No Doctor B patient clinical data rendered.

## 14 Non-Checked-In Consultation Guard

- URL: `/doctor/appointments/APT2026000002/consultation`
- Result:
  - `Appointment not checked in`
  - `The consultation workspace can be opened only after the appointment is checked in.`

