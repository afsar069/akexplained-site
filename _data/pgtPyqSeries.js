/* UP PGT English PYQs — login (paid) years: how big the series is, in ONE place (CLAUDE.md rules 17 and 23).
   ---------------------------------------------------------------------------------------------
   Every year from `firstYear` to `lastYear` that is NOT a free year (the free ones are the public files
   listed in _data/pgtPyqs.json) gets a pre-built test page and review page, both noindex and both
   catalog-checked. So the owner uploads a year at /admin/upload-paper/ (destination
   "UP PGT English — Previous-year paper", then just the year), marks it Live on /admin/papers/, and its card and
   page open with no rebuild and no Claude. A year with no live paper shows nothing on the hub and
   "This paper is not open yet" if someone opens its address.
   To allow an older or newer year, change firstYear / lastYear: the hub, the pages and the number the upload
   page accepts all follow by themselves.
   `prefix`: the set id of a year is prefix + year (up-pgt-english-2005). The first two login years
   (2003 and 2004) were loaded under exactly these ids, so they are in this range with nothing to move.
   `titleBefore` / `titleAfter`: the title a year gets, "UP PGT English 2005 paper" (the same words 2003 and 2004 carry). */
module.exports = {
  firstYear: 1990,
  lastYear: 2035,
  prefix: "up-pgt-english-",
  titleBefore: "UP PGT English ",
  titleAfter: " paper",
  base: "/exams/pgt/up-pgt/pyqs/"
};
