import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../api/client.js';
import { capitalize } from '../format.js';

const SEARCH_DELAY_MS = 200;

// A search box for everything: type to find pages, actions and incidents.
export function CommandPalette({ actions, onClose }) {
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  const [query, setQuery] = useState('');
  const [incidents, setIncidents] = useState([]);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(0);
  const text = query.trim();

  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  useEffect(() => {
    let current = true;
    setError('');
    if (!text) {
      setIncidents([]);
      return undefined;
    }
    const timer = setTimeout(() => {
      api(`/incidents?limit=5&search=${encodeURIComponent(text)}`).then(
        (data) => current && setIncidents(data.items),
        (err) => current && setError(err.message),
      );
    }, SEARCH_DELAY_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [text]);

  const options = [
    ...actions.filter((action) => action.label.toLowerCase().includes(text.toLowerCase())),
    ...incidents.map((incident) => ({
      id: incident.id,
      label: incident.title,
      hint: capitalize(incident.status),
      run: () => navigate(`/incidents/${incident.id}`),
    })),
  ];
  // The list can get shorter while an item near its end is selected.
  const index = Math.min(selected, options.length - 1);

  function choose(option) {
    dialogRef.current.close();
    option.run();
  }

  function handleKeyDown(event) {
    if (options.length === 0) return;
    if (event.key === 'ArrowDown') setSelected((index + 1) % options.length);
    else if (event.key === 'ArrowUp') setSelected((index - 1 + options.length) % options.length);
    else if (event.key === 'Enter') choose(options[index]);
    else return;
    event.preventDefault();
  }

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-label="Search and commands"
      onClose={onClose}
      // A click on the dark area around the box closes it.
      onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
    >
      <div className="palette-box">
        <input
          role="combobox"
          aria-label="Search incidents and commands"
          aria-expanded="true"
          aria-controls="palette-options"
          aria-activedescendant={options.length > 0 ? `palette-${index}` : undefined}
          placeholder="Search incidents or type a command"
          maxLength={100}
          value={query}
          onChange={(event) => { setQuery(event.target.value); setSelected(0); }}
          onKeyDown={handleKeyDown}
        />
        {error && <p className="alert" role="alert">{error}</p>}
        <ul id="palette-options" role="listbox" aria-label="Results">
          {options.map((option, position) => (
            <li
              key={option.id}
              id={`palette-${position}`}
              role="option"
              aria-selected={position === index}
              onPointerMove={() => setSelected(position)}
              onClick={() => choose(option)}
            >
              {option.label} <span className="muted">{option.hint}</span>
            </li>
          ))}
        </ul>
        {options.length === 0 && !error && <p className="muted palette-empty">Nothing found</p>}
      </div>
    </dialog>
  );
}
