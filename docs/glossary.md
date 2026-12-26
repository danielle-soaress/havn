# Glossary

One word for each concept. Code, docs, ADRs, commits and pull requests use the **Term**; the **Portuguese** column is for the interface and for conversation. A word in **Avoid** is not used for that concept, even as a synonym.

A new concept goes here first, before it gets a name in code.

## Customers and access

| Term | Portuguese | Meaning | Avoid | In code |
|---|---|---|---|---|
| **Organization** | Empresa | The Havn customer and the data isolation boundary (ADR-014) | company, customer, tenant | `organizations`, `org_id` |
| **Unit** | Unidade | A division inside an organization, at any depth. "Branch" and "Fleet" are labels a customer gives to units, not entities | branch, fleet (as entities) | `units` |
| **Location** | Local | Where alerts come from: `vehicle`, `fixed_site` or `remote` | place, site | `locations` |
| **Point** | Ponto | One camera and the node that watches it, at a location, with its own account (ADR-005) | device, camera (for the entity) | `points` |
| **Device** | Aparelho | The computer that runs one or more nodes: a laptop, desktop, mini PC or single-board computer (ADR-025) | Raspberry Pi, Pi (as the general term), microcontroller | `hardware_model` |
| **Node** | Node | The software that watches a point's camera: the **web node** (browser) or the **Python node** | Pi node, client, agent | `node.html`, `havn_node`, `node_type` |
| **Membership** | Vínculo | A person's role in an organization or unit, inherited below it | member | `memberships` |
| **Admin** | Administrador | Handles alerts and manages operators, points, units, locations and the organization's settings | manager | `admin` |
| **Operator** | Operador | Handles alerts | agent, attendant | `operator` |
| **Super admin** | Super admin | Havn staff; approves organizations outside the app | | |
| **Monitoring center** | Central de monitoramento | The page where operators handle alerts | central (in English) | `monitoring-center.html`, `src/pages/monitoring-center/` |

## Alerts

| Term | Portuguese | Meaning | Avoid | In code |
|---|---|---|---|---|
| **Alert** | Alerta | One confirmed signal from a point, handled in the monitoring center. A repeated signal while it is open joins it (ADR-008) | incident, trigger (as a noun) | `alerts` |
| **Alert event** | Evento do alerta | One recorded step of an alert. It starts with `signal_confirmed`; each new signal while it is open adds `signal_repeated` | log, history | `alert_events` |
| **Frame** | Quadro | One image of the camera's video, kept in memory. It never leaves the point unless it becomes a snapshot | picture | `Frame`, `t_ms` |
| **Snapshot** | Imagem | A JPEG of a frame, uploaded with an alert | image, photo, picture (in code and docs) | `alert_snapshots` |
| **Burst** | Sequência de imagens | The ~5 snapshots around a confirmation (−4 to +4 s) | | |
| **Hand box** | Marcação da mão | The box around the hand that signalled, in 0–1 frame coordinates | hand position | `hand_box` |

## Detector

| Term | Portuguese | Meaning | Avoid | In code |
|---|---|---|---|---|
| **Detector** | Detector | The library: hand landmarks in, confirmations out | recognizer, model | `@havn/sfh-detector` |
| **Rules** | Regras | The detector's values: thresholds, times, presets (`gesture-rules.json`) | config, settings | `GestureRules` |
| **Preset** | Modo de confirmação | What turns signals into a confirmation, chosen per organization: **standard** (Padrão) or **repetitions** (Repetições) | policy, option, mode | `Preset`, `TrackPreset`, `confirmation_preset` |
| **Landmark** | Ponto da mão | One of the 21 points MediaPipe finds on a hand. Its position corrected for the frame's aspect ratio is a `Coord` | point (that is a surveillance point) | `Landmark`, `Coord` |
| **Hand** | Mão | One hand MediaPipe found in one frame | | `Hand` |
| **Track** | Mão rastreada | One hand followed across frames, with its own state and count | hand id | `Track`, `track_id` |
| **Hand scale** | Tamanho da mão | Distance from the wrist to the middle finger's base, the unit hands are measured in | size | `scale` |
| **Wrist** | Pulso | The base of the hand, landmark 0. Not a pose: the detector measures from it (hand scale, finger ratios) and follows hands by it (tracking) | punho (in Portuguese it means both wrist and fist) | `WRIST`, `wrist` |
| **Palm** | Palma | The inside of the hand | | `palm` |
| **Pose** | Pose | One of the two hand shapes of the signal | position, shape | `Pose` |
| **Pose 1** | Mão aberta com o polegar dobrado | Open hand, the thumb folded across the palm | | `palm_thumb_in`, `PALM_THUMB_IN` |
| **Pose 2** | Mão fechada sobre o polegar | The fingers closed over the folded thumb. In English text, "the fist" is short for it | punho | `fist_over_thumb`, `FIST_OVER_THUMB` |
| **Class** | Classe | What one hand shows in one frame: pose 1, pose 2 or `none`. For a track, also `absent` | | `HandClass`, `TrackClass` |
| **Absent** | Ausente | A track whose hand is not in the current frame | missing, lost | `'absent'` |
| **Pose run** | Sequência da pose | A stretch of frames in one pose, which may skip a few | streak | `PoseRuns` |
| **Held** | Mantida | A pose run that lasted at least `pose_min_hold_ms` | | |
| **Phase** | Fase | Where a track is in the gesture: `idle`, `open` or `closed` | state, step | `Phase` |
| **Signal** | Sinal | Pose 1 held, then pose 2 held, on the same hand. Making it again is a **repetition** | gesture (in code and data) | `onSignal` |
| **Confirmation** | Confirmação | The moment the preset is satisfied: what the detector reports, and the alert's first event | detection, trigger | `signal_confirmed` |
| **Measures** | Medidas | The numbers a hand's class comes from: the four finger ratios, how far the thumb crossed the palm and how close it is to the palm's center | metrics, features | `HandMeasures` |
| **Trace** | Rastro | What the detector saw in the last frame, for each track: class, phase, count and measures. Only for testing and calibration: it never changes a result | debug, log | `TrackTrace`, `Engine.trace()` |

**Gesture** stays only in plain prose about the movement ("the Signal for Help is a one-handed gesture") and in names that already hold it (`gesture-rules.json`, ADR-008's title). In code, data and event names, use **signal**.
