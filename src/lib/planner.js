import { foods, price, recipes } from "./food.js";
export const shops =
    "Пятёрочка Магнит Чижик Перекрёсток Лента Дикси Ашан ВкусВилл Светофор Верный Монетка Окей".split(
      " ",
    ),
  days = "Пн Вт Ср Чт Пт Сб Вс".split(" "),
  meals = "Завтрак Обед Ужин Перекусы".split(" "),
  titles = [
    "Где ты покупаешь продукты?",
    "На кого готовим?",
    "Какие приёмы пищи?",
    "В какие дни готовишь?",
    "Что есть на кухне?",
    "Как ты питаешься?",
    "Что тебе ближе?",
    "Считаем КБЖУ?",
    "Что не любишь?",
    "Что уже есть дома?",
    "Какой бюджет на неделю?",
  ];
export const initial = {
  page: 0,
  shop: -1,
  a: 2,
  k: 0,
  meals: [0, 2],
  days: days.map((_, i) => i),
  tools: [0, 1],
  diet: 0,
  style: [],
  target: false,
  goal: [500, 25, 18, 60],
  ban: [],
  home: [],
  b: 5000,
  fav: [],
  country: 0,
  done: [],
};
export function planner(s) {
  const port = () => s.a + s.k / 2,
    slots = () => s.days.flatMap((d) => s.meals.map((t) => [d, t])),
    money = (n) => n.toLocaleString("ru") + " ₽",
    factor = () => (s.diet === 6 ? 0.8 : 1),
    qty = (j, v, n) =>
      +j === 3 ? Math.ceil(v * n * factor()) : Math.round(v * n * factor()),
    unit = (j) => (j == 3 ? "шт." : [1, 19].includes(+j) ? "мл" : "г"),
    cost = (j, v) => Math.ceil((price[j] * v) / (j == 3 ? 1 : 1000));

  function cart(plan) {
    let a = {};
    for (let id of plan)
      for (let [j, v] of Object.entries(recipes[id].q))
        if (!s.home.includes(+j)) a[j] = (a[j] || 0) + qty(j, v, port());
    return a;
  }
  function sum(plan) {
    return Object.entries(cart(plan)).reduce((a, [j, v]) => a + cost(j, v), 0);
  }
  function pool(t) {
    let no =
      [
        [],
        [9, 20, 21, 22],
        [1, 3, 9, 14, 18, 20, 21, 22, 29, 34],
        [9, 20],
        [],
        [],
        [],
        [1, 3, 9, 14, 18, 20, 21, 22, 29, 34],
      ][s.diet] || [];
    return recipes.filter(
      (r) =>
        (r.kind === 4 ||
          r.kind === t ||
          (r.kind === 12 && (t === 1 || t === 2))) &&
        (!r.tool || s.tools.includes(+r.tool)) &&
        ![...no, ...s.ban].some((j) => j in r.q || (j === 22 && 21 in r.q)) &&
        (s.diet !== 4 || r.m[3] <= 15),
    );
  }
  function quality(r) {
    let has = (...a) => a.some((j) => j in r.q);
    return (
      [
        false,
        false,
        false,
        false,
        false,
        r.m[1] >= 25,
        false,
        false,
        has(6, 7, 9, 14),
        has(21, 22, 13, 19, 30),
      ][s.diet] *
        3 +
      s.style.filter(
        (i) =>
          [
            r.time <= 20,
            r.tool === "0" && ![7, 8, 11, 12, 13, 14, 24].includes(r.id),
            r.kind === 12 && r.time >= 25,
            has(7, 10, 14, 9),
            has(13, 31, 28, 4),
            has(6, 7, 9, 3),
            has(21, 30, 18, 10),
            has(0, 16, 32, 17),
          ][i],
      ).length *
        2 -
      (s.target
        ? r.m.reduce(
            (a, v, i) =>
              a + Math.abs(v * factor() - s.goal[i]) / Math.max(1, s.goal[i]),
            0,
          ) * 2
        : 0) +
      (s.fav.includes(r.id) ? 0.4 : 0)
    );
  }
  function build() {
    let options = slots().map(([, t]) =>
      pool(t).map((r) => ({ id: r.id, q: quality(r), c: sum([r.id]) })),
    );
    if (options.some((a) => !a.length)) return null;
    let p;
    for (let w of [0, 0.012, 0.04, 0.12, 1, 1000]) {
      p = [];
      for (let a of options) {
        let rank = (x) =>
          x.q -
          w * x.c -
          2 * p.filter((i) => i === x.id).length -
          (p.slice(-2).includes(x.id) ? 2 : 0);
        p.push(a.reduce((x, y) => (rank(x) >= rank(y) ? x : y)).id);
      }
      if (sum(p) <= s.b) break;
    }
    return p;
  }
  function flip(key, i) {
    let a = s[key];
    if (a.includes(i)) a.splice(a.indexOf(i), 1);
    else a.push(i);
    a.sort((a, b) => a - b);
    save();
  }

  return {
    port,
    slots,
    money,
    factor,
    qty,
    unit,
    cost,
    cart,
    sum,
    pool,
    build,
  };
}
export function valid(s) {
  const int = (v, max, min = 0) => Number.isInteger(v) && v >= min && v <= max;
  const list = (a, n) =>
    Array.isArray(a) &&
    a.length <= n &&
    new Set(a).size === a.length &&
    a.every((i) => int(i, n - 1));
  return (
    !!s &&
    int(s.page, 11) &&
    int(s.shop, shops.length, -1) &&
    int(s.country, 1) &&
    int(s.a, 20) &&
    int(s.k, 20) &&
    int(s.diet, 9) &&
    typeof s.target === "boolean" &&
    int(s.b, 10000000) &&
    Array.isArray(s.goal) &&
    s.goal.length === 4 &&
    s.goal.every((v) => Number.isFinite(v) && v >= 0) &&
    Object.entries({
      days: 7,
      meals: 4,
      tools: 6,
      style: 8,
      ban: foods.length,
      home: foods.length,
      fav: recipes.length,
      done: foods.length,
    }).every(([k, n]) => list(s[k], n)) &&
    (s.page !== 11 ||
      (s.days.length * s.meals.length > 0 &&
        Array.isArray(s.plan) &&
        s.plan.length === s.days.length * s.meals.length &&
        s.plan.every((i) => int(i, recipes.length - 1))))
  );
}
