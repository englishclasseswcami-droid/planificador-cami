import assert from "node:assert/strict";
import test from "node:test";
import {
  addDays,
  defaultFormat,
  monthGrid,
  rhythmFormat,
  startOfWeek,
  weekdayIndex,
} from "./dates";

test("la semana empieza el lunes y noviembre 2026 cae donde tiene que caer", () => {
  assert.equal(weekdayIndex("2026-11-30"), 0);
  assert.equal(weekdayIndex("2026-11-25"), 2);
  assert.equal(startOfWeek("2026-11-25"), "2026-11-23");
  assert.equal(addDays("2026-11-30", 2), "2026-12-02");
  assert.equal(addDays("2026-11-30", 32), "2027-01-01");
  assert.equal(addDays("2026-12-28", 4), "2027-01-01");
});

test("el ritmo es lunes video, miércoles carrusel, viernes video", () => {
  assert.equal(rhythmFormat(0), "video");
  assert.equal(rhythmFormat(2), "carrusel");
  assert.equal(rhythmFormat(4), "video");
  assert.equal(rhythmFormat(1), null);
  assert.equal(defaultFormat("2026-12-02"), "carrusel");
  assert.equal(defaultFormat("2026-12-01"), "video");
});

test("la grilla del mes arranca en lunes e incluye solo los días de ese mes", () => {
  const cells = monthGrid(2026, 12);
  assert.equal(weekdayIndex(cells[0].date), 0);
  assert.equal(weekdayIndex(cells[cells.length - 1].date), 6);
  assert.equal(cells.filter((cell) => cell.inMonth).length, 31);
  assert.equal(cells.find((cell) => cell.date === "2026-12-01")?.inMonth, true);
});
