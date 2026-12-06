export const LOBBY_PHOTOS = [
  "100_0264.JPG",
  "100_2119.JPG",
  "100_3423.JPG",
  "100_3642.JPG",
  "100_3645.JPG",
  "100_3656.JPG",
  "100_4122.JPG",
  "100_4222.JPG",
  "100_4256.JPG",
  "101_0976.JPEG",
  "A24A5297.JPG",
  "IMG_0046.JPG",
  "IMG_0203.JPG",
  "IMG_0283.JPG",
  "IMG_0677.JPG",
  "IMG_0903.JPG",
  "IMG_1274.JPG",
  "IMG_1293.JPG",
  "IMG_1762.JPG",
  "IMG_2199.JPG",
  "IMG_2349.HEIC",
  "IMG_3233.JPG",
  "IMG_3735.JPG",
  "IMG_3808 2.JPEG",
  "IMG_3808.JPEG",
  "IMG_3864.JPG",
  "IMG_4686.JPG",
  "IMG_5446.JPG",
  "IMG_5603.JPG",
  "IMG_6525.JPG",
  "IMG_8486.JPG",
  "IMG_8514.JPG",
  "dji_mimo_20260905_112944_20260905142943_1788737609583_photo.JPG",
  "dji_mimo_20260906_133924_20260906133925_1788738188125_photo.JPG",
] as const;

export function lobbyPhoto(index: number) {
  const filename = LOBBY_PHOTOS[index];
  return {
    src: `/photos/${encodeURIComponent(filename).replace(/%2F/g, "/")}`,
    alt: `Lobby photo ${index + 1}`,
  };
}
