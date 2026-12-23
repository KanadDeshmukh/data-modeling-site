import { useEffect, useState } from "react";
import { Lesson1 } from "./lesson1/Lesson1";
import { Lesson2 } from "./lesson2/Lesson2";
import { Lesson3 } from "./lesson3/Lesson3";
import { Lesson4 } from "./lesson4/Lesson4";
import { Lesson5 } from "./lesson5/Lesson5";
import { Lesson6 } from "./lesson6/Lesson6";
import { Lesson7 } from "./lesson7/Lesson7";
import { Home } from "./pages/Home";

// The part of the address after "#" decides what to show, for example #lesson-3.
const PAGES: Record<string, () => React.JSX.Element> = {
  "#lesson-1": Lesson1,
  "#lesson-2": Lesson2,
  "#lesson-3": Lesson3,
  "#lesson-4": Lesson4,
  "#lesson-5": Lesson5,
  "#lesson-6": Lesson6,
  "#lesson-7": Lesson7,
};

export function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const update = () => {
      setHash(location.hash);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  const Page = PAGES[hash] ?? Home;
  return <Page key={hash} />;
}
