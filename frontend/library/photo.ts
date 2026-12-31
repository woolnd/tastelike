// 사장님이 고른 사진을 작게 줄이는 파일이다.
// 사진 파일 → 긴 쪽 1024픽셀로 줄이기 → 화면에 넣을 주소 흐름이다.
const MAX_LENGTH = 1024;

export async function shrinkPhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_LENGTH / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}
