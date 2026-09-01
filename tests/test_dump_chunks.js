"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const source = fs.readFileSync(
    path.join(__dirname, "..", "max", "dump.js"),
    "utf8",
);
const context = {
    encodeURIComponent,
    unescape,
    inlets: 0,
    outlets: 0,
    outlet: () => {},
    post: () => {},
};
vm.createContext(context);
vm.runInContext(source, context);

const input = "ASCII-".repeat(9000) + "中文".repeat(18000) + "🧭".repeat(9000);
const chunks = context.splitUtf8(input, context.MAX_CHUNK_BYTES);

assert(chunks.length > 1, "fixture should require multiple chunks");
assert.strictEqual(chunks.join(""), input, "chunks must reassemble losslessly");
for (const chunk of chunks) {
    assert(
        Buffer.byteLength(chunk, "utf8") <= context.MAX_CHUNK_BYTES,
        "encoded chunk exceeds the byte limit",
    );
}

console.log(`UTF-8 chunk test passed with ${chunks.length} chunks`);
