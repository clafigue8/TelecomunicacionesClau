// Conexión con la API de Claude desde el navegador.
// La clave de API se guarda solo en el localStorage de tu navegador; nunca se sube al repositorio.
// El SDK se carga solo cuando hace falta, para que el resto del sitio funcione aunque el CDN no responda.
const SDK_URL = "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.12.0/+esm";
let sdkPromise = null;
function loadSdk() {
  if (!sdkPromise) sdkPromise = import(SDK_URL).catch((e) => { sdkPromise = null; throw e; });
  return sdkPromise;
}

export const MODEL = "claude-opus-5-5";
const KEY = "telecomall:apikey";

export function getKey() {
  try { return localStorage.getItem(KEY) || ""; } catch { return ""; }
}
export function setKey(k) {
  try { k ? localStorage.setItem(KEY, k) : localStorage.removeItem(KEY); } catch { /* almacenamiento bloqueado */ }
}

/**
 * Pide una respuesta a Claude en streaming.
 * @param {object} o
 * @param {string} [o.system]   instrucciones del sistema
 * @param {Array}  o.messages   turnos {role, content}; el primero debe ser "user"
 * @param {"low"|"medium"|"high"} [o.effort]
 * @param {object} [o.schema]   JSON Schema para obtener una respuesta estructurada
 * @param {(text:string)=>void} [o.onText] recibe el texto completo acumulado
 * @param {AbortSignal} [o.signal]
 * @returns {Promise<string>} texto completo de la respuesta
 * @throws {{code:string}} no_key | auth | rate_limited | network | cancelled | refusal | error
 */
export async function ask({ system, messages, effort = "low", schema, onText, signal }) {
  const apiKey = getKey();
  if (!apiKey) throw { code: "no_key" };
  let sdk;
  try { sdk = await loadSdk(); } catch { throw { code: "network" }; }
  const { default: Anthropic, APIError, APIUserAbortError, APIConnectionError, AuthenticationError, PermissionDeniedError, RateLimitError } = sdk;
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const output_config = { effort };
  if (schema) output_config.format = { type: "json_schema", schema };
  try {
    const stream = client.beta.messages.stream(
      {
        model: MODEL,
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config,
        ...(system ? { system } : {}),
        messages,
      },
      { signal },
    );
    let text = "";
    for await (const ev of stream) {
      if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
        text += ev.delta.text;
        if (onText) onText(text);
      }
    }
    const msg = await stream.finalMessage();
    if (msg.stop_reason === "refusal") throw { code: "refusal" };
    return msg.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  } catch (e) {
    if (e && e.code && !(e instanceof APIError)) throw e;
    if (e instanceof APIUserAbortError) throw { code: "cancelled" };
    if (e instanceof AuthenticationError || e instanceof PermissionDeniedError) throw { code: "auth" };
    if (e instanceof RateLimitError) throw { code: "rate_limited" };
    if (e instanceof APIConnectionError) throw { code: "network" };
    console.error(e);
    throw { code: "error" };
  }
}

export function errorText(code) {
  switch (code) {
    case "no_key": return "Añade tu clave de API de Claude en Ajustes para usar esta función.";
    case "auth": return "La clave de API no es válida. Revísala en Ajustes.";
    case "rate_limited": return "Demasiadas peticiones seguidas. Espera un minuto y vuelve a intentarlo.";
    case "network": return "No hay conexión con la API de Claude. Revisa tu internet.";
    case "refusal": return "Claude no pudo responder a este texto. Prueba a reformularlo.";
    default: return "Algo falló al contactar con Claude. Inténtalo de nuevo.";
  }
}
