export function bindText(el, obs){
  obs.subscribe(v => { el.textContent = v ?? ""; });
}

export function bindList(container, obs, render){
  obs.subscribe(items => {
    container.innerHTML = "";
    (items || []).forEach(i => container.insertAdjacentHTML("beforeend", render(i)));
  });
}
