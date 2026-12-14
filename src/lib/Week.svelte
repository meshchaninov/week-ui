<script>
  import { planner, meals, shops } from "./planner";
  import { foods, icons, recipes } from "./food";
  import { options } from "./choices";
  let { s = $bindable(), save, edit } = $props();
  let p = $derived(planner(s)),
    total = $derived(p.sum(s.plan)),
    cart = $derived(Object.entries(p.cart(s.plan)));
  let view = $state("week"),
    back = $state("week"),
    id = $state(0),
    index = $state(0),
    portion = $state(1),
    step = $state(-1),
    r = $derived(recipes[id]),
    steps = $derived(r.text.split(/(?<=\.)\s+/));
  const names = [
    "Понедельник",
    "Вторник",
    "Среда",
    "Четверг",
    "Пятница",
    "Суббота",
    "Воскресенье",
  ];
  function show(next) {
    view = next;
    window.scrollTo(0, 0);
  }
  function detail(n) {
    back = view;
    id = n;
    portion = p.port();
    step = -1;
    show("recipe");
  }
  function toggle(key, j) {
    s[key] = s[key].includes(j)
      ? s[key].filter((x) => x !== j)
      : [...s[key], j];
    save();
  }
  function swapped(n) {
    return s.plan.map((v, j) => (j === index ? n : v));
  }
</script>

{#if view === "week"}
  <div class="row">
    <h1>Меню на неделю</h1>
    <div class="actions">
      <button onclick={() => show("favorites")}>Избранное</button><button
        onclick={() => edit(0)}
      >
        Настройки
      </button>
    </div>
  </div>
  <section class="card panel row">
    <div>
      <small>Продукты на неделю · {s.plan.length} блюд</small>
      <h2>≈ {p.money(total)} из {p.money(s.b)}</h2>
      <progress value={total} max={Math.max(1, s.b)}></progress><small>
        Остаток: {p.money(s.b - total)} · {s.plan.length * p.port()} порций
      </small>
    </div>
    <button onclick={() => edit(10)}>Бюджет</button><button
      class="primary btn"
      onclick={() => show("cart")}
    >
      Список покупок
    </button>
  </section>
  {#each s.days as day, d}<section class="day">
      <h2>{names[day]}</h2>
      <div class="tiles meals">
        {#each s.meals as meal, j}{@const i =
            d * s.meals.length + j}{@const dish = recipes[s.plan[i]]}
          <article class="card">
            <button class="dish" onclick={() => detail(dish.id)}>
              <small>{meals[meal]}</small><b>{dish.icon} {dish.title}</b><small>
                {dish.time} мин · {Math.round(dish.m[0] * p.factor())} ккал
              </small>
            </button><button
              onclick={() => {
                index = i;
                show("swap");
              }}
            >
              ↻ Заменить
            </button>
          </article>{/each}
      </div>
    </section>{/each}
{:else}<section class="card panel">
    <button onclick={() => show(view === "recipe" ? back : "week")}>
      ← Назад
    </button>
    {#if view === "cart"}<h1>Список покупок</h1>
      <p>
        {(!s.country && shops[s.shop]) || "Другой магазин"} · ≈ {p.money(total)} ·
        куплено {s.done.length} из {cart.length}
      </p>
      {#each cart as [j, v]}<label
          class="row"
          class:bought={s.done.includes(+j)}
        >
          <input
            class="checkbox"
            type="checkbox"
            checked={s.done.includes(+j)}
            onchange={() => toggle("done", +j)}
          /><span>{icons[j]} {foods[j]} · {v} {p.unit(j)}</span>{p.money(
            p.cost(j, v),
          )}
        </label>{:else}Всё есть дома{/each}
    {:else if view === "favorites"}<h1>Избранное</h1>
      {#each s.fav as n}<button onclick={() => detail(n)}>
          {recipes[n].icon}
          {recipes[n].title}
        </button>{:else}Нажми на сердце в рецепте, чтобы сохранить его.{/each}
    {:else if view === "swap"}<h1>Заменить блюдо</h1>
      <div class="tiles">
        {#each p
          .pool(p.slots()[index][1])
          .filter((x) => x.id !== s.plan[index] && p.sum(swapped(x.id)) <= s.b) as x}<button
            onclick={() => {
              s.plan = swapped(x.id);
              s.done = [];
              save();
              show("week");
            }}
          >
            {x.icon}
            {x.title}<small>
              {x.time} мин · неделя ≈ {p.money(p.sum(swapped(x.id)))}
            </small>
          </button>{:else}Нет подходящей замены в рамках бюджета.{/each}
      </div>
    {:else}<div class="row">
        <h1>{r.icon} {r.title}</h1>
        <button
          aria-label="Избранное"
          aria-pressed={s.fav.includes(id)}
          onclick={() => toggle("fav", id)}
        >
          {s.fav.includes(id) ? "♥" : "♡"}
        </button>
      </div>
      <p>
        {r.time} мин · {options.tools[r.tool]?.split("|")[1] || "Без техники"}
      </p>
      <small>
        На порцию: {r.m
          .map(
            (n, j) =>
              Math.round(n * p.factor()) +
              " " +
              ["ккал", "г белка", "г жиров", "г углеводов"][j],
          )
          .join(" · ")}
      </small>
      <div class="actions">
        <button aria-pressed={step === -1} onclick={() => (step = -1)}>
          Ингредиенты
        </button><button aria-pressed={step >= 0} onclick={() => (step = 0)}>
          Приготовление
        </button>
      </div>
      {#if step === -1}<div class="row">
          <span>Порции</span><button
            disabled={portion <= 0.5}
            onclick={() => (portion -= 0.5)}
          >
            −
          </button>{portion}<button onclick={() => (portion += 0.5)}>+</button>
        </div>
        {#each Object.entries(r.q) as [j, v]}<div class="row">
            <span>{icons[j]} {foods[j]}</span>{p.qty(j, v, portion)}
            {p.unit(j)}
          </div>{/each}
      {:else if step === 0}{#each steps as text, j}<p>
            {j + 1}. {text}
          </p>{/each}<button
          class="primary"
          onclick={() => {
            step = 1;
            window.scrollTo(0, 0);
          }}
        >
          Готовить по шагам
        </button>
      {:else}<h2>Шаг {step} из {steps.length}</h2>
        <p>{steps[step - 1]}</p>
        <button onclick={() => step--}>Назад</button><button
          class="primary"
          onclick={() => (step === steps.length ? show(back) : step++)}
        >
          {step === steps.length ? "Готово" : "Дальше"}
        </button>{/if}{/if}
  </section>{/if}
