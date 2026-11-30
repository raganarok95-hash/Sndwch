// INSTAGRAM SIN PÁGINA DE FACEBOOK (dueño, 2026-11-02: «He intentado todo para instagram y no funciona, busca formas»).
//
// Promesa: con INSTAGRAM_LOGIN_TOKEN, Instagram se publica por graph.instagram.com (la puerta que no pide
// página vinculada): cuenta del token, contenedor y publicación, todo por ahí. Modo de fallo: silencio —
// si alguna llamada se fuera a graph.facebook.com, volvería el «la página no tiene un Instagram
// vinculado» y no saldría ningún post.
import { publicarConInstagramLogin } from "../supabase/functions/api/actions/social.ts";

function assertEquals<T>(actual: T, expected: T, msg?: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(msg ?? `esperaba ${JSON.stringify(expected)}, recibí ${JSON.stringify(actual)}`);
}

Deno.test("con el token de Instagram, una foto se publica entera por graph.instagram.com", async () => {
  const llamadas: string[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    llamadas.push(`${init?.method || "GET"} ${url.split("?")[0]}`);
    const json = (b: unknown) => new Response(JSON.stringify(b), { status: 200 });
    if (url.includes("/me?")) return json({ user_id: "1784", username: "snd__wch" });
    if (url.includes("/cont_1?")) return json({ status_code: "FINISHED" });
    if (url.endsWith("/media_publish")) return json({ id: "post_1" });
    if (url.endsWith("/media")) return json({ id: "cont_1" });
    return json({});
  }) as typeof fetch;
  try {
    const id = await publicarConInstagramLogin({ channel: "instagram", media_type: "image", image_url: "https://x/1.jpg" }, "texto", false, "tok_prueba");
    assertEquals(id, "post_1");
    assertEquals(llamadas.every((l) => l.includes("https://graph.instagram.com/")), true, "alguna llamada no fue por graph.instagram.com: " + llamadas.join(" | "));
    assertEquals(llamadas.some((l) => l.startsWith("POST") && l.endsWith("/1784/media")), true, "no creó el contenedor en la cuenta del token");
    assertEquals(llamadas.some((l) => l.startsWith("POST") && l.endsWith("/1784/media_publish")), true, "no publicó");
  } finally {
    globalThis.fetch = original;
  }
});

// Promesa (2026-11-30): un carrusel (o una foto) se publica solo cuando Instagram dice FINISHED. Modo de fallo:
// publicar antes da «Media ID is not available» y la pieza aprobada no sale (el carrusel del Hoagie, 29-nov).
Deno.test("un carrusel espera a que Instagram termine de procesarlo antes de publicarlo", async () => {
  const llamadas: string[] = [];
  let sondeos = 0;
  const original = globalThis.fetch;
  const espera = globalThis.setTimeout;
  globalThis.setTimeout = ((f: () => void) => espera(f, 0)) as typeof setTimeout;
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    llamadas.push(`${init?.method || "GET"} ${url.split("?")[0]}`);
    const json = (b: unknown) => new Response(JSON.stringify(b), { status: 200 });
    if (url.includes("/me?")) return json({ user_id: "1784", username: "snd__wch" });
    if (url.includes("/padre?")) return json({ status_code: ++sondeos < 2 ? "IN_PROGRESS" : "FINISHED" });
    if (url.endsWith("/media_publish")) return json(sondeos >= 2 ? { id: "post_2" } : { error: { message: "Media ID is not available" } });
    if (url.endsWith("/media")) return json({ id: String(init?.body || "").includes("CAROUSEL") ? "padre" : "hijo" });
    return json({});
  }) as typeof fetch;
  try {
    const entrada = { channel: "instagram", media_type: "image", datos: { laminas: ["https://x/1.jpg", "https://x/2.jpg"] } };
    const id = await publicarConInstagramLogin(entrada, "texto", false, "tok_prueba");
    assertEquals(id, "post_2", "publicó antes de que Instagram terminara de procesar el carrusel: " + llamadas.join(" | "));
  } finally {
    globalThis.fetch = original;
    globalThis.setTimeout = espera;
  }
});
