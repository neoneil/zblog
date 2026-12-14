export const postMediaLimit = 4 * 1024 * 1024;

export const postMediaFields = [
  { name: "cover_image", label: "封面图片", kind: "image" },
  { name: "middle_image", label: "正文中间图片", kind: "image" },
  { name: "end_image", label: "文末图片", kind: "image" },
  { name: "audio_url", label: "文章音频", kind: "audio" },
] as const;

export type PostMediaField = (typeof postMediaFields)[number]["name"];

export const postMediaFilename = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(png|jpg|webp|gif|mp3)$/;
