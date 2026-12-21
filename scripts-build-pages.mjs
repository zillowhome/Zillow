import { copyFile } from "node:fs/promises";

// GitHub Pages serves 404.html for unknown paths. A copy of index.html lets
// React Router render the existing deep link after the app assets load.
await copyFile("dist/index.html", "dist/404.html");
