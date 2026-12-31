# Glossary

One word for each concept. Code, docs, ADRs, commits and pull requests use the **Term**; the **Portuguese** column is for the interface and for conversation. A word in **Avoid** is not used for that concept, even as a synonym.

A new concept goes here first, before it gets a name in code.

## Customers and access

| Term | Portuguese | Meaning | Avoid | In code |
|---|---|---|---|---|
| **Organization** | Empresa | The Havn customer and the data isolation boundary (ADR-014) | company, customer, tenant | `organizations`, `org_id` |
| **Demo account** | Conta de demonstração | An organization of a visitor's own, to try Havn, with usage limits and deleted after a few days (ADR-018) | trial, sandbox | `is_demo`, `demo_limits` |
| **Unit** | Unidade | A division inside an organization, at any depth. "Branch" and "Fleet" are labels a customer gives to units, not entities | branch, fleet (as entities) | `units` |
| **Location** | Local | Where alerts come from: `vehicle`, `fixed_site` or `remote` | place, site | `locations` |
| **Point** | Ponto | One camera and the node that watches it, at a location, with its own account (ADR-005) | device, camera (for the entity) | `points` |
| **Device** | Aparelho | The computer that runs one or more nodes: a laptop, desktop, mini PC or single-board computer (ADR-025) | Raspberry Pi, Pi (as the general term), microcontroller | `hardware_model` |
| **Node** | Node | The software that watches a point's camera: the **web node** (browser) or the **Python node** | Pi node, client, agent | `node.html`, `havn_node`, `node_type` |
| **Credential** | Credencial | The code that connects one device to one point. It works once, for 24 h, and a new one disconnects the previous device (ADR-024) | password, token, key | `create_credentials`, `hv_pt_…` |
| **PIN** | PIN | Six digits that belong to one admin, asked before generating a credential (ADR-024). Operators have none | password, code | `admin_pins`, `createPin` |
| **Membership** | Vínculo | A person's role in an organization or unit, inherited below it | member | `memberships` |
| **Temporary password** | Senha provisória | The password `create_member` makes for a new operator. The admin sees it once and sends it, and the operator replaces it at the first access (ADR-015) | PIN, invitation | `temporary_passwords`, `CreatePassword` |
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
| **Case** | Caso | What an operator handles at one time: an alert, or alerts from the same location that belong together | incident, occurrence | |
| **Late alert** | Alerta atrasado | An alert that reached the server more than 5 min after its signal (ADR-016) | delayed, old | `late_alert_minutes` |
| **Pending close** | Falta encerrar | An alert whose operator called for help and left without ending it (ADR-029) | abandoned, unfinished | `pending_close` |
| **Alerts timeline** | Alertas | Every alert of the operator's units, in any state, on the monitoring center's main screen (ADR-029) | queue, history | |
| **Waiting list** | Esperando | The new alerts nobody has taken, shown while an operator handles a case (ADR-029) | timeline, inbox | |

### Situations

What happens in each situation of the monitoring center. The times are defaults that each organization can change, within the ranges in ADR-029. The ADR has the reasons; this table is the quick reference, and a new situation goes here as soon as it comes up.

| Situation | What happens | Decided in |
|---|---|---|
| A new alert arrives | Every operator of the unit sees it, until someone takes it | ADR-029 |
| Nobody takes a new alert for 3 min | The notice comes back to the front of the unit's screens, with the emergency sound | ADR-029 |
| Nobody takes it for 5 min, always after the notice to the unit | The other units of the organization are notified, with the emergency sound, and anyone in them can take it | ADR-029 |
| An operator opens a new alert | Opening takes it, and it leaves the others' waiting lists | ADR-029 |
| Two operators open it together | The first one takes it; the other sees who is handling it | ADR-029 |
| A new alert arrives during a case | It goes to the end of the waiting list, and the case on screen does not change | ADR-029 |
| The same camera sees the signal again, with the alert open | It joins the same alert, with new images, and the monitoring center is notified again | ADR-008 |
| The same camera sees the signal again, after the alert ended | It opens a new alert | ADR-008 |
| Two people signal to the same camera | One alert, with both hands marked on the images; the operator judges | ADR-008 |
| Another camera of the same location sends an alert during a case | The operator opens it, sees the images and answers whether it is the same case. It never joins by itself | ADR-029 |
| The operator answers "same case" | The two cameras share the case, and ending it ends both alerts. It can be undone | ADR-029 |
| The operator answers "another case" | The alert returns to the waiting list | ADR-029 |
| Another location sends an alert during a case | It stays visible on the waiting list, but does not open | ADR-029 |
| The person moves to another location and signals again | Two separate alerts | ADR-029 |
| Another operator is handling the alert | It shows on the timeline, but does not open | ADR-029 |
| The alert was handled or was a false alarm | It stays on the timeline, but does not open | ADR-029 |
| The operator leaves without calling for help or ending the alert | It returns to the whole unit as new, with the emergency sound and its history | ADR-029 |
| The operator calls for help and leaves without ending the alert | It becomes pending close and returns to the whole unit, with no sound | ADR-029 |
| The same camera sees the signal again, with the alert pending close | It joins the same alert, which is new again for the whole unit, with the emergency sound and its history | ADR-029 |
| The operator neither calls for help nor ends the alert within the time limit (10 min, set by each organization) | The alert leaves them and returns to the whole unit as new, with the emergency sound | ADR-029 |
| The operator called for help and the time limit passes | They keep the alert; the screen only asks whether they are still handling it | ADR-029 |
| An operator opens an alert that is pending close | They see the case, and take it only by choosing to continue | ADR-029 |
| An action cannot reach the server | The alert stays as it was, and the screen says so and offers to try again. After a call, only the record is sent again: the phone does not dial twice | ADR-029 |
| The operator signs out without connection, with an alert in hands | They stay signed in, because the alert could not return to the unit | ADR-029 |
| The operator signs out, or stays 2 min without connection | It counts as leaving: the alert returns to the whole unit | ADR-029 |
| The page of the web node is hidden (another tab, or minimized) | The detection pauses, and the monitoring center shows the camera as paused, not online | ADR-007 |
| The device is too slow to see a whole signal, for more than 10 s | The camera page says so, and the monitoring center shows the camera as paused, not online | ADR-007 |
| The detector does not load, or stops working | The camera page says so and loads it again every 10 s. Until it works, the monitoring center shows the camera as offline | ADR-007 |
| The computer of the monitoring center loses its connection | After two failed tries, the page and the tab title say that alerts do not arrive there, and every camera shows as unknown, not online. It keeps trying every 5 s | ADR-007, ADR-016 |
| A camera is turned off or loses its connection | The monitoring center shows it as offline and for how long | ADR-007 |
| A camera goes offline, pauses or becomes unknown while its alert is new or being handled | Its icon keeps showing the alert, with a small mark for the connection. The offline and paused filters find it too | ADR-007 |
| The page of the web node opens again on the same device | It returns to the same point and camera by itself, with no credential | ADR-024 |
| An admin without a PIN opens the monitoring center | They create the PIN before anything else, but alerts ring there too. While an alert is waiting or in their hands, the monitoring center opens, and the PIN is asked again afterwards | ADR-024 |
| An admin gets the PIN wrong five times in a row | No credential can be generated for 15 min; the camera stays saved and can be connected later | ADR-024 |
| An offline camera comes back while the admin types the PIN to generate a new credential | The dialog says that it is back and generates nothing, so the working device stays connected | ADR-024 |
| The same credential is entered on two devices | Only the first one to confirm the camera connects. The other learns that the credential was already used, and cannot act for the camera | ADR-024 |
| A point receives a new credential, or is disabled | The device that was connected stops watching and asks for a credential | ADR-024 |
| A replaced device still has alerts that it could not send | For 24 h it can deliver them, and nothing else. They arrive as alerts of that camera. Disabling the camera stops this at once | ADR-009, ADR-024 |
| The camera has no connection when it sees the signal | It keeps the alert and tries to send it again for up to 24 h (5 to 48 h, set by each organization) | ADR-009, ADR-016 |
| The operator wants to see the place again | They ask the camera for up to 3 extra images per alert (0 to 10, set by each organization; 0 turns requests off) | ADR-016 |
| A requested image does not arrive within 15 s | The screen says that the camera did not answer and lets the operator ask again; calling stays available | ADR-016 |
| An alert arrives late | It arrived more than 5 min after the signal: it is marked as late and plays no emergency sound on arrival. If nobody takes it, the 3 and 5 min notices do play | ADR-016, ADR-029 |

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
