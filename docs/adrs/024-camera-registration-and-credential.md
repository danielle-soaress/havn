# ADR-024: Camera registration and credential

- **Status:** Accepted
- **Date:** 2026-12-26
- **Decided by:** Dani
- **Complements:** ADR-005 (how a point gets its account onto the device) and ADR-016 (one exception to "no image leaves without an alert")

## Context

ADR-005 gives each point its own account, but not how the device receives it. A camera (point) runs on a Raspberry Pi, set up in the terminal, or on a computer with the camera page open. If an admin account is stolen, an attacker could shut cameras down in silence, or connect their own device in place of a real one: the monitoring center would show "online" while real signals never arrive.

- **Credential:** the code an admin generates for one camera, entered once on the device.
- **PIN:** six digits that belong to one admin, separate from the account password.
- **Test image:** one picture from the camera, used only during setup to check its position. A Raspberry Pi set up in the terminal has no screen to show it.

## Options considered

- **A) Everything from the web, including the connection to the cameras:** practical, but the web would hold the way into every camera, so one breach opens them all.
- **B) Everything on the device, including removal:** no camera changes without someone there, but a stolen or broken device could never be cut off, and nothing proves the organization authorized a new one.
- **C) The web organizes and authorizes, the device connects:** adding a camera needs both an admin and someone at the device.
- **D) The device shows a code and the admin approves it on the web:** as safe as C, but needs new screens on both sides before the deadline.

## Decision

**C.**

| Where | What happens there |
|---|---|
| **Web** (`admin` only) | Create units, locations and cameras; generate the credential; disable a camera |
| **Device** | Enter the credential; choose the physical camera and keep its address and password |

- **The web never connects to a camera.** The device always starts the connection, and the camera's address and password never leave it.
- **The credential is a single-use invitation:** it works for one device and expires after 24 hours. On first use, the device receives its own session (ADR-005), and the credential stops working.
- **The credential is handled like an API key:** the screen never shows it whole, only its prefix and last four characters, and it leaves only through the copy button. Once the dialog closes, it cannot be copied again.
- **The same credential** works in the Raspberry Pi terminal and on the camera page.
- **Generating a credential and disabling a camera ask for the admin's PIN** and record who did it and when. Each admin has their own PIN; operators have none. The PIN is a first step: two-step verification and other confirmations come later.
- **A camera is never deleted, only disabled.** Its alerts stay. Using it again requires a new credential, entered on the device.
- **A replaced device is visible:** the camera shows when it was replaced and by whom.
- **A replaced device still delivers the alerts it kept:** for 24 hours it can send the alerts it could not send without internet (ADR-009), and nothing else. It stops watching as soon as it learns that it was replaced. Disabling the camera ends this at once.
- **With an open alert,** a camera cannot be disabled or get a new credential.

**Test image, only during setup:**

- **Device with a screen:** the person checks the live image there, and it never leaves the device. The web only shows the camera as connected.
- **Raspberry Pi without a screen:** the device sends a test image to the admin's connection step on the web. Until it is confirmed, the admin can ask for a new one to adjust the position.
- **Once confirmed,** the image disappears, is not stored, and the web cannot ask for another.
- **Without confirmation,** the test stops working 30 minutes after the device connects. After that, only someone at the device can start a new test.

## Consequences

- These rules must hold in Supabase (server-side functions and RLS), not only on the screen. Until the integration, the screens only simulate them.
- The database stores only hashes of the credential and of the PIN. The PIN is checked on the server, with a limit on wrong attempts.
- The credential never goes into a URL, a log or browser storage. On the Raspberry Pi, the program asks for it with hidden input, never as a command argument, which would stay in the terminal history.
- Resetting a PIN needs more than being logged in; otherwise a stolen session could just create a new one.
- After a new credential, the previous device no longer counts as the camera, so the camera stays offline until someone enters the credential.
- **Accepted risk:** a stolen device can also send false alerts during those 24 hours. Disabling the camera stops it, but only after its open alerts are closed. Losing a call for help would be worse.
- The records of who disabled a camera or replaced its device cannot wait for the general audit log, which ADR-018 leaves for after the MVP.
- **Remaining risk:** whoever has an admin's account **and** PIN can still do all of this. The rules make it visible, not impossible.
- **After the competition:** two-step verification for admins, and a notice to the other admins when a camera is disabled or its device is replaced.
- The confirmation and the 30 minutes are checked on the server and on the device; otherwise a changed web page could keep asking for images.
- The test image never enters `alert_snapshots`. How it reaches the web without being stored is defined in the integration.
- The test image shows the camera's position, not that the signal is recognized.
- This brings forward the pairing codes that ADR-015 left for later.
- **Still open:** the credential format, and where an admin creates and resets the PIN.
