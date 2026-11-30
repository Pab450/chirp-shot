import { Link } from "react-router";
import { FeederWindow } from "../components/FeederWindow.js";
import { REPOSITORY_URL } from "../project.js";

const steps = [
  { title: "A bird lands", text: "A motion sensor wakes the ESP32-CAM from deep sleep. The feeder sleeps the rest of the time, on a solar-charged battery." },
  { title: "Three photos", text: "The camera skips its first greenish frames, takes three photos and sends them over Wi-Fi to your server." },
  { title: "Bird or not", text: "Your server keeps the sharpest photo and runs a small detection model on its own CPU. Cats and hands stay out." },
  { title: "Posted to the group", text: "The photo goes to your WhatsApp group with the time of the visit. At most one every ten minutes, so nobody mutes the group." },
];

const contents = [
  ["ESP32-CAM camera board", "≈ 10 €"],
  ["AM312 motion sensor", "≈ 3 €"],
  ["6 V 2 W solar panel", "≈ 8 €"],
  ["TP4056 charger + MT3608 booster", "≈ 10 €"],
  ["18650 battery and holder", "≈ 11 €"],
  ["Lever connectors, silicone, silica gel", "≈ 10 €"],
  ["PETG print, at a fablab", "5–15 €"],
] as const;

const folders = [
  ["firmware", "Arduino code for the ESP32-CAM: sleep, wake, shoot, upload."],
  ["web-app", "This site and the server: photos in, detection, WhatsApp out."],
  ["3d-model", "OpenSCAD sources, printable STL files and the Blender scene."],
  ["docs", "Parts, wiring, assembly and waterproofing, step by step."],
] as const;

export function HomePage() {
  return (
    <>
      <section className="packet-front" aria-labelledby="packet-title">
        <h1 id="packet-title" className="wordmark">
          chirp&#8209;shot
        </h1>
        <div className="packet-front__body">
          <FeederWindow />
          <div className="packet-front__pitch">
            <p className="promise">A solar bird feeder that photographs its visitors and posts them to your WhatsApp group.</p>
            <p className="price-band">
              <span className="price-band__value">≈ 50 €</span>
              <span className="price-band__label">of parts, plus printing</span>
            </p>
            <nav className="doors" aria-label="Start here">
              <Link className="door door--ink" to="/guide">
                <span className="door__title">I have a feeder</span>
                <span className="door__text">Set it up in 8 easy steps · en français aussi</span>
              </Link>
              <Link className="door door--line" to="/docs">
                <span className="door__title">I want to build one</span>
                <span className="door__text">Parts, wiring, 3D files, firmware</span>
              </Link>
            </nav>
            <a className="text-link text-link--ink" href={REPOSITORY_URL}>
              Source on GitHub
            </a>
            <p className="variety">Open source · Self-hosted · 3D printed in PETG</p>
          </div>
        </div>
      </section>

      <section className="packet-back" aria-labelledby="sowing-title">
        <div className="panel panel--instructions">
          <h2 id="sowing-title" className="panel__stamp">
            How it works
          </h2>
          <ol className="steps">
            {steps.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="panel panel--contents" aria-labelledby="contents-title">
          <h2 id="contents-title" className="panel__stamp">
            Contents
          </h2>
          <table className="contents">
            <caption className="visually-hidden">Approximate cost of the parts</caption>
            <tbody>
              {contents.map(([part, price]) => (
                <tr key={part}>
                  <th scope="row">{part}</th>
                  <td>{price}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="contents__weight">Net weight ≈ 300 g · Prices from 2026, indicative only</p>
          <Link className="text-link" to="/docs/hardware">
            Full parts list with links
          </Link>
        </div>
      </section>

      <section className="repo-strip" aria-labelledby="repo-title">
        <h2 id="repo-title">Everything is in one repository</h2>
        <ul className="folders">
          {folders.map(([name, text]) => (
            <li key={name}>
              <a href={`${REPOSITORY_URL}/tree/main/${name}`}>
                <code>{name}/</code>
              </a>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
