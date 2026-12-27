# ADR-029: Who receives an alert

- **Status:** Accepted
- **Date:** 2026-12-26
- **Decided by:** Dani
- **Complements:** ADR-006 (alerts in real time) and ADR-016 (alert flow)

## Context

A monitoring center can have many operators at once. A new alert must reach someone fast, but if it stays on every screen after someone has taken it, the others waste time on work that is already being done.

- **Unit:** a branch, garage or region of the organization (ADR-014). Each operator sees only the alerts of their units.
- **Taking an alert:** opening it to handle it, which changes its status from `new` to `acknowledged` (ADR-016).

## Options considered

- **A) Every operator of the unit sees it:** nobody has to be available for the alert to be seen, but it plays on several screens until someone takes it.
- **B) One operator at a time:** the alert goes to a free operator and, with no answer, moves on to the others. Less repetition, but more work to build, and it can delay help if that person is away from the desk.

## Decision

**A.** A new alert appears for every operator of its unit. When someone takes it, it leaves the waiting list of all the others.

- **Order of the waiting list,** shown while an operator is handling an alert: whoever has waited longest comes first, and a new alert goes to the end.
- **The Alerts column on the main screen is a timeline, not a queue:** it shows every alert of the operator's units, in any state (new, being handled, pending close, handled or false alarm), by time of arrival.
- **What opens from the timeline:** a new alert or one that is pending close opens for anyone in the unit. An alert being handled is private to the operator who took it. Handled alerts and false alarms stay in the timeline but do not open.
- **Opening a new alert takes it.** This keeps operators from browsing alerts out of curiosity.
- **While handling an alert, an operator opens only alerts from the same location,** to check whether they belong to the same case. Alerts from other locations stay visible on the waiting list, but do not open.
- **Another camera of the same location never joins a case by itself,** even seconds later. The operator sees the images and answers whether it is the same case. "Same case" joins the two, and ending the case ends both alerts. "Another case" returns the alert to the waiting list.
- **Opening one that is pending close only shows the case.** The operator takes it by choosing to continue handling it.
- **Alert left without being ended:** if the operator who took it leaves, it returns to the whole unit and keeps its place in the timeline. How it returns depends on whether help was called:
  - **Nobody called for help:** it is `new` again and plays the emergency sound, with its history kept.
  - **Someone already called:** it becomes **pending close**, with no sound, until someone ends it.
- **A new signal from the same camera while the alert is pending close** makes it `new` again, with the emergency sound for the whole unit and its history kept. It can be a new request for help, and nobody would be watching a silent alert.
- **What counts as leaving:** signing out, at once, or **2 min** without connection, which includes closing the page. Going back to the monitoring center, changing tabs or reloading the page does not count.
- **Time limit to resolve:** an operator who confirms nothing within **10 min** of taking an alert loses it, and it returns to the whole unit, with sound, so someone else can take it. Each organization can change the limit.
- **Confirming is calling for help or ending the alert.** An operator who called 190, 192 or 193 keeps the alert, even past the limit; from then on, the screen only asks whether they are still handling it.
- **When nobody takes a new alert,** it reaches more people in steps:
  - **After 3 min:** the notice comes back to the front of the unit's screens, saying that nobody has answered.
  - **After 5 min:** the other units of the organization are notified too, and anyone in them can take it.
  - Both steps play the emergency sound, **also for a late alert**, which arrives with no sound (ADR-016). The time counts from when the alert reached the server.
- **Every time limit here is a default** that each organization can change, like the 5 min that mark an alert as late (`late_alert_minutes`, ADR-016). The range keeps a typing mistake from leaving a victim waiting for hours:

| Time | Default | Range |
|---|---|---|
| Notify the unit again | 3 min | 1 to 10 min |
| Notify the other units | 5 min | 2 to 15 min |
| Resolve the alert | 10 min | 2 to 30 min |
| Return the alert when its operator loses the connection | 2 min | 1 to 10 min |
| Mark as late | 5 min | 1 to 30 min |

- **The other units are always notified after the unit itself,** which gets the first chance to answer. Settings does not save the two times in another order, or equal.

## Consequences

- **Only one operator takes each alert.** `acknowledged` must be checked on the server, in a single step: if two people click together, the first keeps the alert and the other sees who is already handling it.
- The other screens learn about it through the status change that ADR-006 already sends.
- **The server enforces who opens what:** the images of an alert being handled go only to its operator, and an operator with an open case gets images only from the same location. Hiding them on the screen is not enough.
- A case that moves from one location to another (someone leaves the bus and enters the terminal) is handled as two separate alerts.
- **Each camera keeps its own alert,** with its own images and history, even when they share a case. The operator can undo the join.
- Asking costs the operator one more answer, but joining by mistake could hide a second victim inside the first one's case.
- An alert nobody takes stays on the waiting list until someone does. The steps only add people; they never remove the alert from the unit.
- **After the second step, operators of other units can see the images.** Leaving a victim with no answer is worse, and every view is recorded.
- In an organization with a single unit, the second step reaches nobody new. With the monitoring center closed, no step reaches anyone (ADR-006).
- How much alerts repeat depends on how the organization splits its units: with 100 operators in a single unit, a new alert plays on 100 screens.
- An alert can go from `acknowledged` back to `new`, which ADR-016 did not have. Its history keeps who took it before.
- **Pending close is not a new alert:** it plays no emergency sound, and it keeps its history and the name of who took it first.
- `pending close` is one more state between `acknowledged` and `ended` or `dismissed` (ADR-016). Whoever takes it brings it back to `acknowledged`.
- **Later:** B, if monitoring centers of that size appear.
- Only calls made through the screen's buttons count (`police_called`, ADR-016): the system does not know about a call made from another phone.
- The limits are columns of `organization_settings` (ADR-014), and the server applies them: the operator's screen may be frozen or offline. A scheduled job in the database checks them every 30 s, so a step can happen up to 30 s late.
- **Database** ([diagram](../diagrams/banco/banco.html)), with no new table:
  - **`organization_settings`:** `alert_repeat_minutes` (3), `alert_escalate_minutes` (5), `alert_resolve_minutes` (10) and `operator_offline_minutes` (2). A `CHECK` keeps each range, and another keeps `alert_escalate_minutes` above `alert_repeat_minutes`.
  - **`alerts`, who has it:** `assigned_to`, `assigned_at`, `operator_seen_at` (last sign of connection), `help_called_at` and `confirmed_at` (last time the operator called for help or said they are still handling it).
  - **`alerts`, how long it waits:** `waiting_since`, `unit_notified_at` and `org_notified_at`. They restart when the alert returns to the unit as `new`.
  - **`alerts.case_id`:** alerts with the same value belong to the same case.
  - **`alerts.status`** also accepts `pending_close`.
  - **`alert_events`** also records when an alert returns to the unit, when each notice goes out, and when two alerts are joined or split.
