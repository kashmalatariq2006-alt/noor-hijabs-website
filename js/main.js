// main.js - shows or hides the menu on small screens
const btn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");
btn.addEventListener("click", function () {
  const open = nav.classList.toggle("open");
  btn.setAttribute("aria-expanded", open);
});
