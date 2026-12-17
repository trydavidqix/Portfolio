import { createHash } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";

// Keep the licensed web font out of the public Git history.
const font = "public/fonts/autography.otf";
const encoded = process.env.SIGNATURE_OTF_BR;
if (encoded) {
  const bytes = brotliDecompressSync(Buffer.from(encoded, "base64"), { maxOutputLength: 1024 * 1024 });
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  if (sha256 !== "9a56471ca8682b198c083b097c3d16570d634c7bebb515b1d1cb561b4bc907f0") {
    throw Error("The Autography file does not match the approved signature.");
  }
  writeFileSync(font, bytes);
}
if (process.env.VERCEL_ENV === "production" && !existsSync(font)) {
  throw Error("Production requires the licensed Autography font.");
}
