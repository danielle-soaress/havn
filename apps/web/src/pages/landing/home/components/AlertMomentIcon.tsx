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
      <SecurityCameraIcon weight="light" className="alert-camera" />
      <CheckCircleIcon weight="fill" className="alert-check" />
    </>
  ),
  alert: <BellRingingIcon weight="light" className="alert-bell" />,
  response: <AmbulanceIcon weight="light" className="alert-ambulance" />,
}

function AlertMomentIcon({ moment }: { moment: AlertMoment }) {
  return (
    <span aria-hidden className="alert-icon">
      {icons[moment]}
    </span>
  )
}

export default AlertMomentIcon
