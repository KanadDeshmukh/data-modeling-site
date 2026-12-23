import { Bean } from "../components/Bean";
import { ALL_LESSONS, findLesson } from "../course";
import { unpack } from "../progressLink";
import { addProgress } from "../storage";

/** Opened from a progress link. Asks before it changes anything saved in this browser. */
export function ContinuePage({ code }: { code: string }) {
  const { finished, last } = unpack(code);
  const works = finished.length > 0 || last !== null;
  return (
    <div className="page small-page">
      <Bean mood={works ? "proud" : "worried"} />
      {works ? (
        <>
          <h1>Welcome back!</h1>
          <p>
            This link holds {finished.length} finished {finished.length === 1 ? "lesson" : "lessons"} of {ALL_LESSONS.length}
            {last && <>, and you were last at <b>{findLesson(last).label}: {findLesson(last).title}</b></>}.
          </p>
          <p>Anything you've already finished in this browser stays finished.</p>
          <div className="actions">
            {/* Replacing the address keeps "back" from asking this again. */}
            <button
              className="go"
              onClick={() => {
                addProgress(finished, last);
                location.replace(`#${last ?? "home"}`);
              }}
            >
              Carry on here
            </button>
            <a href="#home">No thanks</a>
          </div>
        </>
      ) : (
        <>
          <h1>That link looks broken</h1>
          <p>Part of it may be missing. Copy it again on your other device, or start from the lessons.</p>
          <a className="go" href="#home">See all lessons</a>
        </>
      )}
    </div>
  );
}
