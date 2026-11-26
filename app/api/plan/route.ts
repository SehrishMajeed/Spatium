import { mkdir, readFile, writeFile } from "node:fs/promises";
import { MongoClient } from "mongodb";
import { validateFloorPlan } from "@/lib/spatial/validator";
import { validPilotPlan } from "@/data/sample-plans";
import { roomListConcept } from "@/lib/spatial/room-brief";

let busy = false;

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development" || request.headers.get("x-spatium-client") !== "studio" ||
      request.headers.get("sec-fetch-site") === "cross-site") {
    return Response.json({ error: "Generation is available in the local studio." }, { status: 403 });
  }
  if (Number(request.headers.get("content-length")) > 12000) return new Response(null, { status: 413 });
  const input = await request.json().catch(() => null);
  const brief = input?.brief;
  if (typeof brief !== "string" || !brief.trim() || brief.length > 2000)
    return Response.json({ error: "Enter a description of up to 2,000 characters." }, {status: 400});
  if (busy) return Response.json({ error: "Another plan is being drawn. Try again shortly." }, {status: 429});
  busy = true;
  try {
    const grammar = await readFile("grammars/pilot.gbnf", "utf8");
    const prompt = `<|im_start|>system\nDesign a single-storey home on a 15-column, 9-row grid. B bedroom, K kitchen, T bathroom, L living, D doorway. Connect all rooms to one entrance. Example grid:\n${validPilotPlan}\nUse the user's brief. Return the grid only.<|im_end|>\n<|im_start|>user\n${brief}<|im_end|>\n<|im_start|>assistant\n`;
    const started = Date.now();
    let grid = "";
    let error: string | null = null;
    try {
      const response = await fetch("http://127.0.0.1:8087/completion", {
        method: "POST", headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ prompt, grammar, seed: 42, temperature: 0.2, n_predict: 512, stream: false }),
        signal: AbortSignal.timeout(90000),
      });
      if (!response.ok) throw new Error("Inference failed");
      const payload = await response.json();
      if (typeof payload.content !== "string") throw new Error("Missing output");
      grid = payload.content;
    } catch { error = "The local model could not finish. Try again after checking the model server."; }
    const alternative = roomListConcept(brief);
    const validation = error ? null : validateFloorPlan(grid, alternative?.counts);
    const useConcept = alternative && (!validation?.spatialValid || validation.requirementsMet === false) && validateFloorPlan(alternative.grid, alternative.counts).spatialValid;
    const concept = useConcept ? alternative.grid : null;
    const attempt = { id: crypto.randomUUID(), brief, grid, error, concept, createdAt: new Date(), elapsedMs: Date.now()-started, validation };
    if (process.env.MONGODB_URI) {
      const client = new MongoClient(process.env.MONGODB_URI, {serverSelectionTimeoutMS: 5000});
      try { await client.db("spatium").collection("generations").insertOne({ ...attempt }); }
      finally { await client.close(); }
    } else {
      await mkdir(".local-ai/generations", {recursive:true});
      await writeFile(`.local-ai/generations/${attempt.id}.json`, JSON.stringify(attempt), {flag:"wx"});
    }
    return Response.json({ grid, concept, error, id: attempt.id }, {status: error && !concept ? 503 : 200});
  } catch { return Response.json({ error: "Could not save this attempt. Check the local storage settings." }, {status: 500}); }
  finally { busy = false; }
}
