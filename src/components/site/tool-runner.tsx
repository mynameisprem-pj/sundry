"use client";

import { Component, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { getTool } from "@/tools/registry";
import { useRecent } from "./pins";

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="error-note" role="alert">
        <p>This tool hit a problem it could not recover from.</p>
        <button type="button" className="button plain" onClick={() => this.setState({ failed: false })}>
          Start it again
        </button>
      </div>
    );
  }
}

/** Loads a tool's code only when its page is opened. */
export function ToolRunner({ slug }: { slug: string }) {
  const [View, setView] = useState<ComponentType | null>(null);
  const [failed, setFailed] = useState(false);
  const [, setRecent] = useRecent();

  useEffect(() => {
    let live = true;
    getTool(slug)
      ?.load()
      .then(
        (module) => live && setView(() => module.default),
        () => live && setFailed(true),
      );
    setRecent((list) => [slug, ...list.filter((item) => item !== slug)].slice(0, 6));
    return () => {
      live = false;
    };
  }, [slug, setRecent]);

  if (failed) {
    return (
      <p className="error-note" role="alert">
        The tool did not load. Check your connection and refresh the page.
      </p>
    );
  }
  if (!View) return <div className="tool-loading" role="status" aria-label="Loading the tool" />;
  return (
    <Boundary>
      <div data-testid="tool">
        <View />
      </div>
    </Boundary>
  );
}
