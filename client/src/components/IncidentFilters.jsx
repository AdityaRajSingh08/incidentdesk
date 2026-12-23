import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { SEVERITIES, STATUSES, capitalize } from '../format.js';

const SEARCH_DELAY_MS = 300;

// Writes the filters to the address bar. The Incidents page reads them from there.
export function IncidentFilters() {
  const [params, setParams] = useSearchParams();
  const urlSearch = params.get('search') ?? '';
  const [search, setSearch] = useState(urlSearch);
  const lastSent = useRef(urlSearch);

  function setFilter(name, value, options) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    next.delete('page'); // a new filter starts from page 1
    setParams(next, options);
  }

  // Wait for a pause in typing before searching.
  useEffect(() => {
    const text = search.trim();
    if (text === lastSent.current) return undefined;
    const timer = setTimeout(() => {
      lastSent.current = text;
      setFilter('search', text, { replace: true });
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search, params]);

  // Follow changes made elsewhere, such as the back button.
  useEffect(() => {
    if (urlSearch !== lastSent.current) {
      lastSent.current = urlSearch;
      setSearch(urlSearch);
    }
  }, [urlSearch]);

  function clear() {
    lastSent.current = '';
    setSearch('');
    setParams({});
  }

  const status = params.get('status') ?? '';
  const severity = params.get('severity') ?? '';

  return (
    <search className="filters">
      <input
        type="search"
        aria-label="Search by title or service"
        placeholder="Search by title or service"
        maxLength={100}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <select aria-label="Status" value={status} onChange={(event) => setFilter('status', event.target.value)}>
        <option value="">Any status</option>
        {STATUSES.map((name) => <option key={name} value={name}>{capitalize(name)}</option>)}
      </select>
      <select aria-label="Severity" value={severity} onChange={(event) => setFilter('severity', event.target.value)}>
        <option value="">Any severity</option>
        {SEVERITIES.map((name) => <option key={name} value={name}>{capitalize(name)}</option>)}
      </select>
      {(search || status || severity) && (
        <button type="button" className="button-plain" onClick={clear}>Clear</button>
      )}
    </search>
  );
}
