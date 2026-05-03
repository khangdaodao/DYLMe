const upload = document.getElementById("upload");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const downloadBtn = document.getElementById("download");

upload.addEventListener("change", function(e) {
  const file = e.target.files[0];
  if (!file) return;

  const img = new Image();
  img.src = URL.createObjectURL(file);

  img.onload = function() {
    canvas.width = img.width;
    canvas.height = img.height;

    ctx.drawImage(img, 0, 0);

    removeBackground();
  };
});

function removeBackground() {
  let imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let data = imageData.data;
  let width = canvas.width;
  let height = canvas.height;

  let visited = new Array(width * height).fill(false);
  let stack = [];

  function isWhite(i) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];
    return r > 200 && g > 200 && b > 200;
  }

  function getIndex(x, y) {
    return (y * width + x) * 4;
  }

  // 🧠 Bắt đầu từ viền
  for (let x = 0; x < width; x++) {
    stack.push([x, 0]);
    stack.push([x, height - 1]);
  }
  for (let y = 0; y < height; y++) {
    stack.push([0, y]);
    stack.push([width - 1, y]);
  }

  while (stack.length) {
    let [x, y] = stack.pop();
    let idx1D = y * width + x;

    if (visited[idx1D]) continue;
    visited[idx1D] = true;

    let i = getIndex(x, y);

    if (!isWhite(i)) continue;

    // Xóa pixel
    data[i + 3] = 0;

    // Lan ra 4 hướng
    if (x > 0) stack.push([x - 1, y]);
    if (x < width - 1) stack.push([x + 1, y]);
    if (y > 0) stack.push([x, y - 1]);
    if (y < height - 1) stack.push([x, y + 1]);
  }

  ctx.putImageData(imageData, 0, 0);
}

downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "no-bg.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});