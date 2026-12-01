/**
 * What counts as a healthy, on-target day in the tracker, and the week's
 * story told from it. Pure functions over daily totals.
 *
 * On target: calories within 85–110% of the goal (enough, without going well
 * over) and, when a protein goal is set, at least that much protein. Hitting
 * the calorie number alone is not "healthy": eating far past it is not a win.
 */
export const CAL_LOW = 0.85;
export const CAL_HIGH = 1.1;

export function onTarget(day, goals) {
  const cal = Number(day?.calories) || 0;
  const goal = Number(goals?.calories_goal) || 0;
  if (goal <= 0 || cal <= 0) return false;
  if (cal < goal * CAL_LOW || cal > goal * CAL_HIGH) return false;
  const pGoal = Number(goals?.protein_goal) || 0;
  return pGoal <= 0 || (Number(day?.protein) || 0) >= pGoal;
}

/** The state of one day for the week strip: 'target', 'logged' or 'empty'. */
export const dayState = (day, goals) => (onTarget(day, goals) ? 'target' : (Number(day?.calories) || 0) > 0 ? 'logged' : 'empty');

/**
 * The week in a sentence or two, from rows oldest to newest (the last is
 * today). Encouraging, but every claim is a count of real days.
 */
export function weekStory(rows, goals) {
  const states = (rows ?? []).map(r => dayState(r, goals));
  const hit = states.filter(s => s === 'target').length;
  const logged = states.filter(s => s !== 'empty').length;
  const todayHit = states.at(-1) === 'target';
  let run = 0;
  for (let i = states.length - (todayHit ? 1 : 2); i >= 0 && states[i] === 'target'; i -= 1) run += 1;

  if (!logged) return { hit, logged, run, title: 'A fresh week', line: 'Log a meal and your week starts filling in.' };
  if (todayHit && run >= 2) return { hit, logged, run, title: `${run} on-target days in a row`, line: `Today’s on target too. That’s ${hit} of the last 7 days.` };
  if (todayHit) return { hit, logged, run, title: 'Today’s on target', line: `${hit} of the last 7 days hit your goals. Keep it rolling tomorrow.` };
  if (run >= 2) return { hit, logged, run, title: `${run}-day run going`, line: 'Hit your goals today to keep it alive.' };
  if (hit) return { hit, logged, run, title: `${hit} on-target ${hit === 1 ? 'day' : 'days'} this week`, line: 'Every balanced day counts. Today could be the next one.' };
  return { hit, logged, run, title: `${logged} ${logged === 1 ? 'day' : 'days'} logged this week`, line: 'Aim for calories near your goal with enough protein to land an on-target day.' };
}
