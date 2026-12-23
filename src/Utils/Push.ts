import { getJson, postJson } from "../Auth/Request";
import { getTokenPayload } from "../Auth/token";


const OWNER_KEY = "cerca_push_user";

const enabledKey = () => `cerca_push_enabled:${getTokenPayload()?.id ?? ""}`;

export type PushStatus = "on" | "off" | "denied" | "ios" | "unsupported";

const isSupported = () =>
  "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;


const isIos = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

const toUint8Array = (base64Url: string) => {
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
};

const getSubscription = async () => {
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager.getSubscription()) ?? null;
};

async function checkStatus(): Promise<PushStatus> {

  if (!isSupported()) return isIos() ? "ios" : "unsupported";
  if (Notification.permission === "denied") return "denied";
  const mine = localStorage.getItem(OWNER_KEY) === getTokenPayload()?.id;
  if (mine && (await getSubscription())) return "on";


  if (Notification.permission === "granted" && localStorage.getItem(enabledKey())) {
    try {
      await subscribeToPush();
      return "on";
    } catch {
      return "off";
    }
  }
  return "off";
}


let pending: Promise<PushStatus> | null = null;

export function getPushStatus(): Promise<PushStatus> {
  pending ??= checkStatus().finally(() => {
    pending = null;
  });
  return pending;
}

export async function subscribeToPush() {

  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("No diste permiso para las notificaciones");

  const { publicKey } = await getJson<{ publicKey: string }>("/push/public-key");
  await navigator.serviceWorker.register("/sw.js");
  const registration = await navigator.serviceWorker.ready;

  // Si quedó una suscripción anterior, se reemplaza
  await (await registration.pushManager.getSubscription())?.unsubscribe();
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: toUint8Array(publicKey),
  });

  try {
    await postJson("/push/subscribe", subscription.toJSON());
    localStorage.setItem(OWNER_KEY, getTokenPayload()?.id ?? "");
    localStorage.setItem(enabledKey(), "1");
  } catch (error) {
    await subscription.unsubscribe();
    throw error;
  }
}


export async function disconnectPush() {
  if (!isSupported()) return;
  const subscription = await getSubscription();
  localStorage.removeItem(OWNER_KEY);
  if (!subscription) return;
  const { endpoint } = subscription;

  await subscription.unsubscribe();
  await postJson("/push/unsubscribe", { endpoint });
}


export async function unsubscribeFromPush() {
  localStorage.removeItem(enabledKey());
  await disconnectPush();
}