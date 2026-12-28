// Screenshot viewer, copy buttons, loops that play only while they are on screen. Without JS every link still works.
const viewer = document.getElementById("viewer");
const links = [...document.querySelectorAll(".shots a")];
let current = 0;

function show(i) {
  current = (i + links.length) % links.length;
  const a = links[current];
  const img = viewer.querySelector("img");
  img.src = a.dataset.view;
  img.alt = a.dataset.caption;
  viewer.querySelector("p").textContent = a.dataset.caption;
  viewer.querySelector("a").href = a.href;
}

links.forEach((a, i) => a.addEventListener("click", (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  show(i);
  viewer.showModal();
}));
viewer.addEventListener("click", (e) => {
  const step = e.target.closest("[data-step]");
  if (step) show(current + Number(step.dataset.step));
  else if (e.target === viewer || e.target.closest("[data-close]")) viewer.close();
});
viewer.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") show(current + 1);
  if (e.key === "ArrowLeft") show(current - 1);
});

document.querySelectorAll("[data-copy]").forEach((button) => {
  const label = button.textContent;
  button.addEventListener("click", async () => {
    const source = document.querySelector(button.dataset.copy);
    const paragraphs = source.querySelectorAll("p");
    const text = paragraphs.length ? [...paragraphs].map((p) => p.textContent).join("\n\n") : source.textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = button.dataset.done;
      setTimeout(() => { button.textContent = label; }, 1800);
    } catch {
      getSelection().selectAllChildren(source);
    }
  });
});

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const watch = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) target.play().catch(() => {});
      else target.pause();
    }
  }, { threshold: 0.4 });
  document.querySelectorAll(".loops video").forEach((v) => watch.observe(v));
}
