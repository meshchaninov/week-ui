<script>
  import { options, cats } from "./choices";
  import { days, meals, shops, titles, planner } from "./planner";
  import { foods, icons } from "./food";
  let { s = $bindable(), save, restore, hasPrevious, finish } = $props();
  let i = $derived(s.page),
    p = $derived(planner(s)),
    plan = $derived(i === 10 ? p.build() : null),
    total = $derived(plan ? p.sum(plan) : 0);
  let query = $state(""),
    cat = $state(0);
  const labels = [
    "Магазин",
    "Семья",
    "Приёмы пищи",
    "Дни недели",
    "Кухня",
    "Тип питания",
    "Предпочтения",
    "Калории и БЖУ",
    "Исключения",
    "Запасы дома",
    "Бюджет",
  ];
  function go(j) {
    s.page = j;
    query = "";
    cat = 0;
    save();
    window.scrollTo(0, 0);
  }
  function toggle(key, j) {
    s[key] = s[key].includes(j)
      ? s[key].filter((x) => x !== j)
      : [...s[key], j].sort((a, b) => a - b);
    save();
  }
  const keys = [
    "shop",
    "",
    "meals",
    "days",
    "tools",
    "diet",
    "style",
    "",
    "ban",
    "home",
  ];
  let key = $derived(keys[i]);
  let choices = $derived(
    i === 0
      ? [...(s.country ? [] : shops), "Другой"]
      : i === 2
        ? meals
        : i === 3
          ? days
          : i >= 8
            ? foods
            : options[key],
  );
  let allowed = $derived(
    [s.shop >= 0, p.port() > 0, s.meals.length, s.days.length][i] ??
      (i !== 10 || (plan && total <= s.b && s.b > 0)),
  );
</script>

<div class="wizard">
  <aside>
    {#each labels as label, j}<button
        disabled={j >= i}
        class:current={i === j}
        onclick={() => go(j)}
      >
        {j < i ? "✓" : j + 1} · {label}
      </button>{/each}
  </aside>
  <section class="card panel">
    <small>Шаг {i + 1} из 11</small><progress value={i + 1} max="11"></progress>
    <h1>{titles[i]}</h1>
    {#if i === 1}
      {#each ["a", "k"] as k, j}<div class="row">
          <span>{j ? "Дети · ½ порции" : "Взрослые"}</span><button
            disabled={!s[k]}
            onclick={() => {
              s[k]--;
              save();
            }}
          >
            −
          </button>{s[k]}<button
            disabled={s[k] >= 20}
            onclick={() => {
              s[k]++;
              save();
            }}
          >
            +
          </button>
        </div>{/each}
      <p>Порций на приём: {p.port()}</p>
    {:else if i === 7}
      <label>
        <input
          class="checkbox"
          type="checkbox"
          bind:checked={s.target}
          onchange={save}
        /> У меня есть цель на порцию
      </label>
      {#if s.target}{#each ["Ккал", "Белки, г", "Жиры, г", "Углеводы, г"] as name, j}<label>
            {name}<input
              class="input"
              type="number"
              min="0"
              value={s.goal[j]}
              oninput={(e) => {
                s.goal[j] = Math.max(0, +e.currentTarget.value);
                save();
              }}
            />
          </label>{/each}{/if}
    {:else if i === 10}
      <label>
        Рублей на неделю<input
          type="number"
          class="input"
          min="0"
          max="999999"
          value={s.b}
          oninput={(e) => {
            s.b = Math.min(
              999999,
              Math.max(0, Math.round(+e.currentTarget.value)),
            );
            save();
          }}
        />
      </label><input
        type="range"
        aria-label="Бюджет"
        min="0"
        max="30000"
        step="100"
        bind:value={s.b}
        oninput={save}
      />
      {#if plan}{@const n = plan.length * p.port()}
        <h2>≈ {p.money(total)} · {n} порций</h2>
        <p>
          {p.money(Math.round(total / n))} за порцию · {total > s.b
            ? "Не хватает"
            : "Остаток"}
          {p.money(Math.abs(s.b - total))}
        </p>
        <small>Цены примерные, без округления до упаковки.</small>{:else}<p>
          Не нашлось блюд. Проверь технику и исключения.
        </p>{/if}
    {:else}
      {#if i === 0}<select
          aria-label="Страна"
          class="select"
          value={s.country}
          onchange={(e) => {
            s.country = +e.currentTarget.value;
            s.shop = -1;
            save();
          }}
        >
          <option value="0">Россия</option><option value="1">
            Другая страна
          </option>
        </select><small>
          Цены примерные и одинаковые для всех магазинов.
        </small>{/if}
      {#if i === 3}<div class="actions">
          <button
            onclick={() => {
              s.days = [0, 1, 2, 3, 4, 5, 6];
              save();
            }}
          >
            Вся неделя
          </button><button
            onclick={() => {
              s.days = [0, 1, 2, 3, 4];
              save();
            }}
          >
            Будни
          </button>
        </div>{/if}
      {#if i >= 8}<input
          class="input"
          type="search"
          placeholder="Найти продукт"
          bind:value={query}
        />{#if i === 9}<small>Не добавим эти продукты в покупки.</small>
          <div class="actions">
            {#each ["Всё", "Свежее", "Мясо", "Холодильник", "Бакалея"] as name, j}<button
                aria-pressed={cat === j}
                onclick={() => (cat = j)}
              >
                {name}
              </button>{/each}
          </div>{/if}{/if}
      <div class="tiles">
        {#each choices as name, j}{#if !query || name
              .toLowerCase()
              .includes(query.toLowerCase())}{#if !cat || (cat === 4 ? !cats
                    .flat()
                    .includes(j) : cats[cat].includes(j))}
              {@const single = i === 0 || i === 5}{@const parts =
                name.split("|")}<button
                class="btn"
                aria-pressed={single ? s[key] === j : s[key].includes(j)}
                onclick={() => {
                  if (single) {
                    s[key] = j;
                    save();
                  } else toggle(key, j);
                }}
              >
                {i >= 8 ? icons[j] : ""}
                {parts.slice(0, 2).join(" ")}{#if parts[2]}<small>
                    {parts[2]}
                  </small>{/if}
              </button>{/if}{/if}{/each}
      </div>
    {/if}
    <footer>
      {#if i}<button onclick={() => go(i - 1)}>
          Назад
        </button>{:else if hasPrevious}<button onclick={restore}>
          Вернуть меню
        </button>{/if}<button
        class="btn primary"
        disabled={!allowed}
        onclick={() => (i === 10 ? finish(plan) : go(i + 1))}
      >
        {i === 10 ? "Собрать меню" : "Дальше"}
      </button>
    </footer>
  </section>
</div>
