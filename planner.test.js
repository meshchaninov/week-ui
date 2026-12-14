import test from "node:test";
import assert from "node:assert/strict";
import { initial, planner, valid } from "./src/lib/planner.js";
import { recipes } from "./src/lib/food.js";
test("legacy plan and exclusions", () => {
  const s = { ...initial, ban: [9], home: [1], shop: 0 };
  const p = planner(s),
    plan = p.build();
  assert.equal(plan.length, 14);
  assert.ok(plan.every((id) => !(9 in recipes[id].q)));
  assert.ok(!(1 in p.cart(plan)));
  assert.ok(p.sum(plan) <= s.b);
  assert.ok(valid({ ...s, page: 11, plan }));
  assert.ok(!valid({ ...s, page: 11, plan: [999] }));
});
