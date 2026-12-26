"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { Button, NumberField, Results, SelectField, Split } from "@/components/kit";
import { useStored } from "@/lib/storage";

interface Course {
  id: number;
  grade: number;
  credits: number;
}
const START: Course[] = [
  { id: 1, grade: 8, credits: 4 },
  { id: 2, grade: 9, credits: 3 },
  { id: 3, grade: 7, credits: 3 },
];

export default function GpaCalculator() {
  const [courses, setCourses] = useStored("gpa", START);
  const [scale, setScale] = useState<"10" | "4">("10");
  const valid = courses.filter(({ grade, credits }) => grade >= 0 && credits > 0);
  const credits = valid.reduce((sum, course) => sum + course.credits, 0);
  const gpa = credits ? valid.reduce((sum, course) => sum + course.grade * course.credits, 0) / credits : 0;
  const edit = (id: number, change: Partial<Course>) => setCourses(courses.map((course) => (course.id === id ? { ...course, ...change } : course)));
  return (
    <Split>
      <div className="stack">
        <SelectField label="Grades are out of" value={scale} onChange={setScale} choices={{ "10": "10", "4": "4" }} />
        {courses.map((course, index) => (
          <div key={course.id} className="row">
            <NumberField label={`Course ${index + 1} grade`} value={course.grade ?? NaN} min={0} max={Number(scale)} onChange={(grade) => edit(course.id, { grade })} />
            <NumberField label="Credits" value={course.credits ?? NaN} min={0} onChange={(value) => edit(course.id, { credits: value })} />
            <button type="button" className="icon-button" aria-label={`Remove course ${index + 1}`} onClick={() => setCourses(courses.filter(({ id }) => id !== course.id))}>
              <X aria-hidden />
            </button>
          </div>
        ))}
        <Button onClick={() => setCourses([...courses, { id: Math.max(0, ...courses.map(({ id }) => id)) + 1, grade: Number(scale), credits: 3 }])}>
          <Plus aria-hidden />
          Add a course
        </Button>
      </div>
      <Results
        rows={[
          ["Grade average", gpa.toFixed(2), "main"],
          ["Credits", credits],
          ["As a percentage", scale === "10" ? `${(gpa * 9.5).toFixed(1)}% (× 9.5, CBSE rule)` : `${((gpa / 4) * 100).toFixed(1)}%`],
        ]}
      />
    </Split>
  );
}
