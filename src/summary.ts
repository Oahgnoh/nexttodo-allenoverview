import type { Data } from "@nexttodo/plugin";

/** The four numbers shown at the top of Next, and what is worked out from them. */
export interface Summary {
  /** Open tasks due today (today's own date, not a later task's). */
  today: number;
  /** Every task not finished yet: ready, waiting or paused. */
  planned: number;
  /** Open tasks whose due date is before today. */
  overdue: number;
  /** Tasks done (given up ones are not counted); `total` adds those still planned. */
  done: number;
  total: number;
  /** Done / total, 0 when there is nothing yet. */
  rate: number;
  /** Whole percent, 0–100; 100 only when nothing is left to do. */
  pct: number;
  /** Tasks completed today, for a friendly note when nothing is due today. */
  doneToday: number;
}

/** A day on this device as `YYYY-MM-DD`, as due dates are written. Never `toISOString()` (UTC). */
export function dayOf(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

const OPEN: ReadonlySet<string> = new Set(["ready", "waiting", "paused"]);

/** Root folder of a folder, walking up to a folder with no parent. */
function rootOf(folderId: string | null, parents: Map<string, string | null>): string | null {
  let at = folderId;
  const seen = new Set<string>();
  while (at !== null && parents.has(at) && !seen.has(at)) {
    seen.add(at);
    const parent = parents.get(at) ?? null;
    if (parent === null) break;
    at = parent;
  }
  return at;
}

export type Task = Data["tasks"][number];

/** Tells whether a task is the user's own, as Next and Completed count them: own folders, and
 * shared folders the user can change and is free to do (or is assigned), without hidden plugin
 * folders. */
export type Mine = (task: Task) => boolean;

export function mineOf(data: Data): Mine {
  // Lists a host of another version might leave out are read as empty rather than failing the page.
  const me = data.user?.id ?? "";
  const folders = data.folders ?? [];
  const parents = new Map(folders.map((f) => [f.id, f.parent_id] as const));
  const byId = new Map(folders.map((f) => [f.id, f] as const));
  const shares = new Map((data.shares ?? []).map((s) => [s.folder_id, s] as const));

  return (task: Task): boolean => {
    if (task.folder_id === null) return true;
    const folder = byId.get(task.folder_id);
    if (!folder) return true;
    if (folder.plugin?.access === "hidden") return false;
    // A folder of a plugin the user can see counts like their own.
    if (folder.plugin) return true;
    const root = rootOf(folder.id, parents);
    if (root === null) return true;
    const share = shares.get(root);
    if (!share) return true;
    if (share.owner === me) return true;
    if ((share.viewers ?? []).includes(me)) return false;
    if (!(share.members ?? []).includes(me)) return false;
    const assignees = task.assignees ?? [];
    return assignees.length === 0 || assignees.includes(me);
  };
}

/** Summarises the tasks that are the user's, as Next and Completed count them. */
export function summarize(data: Data, today: string = dayOf(new Date())): Summary {
  const mine = mineOf(data);

  let todayCount = 0;
  let planned = 0;
  let overdue = 0;
  let done = 0;
  let doneToday = 0;

  for (const task of data.tasks ?? []) {
    if (!mine(task)) continue;
    const finished = task.status === "done" || task.status === "dropped";
    if (!finished) {
      if (!OPEN.has(task.status)) continue;
      planned += 1;
      // Paused repeating tasks are set aside on purpose: neither due today nor overdue.
      if (task.status !== "paused" && task.due) {
        if (task.due.date === today) todayCount += 1;
        else if (task.due.date < today) overdue += 1;
      }
      continue;
    }
    if (task.status === "done") {
      done += 1;
      if (task.done_at !== null && dayOf(new Date(task.done_at)) === today) doneToday += 1;
    }
  }

  const total = planned + done;
  const rate = total > 0 ? done / total : 0;
  // 100% only once nothing is left: rounding must not claim a finished list while a task is still open.
  const pct = total === 0 ? 0 : planned === 0 ? 100 : Math.min(99, Math.round(rate * 100));
  return { today: todayCount, planned, overdue, done, total, rate, pct, doneToday };
}
