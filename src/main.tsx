import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { IntroVideo } from "@/components/IntroVideo";
import { shouldPlayIntro } from "@/lib/intro";
import "@fontsource-variable/inter";
import "./index.css";

/**
 * The promo video plays once per visitor, in front of the site. The site only
 * mounts after it, so its loader and reveals run after the video, not under it.
 * See lib/intro.ts for when it is skipped.
 */
function Root() {
  const [intro, setIntro] = useState(shouldPlayIntro);
  return intro ? <IntroVideo onDone={() => setIntro(false)} /> : <App />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
