#!/usr/bin/env node
// Shows an existing exercise on the home page. Usage: node set-current.mjs <route>
import { main, setCurrent } from "./exercise.mjs";

await main(async () => {
  await setCurrent(process.argv[2]);
  console.log(`The home page shows ${process.argv[2]} once this is published.`);
});
