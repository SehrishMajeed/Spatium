import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { MongoClient, ObjectId } from "mongodb";
import { jwtVerify } from "jose";

const port = Number(process.env.SPATIUM_TEST_PORT || 3160);
assert.ok(Number.isInteger(port) && port > 0 && port <= 65535);
const origin = "http://127.0.0.1:" + port;
// Never echo connection strings in assertion failures. Cloud checks require
// explicit opt-in and a separate classroom database on the local app server.
const uri = process.env.MONGODB_URI ?? "";
const atlas = process.argv.includes("--atlas-demo");
if (atlas) {
  let valid = false;
  try {
    const target = new URL(uri);
    valid =
      target.protocol === "mongodb+srv:" &&
      target.hostname.endsWith(".mongodb.net") &&
      process.env.MONGODB_DB === "spatium_demo";
  } catch {
    // Avoid printing credentials from malformed URLs.
  }
  assert.ok(
    valid,
    "Atlas verification requires the dedicated spatium_demo database.",
  );
} else {
  assert.ok(
    /^mongodb:\/\/127\.0\.0\.1:\d+\/?$/.test(uri),
    "Expected local MongoDB.",
  );
}
const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db(process.env.MONGODB_DB);
const names = ["projects", "plans", "briefs", "notes"];
const emails = [];
async function call(path, method, expected, cookie = "", body) {
  const res = await fetch(origin + "/api/" + path, {
    method,
    headers: {
      cookie,
      origin,
      "Content-Type": "application/json",
      ...(path === "plan" || path === "generations"
        ? { "x-spatium-client": "studio" }
        : {}),
    },
    body: JSON.stringify(body),
  });
  assert.equal(
    res.status,
    expected,
    method + " " + path + " returned " + res.status,
  );
  return {
    data: res.status === 204 ? null : await res.json(),
    cookie: res.headers.get("set-cookie")?.split(";")[0],
  };
}
async function signup() {
  const email = randomUUID() + "@example.invalid";
  emails.push(email);
  const password = randomUUID();
  const fields = {
    email,
    password,
    confirm: password,
    name: "Sample Designer",
    contact: "+12025550123",
  };
  await call("auth/register", "POST", 400, "", { ...fields, contact: "bad" });
  assert.equal(await db.collection("users").findOne({ email }), null);
  assert.ok(!(await call("auth/register", "POST", 201, "", fields)).cookie);
  await call("auth/register", "POST", 409, "", fields);
  const user = await db.collection("users").findOne({ email });
  assert.ok(
    user.passwordHash && user.passwordHash !== password && !user.password,
  );
  await call("auth/login", "POST", 401, "", { email, password: randomUUID() });
  const { cookie, data } = await call("auth/login", "POST", 200, "", {
    email,
    password,
  });
  const { payload } = await jwtVerify(
    data.token,
    new TextEncoder().encode(process.env.SESSION_SECRET),
    { audience: "spatium-ui" },
  );
  assert.equal(payload.sub, String(user._id));
  assert.equal(
    (await call("auth/me", "GET", 200, cookie)).data.user.email,
    email,
  );
  return cookie;
}
try {
  console.log("MongoDB", (await db.command({ buildInfo: 1 })).version);
  const a = await signup(),
    b = await signup();
  console.log("Registration, duplicate email, login, JWT and session passed");
  if (process.argv.includes("--studio-smoke")) {
    assert.equal(process.env.SPATIUM_N8N_ENABLED, "1");
    const { data } = await call("plan", "POST", 200, a, {
      brief: "A home with two bedrooms and one kitchen.",
      mode: "constrained",
    });
    const saved = await db.collection("generations").findOne({ id: data.id });
    assert.ok(
      saved && saved.transport === "n8n" && saved.validation && !saved.error,
    );
    assert.equal(saved.grid, data.grid);
    assert.ok(
      (await call("generations", "GET", 200, a)).data.generations.some(
        (row) => row.id === data.id,
      ),
    );
    assert.ok(
      !(await call("generations", "GET", 200, b)).data.generations.some(
        (row) => row.id === data.id,
      ),
    );
    console.log(
      "Studio workflow and private history passed",
      saved.elapsedMs,
      "ms",
      {
        syntax: saved.validation.syntaxValid,
        spatial: saved.validation.spatialValid,
      },
    );
  }
  for (const name of names) {
    await call(name, "GET", 401);
    const row = (await call(name, "POST", 201, a, { title: "Home" })).data[
      name.slice(0, -1)
    ];
    const path = name + "/" + row._id;
    const key = { _id: new ObjectId(row._id) };
    assert.equal((await db.collection(name).findOne(key)).title, "Home");
    assert.equal((await call(name, "GET", 200, b)).data.total, 0);
    for (const method of ["GET", "PATCH", "DELETE"])
      await call(
        path,
        method,
        404,
        b,
        method === "PATCH" ? { title: "Other" } : undefined,
      );
    await call(path, "PATCH", 400, a, { ownerId: "other" });
    await call(path, "PATCH", 200, a, { title: "Courtyard" });
    assert.equal((await db.collection(name).findOne(key)).title, "Courtyard");
    assert.equal(
      (await call(path, "GET", 200, a)).data[name.slice(0, -1)].title,
      "Courtyard",
    );
    await call(path, "DELETE", 204, a);
    assert.equal(await db.collection(name).findOne(key), null);
    console.log(name, "CRUD and isolation passed");
  }
  for (let i = 0; i < 6; i++)
    await call("notes", "POST", 201, a, { title: "Test " + i });
  const first = (await call("notes?page=1", "GET", 200, a)).data;
  const second = (await call("notes?page=2", "GET", 200, a)).data;
  assert.equal(first.notes.length, 5);
  assert.equal(second.notes.length, 1);
  assert.equal(
    new Set([...first.notes, ...second.notes].map((row) => row._id)).size,
    6,
  );
  console.log("Pagination passed");
  await call("auth/logout", "POST", 200, a);
  await call("auth/me", "GET", 401, a);
  console.log("Revocation passed");
} finally {
  for (const email of emails) {
    const user = await db.collection("users").findOne({ email });
    if (user) {
      for (const name of names)
        await db.collection(name).deleteMany({ ownerId: String(user._id) });
      await db.collection("sessions").deleteMany({ userId: String(user._id) });
      await db.collection("users").deleteOne({ _id: user._id, email });
    }
    await db.collection("authLimits").deleteMany({ email });
  }
  await client.close();
}
