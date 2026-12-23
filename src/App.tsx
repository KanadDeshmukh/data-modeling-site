import { useEffect, useState } from "react";
import { Lesson1 } from "./lesson1/Lesson1";
import { Lesson2 } from "./lesson2/Lesson2";
import { Lesson3 } from "./lesson3/Lesson3";
import { Lesson4 } from "./lesson4/Lesson4";
import { Lesson5 } from "./lesson5/Lesson5";
import { Lesson6 } from "./lesson6/Lesson6";
import { Lesson7 } from "./lesson7/Lesson7";
import { ContinuePage } from "./pages/ContinuePage";
import { Home } from "./pages/Home";
import { Practice } from "./pages/Practice";
import { ProgressPage } from "./pages/ProgressPage";
import { CHAPTERS } from "./reading/chapters";
import { ContentsPage, ReadingPage } from "./reading/ReadingPage";
import { ScenarioPage } from "./scenarios/ScenarioPage";
import { SCENARIOS } from "./scenarios/lessons";
import { PlaygroundPage } from "./sql/PlaygroundPage";
import { ReferencePage } from "./sql/ReferencePage";
import { SqlPage } from "./sql/SqlPage";
import { SQL_LESSONS } from "./sql/lessons";

const HANDMADE = [Lesson1, Lesson2, Lesson3, Lesson4, Lesson5, Lesson6, Lesson7];

/** The part of the address after "#" decides what to show, for example #lesson-3 or #sql-11. */
function pageFor(id: string) {
  if (id === "practice") return <Practice />;
  if (id === "progress") return <ProgressPage />;
  if (id.startsWith("continue=")) return <ContinuePage code={id.slice("continue=".length)} />;
  if (id === "sql") return <ReferencePage />;
  if (id === "playground" || id.startsWith("playground=")) return <PlaygroundPage code={id.slice("playground=".length)} />;
  if (id === "read") return <ContentsPage />;
  const chapter = CHAPTERS.find((c) => c.id === id);
  if (chapter) return <ReadingPage chapter={chapter} />;
  const sql = SQL_LESSONS.find((l) => l.id === id);
  if (sql) return <SqlPage lesson={sql} />;
  const scenario = SCENARIOS.find((s) => `lesson-${s.id}` === id);
  if (scenario) return <ScenarioPage lesson={scenario} />;
  const Handmade = HANDMADE.find((_, i) => `lesson-${i + 1}` === id);
  return Handmade ? <Handmade /> : <Home />;
}

export function App() {
  const [id, setId] = useState(location.hash.slice(1));
  useEffect(() => {
    const update = () => {
      setId(location.hash.slice(1));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  return <div key={id} className="screen">{pageFor(id)}</div>;
}
