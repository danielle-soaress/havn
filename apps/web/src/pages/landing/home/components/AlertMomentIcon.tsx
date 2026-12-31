import {
  AmbulanceIcon,
  BellRingingIcon,
  CheckCircleIcon,
  HandFistIcon,
  HandPalmIcon,
  SecurityCameraIcon,
} from '@phosphor-icons/react'

export type AlertMoment = 'signal' | 'confirmation' | 'alert' | 'response'

const icons = {
  signal: (
    <>
      <HandPalmIcon weight="light" className="alert-hand-open" />
      <HandFistIcon weight="light" className="alert-hand-closed" />
    </>
  ),
  confirmation: (
    <>
      <span className="alert-camera">
        <SecurityCameraIcon weight="light" />
      </span>
      <span className="alert-check">
        <CheckCircleIcon weight="fill" />
      </span>
    </>
  ),
  alert: (
    <span className="alert-bell">
      <BellRingingIcon weight="light" />
    </span>
  ),
  response: (
    <span className="alert-ambulance">
      <AmbulanceIcon weight="light" />
    </span>
  ),
}

function AlertMomentIcon({ moment }: { moment: AlertMoment }) {
  return (
    <span aria-hidden className="alert-icon">
      {icons[moment]}
    </span>
  )
}

export default AlertMomentIcon
