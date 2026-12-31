export type CameraStatus = 'online' | 'new' | 'acknowledged'

export type Place = {
  name: string
  unit: string
  cameras: { name: string; status?: CameraStatus }[]
}

export const centerPlaces: Place[] = [
  { name: 'Ônibus 2041', unit: 'Linha 0.110', cameras: [{ name: 'Câmera dianteira' }, { name: 'Câmera traseira' }] },
  { name: 'Ônibus 2056', unit: 'Linha 0.110', cameras: [{ name: 'Câmera dianteira' }, { name: 'Câmera traseira' }] },
  {
    name: 'Terminal Central',
    unit: 'Terminais',
    cameras: [{ name: 'Plataforma 1' }, { name: 'Plataforma 2' }, { name: 'Plataforma 3' }],
  },
]

export const alertPlace = { camera: 'Câmera traseira', name: 'Ônibus 2041', unit: 'Linha 0.110', time: '15:52' }

export const pastAlerts = [
  { camera: 'Plataforma 2', place: 'Terminal Central', time: '14:47', status: 'ended' },
  { camera: 'Câmera dianteira', place: 'Ônibus 2056 · Linha 0.110', time: '13:20', status: 'dismissed' },
  { camera: 'Plataforma 3', place: 'Terminal Central', time: '11:36', status: 'ended' },
  { camera: 'Câmera traseira', place: 'Ônibus 2041 · Linha 0.110', time: '09:12', status: 'ended' },
] as const

export const cityPlaces: Place[][] = [
  [
    { name: 'Ônibus 2041', unit: 'Linha 0.110', cameras: [{ name: 'Dianteira' }, { name: 'Traseira' }] },
    { name: 'Plataforma 1', unit: 'Linha 2', cameras: [{ name: 'Entrada' }, { name: 'Escada', status: 'new' }] },
    { name: 'Loja do Centro', unit: 'Térreo', cameras: [{ name: 'Porta' }, { name: 'Caixa' }] },
    { name: 'Ônibus 3012', unit: 'Linha 0.204', cameras: [{ name: 'Dianteira' }, { name: 'Traseira' }] },
  ],
  [
    { name: 'Loja da Praça', unit: 'Piso 2', cameras: [{ name: 'Porta' }, { name: 'Provador' }] },
    { name: 'Ônibus 2056', unit: 'Linha 0.110', cameras: [{ name: 'Dianteira' }, { name: 'Traseira', status: 'acknowledged' }] },
    { name: 'Vagão 4', unit: 'Linha 2', cameras: [{ name: 'Porta 1' }, { name: 'Porta 3' }] },
    { name: 'Terminal Norte', unit: 'Terminais', cameras: [{ name: 'Plataforma 1' }, { name: 'Plataforma 2' }] },
  ],
]
