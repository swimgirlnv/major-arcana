import { useEffect, useState } from 'react';
import type { BirthPlace } from '../../profile';

// City, region, country, latitude, longitude, time zone. Biggest cities first.
// Made from the city-timezones package (MIT).
type City = [string, string, string, number, number, string];

const MAX_MATCHES = 6;

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const label = ([city, region, country]: City) => (
  [city, region, country].filter((part, i, parts) => part && part !== parts[i - 1]).join(', ')
);

function findCities(cities: { city: City; text: string }[], search: string): { city: City; text: string }[] {
  const words = plain(search).split(/[\s,]+/).filter(Boolean);
  if (words.length === 0) return [];
  const matches = cities.filter(({ text }) => words.every((word) => text.includes(` ${word}`)));
  // The list spells regions out, so "Las Vegas, NV" matches on the city alone.
  const comma = search.lastIndexOf(',');
  if (matches.length === 0 && comma > 0) return findCities(cities, search.slice(0, comma));
  // A city called Paris comes before one in a region called Paris.
  const starts = matches.filter(({ text }) => text.startsWith(` ${words[0]}`));
  return [...new Set([...starts, ...matches])].slice(0, MAX_MATCHES);
}

type Props = { place: BirthPlace | null; onChange: (place: BirthPlace | null) => void };

function PlaceField({ place, onChange }: Props) {
  const [search, setSearch] = useState(place?.name ?? '');
  const [cities, setCities] = useState<{ city: City; text: string }[]>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch('/cities.json')
      .then((response) => {
        if (!response.ok) throw new Error(`Cities: ${response.status}`);
        return response.json();
      })
      .then((list: City[]) => setCities(
        list.map((city) => ({ city, text: ` ${plain(label(city)).replace(/[\s,]+/g, ' ')}` })),
      ))
      .catch((error) => {
        console.error(error);
        setFailed(true);
      });
  }, []);

  const matches = place || !cities ? [] : findCities(cities, search);

  return (
    <div className="stars-field">
      <label htmlFor="birth-place">Birthplace <span>(optional)</span></label>
      <input
        id="birth-place"
        value={search}
        autoComplete="off"
        placeholder="Start typing a city"
        aria-describedby="birth-place-help"
        onChange={(event) => {
          setSearch(event.target.value);
          onChange(null);
        }}
      />
      {matches.length > 0 && (
        <ul className="place-matches" aria-label="Matching cities">
          {matches.map(({ city }) => (
            <li key={label(city)}>
              <button
                type="button"
                onClick={() => {
                  setSearch(label(city));
                  onChange({ name: label(city), lat: city[3], lng: city[4], timeZone: city[5] });
                }}
              >
                {label(city)}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p id="birth-place-help" aria-live="polite">
        {failed && "The city list didn't load. Reload the page to try again."}
        {!failed && (search.trim() && !place && cities && matches.length === 0
          ? 'No city found. Try the nearest bigger one.'
          : 'Pick a city from the list. The nearest big one is fine.')}
      </p>
    </div>
  );
}

export default PlaceField;
