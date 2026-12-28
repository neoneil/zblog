/** Deterministic v1.0.0 scoring. Input: array of {id, value}. */
export function scoreQuiz(data, answers) {
  if (!Array.isArray(answers) || answers.length !== data.questions.length) throw new Error("INCOMPLETE_OR_EXTRA");
  const questionMap = new Map(data.questions.map(q => [q.id,q]));
  const totals = new Map(data.archetypes.map(a => [a.code,0]));
  const seen = new Set();
  for (const answer of answers) {
    if (!answer || !questionMap.has(answer.id)) throw new Error("UNKNOWN_QUESTION");
    if (seen.has(answer.id)) throw new Error("DUPLICATE_QUESTION");
    if (!Number.isInteger(answer.value) || answer.value < 1 || answer.value > 5) throw new Error("INVALID_RATING");
    seen.add(answer.id);
    const q=questionMap.get(answer.id);
    totals.set(q.archetype,totals.get(q.archetype)+answer.value);
  }
  const scores=data.archetypes.map(a=>({code:a.code,raw:totals.get(a.code),index:Math.round((totals.get(a.code)-3)/12*100),order:a.order}))
    .sort((a,b)=>b.raw-a.raw||a.order-b.order);
  let lastRaw=null,rank=0;
  scores.forEach((s,i)=>{if(s.raw!==lastRaw)rank=i+1;lastRaw=s.raw;s.rank=rank;delete s.order});
  const spread=scores[0].raw-scores.at(-1).raw;
  const balanced=spread<=data.scoring.balance_raw_spread_max;
  return {quiz_id:data.quiz_id,version:data.version,balanced,spread,
    primary:balanced?[]:scores.filter(s=>s.rank===1).map(s=>s.code),
    top:balanced?[]:scores.filter(s=>s.rank<=data.scoring.rank_cutoff).map(s=>s.code),
    scores};
}
