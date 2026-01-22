/**
 * SIMPLE: Uses LocalStorage/Cookies.
 * Persistent until the user clears browser data.
 */
export const getSimpleId = (): string => {
  let id = localStorage.getItem("omni_simple_id")
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem("omni_simple_id", id)
  }
  return id
}

/**
 * ADVANCED: IP + User Agent.
 * (Note: We'll send the UA, and the server will append the IP)
 */
export const getAdvancedIdData = () => {
  return navigator.userAgent
}

/**
 * COMPLEX: Canvas Fingerprinting.
 * Draws a hidden image to generate a hardware-specific hash.
 */
export const getComplexId = (): string => {
  const signals: string[] = [
    // Hardware & System
    navigator.userAgent,
    navigator.language,
    navigator.hardwareConcurrency?.toString() || "0",
    (navigator as any).deviceMemory?.toString() || "0",
    screen.width + "x" + screen.height,
    screen.colorDepth.toString(),
    new Date().getTimezoneOffset().toString(),
    // The "Stable" Signal: Font Detection
    checkAvailableFonts().join(","),
  ]

  return hashString(signals.join("|"))
}

// Measures the width of text to see if specific fonts are installed
function checkAvailableFonts() {
  const fontList = [
    "Arial",
    "Courier New",
    "Georgia",
    "Times New Roman",
    "Verdana",
    "Impact",
    "Comic Sans MS",
  ]
  const testString = "mmmmmmmmmmlli"
  const testSize = "72px"
  const h = document.getElementsByTagName("body")[0]

  const baseSpan = document.createElement("span")
  baseSpan.style.fontSize = testSize
  baseSpan.innerHTML = testString
  baseSpan.style.fontFamily = "monospace"
  h?.appendChild(baseSpan)
  const baseWidth = baseSpan.offsetWidth

  const available: string[] = []
  fontList.forEach((font) => {
    const s = document.createElement("span")
    s.style.fontSize = testSize
    s.innerHTML = testString
    s.style.fontFamily = font + ",monospace"
    h?.appendChild(s)
    if (s.offsetWidth !== baseWidth) {
      available.push(font)
    }
    h?.removeChild(s)
  })

  h?.removeChild(baseSpan)
  return available
}

function hashString(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return "hw-" + Math.abs(hash).toString(16)
}
