import { FFmpeg } from "https://unpkg.com/@ffmpeg/ffmpeg@0.12.6/dist/esm/index.js";
import { fetchFile } from "https://unpkg.com/@ffmpeg/util@0.12.1/dist/esm/index.js";

const ffmpeg = new FFmpeg();
const statusEl = document.getElementById("status");
const previewEl = document.getElementById("preview");

async function loadFFmpeg() {
  if (!ffmpeg.loaded) {
    statusEl.innerText = "⏳ 正在加载转换核心（首次较慢）...";
    await ffmpeg.load({
      coreURL: "https://unpkg.com/@ffmpeg/core@0.12.6/dist/ffmpeg-core.js",
    });
  }
}

document.getElementById("convert").onclick = async () => {
  const fileInput = document.getElementById("upload");
  const fps = document.getElementById("fps").value;

  if (!fileInput.files.length) {
    alert("请先选择 GIF 或 MP4 文件");
    return;
  }

  const file = fileInput.files[0];
  previewEl.innerHTML = "";

  await loadFFmpeg();

  statusEl.innerText = "🎬 正在解析动画...";
  await ffmpeg.writeFile(file.name, await fetchFile(file));

  await ffmpeg.exec([
    "-i", file.name,
    "-vf", `fps=${fps}`,
    "frame_%04d.png"
  ]);

  statusEl.innerText = "📦 导出序列帧中...";

  let count = 0;
  for (let i = 1; i < 9999; i++) {
    const name = `frame_${String(i).padStart(4, "0")}.png`;
    try {
      const data = await ffmpeg.readFile(name);
      const blob = new Blob([data.buffer], { type: "image/png" });
      const url = URL.createObjectURL(blob);

      // 预览
      const img = document.createElement("img");
      img.src = url;
      previewEl.appendChild(img);

      // 自动下载
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();

      count++;
    } catch {
      break;
    }
  }

  statusEl.innerText = `✅ 完成！共导出 ${count} 帧`;
};
