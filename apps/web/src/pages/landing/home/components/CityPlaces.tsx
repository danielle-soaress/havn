import { cityPlaces } from '../lib/places.ts'
import PlaceCard from './PlaceCard.tsx'

function CityPlaces() {
  return (
    <div className="absolute -inset-x-16 -top-20 flex -rotate-9 justify-center gap-4 md:-inset-x-10">
      {cityPlaces.map((places, column) => (
        <div key={column} className="passing-places">
          {[...places, ...places].map((place, index) => (
            <div key={index} className="pb-4">
              <PlaceCard place={place} className="w-61 py-4" />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export default CityPlaces
