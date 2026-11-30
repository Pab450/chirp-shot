// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useStepInView } from "../../src/client/guide/useStepInView.js";

const ids = ["one", "two", "three"];

function Probe() {
  return <output>{useStepInView(ids, 0)}</output>;
}

function placeSections(tops: number[]) {
  document.body.innerHTML = "";
  ids.forEach((id, index) => {
    const section = document.createElement("section");
    section.id = id;
    section.getBoundingClientRect = () => ({ top: tops[index] ?? 0 }) as DOMRect;
    document.body.append(section);
  });
}

afterEach(() => {
  cleanup();
});

describe("useStepInView", () => {
  it("follows the last step whose top passed 40% of the screen", () => {
    window.innerHeight = 1000;
    placeSections([0, 900, 1800]);
    const { container } = render(<Probe />);
    document.body.append(container);
    expect(container.textContent).toBe("0");

    placeSections([-900, 300, 1100]);
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(container.textContent).toBe("1");

    placeSections([-1900, -700, 100]);
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(container.textContent).toBe("2");
  });

  it("stays on the first step when no section has reached the line", () => {
    window.innerHeight = 1000;
    placeSections([600, 1500, 2400]);
    const { container } = render(<Probe />);
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(container.textContent).toBe("0");
  });
});
