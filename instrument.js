// Instrumentasi statement coverage berbasis AST.
// `node instrument.js` mencetak laporan dari coverage/coverage.json.
const acorn = require("acorn");

function instrument(source) {
  const stmts = [];
  const inserts = [];

  function unitName(node, current) {
    if (node.type === "FunctionDeclaration") return node.id.name;
    if (node.type === "AssignmentExpression" && node.left.type === "MemberExpression"
        && node.left.object.type === "CallExpression" && node.right.type.includes("Function")) {
      return `${node.left.object.arguments[0].value}.${node.left.property.name}`;
    }
    return current;
  }

  function mark(node, unit, wrap) {
    const i = stmts.push({ unit }) - 1;
    inserts.push([node.start, (wrap ? "{" : "") + `__cov(${i});`]);
    if (wrap) inserts.push([node.end, "}"]);
  }

  function walk(node, unit) {
    unit = unitName(node, unit);
    if (node.type === "Program" || node.type === "BlockStatement") {
      for (const s of node.body) if (s.type !== "FunctionDeclaration") mark(s, unit, false);
    }
    if (node.type === "IfStatement") {
      for (const s of [node.consequent, node.alternate]) {
        if (s && s.type !== "BlockStatement") mark(s, unit, true);
      }
    }
    for (const child of Object.values(node)) {
      for (const c of [].concat(child)) if (c && typeof c.type === "string") walk(c, unit);
    }
  }

  walk(acorn.parse(source, { ecmaVersion: "latest" }), "(top-level)");

  let code = source;
  for (const [pos, text] of inserts.sort((a, b) => b[0] - a[0])) {
    code = code.slice(0, pos) + text + code.slice(pos);
  }
  return { code, stmts };
}

function report(file) {
  const { stmts, tests } = JSON.parse(require("node:fs").readFileSync(file, "utf8"));
  const hit = new Set(Object.values(tests).flat());
  const units = {};
  stmts.forEach((s, i) => {
    const u = (units[s.unit] ??= { total: 0, covered: 0 });
    u.total++;
    if (hit.has(i)) u.covered++;
  });
  const row = (name, c, t) =>
    console.log(`${name.padEnd(28)}| ${`${c}/${t}`.padStart(8)} | ${(100 * c / t).toFixed(2)}`);
  console.log("Unit under test             |    Stmts | % Stmts\n" + "-".repeat(50));
  for (const [name, u] of Object.entries(units)) row(name, u.covered, u.total);
  row("All (script.js)", hit.size, stmts.length);
  console.log(`Test case: ${Object.keys(tests).length}`);
}

module.exports = { instrument };
if (require.main === module) report(__dirname + "/coverage/coverage.json");
