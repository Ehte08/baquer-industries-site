import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // The legal pages are separate documents, not routes inside the app.
      // Giving them their own entries keeps them free of React and Three.js.
      input: {
        main: path.resolve(__dirname, "index.html"),
        privacy: path.resolve(__dirname, "privacy.html"),
        terms: path.resolve(__dirname, "terms.html"),
      },
      output: {
        // Only split what the first paint already loads. React and the
        // scroll libraries are imported eagerly and rarely change, so giving
        // them stable chunks keeps them cached when our own code changes.
        //
        // Three.js is deliberately NOT listed. It is reached only through the
        // dynamic import in App.tsx, and naming it here makes Rollup treat it
        // as statically reachable, which adds a modulepreload and drags ~960kB
        // into the first paint. Vite's automatic splitting already keeps it
        // behind the lazy boundary where the preloader can mask it.
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/[\/]node_modules[\/](gsap|lenis)/.test(id)) return "motion-vendor";
          if (/[\/]node_modules[\/](react|react-dom|scheduler)[\/]/.test(id))
            return "react-vendor";
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
