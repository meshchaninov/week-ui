<script lang="ts">
  import { onMount, tick, untrack } from "svelte";
  import Survey from "$lib/Survey.svelte";
  import Week from "$lib/Week.svelte";
  import { valid, initial } from "$lib/planner";
  type Plan = Omit<
    typeof initial,
    "done" | "fav" | "ban" | "style" | "home"
  > & {
    done: number[];
    fav: number[];
    ban: number[];
    style: number[];
    home: number[];
    plan?: number[];
  };
  type Payload = { current: Plan; previous: Plan | null };
  let { data }: { data: { payload: Payload; revision: number } } = $props();
  const start = untrack(() => data);
  let s = $state(start.payload.current),
    previous = $state(start.payload.previous),
    revision = start.revision;
  let legacy = $state<Payload | null>(null),
    status = $state(revision ? "Сохранено" : ""),
    busy = false,
    dirty = false;
  onMount(() => {
    if (revision) return;
    try {
      const read = (key: string) => {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const value = { ...initial, ...JSON.parse(raw) };
        return valid(value) ? value : null;
      };
      const current = read("easy2"),
        old = read("old2");
      if (current)
        legacy = {
          current,
          previous: current.page !== 11 && old?.page === 11 ? old : null,
        };
    } catch {
      status = "Не удалось прочитать старое меню";
    }
  });
  async function save() {
    legacy = null;
    dirty = true;
    status = "Сохраняю…";
    if (busy) return;
    busy = true;
    try {
      while (dirty) {
        await tick();
        dirty = false;
        const response = await fetch("/api/plan", {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ revision, payload: { current: s, previous } }),
          keepalive: true,
        });
        if (response.status === 409) {
          status = "Меню изменено в другой вкладке. Обнови страницу.";
          return;
        }
        if (!response.ok) throw Error();
        revision = (await response.json()).revision;
      }
      status = "Сохранено";
    } catch {
      status = "Не сохранено";
    } finally {
      busy = false;
    }
  }
  function edit(page: number) {
    previous = structuredClone($state.snapshot(s));
    s.page = page;
    save();
  }
  function restore() {
    if (!previous) return;
    s = { ...previous, fav: s.fav };
    previous = null;
    save();
  }
  function finish(plan: number[]) {
    s = { ...s, page: 11, plan, done: [] };
    previous = null;
    save();
    window.scrollTo(0, 0);
  }
</script>

<svelte:head><title>Лёгкость · Планировщик питания</title></svelte:head>
<main>
  <header>
    <b>🌱 Лёгкость</b><small aria-live="polite">
      {status}
    </small>{#if status === "Не сохранено"}<button onclick={save}>
        Повторить
      </button>{/if}
  </header>
  {#if legacy}<section class="panel card">
      <h2>Нашла данные в этом браузере</h2>
      <p>Перенести их на сервер? Локальная копия останется на месте.</p>
      <button
        class="primary"
        onclick={() => {
          if (legacy) {
            s = legacy.current;
            previous = legacy.previous;
            save();
          }
        }}
      >
        Перенести меню
      </button><button onclick={() => (legacy = null)}>Начать заново</button>
    </section>
  {:else if s.page === 11}<Week bind:s {edit} {save} />{:else}<Survey
      bind:s
      {save}
      {restore}
      hasPrevious={!!previous}
      {finish}
    />{/if}
</main>
