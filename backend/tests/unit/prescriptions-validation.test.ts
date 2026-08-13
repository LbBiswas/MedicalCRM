describe("prescriptions validation", () => {
  it.todo(
    "validates prescription creation requires patient, doctor, creator, and at least one item"
  );
  it.todo("validates prescription item medicine name and positive quantity");
  it.todo("validates prescription item line numbers are unique within a prescription");
  it.todo("rejects dispensed status during Prescription Core Foundation");
  it.todo("validates cancellation requires actor and cancellation reason");
  it.todo("validates allowed status transitions for draft, active, and cancelled");
});
