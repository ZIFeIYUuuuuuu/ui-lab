export function mount(root, members) {
  const row = document.createElement("div");
  row.className = "avatars";
  const list = document.createElement("div");
  list.className = "roster";
  list.hidden = true;
  members.forEach(({ name, role, initials, online }, i) => {
    const label = name + " · " + role + (online ? " · 在线" : " · 离线");
    if (i >= 4) {
      const person = document.createElement("div");
      person.textContent = label;
      list.append(person);
      return;
    }
    const avatar = document.createElement("button");
    avatar.className = "avatar";
    avatar.type = "button";
    avatar.dataset.online = online;
    avatar.setAttribute("aria-label", label);
    avatar.textContent = initials;
    const tip = document.createElement("span");
    tip.textContent = name + " · " + role;
    avatar.append(tip);
    row.append(avatar);
  });
  if (members.length > 4) {
    const more = document.createElement("button");
    more.textContent = "+" + (members.length - 4);
    more.setAttribute("aria-label", "更多成员");
    more.setAttribute("aria-expanded", "false");
    more.onclick = () => {
      list.hidden = !list.hidden;
      more.setAttribute("aria-expanded", String(!list.hidden));
    };
    row.append(more);
  }
  root.replaceChildren(row, list);
}
