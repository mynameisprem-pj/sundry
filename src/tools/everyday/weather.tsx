"use client";

import { LocateFixed } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Actions, Button, ErrorNote, messageOf, Note, Progress, Results, TextField } from "@/components/kit";
import { describeWeather } from "@/lib/weather-codes";

interface Forecast {
  place: string;
  current: { temperature_2m: number; apparent_temperature: number; relative_humidity_2m: number; wind_speed_10m: number; weather_code: number };
  daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: (number | null)[] };
}

const get = async <T,>(url: string): Promise<T> => {
  const response = await fetch(url).catch(() => null);
  if (!response?.ok) throw new Error("The weather service did not answer. Try again in a moment.");
  return response.json() as Promise<T>;
};

export default function Weather() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState<Forecast | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load(find: () => Promise<{ place: string; latitude: number; longitude: number }>) {
    setBusy(true);
    setError("");
    try {
      const { place, latitude, longitude } = await find();
      const forecast = await get<Omit<Forecast, "place">>(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`,
      );
      setData({ ...forecast, place });
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(false);
    }
  }
  const search = (event: FormEvent) => {
    event.preventDefault();
    void load(async () => {
      const { results } = await get<{ results?: { name: string; country?: string; latitude: number; longitude: number }[] }>(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(query)}`);
      if (!results?.length) throw new Error("That place was not found. Check the spelling.");
      const [{ name, country, latitude, longitude }] = results;
      return { place: [name, country].filter(Boolean).join(", "), latitude, longitude };
    });
  };
  const locate = () =>
    load(
      () =>
        new Promise((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(
            // Two decimals is about a kilometre, which is plenty for a forecast.
            ({ coords }) => resolve({ place: "Where you are", latitude: Number(coords.latitude.toFixed(2)), longitude: Number(coords.longitude.toFixed(2)) }),
            () => reject(new Error("Your location is not available. Type a city instead.")),
          ),
        ),
    );
  return (
    <div className="stack narrow">
      <form className="row" onSubmit={search}>
        <TextField label="City" value={query} onChange={setQuery} required placeholder="Mumbai" />
        <Button type="submit" variant="primary">
          Search
        </Button>
      </form>
      <Actions>
        <Button onClick={locate}>
          <LocateFixed aria-hidden />
          Use my location
        </Button>
      </Actions>
      {busy && <Progress label="Loading" />}
      {error && <ErrorNote>{error}</ErrorNote>}
      {data && (
        <>
          <Results
            rows={[
              [`${data.place}, ${describeWeather(data.current.weather_code).toLowerCase()}`, `${Math.round(data.current.temperature_2m)}°C`, "main"],
              ["Feels like", `${Math.round(data.current.apparent_temperature)}°C`],
              ["Humidity", `${data.current.relative_humidity_2m}%`],
              ["Wind", `${Math.round(data.current.wind_speed_10m)} km/h`],
            ]}
          />
          <table>
            <thead>
              <tr>
                <th>Day</th>
                <th>Weather</th>
                <th>High</th>
                <th>Low</th>
                <th>Rain</th>
              </tr>
            </thead>
            <tbody>
              {data.daily.time.map((day, i) => (
                <tr key={day}>
                  <td>{new Date(`${day}T12:00`).toLocaleDateString(undefined, { weekday: "short" })}</td>
                  <td>{describeWeather(data.daily.weather_code[i])}</td>
                  <td>{Math.round(data.daily.temperature_2m_max[i])}°</td>
                  <td>{Math.round(data.daily.temperature_2m_min[i])}°</td>
                  <td>{data.daily.precipitation_probability_max[i] ?? 0}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <Note>
        Forecast by <a href="https://open-meteo.com/">Open-Meteo</a>.
      </Note>
    </div>
  );
}
