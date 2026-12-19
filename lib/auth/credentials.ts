import { database } from "@/lib/database/app-store";
import { fail, fields, handle } from "./http";
import { hashPassword, verifyPassword, createSession } from "./session";

export function credentials(request: Request, register: boolean) {
  return handle(request, async () => {
    const body = await fields(request);
    const email = body.email?.trim().toLowerCase();
    const password = body.password;
    if (
      !email ||
      email.length > 254 ||
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
      !password ||
      password.length < 8 ||
      password.length > 128
    )
      return fail("Enter a valid email and an 8–128 character password.");
    const name = body.name?.trim();
    const contact = body.contact?.trim().replace(/[ ()-]/g, "");
    if (
      register &&
      (!name ||
        name.length < 2 ||
        name.length > 80 ||
        !contact ||
        !/^\+?\d{7,15}$/.test(contact) ||
        password !== body.confirm)
    )
      return fail("Check your name, phone number and password confirmation.");
    const db = await database();
    const limits = db.collection("authLimits");
    await limits.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    const bucket = Math.floor(Date.now() / 600000);
    const counter = await limits.findOneAndUpdate(
      { email, bucket },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date((bucket + 1) * 600000) },
      },
      { upsert: true, returnDocument: "after" },
    );
    if (counter && counter.count > 12)
      return fail("Too many attempts. Try again in ten minutes.", 429);
    const users = db.collection("users");
    if (register) {
      await users.insertOne({
        name,
        email,
        contact,
        passwordHash: await hashPassword(password),
        createdAt: new Date(),
      });
      return Response.json({ ok: true }, { status: 201 });
    }
    const user = await users.findOne({ email });
    if (!user || !(await verifyPassword(password, user.passwordHash)))
      return fail("Incorrect email or password.", 401);
    return Response.json(
      { token: await createSession(user._id.toHexString()) },
      { headers: { "Cache-Control": "no-store" } },
    );
  });
}
