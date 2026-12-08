import "server-only";
import { promises as fs } from "fs";
import path from "path";

/**
 * Tiny JSON-file table used until PostgreSQL is wired in (phase 8).
 * Writes are serialised per file so concurrent requests are safe in a
 * single server process.
 */
export function jsonTable<T>(name: string) {
  const file = path.join(process.cwd(), ".data", `${name}.json`);
  let queue: Promise<unknown> = Promise.resolve();
  const read = async (): Promise<T[]> => {
    try {
      return JSON.parse(await fs.readFile(file, "utf8"));
    } catch {
      return [];
    }
  };
  const write = async (rows: T[]) => {
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(rows, null, 2));
    await fs.rename(tmp, file);
  };
  const mutate = <R,>(fn: (rows: T[]) => { rows: T[]; result: R } | Promise<{ rows: T[]; result: R }>): Promise<R> => {
    const run = queue.then(async () => {
      const { rows, result } = await fn(await read());
      await write(rows);
      return result;
    });
    queue = run.catch(() => {});
    return run;
  };
  return { read, mutate };
}
