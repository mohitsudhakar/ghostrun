// Ghostrun site v1 — shared data + helpers
window.GR = (function () {
  const CURRICULUM = [
    [1, "Delegate end-to-end, don't chat", "Rewrite your most-used ChatGPT task as a 5-line outcome brief and hand it to an agent with tools.", "outcome-brief template"],
    [2, "Freeze an eval per workflow", "Turn brief 1 into 5 frozen test cases and a 0–100 rubric.", "eval v1"],
    [3, "Budget tokens like payroll", "Log $ and tokens per outcome for 5 delegated tasks; set a cap and a stop rule.", "$/outcome ledger"],
    [4, "Inject context: memory + skills + tools", "Write a <100-line instruction file and one skill. Re-run brief 1 with zero re-explanation.", "context file + skill #1"],
    [5, "Close the loop without you", "Ship one unattended run that produces a usable artifact while you are offline.", "a running schedule"],
    [6, "Run agents in parallel; use subagents", "Same brief, three agents. Pick the winner on your eval.", "parallel-run table"],
    [7, "Route to the frontier, on your own eval", "Build a routing table: 3 task types × the model that scored best on your eval.", "routing table"],
    [8, "Every task leaves an asset", "Turn 3 corrections into a skill, an eval case or a script — never a re-instruction.", "asset registry"],
    [9, "Agent departments, not one chatbot", "Split one deliverable across researcher, drafter and verifier.", "department spec"],
    [10, "Instrument ROI; keep a kill list", "Build the week's ROI table from logs; write kill-if on three open work items.", "ROI table + kill list"],
    [11, "Adversarial verification", "Add an adversarial checker to brief 2. It must catch one real defect before you submit.", "adversarial checklist"],
    [12, "Study the frontier weekly", "Read one primary lab release. Test it on your frozen eval. Write the number.", "frontier ledger line"]
  ];

  // 10 yes/no questions. Each maps to one of the 12 ranked practices (rank = leverage rank).
  const QUESTIONS = [
    { q: "Does your most important AI work run in an agent with tools (files, browser, code), not a chat box?", practice: "Delegate end-to-end, don't chat", rank: 1, fix: "Hand one ≥2h task to an agent with tools and a check; you only approve." },
    { q: "Does your most important workflow have a frozen eval with at least 5 cases?", practice: "Freeze an eval per workflow", rank: 2, fix: "Add 5 real failures to the eval file and score the workflow 0–100." },
    { q: "Do you know your AI spend per person per month?", practice: "Budget tokens like payroll", rank: 3, fix: "Write $/outcome for your top 3 workflows; raise the cap if it's under 1% of value." },
    { q: "Did any unattended run produce an artifact you used in the last 7 days?", practice: "Close the loop without you", rank: 5, fix: "Turn one manual check into a scheduled or headless run with a check that can fail." },
    { q: "Did you run 2+ agents in parallel on independent work this week?", practice: "Run agents in parallel; use subagents", rank: 6, fix: "Open 3 sessions on 3 independent items in 3 worktrees, plus one reviewer." },
    { q: "Is your agent's instruction file under 100 lines, with procedures in separate skills?", practice: "Inject context: memory + skills + tools", rank: 4, fix: "Write one new SKILL.md from a repeated task; keep the instruction file under 100 lines." },
    { q: "Did you write a new skill, script or eval case from a failure this week?", practice: "Every task leaves an asset", rank: 8, fix: "Audit the week's 5 biggest tasks; turn 2 into a skill, script or eval case." },
    { q: "Can you state wall-clock time and $ for your last 5 delegated tasks?", practice: "Instrument ROI; keep a kill list", rank: 10, fix: "Log minutes + $ + outcome for every delegated task; kill the bottom one." },
    { q: "Do you have a model-routing table (which model for which task type)?", practice: "Route to the frontier, on your own eval", rank: 7, fix: "Run one new model on your frozen eval; write model, score, cost, date." },
    { q: "Did you read a primary lab release or engineering post this week — before the summary?", practice: "Study the frontier weekly", rank: 12, fix: "Read one primary lab release; write 3 lines: what changed, which workflow, what you'll test." }
  ];

  const RUNGS = [
    { min: 0, max: 2, code: "R0", name: "Chat" },
    { min: 3, max: 4, code: "R1", name: "Assistant" },
    { min: 5, max: 6, code: "R2", name: "Operator" },
    { min: 7, max: 8, code: "R3", name: "Chief of Staff" },
    { min: 9, max: 10, code: "R4", name: "Swarm" }
  ];

  function rung(score) {
    return RUNGS.find(r => score >= r.min && score <= r.max);
  }

  function result(answers) {
    const score = answers.reduce((a, b) => a + (b ? 1 : 0), 0);
    const r = rung(score);
    const failed = QUESTIONS.map((q, i) => ({ q, i })).filter(x => !answers[x.i]);
    let fix;
    if (failed.length === 0) {
      fix = { practice: "Adversarial verification", rank: 11, fix: "You scored 10/10. Keep the loop honest: a reviewer session re-derives the answer from the spec, not your claim." };
    } else {
      failed.sort((a, b) => a.q.rank - b.q.rank);
      fix = failed[0].q;
    }
    return { score, rung: r, fix, failed: failed.map(f => f.i) };
  }

  function track(name, props) {
    try {
      if (window.gtag) window.gtag('event', name, props || {});
      if (window.dataLayer) window.dataLayer.push(Object.assign({ event: name }, props || {}));
    } catch (e) {}
  }

  // Render the curriculum grid on the landing page
  document.addEventListener('DOMContentLoaded', function () {
    const grid = document.getElementById('curriculum-grid');
    if (grid) {
      grid.innerHTML = CURRICULUM.map(c =>
        '<div class="mod"><div class="w">WEEK ' + c[0] + '</div><b>' + c[1] + '</b><p>' + c[2] + '</p><div class="keep">Keeps: ' + c[3] + '</div></div>'
      ).join('');
    }
  });

  return { CURRICULUM, QUESTIONS, RUNGS, rung, result, track };
})();
