import { useSyncExternalStore } from "react";
import { deleteJson, getJson, putJson } from "../Auth/Request";
import { getTokenPayload } from "../Auth/token";

const SIZE = 256; 


let avatar: string | null = null;
let owner: string | null = null;
const listeners = new Set<() => void>();

const update = (next: string | null) => {
  avatar = next;
  listeners.forEach((listener) => listener());
};


export const loadAvatar = async () => {
  const userId = getTokenPayload()?.id;
  if (!userId || owner === userId) return;
  owner = userId;
  update(null);
  try {
    const user = await getJson<{ avatar?: string }>("/me");
    if (owner === userId) update(user.avatar ?? null);
  } catch {
    owner = null; 
  }
};


const toSquareJpeg = async (file: File) => {
  const image = await createImageBitmap(file).catch(() => {
    throw new Error("No pudimos abrir esa imagen. Probá con una foto JPG o PNG.");
  });
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No se pudo preparar la foto");

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, SIZE, SIZE);
  context.drawImage(
    image,
    (image.width - side) / 2,
    (image.height - side) / 2,
    side,
    side,
    0,
    0,
    SIZE,
    SIZE,
  );
  image.close();
  return canvas.toDataURL("image/jpeg", 0.85);
};

export const saveAvatar = async (file: File) => {
  const next = await toSquareJpeg(file);
  await putJson("/me/avatar", { avatar: next });
  owner = getTokenPayload()?.id ?? null;
  update(next);
};

export const removeAvatar = async () => {
  await deleteJson("/me/avatar");
  update(null);
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};


export const useAvatar = () =>
  useSyncExternalStore(subscribe, () => (owner === getTokenPayload()?.id ? avatar : null));