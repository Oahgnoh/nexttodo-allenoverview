import type { Data } from "@nexttodo/plugin";
import { dayOf, isDay } from "./dates";

/** The four numbers shown at the top of Next, all about today, and what is worked out from them. */
export interface Summary {
  /** Open tasks whose due date is before today (paused repeating tasks aside). */
  overdue: number;
  /** Open tasks due today. */
  today: number;
  /** Tasks finished today, including catching up on an overdue task or finishing one early. */
  doneToday: number;
  /** Today's total: what is still due today plus what was finished today. */
  plan: number;
  /** Done today / today's total, 0 when nothing is planned for today. */
  rate: number;
  /** Whole percent, 0–100; 100 only when nothing is left for today; 0 when today has nothing. */
  pct: number;
  /** Whether anything is planned for today (`plan > 0`). */
  hasPlan: boolean;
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
  // The root of a folder is walked once and remembered: every task in the same subtree reuses it.
  const roots = new Map<string, string | null>();
  const rootOf = (folderId: string): string | null => {
    let at: string | null = folderId;
    const path: string[] = [];
    const seen = new Set<string>();
    while (at !== null && parents.has(at) && !seen.has(at)) {
      if (roots.has(at)) {
        at = roots.get(at) ?? null;
        break;
      }
      seen.add(at);
      path.push(at);
      const parent: string | null = parents.get(at) ?? null;
      if (parent === null) break;
      at = parent;
    }
    for (const node of path) roots.set(node, at);
    return at;
  };

  return (task: Task): boolean => {
    if (task.folder_id === null) return true;
    const folder = byId.get(task.folder_id);
    if (!folder) return true;
    if (folder.plugin?.access === "hidden") return false;
    // A folder of a plugin the user can see counts like their own.
    if (folder.plugin) return true;
    const root = rootOf(folder.id);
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

/** Tasks finished on each local day, as `YYYY-MM-DD`: tasks done and not given up (`done_at`) plus
 * every recorded completion of a repeating task (`completions[].done`, deleted ones left out),
 * counting only the user's own tasks. Both the overview strip and the heatmap count the same. */
export function completionCounts(data: Data, mine: Mine = mineOf(data)): Map<string, number> {
  const tasks = data.tasks ?? [];
  const byId = new Map(tasks.map((t) => [t.id, t] as const));
  const counts = new Map<string, number>();
  const add = (day: string): void => {
    counts.set(day, (counts.get(day) ?? 0) + 1);
  };

  for (const task of tasks) {
    if (task.status !== "done" || typeof task.done_at !== "number" || !Number.isFinite(task.done_at)) continue;
    if (!mine(task)) continue;
    const date = new Date(task.done_at);
    if (Number.isNaN(date.getTime())) continue;
    add(dayOf(date));
  }

  for (const record of data.completions ?? []) {
    if (!record || record.deleted) continue;
    if (!isDay(record.done)) continue;
    const task = byId.get(record.task_id);
    if (!task || !mine(task)) continue;
    add(record.done);
  }

  return counts;
}

/** Summarises the tasks that are the user's, focused on today: what is overdue, what is due today,
 * what was finished today, and how much of today is done. */
export function summarize(
  data: Data,
  today: string = dayOf(new Date()),
  counts?: Map<string, number>,
  mine: Mine = mineOf(data),
): Summary {
  let todayCount = 0;
  let overdue = 0;

  for (const task of data.tasks ?? []) {
    // Ready and waiting only: done, dropped, paused (set aside on purpose) and anything unknown.
    if (task.status !== "ready" && task.status !== "waiting") continue;
    if (!task.due) continue;
    if (!mine(task)) continue;
    if (task.due.date === today) todayCount += 1;
    else if (task.due.date < today) overdue += 1;
  }

  // Every completion dated today counts, whether the task was due today, overdue or a later day,
  // and repeating tasks' records count too, exactly as the heatmap's square for today does.
  const doneToday = (counts ?? completionCounts(data, mine)).get(today) ?? 0;
  const plan = todayCount + doneToday;
  const rate = plan > 0 ? doneToday / plan : 0;
  // 100% only once nothing is left for today: rounding must not claim a finished day while a task
  // is still open. A day with nothing planned shows "—" rather than a misleading 0% or 100%.
  const pct = plan === 0 ? 0 : todayCount === 0 ? 100 : Math.min(99, Math.round(rate * 100));
  return { overdue, today: todayCount, doneToday, plan, rate, pct, hasPlan: plan > 0 };
}

export interface Analysis {
  summary: Summary;
  counts: Map<string, number>;
}

/** Both cards' numbers from one walk over the data: the daily counts, then today's four numbers. */
export function analyze(data: Data, today: string = dayOf(new Date())): Analysis {
  const mine = mineOf(data);
  const counts = completionCounts(data, mine);
  return { summary: summarize(data, today, counts, mine), counts };
}

/** A stable signature of the daily counts, so a data event that changed nothing redraws nothing. */
export function countsSignature(counts: Map<string, number>): string {
  const parts: string[] = [];
  for (const [day, n] of counts) if (n > 0) parts.push(`${day}:${n}`);
  parts.sort();
  return parts.join(",");
}
