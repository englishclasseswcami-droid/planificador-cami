import assert from "node:assert/strict";
import test from "node:test";
import { weekdayIndex } from "./dates";
import { PLAN_START_DATE, buildSeedIdeas, buildSeedPosts } from "./seed";

const BANNED = [
  /no es [^.\n]{1,80}\bes\b/i,
  /\$\s?\d/,
  /\bprecio\b/i,
  /\bgarantiz/i,
  /te prometo/i,
  /vas a lograr/i,
  /\bme pasó\b/i,
  /\bun alumno me\b/i,
];

function stringsOf(value: unknown, out: string[] = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => stringsOf(item, out));
  else if (value && typeof value === "object") {
    Object.values(value).forEach((item) => stringsOf(item, out));
  }
  return out;
}

test("hay seis semanas de plan, ocho publicados y veinte ideas", () => {
  const posts = buildSeedPosts();
  const plan = posts.filter((post) => post.id.startsWith("seed-plan"));
  const past = posts.filter((post) => post.id.startsWith("seed-past"));
  assert.equal(plan.length, 18);
  assert.equal(past.length, 8);
  assert.equal(buildSeedIdeas().length, 20);
  assert.equal(plan[0]?.date, PLAN_START_DATE);
  assert.equal(plan[0]?.format, "video");
  assert.equal(plan[17]?.date, "2027-01-08");
  assert.equal(plan[17]?.format, "video");
  for (const post of plan) {
    const weekday = weekdayIndex(post.date);
    assert.ok(weekday === 0 || weekday === 2 || weekday === 4);
    if (weekday === 2) assert.equal(post.format, "carrusel");
    else assert.equal(post.format, "video");
    assert.equal(post.status, "idea");
    assert.ok(post.gancho.length > 20);
    assert.ok(post.descripcion.length > 20);
  }
});

test("los publicados de noviembre están en las fechas pedidas y dicen Completar", () => {
  const past = buildSeedPosts().filter((post) => post.id.startsWith("seed-past"));
  const dates = past.map((post) => post.date).sort();
  assert.deepEqual(dates, [
    "2026-11-16",
    "2026-11-16",
    "2026-11-17",
    "2026-11-18",
    "2026-11-18",
    "2026-11-18",
    "2026-11-19",
    "2026-11-23",
  ]);
  for (const post of past) {
    assert.equal(post.status, "publicado_ambas");
    assert.equal(post.gancho, "Completar");
    assert.equal(post.pilar, "Completar");
    assert.equal(post.descripcion, "Completar");
  }
});

test("el texto sembrado se queda concreto y fuera de las reglas de contenido", () => {
  const all = stringsOf({ posts: buildSeedPosts(), ideas: buildSeedIdeas() });
  for (const value of all) {
    for (const pattern of BANNED) {
      assert.equal(pattern.test(value), false, `${pattern} encontró: ${value}`);
    }
  }
});
