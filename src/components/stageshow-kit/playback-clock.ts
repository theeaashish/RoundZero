import { clock } from "./clock";

type ClockSource = Pick<
  typeof clock,
  "now" | "raf" | "cancelRaf" | "timeout" | "clearTimeout"
>;

export function createPlaybackClock(source: ClockSource = clock) {
  let pausedAt: number | null = null;
  let pausedDuration = 0;
  const pending = new Set<{ pause: () => void; resume: () => void }>();

  const now = () => (pausedAt ?? source.now()) - pausedDuration;

  function setPaused(paused: boolean) {
    if (paused && pausedAt === null) {
      pausedAt = source.now();
      pending.forEach((task) => task.pause());
    } else if (!paused && pausedAt !== null) {
      pausedDuration += source.now() - pausedAt;
      pausedAt = null;
      pending.forEach((task) => task.resume());
    }
  }

  function schedule(done: () => void, delay?: number) {
    const deadline = delay === undefined ? undefined : now() + delay;
    let cancelNative: (() => void) | undefined;

    function complete() {
      pending.delete(task);
      done();
    }

    const task = {
      pause() {
        cancelNative?.();
        cancelNative = undefined;
      },
      resume() {
        if (deadline === undefined) {
          const id = source.raf(complete);
          cancelNative = () => source.cancelRaf(id);
        } else {
          const id = source.timeout(complete, Math.max(0, deadline - now()));
          cancelNative = () => source.clearTimeout(id);
        }
      },
    };

    pending.add(task);
    if (pausedAt === null) task.resume();

    return () => {
      task.pause();
      pending.delete(task);
    };
  }

  return {
    now,
    get paused() {
      return pausedAt !== null;
    },
    setPaused,
    frame: (done: () => void) => schedule(done),
    wait: (done: () => void, delay: number) => schedule(done, delay),
  };
}
