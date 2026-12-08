/* Movers AB player service worker.
   Scope is this script's directory (/test.d/abplayer/ on GitHub Pages).
   Cache names are unique on the shared hsuehshihwang.github.io origin so they
   do not clash with eng.d's abplayer-shell-v1 / abplayer-media-v1.
   Cleanup only deletes older movers-ab-* caches, never another app's cache. */
var SHELL = "movers-ab-v2";
var MEDIA = "movers-ab-media-v1";
var MEDIA_EXT = { mp3: 1, m4a: 1, wav: 1, ogg: 1, mp4: 1, webm: 1, vtt: 1, srt: 1 };
var PRECACHE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png",
  "./icons/apple-touch-icon.png",
  "./media/manifest.json"
];

function scopePath() {
  return new URL("./", self.location).pathname;
}
function abs(path) {
  return new URL(path, self.location).href;
}
function extOf(pathname) {
  var m = /\.([a-z0-9]+)$/i.exec(pathname);
  return m ? m[1].toLowerCase() : "";
}
function inScope(url) {
  return url.origin === self.location.origin && url.pathname.indexOf(scopePath()) === 0;
}
function isHtml(url) {
  var base = scopePath().replace(/\/$/, "");
  return url.pathname === scopePath() || url.pathname === base || url.pathname === base + "/index.html";
}
function isList(url) {
  return url.pathname === scopePath() + "media/manifest.json";
}
function isMedia(url) {
  return !!MEDIA_EXT[extOf(url.pathname)];
}
function canonicalIndex() {
  return new Request(abs("./index.html"));
}
function canonicalList() {
  return new Request(abs("./media/manifest.json"));
}

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(SHELL).then(function (cache) {
      return cache.addAll(PRECACHE);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key.indexOf("movers-ab-") === 0 && key !== SHELL && key !== MEDIA) return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function networkFirst(request, cacheKey) {
  var cacheReq = cacheKey || request;
  return fetch(request).then(function (res) {
    var stored = Promise.resolve();
    if (res && res.ok && res.status === 200 && res.type === "basic") {
      var copy = res.clone();
      stored = caches.open(SHELL).then(function (cache) { return cache.put(cacheReq, copy); }).catch(function () {});
    }
    return stored.then(function () { return res; });
  }).catch(function () {
    return caches.open(SHELL).then(function (cache) {
      return cache.match(cacheReq).then(function (hit) {
        return hit || new Response("離線時沒有已存的頁面。", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      });
    });
  });
}
function cacheFirst(request) {
  return caches.open(SHELL).then(function (cache) {
    return cache.match(request).then(function (hit) {
      if (hit) return hit;
      return fetch(request).then(function (res) {
        if (res && res.ok && res.status === 200 && res.type === "basic") cache.put(request, res.clone());
        return res;
      });
    });
  });
}

function parseRange(header, size) {
  var m = /^bytes=(\d*)-(\d*)$/i.exec(String(header || "").trim());
  if (!m) return null;
  var start, end;
  if (m[1] === "" && m[2] !== "") {
    var n = parseInt(m[2], 10);
    if (!isFinite(n)) return null;
    start = Math.max(0, size - n);
    end = size - 1;
  } else {
    start = m[1] === "" ? 0 : parseInt(m[1], 10);
    end = m[2] === "" ? size - 1 : parseInt(m[2], 10);
  }
  if (!isFinite(start) || !isFinite(end) || start < 0 || end < start) return { invalid: true, size: size };
  if (start >= size) return { invalid: true, size: size };
  if (end >= size) end = size - 1;
  return { start: start, end: end, size: size };
}

function rangedFrom(response, rangeHeader) {
  return response.arrayBuffer().then(function (buf) {
    var parsed = parseRange(rangeHeader, buf.byteLength);
    var type = response.headers.get("Content-Type") || "application/octet-stream";
    if (!parsed || parsed.invalid) {
      return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + buf.byteLength } });
    }
    var chunk = buf.slice(parsed.start, parsed.end + 1);
    var headers = new Headers();
    headers.set("Content-Type", type);
    headers.set("Content-Range", "bytes " + parsed.start + "-" + parsed.end + "/" + parsed.size);
    headers.set("Content-Length", String(chunk.byteLength));
    headers.set("Accept-Ranges", "bytes");
    return new Response(chunk, { status: 206, headers: headers });
  });
}

function mediaResponse(request) {
  var url = new URL(request.url);
  var full = new Request(url.href, { method: "GET" });
  return caches.open(MEDIA).then(function (cache) {
    return cache.match(full).then(function (cached) {
      var have = cached && cached.status === 200 ? Promise.resolve(cached) : fetch(full).then(function (res) {
        if (res && res.ok && res.status === 200 && res.type === "basic") {
          return cache.put(full, res.clone()).then(function () { return res; });
        }
        return res;
      });
      return have.then(function (res) {
        if (!res) return new Response("", { status: 503 });
        var range = request.headers.get("Range") || request.headers.get("range");
        if (!range || res.status !== 200) return res;
        return rangedFrom(res, range);
      });
    });
  }).catch(function () {
    return caches.open(MEDIA).then(function (cache) {
      return cache.match(full).then(function (cached) {
        if (!cached) return new Response("", { status: 503 });
        var range = request.headers.get("Range") || request.headers.get("range");
        if (!range) return cached;
        return rangedFrom(cached, range);
      });
    });
  });
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  // YouTube, GitHub API, and other origins stay on the network.
  if (url.origin !== self.location.origin) return;
  if (!inScope(url)) return;
  if (url.pathname.slice(-6) === "/sw.js") return;
  if (isHtml(url)) {
    event.respondWith(networkFirst(req, canonicalIndex()));
    return;
  }
  if (isList(url)) {
    event.respondWith(networkFirst(req, canonicalList()));
    return;
  }
  if (isMedia(url)) {
    event.respondWith(mediaResponse(req));
    return;
  }
  event.respondWith(cacheFirst(req));
});
