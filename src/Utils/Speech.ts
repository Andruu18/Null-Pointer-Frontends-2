export const isSpeechSupported = () =>
  "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;


const SKIP = '[aria-hidden="true"], button, input, textarea, select, script, style';

const getBlock = (node: Node) => {
  let element = node.parentElement;
  while (element?.parentElement && getComputedStyle(element).display.startsWith("inline")) {
    element = element.parentElement;
  }
  return element;
};


export const getReadableText = (root: HTMLElement): string[] => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const lines: string[] = [];
  let lastBlock: Element | null = null;

  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.textContent?.replace(/\s+/g, " ") ?? "";
    const parent = node.parentElement;
    if (!text || !parent || parent.closest(SKIP) || !parent.checkVisibility()) continue;

    const block = getBlock(node);
    if (block === lastBlock) {
      lines[lines.length - 1] += text; 
    } else if (text.trim()) {
      lines.push(text);
      lastBlock = block;
    }
  }
  return lines.map((line) => line.replace(/\s+/g, " ").trim());
};


const getSpanishVoice = () => {
  const voices = speechSynthesis.getVoices().filter((voice) => voice.lang.startsWith("es"));
  return voices.find((voice) => /^es[-_]AR/i.test(voice.lang)) ?? voices[0] ?? null;
};

export const stopSpeaking = () => {
  if (isSpeechSupported()) speechSynthesis.cancel();
};


export const speak = (lines: string[], onEnd: () => void, onError: () => void) => {
  stopSpeaking();
  const voice = getSpanishVoice();

  lines.forEach((line, i) => {
    const utterance = new SpeechSynthesisUtterance(line);
    utterance.lang = voice?.lang ?? "es-AR";
    if (voice) utterance.voice = voice;
    utterance.rate = 0.9; // un poco más lento
    if (i === lines.length - 1) utterance.onend = onEnd;
    utterance.onerror = ({ error }) => {
      if (error !== "canceled" && error !== "interrupted") onError();
    };
    speechSynthesis.speak(utterance);
  });
};