export function writeGray(data, pixel, gray) {
  const index = pixel * 4;
  data[index] = gray;
  data[index + 1] = gray;
  data[index + 2] = gray;
  data[index + 3] = 255;
}
