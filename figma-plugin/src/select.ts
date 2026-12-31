/**
 * The Lite Select (the same file as in the plugins of `rahmanhp/lite`) for a plugin window, without React. The list of a native `<select>` is
 * drawn by the system, so it ignores the theme of the window and can be wider than it.
 *
 * Markup: `<button type="button" class="select" id="…" aria-labelledby="label id value id"><span id="value id"></span>chevron</button>`.
 */

const CHECK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
/** Space between the button, the list and the bottom of the window, in px. */
const GAP = 4;
/** Letters typed within this time search as one word, in ms. */
const TYPING = 700;

/** Wires the button and its list. `set` fills the options and picks one, the first unless told otherwise; `value` is the index of the picked one. */
export function selectMenu(button: HTMLButtonElement, onChange: (value: number) => void) {
  const text = button.querySelector("span")!;
  const list = document.createElement("div");
  let labels: string[] = [];
  let picked = 0;
  let active = 0;
  let typed = "";
  let timer: ReturnType<typeof setTimeout> | undefined;

  list.id = `${button.id}-list`;
  list.className = "menu";
  list.hidden = true;
  list.setAttribute("role", "listbox");
  // The list has the name of the field, without the picked value.
  list.setAttribute("aria-labelledby", (button.getAttribute("aria-labelledby") ?? "").split(" ")[0]);
  button.setAttribute("role", "combobox");
  button.setAttribute("aria-haspopup", "listbox");
  button.setAttribute("aria-controls", list.id);
  button.setAttribute("aria-expanded", "false");
  button.after(list);

  const options = () => [...list.children] as HTMLElement[];
  const mark = (index: number, scroll = true) => {
    active = Math.min(Math.max(index, 0), labels.length - 1);
    options().forEach((option, i) => option.toggleAttribute("data-active", i === active));
    button.setAttribute("aria-activedescendant", `${list.id}-${active}`);
    if (scroll) options()[active]?.scrollIntoView({ block: "nearest" });
  };
  const close = () => {
    list.hidden = true;
    button.setAttribute("aria-expanded", "false");
    button.removeAttribute("aria-activedescendant");
  };
  const open = () => {
    if (!labels.length) return;
    const box = button.getBoundingClientRect();
    const [below, over] = [window.innerHeight - box.bottom - 2 * GAP, box.top - 2 * GAP];
    list.hidden = false;
    list.style.maxHeight = "";
    const up = list.offsetHeight > below && over > below;
    Object.assign(list.style, {
      left: `${box.left}px`,
      width: `${box.width}px`,
      maxHeight: `${up ? over : below}px`,
      top: up ? "" : `${box.bottom + GAP}px`,
      bottom: up ? `${window.innerHeight - box.top + GAP}px` : "",
    });
    button.setAttribute("aria-expanded", "true");
    mark(picked);
  };
  const show = () => {
    text.textContent = labels[picked] ?? "";
    options().forEach((option, i) => option.setAttribute("aria-selected", String(i === picked)));
  };
  const pick = (index: number) => {
    close();
    if (index === picked) return;
    picked = index;
    show();
    onChange(picked);
  };
  /** The next option that starts with the typed letters; one letter again and again goes through its options. */
  const search = (key: string) => {
    clearTimeout(timer);
    timer = setTimeout(() => (typed = ""), TYPING);
    typed += key.toLowerCase();
    const same = [...typed].every((letter) => letter === typed[0]);
    const word = same ? typed[0] : typed;
    for (let i = same ? 1 : 0; i <= labels.length; i++) {
      const index = (active + i) % labels.length;
      if (labels[index].toLowerCase().startsWith(word)) return mark(index);
    }
  };

  button.addEventListener("click", () => (list.hidden ? open() : close()));
  button.addEventListener("blur", close);
  button.addEventListener("keydown", (event) => {
    const { key } = event;
    const letter = key.length === 1 && key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey;
    if (list.hidden) {
      if (!letter && !["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return;
      open();
      if (key === "Home") mark(0);
      if (key === "End") mark(labels.length - 1);
    } else if (key === "ArrowDown") mark(active + 1);
    else if (key === "ArrowUp") mark(active - 1);
    else if (key === "Home" || key === "PageUp") mark(0);
    else if (key === "End" || key === "PageDown") mark(labels.length - 1);
    else if (key === "Escape") close();
    else if (key === "Tab") return pick(active);
    else if (key === "Enter" || (key === " " && !typed)) pick(active);
    else if (key === " ") search(key);
    else if (!letter) return;
    if (letter) search(key);
    event.preventDefault();
  });
  // A press on the list keeps the focus on the button.
  list.addEventListener("pointerdown", (event) => event.preventDefault());
  list.addEventListener("mousedown", (event) => event.preventDefault());
  const indexOf = (event: Event) => options().indexOf((event.target as HTMLElement).closest<HTMLElement>('[role="option"]')!);
  list.addEventListener("pointermove", (event) => {
    const index = indexOf(event);
    if (index >= 0 && index !== active) mark(index, false);
  });
  list.addEventListener("click", (event) => {
    const index = indexOf(event);
    if (index >= 0) pick(index);
  });
  window.addEventListener("resize", close);

  return {
    get value() {
      return picked;
    },
    set(next: string[], index = 0) {
      close();
      labels = next;
      picked = index;
      list.replaceChildren(
        ...labels.map((label, i) => {
          const option = document.createElement("div");
          option.id = `${list.id}-${i}`;
          option.setAttribute("role", "option");
          option.innerHTML = `<span></span>${CHECK}`;
          option.firstElementChild!.textContent = label;
          return option;
        }),
      );
      show();
    },
  };
}
