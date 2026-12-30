/*=========== ↓ Burger Navigation Menu ↓ ===========*/

function openMenu() {
  const navList = document.querySelector(".nav-links");
  const hamburger = document.querySelector(".nav__hamburger");

  const isOpen = navList.classList.toggle("open");

  hamburger.classList.toggle("open", isOpen);
  hamburger.setAttribute("aria-expanded", isOpen);
}

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    const navList = document.querySelector(".nav-links");
    const hamburger = document.querySelector(".nav__hamburger");

    navList.classList.remove("open");
    hamburger.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
  });
});
