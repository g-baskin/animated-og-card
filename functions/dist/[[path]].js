// Pages static assets ignore Range; iMessage needs 206 responses to play video.
export async function onRequest({ request, env }) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return env.ASSETS.fetch(request);
  }
  const range = request.headers.get("Range");
  const asset = await env.ASSETS.fetch(new Request(request.url, { method: "GET" }));
  if (asset.status !== 200) return asset;

  const headers = new Headers(asset.headers);
  headers.set("Accept-Ranges", "bytes");
  const body = await asset.arrayBuffer();
  const size = body.byteLength;
  const isHead = request.method === "HEAD";

  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!m || (m[1] === "" && m[2] === "")) {
    if (isHead) headers.delete("Content-Length");
    else headers.set("Content-Length", String(size));
    return new Response(isHead ? null : body, { status: 200, headers });
  }

  let start, end;
  if (m[1] === "") {
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start >= size || start > end) {
    headers.set("Content-Range", `bytes */${size}`);
    headers.delete("Content-Length");
    return new Response(null, { status: 416, headers });
  }

  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  const part = body.slice(start, end + 1);
  // A bodiless 206 with a nonzero Content-Length makes the runtime drop the connection.
  if (isHead) headers.delete("Content-Length");
  else headers.set("Content-Length", String(part.byteLength));
  return new Response(isHead ? null : part, { status: 206, headers });
}
