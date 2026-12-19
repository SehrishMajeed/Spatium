import { ObjectId } from "mongodb";
import { requireUser } from "@/lib/auth/session";
import { handle, fields, fail } from "@/lib/auth/http";
import { database } from "./app-store";

export function records(
  name: "projects" | "plans" | "briefs" | "notes",
  request: Request,
  id?: string,
) {
  return handle(request, async () => {
    const user = await requireUser();
    if (!user) return fail("Please sign in.", 401);
    const ownerId = user._id;
    const collection = (await database()).collection(name);
    const singular = name.slice(0, -1);
    const missing = () => fail("Record not found.", 404);
    if (id !== undefined && !/^[a-f0-9]{24}$/i.test(id)) return missing();
    const filter = { ownerId, _id: new ObjectId(id) };
    if (request.method === "GET") {
      if (id) {
        const row = await collection.findOne(filter);
        return row ? Response.json({ [singular]: row }) : missing();
      }
      const page = Number(new URL(request.url).searchParams.get("page") ?? 1);
      if (!Number.isSafeInteger(page) || page < 1 || page > 100000)
        return fail("Invalid page.");
      const [rows, total] = await Promise.all([
        collection
          .find({ ownerId })
          .sort({ updatedAt: -1, _id: -1 })
          .skip((page - 1) * 5)
          .limit(5)
          .toArray(),
        collection.countDocuments({ ownerId }),
      ]);
      return Response.json({ [name]: rows, total });
    }
    if (request.method === "DELETE" && id) {
      return (await collection.deleteOne(filter)).deletedCount
        ? new Response(null, { status: 204 })
        : missing();
    }
    const body = await fields(request);
    const allowed =
      name === "plans"
        ? ["prompt", "grid", "projectId"]
        : [
            name === "projects"
              ? "description"
              : name === "notes"
                ? "body"
                : "prompt",
          ];
    const values: Record<string, string> = {};
    for (const [key, text] of Object.entries(body)) {
      if (key !== "title" && !allowed.includes(key))
        return fail("Unknown field.");
      const value = key === "grid" ? text : text.trim();
      if (key === "title" && (value.length < 2 || value.length > 120))
        return fail("Use 2–120 characters for the title.");
      if (value.length > (key === "grid" ? 12000 : 2000))
        return fail("Text too long.");
      if (
        key === "projectId" &&
        (!ObjectId.isValid(value) ||
          !(await (
            await database()
          )
            .collection("projects")
            .findOne({ _id: new ObjectId(value), ownerId })))
      )
        return fail("Unknown project.");
      values[key] = value;
    }
    const updatedAt = new Date();
    if (!Object.keys(values).length) return fail("Enter a change.");
    if (id) {
      const row = await collection.findOneAndUpdate(
        filter,
        { $set: { ...values, updatedAt } },
        { returnDocument: "after" },
      );
      return row ? Response.json({ [singular]: row }) : missing();
    }
    if (!values.title) return fail("Enter a title.");
    const row = { ...filter, ...values, createdAt: updatedAt, updatedAt };
    await collection.insertOne(row);
    return Response.json({ [singular]: row }, { status: 201 });
  });
}
