import { motion } from 'motion/react';
import { spring } from './animations.js';

const SERIES = ['reported', 'resolved'];
// The dates are plain days, so they are formatted in UTC to stop them shifting.
const shortDay = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const formatDay = (date) => shortDay.format(new Date(date));

export function ActivityChart({ activity }) {
  const largest = Math.max(1, ...activity.flatMap((day) => [day.reported, day.resolved]));
  const total = (name) => activity.reduce((sum, day) => sum + day[name], 0);

  return (
    <div className="activity">
      <ul className="legend">
        {SERIES.map((name) => (
          <li key={name} className={`series-${name}`}><strong>{total(name)}</strong> {name}</li>
        ))}
      </ul>

      <div className="activity-plot" aria-hidden="true">
        <span className="activity-max">{largest}</span>
        {activity.map((day, index) => (
          <div key={day.date} className="activity-day">
            <div className="activity-bars">
              {SERIES.map((name) => (
                <motion.span
                  key={name}
                  className={`activity-bar series-${name}`}
                  initial={{ height: 0 }}
                  animate={{ height: `${(day[name] / largest) * 100}%` }}
                  transition={{ ...spring, stiffness: 120, delay: index * 0.03 }}
                />
              ))}
            </div>
            <span className="activity-date">{formatDay(day.date)}</span>
            <span className="activity-tip">
              <strong>{formatDay(day.date)}</strong>
              <span>{day.reported} reported</span>
              <span>{day.resolved} resolved</span>
            </span>
          </div>
        ))}
      </div>

      <details>
        <summary>Show as a table</summary>
        <table>
          <thead><tr><th scope="col">Day</th><th scope="col">Reported</th><th scope="col">Resolved</th></tr></thead>
          <tbody>
            {activity.map((day) => (
              <tr key={day.date}>
                <th scope="row">{formatDay(day.date)}</th><td>{day.reported}</td><td>{day.resolved}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
