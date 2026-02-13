const video = document.getElementById("mainVideo");
const music = document.getElementById("bgMusic");
const tapLayer = document.getElementById("tapLayer");
const sections = document.querySelectorAll(".section");

let started = false;

/* TAP START */
tapLayer.addEventListener("pointerdown", () => {
  if (started) return;
  started = true;

  tapLayer.style.display = "none";

  video.currentTime = 0;
  video.play().catch(()=>{});

  music.currentTime = 0;
  music.play().catch(()=>{});
});

/* SCROLL → VIDEO SEEK */
window.addEventListener("scroll", () => {
  if (!started) return;

  let closest = null;
  let min = Infinity;

  sections.forEach(sec => {
    const rect = sec.getBoundingClientRect();
    const d = Math.abs(rect.top);
    if (d < min) {
      min = d;
      closest = sec;
    }
  });

  if (!closest) return;

  const t = parseFloat(closest.dataset.time);

  if (Math.abs(video.currentTime - t) > 0.4) {
    video.currentTime = t;
  }
});

/* SCRATCH */
document.querySelectorAll(".scratch").forEach(section => {
  const canvas = document.createElement("canvas");
  section.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  function setup() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const img = new Image();
    img.src = "assets/scratch-texture.png";

    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      ctx.font = "bold 26px serif";
      ctx.fillStyle = "#5c3a00";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Scratch to Reveal", canvas.width / 2, canvas.height / 2);
    };
  }

  setup();
  window.addEventListener("resize", setup);

  let scratching = false;

  canvas.addEventListener("pointerdown", () => {
    scratching = true;
    document.body.style.overflow = "hidden";
  });

  window.addEventListener("pointerup", () => {
    scratching = false;
    document.body.style.overflow = "";
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!scratching) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 45, 0, Math.PI * 2);
    ctx.fill();

    checkReveal(canvas, ctx);
  });
});

function checkReveal(canvas, ctx) {
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let clear = 0;

  for (let i = 3; i < data.length; i += 4) {
    if (data[i] === 0) clear++;
  }

  const percent = clear / (data.length / 4);

  if (percent > 0.5) {
    canvas.style.opacity = 0;
  }
}
