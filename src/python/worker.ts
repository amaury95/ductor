import runner from "./runner.py?raw";

/*
 * Python (Pyodide) in a worker of its own, so a program that never ends can be stopped by ending
 * the worker. Says "ready" once, then answers each program with its result.
 */

const { loadPyodide } = (await import(
  /* @vite-ignore */ `${import.meta.env.BASE_URL}pyodide/pyodide.mjs`
)) as typeof import("pyodide");
const python = await loadPyodide();

python.runPython(runner);
const run = python.globals.get("run");

onmessage = ({ data }) =>
  postMessage(JSON.parse(run(data.code, data.input, data.measureMemory)));

postMessage("ready");
