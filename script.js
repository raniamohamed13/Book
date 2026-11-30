const API = "https://openlibrary.org";
const FIELDS = "title,author_name,cover_i,key";
const CATS = [
  { name: "Fiction", subject: "fiction", icon: "📚" },
  { name: "Science", subject: "science", icon: "🔬" },
  { name: "History", subject: "history", icon: "🏛️" },
  { name: "Romance", subject: "romance", icon: "💌" }
];
// Fallback shown only if the API can't be reached
const SAMPLE = [
  ["Pride and Prejudice","Jane Austen"],["1984","George Orwell"],["The Hobbit","J.R.R. Tolkien"],["Frankenstein","Mary Shelley"],
  ["Dracula","Bram Stoker"],["Jane Eyre","Charlotte Brontë"],["Moby-Dick","Herman Melville"],["Great Expectations","Charles Dickens"]
].map(([title, a]) => ({ title, author_name: [a] }));

function bookCard(b) {
  const el = document.createElement("a");
  el.className = "book";
  el.href = b.key ? API + b.key : "#";
  el.target = "_blank";
  el.rel = "noopener";
  const cover = document.createElement("div");
  cover.className = "cover";
  if (b.cover_i) {
    const img = new Image();
    img.loading = "lazy";
    img.alt = "Cover of " + b.title;
    img.src = `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg`;
    img.onerror = () => { img.remove(); cover.textContent = b.title; };
    cover.appendChild(img);
  } else cover.textContent = b.title;
  const info = document.createElement("div");
  info.className = "info";
  const t = document.createElement("b"); t.textContent = b.title;
  const au = document.createElement("span");
  au.textContent = (b.author_name && b.author_name[0]) || "Unknown author";
  info.append(t, au);
  el.append(cover, info);
  return el;
}

async function fetchBooks(query, limit = 8) {
  const url = `${API}/search.json?q=${encodeURIComponent(query)}&sort=rating&limit=${limit * 3}&fields=${FIELDS}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("API error");
  const data = await res.json();
  const withCover = data.docs.filter(d => d.cover_i);
  return (withCover.length >= limit ? withCover : data.docs).slice(0, limit);
}

function show(grid, books) {
  grid.replaceChildren(...books.map(bookCard));
}

async function fill(grid, query, noteEl) {
  grid.innerHTML = '<p class="note">Loading books…</p>';
  try {
    show(grid, await fetchBooks(query));
    if (noteEl) noteEl.textContent = "";
  } catch (e) {
    show(grid, SAMPLE);
    if (noteEl) noteEl.textContent = "Couldn’t reach Open Library right now, so sample titles are shown.";
  }
}

const catsEl = document.getElementById("cats");
const catGrid = document.getElementById("catGrid");
const catTitle = document.getElementById("catTitle");

CATS.forEach((c, i) => {
  const btn = document.createElement("button");
  btn.className = "cat";
  btn.innerHTML = `<span class="ic">${c.icon}</span><strong></strong>`;
  btn.querySelector("strong").textContent = c.name;
  btn.onclick = () => selectCat(c, btn);
  catsEl.appendChild(btn);
  if (i === 0) selectCat(c, btn);
});

function selectCat(c, btn) {
  document.querySelectorAll(".cat").forEach(b => b.classList.remove("on"));
  btn.classList.add("on");
  catTitle.textContent = "Popular in " + c.name;
  fill(catGrid, "subject:" + c.subject);
}

fill(document.getElementById("featuredGrid"), "subject:classics", document.getElementById("featuredNote"));
document.getElementById("yr").textContent = new Date().getFullYear();
document.querySelectorAll(".links a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("menu")));
