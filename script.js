const glow = document.querySelector(".cursor-glow");
document.addEventListener("mousemove", e => {
  glow.style.left = e.clientX + "px";
  glow.style.top = e.clientY + "px";
});

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
menuBtn.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

document.querySelectorAll("#navLinks a").forEach(link => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

const style = document.createElement("style");
style.textContent = `
@media(max-width:900px){
  #navLinks.open{display:flex;position:absolute;top:70px;left:0;right:0;padding:22px 6%;flex-direction:column;gap:20px;background:rgba(7,7,10,.97);border-bottom:1px solid #222}
}
`;
document.head.appendChild(style);

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add("show");
      observer.unobserve(entry.target);
    }
  });
},{threshold:.12});

document.querySelectorAll(".section, .project, .skill-card, .timeline-item").forEach(el => {
  el.classList.add("scroll-reveal");
  observer.observe(el);
});

const revealStyle = document.createElement("style");
revealStyle.textContent = `
.scroll-reveal{opacity:0;transform:translateY(25px);transition:opacity .7s ease,transform .7s ease}
.scroll-reveal.show{opacity:1;transform:none}
`;
document.head.appendChild(revealStyle);
