// The NET hub's mock-test band reads this (Nunjucks cannot pick one item out of a list cleanly).
// It is the "mock" row of _data/netResources.json, so the band's words follow the data by themselves.
const list = require("./netResources.json");
const item = list.filter(function (r) { return r.group === "mock"; })[0];
if (!item) throw new Error("[netMockResource] _data/netResources.json has no row with group 'mock'.");
module.exports = item;
