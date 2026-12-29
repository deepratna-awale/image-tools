// Lets `node --test` load the app's TypeScript as Next resolves it:
// extensionless relative imports and the "@/" alias. No extra dependencies.
import { register } from "node:module";

register("./resolve.mjs", import.meta.url);
