export type Program = { code: string; input: string; measureMemory?: boolean };

/** What a program did. */
export type Execution = {
  output: string;
  /** Its error output, and the error that ended it. */
  error: string;
  failed: boolean;
  timedOut?: boolean;
  timeMs: number;
  memoryKb?: number | null;
};

export type Python = ReturnType<typeof startPython>;

/** Python in the browser. It takes a few seconds to load, and runs one program at a time. */
export function startPython() {
  let worker: Worker;
  let ready: Promise<void>;
  let closed = false;

  const start = () => {
    worker = new Worker(new URL("./worker.ts", import.meta.url), {
      type: "module",
    });
    ready = new Promise((resolve, reject) => {
      worker.onmessage = () => resolve();
      worker.onerror = () => reject(new Error("Python couldn’t be loaded."));
    });
    // Whoever runs a program hears about it
    ready.catch(() => undefined);
  };

  const restart = () => {
    worker.terminate();
    if (!closed) start();
  };

  start();

  return {
    /** Runs a program, and ends it after `limitMs`. Rejects if Python can't be loaded. */
    async run(program: Program, limitMs: number): Promise<Execution> {
      try {
        await ready;
      } catch (error) {
        // Ready for another try, such as when the connection is back
        restart();
        throw error;
      }

      return new Promise((resolve) => {
        const stop = (result: Partial<Execution>) => {
          restart();
          resolve({
            output: "",
            error: "",
            failed: true,
            timeMs: limitMs,
            ...result,
          });
        };
        const timer = setTimeout(() => stop({ timedOut: true }), limitMs);

        worker.onmessage = ({ data }) => {
          clearTimeout(timer);
          resolve(data);
        };
        // Python itself broke, such as when the memory ran out
        worker.onerror = ({ message }) => {
          clearTimeout(timer);
          stop({ error: message || "Python stopped.", timeMs: 0 });
        };
        worker.postMessage(program);
      });
    },
    loaded: () => ready,
    close() {
      closed = true;
      worker.terminate();
    },
  };
}
