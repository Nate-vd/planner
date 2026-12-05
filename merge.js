// Combines two copies of the planner (this device and the cloud) without losing anything.
// Each task and habit carries u = when it last changed; deletions are remembered in del.
// Habit ticks store +time (ticked) or -time (unticked); the later one wins.
function mergePlanner(a, b) {
  const newer = (b.updated || 0) > (a.updated || 0) ? b : a, older = newer === a ? b : a;
  const del = {...(older.del || {})};
  for (const [k, t] of Object.entries(newer.del || {})) del[k] = Math.max(t, del[k] || 0);
  const pick = (key, list1, list2) => {
    const out = new Map();
    for (const x of [...list1, ...list2]) {
      const cur = out.get(x.id);
      if (!cur || (x.u || 0) > (cur.u || 0)) out.set(x.id, x);
    }
    return [...out.values()].filter(x => !(del[key + x.id] >= (x.u || 0)));
  };
  const checks = {...(older.checks || {})};
  for (const [k, v] of Object.entries(newer.checks || {})) if (Math.abs(v) >= Math.abs(checks[k] || 0)) checks[k] = v;
  return {
    tasks: pick('t', newer.tasks || [], older.tasks || []),
    habits: pick('h', newer.habits || [], older.habits || []),
    checks, del,
    colors: {...(older.colors || {}), ...(newer.colors || {})},
    updated: Math.max(a.updated || 0, b.updated || 0),
  };
}
