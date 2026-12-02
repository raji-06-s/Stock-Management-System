import test from "node:test";
import assert from "node:assert/strict";
import { round3, validateCut } from "../src/logic.js";
test("calculates remaining length after a valid cut", () => assert.deepEqual(validateCut(100,35), {ok:true,remaining:65}));
test("rejects cutting beyond available length", () => assert.equal(validateCut(10,11).ok,false));
test("rejects zero and negative cut lengths", () => { assert.equal(validateCut(10,0).ok,false); assert.equal(validateCut(10,-1).ok,false); });
test("rounds lengths to three decimal places", () => assert.equal(round3(1.23456),1.235));
