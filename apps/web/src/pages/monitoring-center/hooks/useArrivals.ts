import { useState } from 'react'

export function useArrivals(ids: string[], allInView: boolean): string[] {
  const [known, setKnown] = useState({ ids, seen: ids, allInView })
  const changed = ids.join() !== known.ids.join()

  if (changed) setKnown({ ids, seen: known.allInView ? known.ids : known.seen, allInView })
  else if (allInView !== known.allInView) setKnown({ ids, seen: allInView ? ids : known.seen, allInView })

  return allInView ? [] : ids.filter((id) => !known.seen.includes(id))
}
