import qrcode from "qrcode-generator";
import { useRef, useState } from "react";
import { ALL_LESSONS } from "../course";
import { pack } from "../progressLink";
import { finishedLessons, forgetEverything, lastLesson } from "../storage";

/** Explains where progress lives, and gives a link to carry it to another device. */
export function ProgressPage() {
  const [finished, setFinished] = useState(finishedLessons);
  const [note, setNote] = useState("");
  const [sure, setSure] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const last = finished.length || lastLesson() ? lastLesson() : null;
  const code = pack(finished, last);
  const link = `${location.origin}${location.pathname}#continue=${code}`;

  const qr = qrcode(0, "M");
  qr.addData(link);
  qr.make();

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setNote("Copied!");
    } catch {
      field.current?.select();
      setNote("Select the link and copy it.");
    }
  }

  return (
    <div className="page small-page">
      <a className="home" href="#home">All lessons</a>
      <h1>Keep your place</h1>
      <p>
        You've finished {finished.length} of {ALL_LESSONS.length} lessons. Your place is saved in this browser by itself, so
        you can close the page and come back.
      </p>

      {code ? (
        <>
          <h2>Carry on somewhere else</h2>
          <p>Open this link on your other device, or scan the code with its camera. There's no account.</p>
          <div className="row">
            <input ref={field} readOnly value={link} aria-label="Your progress link" onFocus={(e) => e.target.select()} />
            <button className="go" onClick={copy}>Copy</button>
          </div>
          <p className="message" aria-live="polite">{note}</p>
          <div className="qr" role="img" aria-label="QR code with your progress link" dangerouslySetInnerHTML={{ __html: qr.createSvgTag({ cellSize: 5, margin: 20, scalable: true }) }} />
          <p>
            The link holds which lessons you finished and where you were. It has no name, and none of the SQL you typed. It
            doesn't update by itself, so make a new one when you've done more.
          </p>
          <p>
            Keep a link somewhere safe if you take long breaks. Safari can clear a site's saved data after seven days of use
            without a visit, and clearing your browser's data removes it too.
          </p>

          <h2>Start over</h2>
          {sure ? (
            <>
              <p>This forgets every finished lesson and all your answers in this browser. You can't undo it.</p>
              <div className="actions">
                <button
                  className="quiet"
                  onClick={() => {
                    forgetEverything();
                    setFinished([]);
                    setSure(false);
                  }}
                >
                  Yes, forget it all
                </button>
                <button className="back" onClick={() => setSure(false)}>Keep it</button>
              </div>
            </>
          ) : (
            <button className="quiet" onClick={() => setSure(true)}>Forget my progress</button>
          )}
        </>
      ) : (
        <>
          <p>Once you've started a lesson, you'll find a link here that carries your place to another device.</p>
          <a className="go" href="#lesson-1">Start lesson 1</a>
        </>
      )}
    </div>
  );
}
