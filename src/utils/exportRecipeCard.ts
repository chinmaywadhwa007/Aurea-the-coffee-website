import type { CupLayer } from '../types/coffee';

export interface RecipeCardPayload {
  eyebrow: string;
  title: string;
  subtitle: string;
  volumeLabel: string;
  layers: CupLayer[];
  specs: Array<[string, string]>;
  notes: string[];
  filename: string;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function downloadRecipeCard(payload: RecipeCardPayload): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm alabaster background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#FDFCF9');
  bgGrad.addColorStop(0.55, '#FAF7F0');
  bgGrad.addColorStop(1, '#F1E9D9');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Double hairline gold letterpress frame
  ctx.strokeStyle = 'rgba(184, 147, 74, 0.52)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, width - 84, height - 84);
  ctx.strokeStyle = 'rgba(184, 147, 74, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(56, 56, width - 112, height - 112);

  // Masthead
  ctx.textAlign = 'center';
  ctx.fillStyle = '#856527';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('AURÉA  ·  ATLAS OF COFFEE', width / 2, 118);

  // Small gold diamond separator
  ctx.save();
  ctx.translate(width / 2, 148);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#B8934A';
  ctx.fillRect(-5, -5, 10, 10);
  ctx.restore();

  // Eyebrow
  ctx.fillStyle = '#856527';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(payload.eyebrow.toUpperCase(), width / 2, 206);

  // Title
  ctx.fillStyle = '#1E1B18';
  ctx.font = '500 72px "Cormorant Garamond", Georgia, serif';
  const titleLines = wrapText(ctx, payload.title, 860);
  let y = 286;
  for (const line of titleLines.slice(0, 2)) {
    ctx.fillText(line, width / 2, y);
    y += 76;
  }

  // Subtitle
  ctx.fillStyle = '#5A5248';
  ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
  const subLines = wrapText(ctx, payload.subtitle, 820);
  y += 6;
  for (const line of subLines.slice(0, 2)) {
    ctx.fillText(line, width / 2, y);
    y += 34;
  }

  // Stylized porcelain cup diagram showing exact liquid ratios
  const cupTop = y + 36;
  const cupBottom = cupTop + 250;
  const cupWTop = 210;
  const cupWBot = 160;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(width / 2 - cupWTop / 2, cupTop);
  ctx.lineTo(width / 2 - cupWBot / 2, cupBottom);
  ctx.quadraticCurveTo(width / 2, cupBottom + 24, width / 2 + cupWBot / 2, cupBottom);
  ctx.lineTo(width / 2 + cupWTop / 2, cupTop);
  ctx.closePath();
  ctx.save();
  ctx.clip();

  const totalRatio = payload.layers.reduce((sum, l) => sum + l.ratio, 0) || 1;
  let layerY = cupBottom + 18;
  const totalH = cupBottom - cupTop + 18;
  for (const layer of payload.layers) {
    const h = (layer.ratio / totalRatio) * totalH;
    layerY -= h;
    ctx.fillStyle = layer.color;
    ctx.fillRect(width / 2 - cupWTop / 2 - 4, layerY, cupWTop + 8, h + 1);
  }
  ctx.restore();

  // Gold rim & cup outline
  ctx.strokeStyle = '#B8934A';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Volume badge beneath cup
  ctx.fillStyle = '#856527';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(payload.volumeLabel.toUpperCase(), width / 2, cupBottom + 62);

  // Spec cards box
  let boxTop = cupBottom + 96;
  const padX = 110;
  const boxW = width - padX * 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = 'rgba(184, 147, 74, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(padX, boxTop, boxW, payload.specs.length * 58 + 24);
  ctx.strokeRect(padX, boxTop, boxW, payload.specs.length * 58 + 24);

  payload.specs.forEach(([k, v], i) => {
    const ry = boxTop + 48 + i * 58;
    if (i > 0) {
      ctx.strokeStyle = 'rgba(184, 147, 74, 0.22)';
      ctx.beginPath();
      ctx.moveTo(padX + 28, ry - 32);
      ctx.lineTo(padX + boxW - 28, ry - 32);
      ctx.stroke();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6E655B';
    ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(k, padX + 30, ry);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1E1B18';
    ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
    const trimmed = v.length > 38 ? `${v.slice(0, 36)}…` : v;
    ctx.fillText(trimmed, padX + boxW - 30, ry);
  });

  // Notes
  let notesY = boxTop + payload.specs.length * 58 + 80;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#856527';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TASTING & COMBINATION NOTES', width / 2, notesY);
  notesY += 34;

  ctx.fillStyle = '#474038';
  ctx.font = '400 21px "Plus Jakarta Sans", sans-serif';
  for (const note of payload.notes.slice(0, 2)) {
    const lines = wrapText(ctx, `“${note}”`, 820);
    for (const line of lines.slice(0, 2)) {
      if (notesY < height - 130) {
        ctx.fillText(line, width / 2, notesY);
        notesY += 30;
      }
    }
    notesY += 12;
  }

  // Footer stamp
  ctx.fillStyle = '#856527';
  ctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Every Bean. Every Pour. In Quiet Gold.', width / 2, height - 88);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  if (!blob) return;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${payload.filename}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
