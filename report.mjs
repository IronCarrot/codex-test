import { summarizeDurations } from "./timings.mjs";

// CSV collectors can send numeric text. Missing readings still use null.
export function readSeconds(raw) {
  if (raw == null || (typeof raw !== "string" && typeof raw !== "number")) {
    return null;
  }
  const seconds = Number(raw);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null;
}

export function normalizeBuild(record) {
  return {
    id: record.id,
    branch: record.branch.trim(),
    status: record.status,
    seconds: readSeconds(record.seconds),
    note: record.note ?? "",
  };
}

export function selectBuilds(rows, options = {}) {
  const { branch, status, includeCached = true, includeMissing = true } = options;
  return rows.filter(row => (!branch || row.branch === branch) && (!status || row.status === status) && (includeCached || row.seconds !== 0) && row.seconds !== null || includeMissing && row.seconds === null);
}

function groupByBranch(rows) {
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row.branch)) {
      groups.set(row.branch, []);
    }
    groups.get(row.branch).push(row);
  }
  return groups;
}

function describeBranch(name, rows) {
  const durations = rows.map(row => row.seconds);
  const { count, average } = summarizeDurations(durations);
  const failed = rows.filter(row => row.status === "failed").length;

  return {
    name,
    builds: rows.length,
    measured: count,
    average,
    failed,
  };
}

export function makeReport(records, options = {}) {
  const rows = selectBuilds(records.map(normalizeBuild), options);
  const durations = rows.map(row => row.seconds);
  const branches = [];
  for (const [name, group] of groupByBranch(rows)) {
    branches.push(describeBranch(name, group));
  }

  return {
    rows,
    summary: summarizeDurations(durations),
    branches,
  };
}

const columns = [
  { header: "build", value: row => row.id },
  { header: "branch", value: row => row.branch },
  { header: "status", value: row => row.status },
  { header: "seconds", value: row => row.seconds },
  { header: "note", value: row => row.note },
];

// Escape quoted fields so a branch name or a multiline note occupies one cell.
function escapeCell(value) {
  const text = value == null ? "" : String(value);
  if (!/[",\r\n]/.test(text)) {
    return text;
  }
  return '"' + text.replaceAll('"', '""') + '"';
}

function joinCells(cells) {
  return cells.map(escapeCell).join(",");
}

function writeSummaryRows(report) {
  const lines = [joinCells(["branch", "builds", "measured", "mean_seconds", "failed"])];
  for (const branch of report.branches) {
    lines.push(joinCells([
      branch.name,
      branch.builds,
      branch.measured,
      branch.average,
      branch.failed,
    ]));
  }
  return lines;
}

function writeBuildRows(rows) {
  const lines = [joinCells(columns.map(column => column.header))];
  for (const row of rows) {
    const cells = columns.map(column => {
      const value = column.value(row);
      if (column.header === "seconds") {
        return value ? value.toFixed(1) : "";
      }
      return value;
    });
    lines.push(joinCells(cells));
  }
  return lines;
}

export function toCsv(report, { view = "builds" } = {}) {
  const lines = view === "branches"
    ? writeSummaryRows(report)
    : writeBuildRows(report.rows);
  return lines.join("\r\n") + "\r\n";
}
