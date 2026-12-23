import "@fontsource-variable/fredoka/index.css";
import "@fontsource/gochi-hand/latin.css";
import "@xyflow/react/dist/style.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Lesson1 } from "./lesson1/Lesson1";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Lesson1 />
  </StrictMode>,
);
