"use client";

import { Button, TextField } from "@/components/kit";
import { useStored } from "@/lib/storage";

const START = [
  { name: "Home", score: 0 },
  { name: "Away", score: 0 },
];

export default function Scoreboard() {
  const [teams, setTeams] = useStored("scores", START);
  const edit = (index: number, change: Partial<(typeof START)[0]>) => setTeams(teams.map((team, i) => (i === index ? { ...team, ...change } : team)));
  return (
    <div className="stack">
      <div className="scores">
        {teams.map((team, i) => (
          <div key={i} className="stack">
            <TextField label={`Team ${i + 1}`} value={team.name} onChange={(name) => edit(i, { name })} />
            <p className="big-number" aria-live="polite">
              {team.score}
            </p>
            <div className="row">
              <Button style={{ flex: 1 }} disabled={!team.score} onClick={() => edit(i, { score: team.score - 1 })} aria-label={`Take one from ${team.name}`}>
                −1
              </Button>
              <Button style={{ flex: 2 }} variant="primary" onClick={() => edit(i, { score: team.score + 1 })} aria-label={`Add one to ${team.name}`}>
                +1
              </Button>
            </div>
          </div>
        ))}
      </div>
      <div className="actions">
        <Button disabled={teams.length >= 8} onClick={() => setTeams([...teams, { name: `Team ${teams.length + 1}`, score: 0 }])}>
          Add a team
        </Button>
        <Button disabled={teams.length <= 1} onClick={() => setTeams(teams.slice(0, -1))}>
          Remove the last team
        </Button>
        <Button onClick={() => setTeams(teams.map((team) => ({ ...team, score: 0 })))}>Reset scores</Button>
      </div>
    </div>
  );
}
