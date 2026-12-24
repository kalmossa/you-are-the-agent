// The licence is a picture, so that it can be downloaded and posted anywhere.
import { mascot } from "./mascot.js";

const night = "#17201e";
const paper = "#eef3f0";
const amber = "#f0a92b";
const soft = "#52625c";

const loadMascot = (mood) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = `data:image/svg+xml,${encodeURIComponent(mascot(mood))}`;
  });

/** content: { title, name, rank, score, office, missions: [{ title, you, ai }], you, ai, url, mood } */
export async function drawLicence(canvas, content) {
  const family = '"Atkinson Hyperlegible Next", "Segoe UI", sans-serif';
  const [face] = await Promise.all([loadMascot(content.mood), ...[400, 600, 800].map((w) => document.fonts.load(`${w} 40px ${family}`).catch(() => {}))]);
  const c = canvas.getContext("2d");
  const write = (text, x, y, size, { weight = 400, color = night, align = "left", width } = {}) => {
    c.font = `${weight} ${size}px ${family}`;
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(text, x, y, width);
  };

  c.fillStyle = night;
  c.fillRect(0, 0, 1200, 630);
  c.fillStyle = paper;
  c.beginPath();
  c.roundRect(48, 48, 1104, 534, 28);
  c.fill();
  c.fillStyle = amber;
  c.beginPath();
  c.roundRect(48, 48, 1104, 84, [28, 28, 0, 0]);
  c.fill();
  write(content.title, 88, 104, 38, { weight: 800 });
  write(content.url, 1112, 102, 24, { align: "right" });

  c.drawImage(face, 84, 158, 228, 210);
  write(content.name, 88, 428, 44, { weight: 800, width: 400 });
  write(content.rank, 88, 472, 30, { weight: 600, color: soft, width: 400 });
  write(content.score, 88, 512, 28, { color: soft, width: 400 });
  write(content.office, 88, 550, 28, { color: soft, width: 400 });

  write(content.you, 960, 184, 24, { weight: 600, color: soft, align: "right" });
  write(content.ai, 1112, 184, 24, { weight: 600, color: soft, align: "right" });
  content.missions.forEach((mission, i) => {
    const y = 236 + i * 58;
    c.fillStyle = "#cbd6d1";
    c.fillRect(540, y - 40, 572, 2);
    write(mission.title, 540, y, 28, { weight: 600, width: 300 });
    for (let star = 0; star < 3; star++) write("★", 868 + star * 32, y + 1, 32, { color: star < mission.you ? "#c97f00" : "#cbd6d1" });
    write(mission.ai, 1112, y, 28, { align: "right" });
  });
}
