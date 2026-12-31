import test from "ava";
import { deepDifference } from "../../deep.js";


test(`deepDifference compares rows past the second element`, t => {
    const a = [[1, 2, 3], [1, 2, 3]];
    const b = [[1, 2, 3], [1, 2, 4]];

    // Fail promptly if the comparison gets stuck on index 1 again.
    let reads = 0;
    Object.defineProperty(a[0], 1, {
        get() {
            reads += 1;
            if (reads > a[0].length) {
                throw new Error(`Repeatedly reading the second element`);
            }
            return 2;
        },
    });

    t.deepEqual(deepDifference(a, b), {
        additions: [],
        removals: [],
        changes: [
            { name: [`1`], oldValue: a[1], newValue: b[1] },
        ],
    });
});


test(`deep difference should return new object with keys Additions, Removals, Changes`, t => {
    const a = {
        same: 7,
        x: 30,
        w: 20,
        deep: {},
    };

    const b = {
        same: 7,
        x: 15,
        z: 10,
        deep: {
            deeper: 99,
        },
    };

    const result = deepDifference(a, b);
    t.deepEqual(result, {
        additions: [
            {
                name: [`deep`, `deeper`],
                value: 99,
            },
            {
                name: [`z`],
                value: 10,
            },
        ],
        removals: [
            {
                name: [`w`],
                value: 20,
            },
        ],
        changes: [
            {
                name: [`x`],
                oldValue: 30,
                newValue: 15,
            },
        ],
    });
});

test(`deepDifference keeps distinct paths for all nested differences`, t => {
    const before = { a: { b: { x: 1, y: 2, z: 3 } } };
    const after = { a: { b: { x: 4, u: 5, v: 6 } } };

    t.deepEqual(deepDifference(before, after), {
        additions: [
            { name: [`a`, `b`, `u`], value: 5 },
            { name: [`a`, `b`, `v`], value: 6 },
        ],
        removals: [
            { name: [`a`, `b`, `y`], value: 2 },
            { name: [`a`, `b`, `z`], value: 3 },
        ],
        changes: [
            { name: [`a`, `b`, `x`], oldValue: 1, newValue: 4 },
        ],
    });
});

test(`deepDifference reports replacement of a nested object`, t => {
    const oldValue = { x: 1 };
    for (const newValue of [null, 1]) {
        t.deepEqual(deepDifference({ a: oldValue }, { a: newValue }), {
            additions: [],
            removals: [],
            changes: [{ name: [`a`], oldValue, newValue }],
        });
    }
});
