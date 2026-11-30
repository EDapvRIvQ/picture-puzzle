import { pictureFromCanvas, type Picture } from "./picture";

export function drawSamplePicture(): Picture {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1100;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not draw the sample picture");
  }

  const sky = ctx.createLinearGradient(0, 0, 0, 760);
  sky.addColorStop(0, "#7ec8f8");
  sky.addColorStop(1, "#d9f3ff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#ffe56a";
  ctx.beginPath();
  ctx.arc(250, 190, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f2b830";
  ctx.lineWidth = 10;
  for (let ray = 0; ray < 10; ray += 1) {
    const angle = (ray / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(250 + Math.cos(angle) * 110, 190 + Math.sin(angle) * 110);
    ctx.lineTo(250 + Math.cos(angle) * 150, 190 + Math.sin(angle) * 150);
    ctx.stroke();
  }

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(980, 180, 90, 46, 0, 0, Math.PI * 2);
  ctx.ellipse(1060, 200, 70, 38, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#67b15a";
  ctx.beginPath();
  ctx.moveTo(0, 820);
  ctx.quadraticCurveTo(400, 700, 800, 840);
  ctx.quadraticCurveTo(1200, 960, 1600, 760);
  ctx.lineTo(1600, 1100);
  ctx.lineTo(0, 1100);
  ctx.fill();

  ctx.fillStyle = "#4f9648";
  ctx.beginPath();
  ctx.ellipse(1180, 900, 340, 90, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#3e342c";
  ctx.fillRect(1120, 620, 36, 210);
  ctx.fillStyle = "#2f8a45";
  ctx.beginPath();
  ctx.arc(1138, 560, 110, 0, Math.PI * 2);
  ctx.arc(1040, 620, 80, 0, Math.PI * 2);
  ctx.arc(1230, 630, 86, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f4efe6";
  ctx.fillRect(620, 560, 280, 230);
  ctx.fillStyle = "#e07a3d";
  ctx.beginPath();
  ctx.moveTo(590, 560);
  ctx.lineTo(760, 420);
  ctx.lineTo(930, 560);
  ctx.fill();
  ctx.fillStyle = "#8fd0f2";
  ctx.fillRect(660, 610, 70, 60);
  ctx.fillRect(790, 610, 70, 60);
  ctx.fillStyle = "#c4683a";
  ctx.fillRect(730, 660, 60, 130);
  ctx.fillStyle = "#f2c14e";
  ctx.beginPath();
  ctx.arc(778, 725, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#3aa0c8";
  ctx.beginPath();
  ctx.ellipse(280, 960, 180, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7fd0ea";
  ctx.beginPath();
  ctx.ellipse(250, 948, 90, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  const flowers = [
    { x: 470, y: 900, color: "#ef5d7a" },
    { x: 520, y: 940, color: "#f2c14e" },
    { x: 980, y: 930, color: "#ef7d32" },
    { x: 1360, y: 880, color: "#d94f8a" },
  ];
  for (const flower of flowers) {
    ctx.fillStyle = "#2f7d4a";
    ctx.fillRect(flower.x - 4, flower.y, 8, 70);
    ctx.fillStyle = flower.color;
    for (let petal = 0; petal < 5; petal += 1) {
      const angle = (petal / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(flower.x + Math.cos(angle) * 16, flower.y + Math.sin(angle) * 16, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffe56a";
    ctx.beginPath();
    ctx.arc(flower.x, flower.y, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#3d4654";
  ctx.beginPath();
  ctx.ellipse(1420, 250, 34, 12, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1450, 246);
  ctx.quadraticCurveTo(1500, 180, 1460, 150);
  ctx.quadraticCurveTo(1470, 210, 1430, 236);
  ctx.fill();

  return pictureFromCanvas(canvas, "Sample picture");
}
