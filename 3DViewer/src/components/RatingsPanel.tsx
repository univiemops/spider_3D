import { ratingVariables } from '../domain/ratings'
import type { SpecimenRatings } from '../domain/ratings'
import { Panel, Status } from './ui'

export function RatingsPanel({ ratings }: { ratings?: SpecimenRatings }) {
  return (
    <Panel title="Human ratings">
      {ratings ? (
        <table className="w-full border-collapse text-xs tabular-nums">
          <thead>
            <tr className="border-b border-line bg-subtle text-left text-muted">
              <th className="py-xs pr-sm pl-md font-medium">Variable</th>
              <th className="px-sm py-xs text-right font-medium">M</th>
              <th className="py-xs pr-md pl-sm text-right font-medium">SD</th>
            </tr>
          </thead>
          <tbody>
            {ratingVariables.map(({ key, label }) => {
              const stat = ratings[key]
              return (
                <tr key={key} className="border-t border-line first:border-t-0">
                  <td className="py-xs pr-sm pl-md text-muted">{label}</td>
                  <td className="px-sm py-xs text-right font-mono text-ink">
                    {stat ? stat.mean.toFixed(2) : '—'}
                  </td>
                  <td className="py-xs pr-md pl-sm text-right font-mono text-muted">
                    {stat ? stat.sd.toFixed(2) : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      ) : (
        <Status>No human ratings available for this specimen.</Status>
      )}
    </Panel>
  )
}
