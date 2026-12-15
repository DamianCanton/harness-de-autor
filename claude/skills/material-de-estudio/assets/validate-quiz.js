// Validate a quiz built from quiz-template.html.
// Usage: node validate-quiz.js <quiz.html>
// Prints SYNTAX_OK, totals per topic and per type, scenario count, and any problems; exits 1 on problems.
// Exam style: mc has exactly 5 options; multi has 5 options, a = 2-4 indices, stem ends "(N correctas)".
const fs = require("fs");
const html = fs.readFileSync(process.argv[2], "utf8");
const js = html.slice(html.indexOf("<script>") + 8, html.lastIndexOf("</script>"));
new Function(js); // throws on syntax errors
console.log("SYNTAX_OK");

const L = html.split("\n");
const a = L.findIndex(l => l.startsWith("const Q ="));
const b = L.findIndex(l => l.startsWith("const CHEATS"));
const Q = new Function(L.slice(a, b).join("\n").replace("const Q =", "return ").replace(/;\s*$/, ""))();
const topicsSrc = L.slice(L.findIndex(l => l.startsWith("const TOPICS")), L.findIndex(l => l.startsWith("const TYPE_LABEL"))).join("\n");
const TOPICS = new Function(topicsSrc.replace("const TOPICS =", "return ").replace(/;\s*$/, ""))();

const problems = [];
const ids = new Set();
for (const q of Q) {
  if (ids.has(q.id)) problems.push("duplicate id " + q.id);
  ids.add(q.id);
  if (!TOPICS[q.t]) problems.push("unknown topic " + q.id);
  if (!q.q || !q.hint || !q.why) problems.push("missing q/hint/why " + q.id);
  if ((q.type === "mc" || q.type === "out") && !(Array.isArray(q.opts) && q.opts.length >= 2 && q.a === 0)) problems.push("mc/out needs opts and a:0 " + q.id);
  if (q.type === "mc" && q.opts.length !== 5) problems.push("mc needs exactly 5 opts (exam style) " + q.id);
  if (q.type === "multi") {
    const m = (q.q.match(/\((\d) correctas\)\s*$/) || [])[1];
    if (!(Array.isArray(q.opts) && q.opts.length === 5)) problems.push("multi needs exactly 5 opts " + q.id);
    else if (!(Array.isArray(q.a) && q.a.length >= 2 && q.a.length <= 4 && new Set(q.a).size === q.a.length && q.a.every(i => i >= 0 && i < q.opts.length))) problems.push("multi needs a: 2-4 distinct option indices " + q.id);
    else if (+m !== q.a.length) problems.push('multi stem must end with "(N correctas)" matching a.length ' + q.id);
  }
  if (Array.isArray(q.opts) && new Set(q.opts).size !== q.opts.length) problems.push("duplicate options " + q.id);
  if (Array.isArray(q.opts) && q.opts.some(o => /^(todas|ninguna) (las|de las) anteriores/i.test(o))) problems.push("no 'todas/ninguna de las anteriores' " + q.id);
  if (q.type === "tf" && ![0, 1].includes(q.a)) problems.push("tf needs a:0|1 " + q.id);
  if (q.type === "fix" && !(Array.isArray(q.lines) && q.lines[q.a] !== undefined)) problems.push("fix needs lines[a] " + q.id);
  if (q.type === "fill") {
    const n = (q.code.match(/«\d»/g) || []).length;
    if (n !== (q.blanks || []).length) problems.push(`fill blanks ${n} vs ${(q.blanks || []).length} ` + q.id);
  }
  if (!["mc", "multi", "tf", "out", "fill", "fix", "order", "match"].includes(q.type)) problems.push("unknown type " + q.id);
  if (q.type === "order" && !(Array.isArray(q.items) && q.items.length >= 3)) problems.push("order needs >=3 items " + q.id);
  if (q.type === "match" && !(Array.isArray(q.pairs) && q.pairs.length >= 2)) problems.push("match needs >=2 pairs " + q.id);
}
const perTopic = {};
Q.forEach(q => (perTopic[q.t] = (perTopic[q.t] || 0) + 1));
for (const t of Object.keys(TOPICS)) if (!perTopic[t]) problems.push("topic without questions " + t);
const perType = {};
Q.forEach(q => (perType[q.type] = (perType[q.type] || 0) + 1));
console.log("total", Q.length, "scenarios", Q.filter(q => q.scn).length, JSON.stringify(perTopic), JSON.stringify(perType));
if (problems.length) { console.log(problems.join("\n")); process.exit(1); }
console.log("BANK_OK");
