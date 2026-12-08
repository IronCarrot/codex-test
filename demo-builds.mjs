export const builds = [
  { id: 101, branch: "main", status: "passed", seconds: 24 },
  { id: 102, branch: "release", status: "passed", seconds: "18", note: 'runner "B", warm' },
  { id: 103, branch: "main", status: "passed", seconds: 0, note: "cache hit" },
  { id: 104, branch: "docs", status: "failed", seconds: null, note: "timer unavailable" },
  { id: 105, branch: "release", status: "passed", seconds: "12" },
];
