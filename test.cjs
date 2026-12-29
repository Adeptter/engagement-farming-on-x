const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const read = path => fs.readFileSync(path, "utf8");

for (const site of ["legends", "ws0"]) {
  const page = read("dist/" + site + "/index.html");
  assert(!/__([A-Z]+)__|\/\*SHARED\*\/|\/\*COVERS\*\//.test(page));
  const script = page.match(/<script>([\s\S]*?)<\/script>/)[1];
  new vm.Script(script);
  assert(script.includes("function gate("));
}

const nodes = {};
const values = new Map();
const post = "https://x.com/example/status/1234567890123456789";
function load(url) {
  const context = vm.createContext({
    CFG: {handle: "example", post: url, key: "library:" + url, noun: "library"},
    document: {
      querySelector: id => nodes[id] ??= {},
      body: {classList: {add() {}}}
    },
    localStorage: {
      getItem: key => values.get(key),
      setItem: (key, value) => values.set(key, value)
    },
    window: {},
    setTimeout: fn => fn()
  });
  vm.runInContext(read("tpl/shared.js"), context);
  return code => vm.runInContext(code, context);
}

assert(load("")("unlocked"));
const run = load(post);
assert(!run("unlocked"));
run("gate(1)");
for (const wrong of [post + "0", post + "abc", post.replace("example", "other"),
                     post.replace("x.com", "x.com.fake.org")]) {
  nodes["#pl"].value = wrong;
  nodes["#go"].onclick();
  assert(nodes["#er"].textContent);
  assert(!nodes["#fo"]);
}
nodes["#pl"].value = post.replace("x.com", "mobile.twitter.com") + "?s=20";
nodes["#go"].onclick();
nodes["#fo"].onclick();
assert.equal(nodes["#dn"].disabled, false);
assert(!run("unlocked"));
nodes["#dn"].onclick();
assert(run("unlocked"));
assert(load(post)("unlocked"));
assert(!load(post + "1")("unlocked"));
console.log("Both pages compile. Gate, URL parsing and browser storage checks passed.");
