var a = ["createObjectURL", "1300UfCjXx", "bundleVers", "charCodeAt", "canplaythrough", "downloader", "loadScript", "responseType", "json", "createElement", "playEffect", "/index.", "/config.", "AudioClip", "log", "WEB_AUDIO", "path", "add", "664232aUybHB", "decode error - ", "fonts", "VideoPlayer", "oasjidx", "call", "765659KNzLwk", "\ntool : https://store.cocos.com/app/detail/3657\nplayable demo : https://github.com/magician-f/cocos-playable-demo\nwechat : magician-f8", "indexOf", "slice", "substring", "LoadMode", "load", "format", "load audio failure - ", "setURL", "super_reg_search", "removeEventListener", "41552cPYSNU", "context", "replace", "3428bGtJjP", "request error - ", "DOM_AUDIO", "error", "4NwsqNU", "prototype", "Impl", "USE_LOADER_EVENT", "super_html", "Audio Downloader: audio not supported on this browser!", "302894VSvjNr", "muted", "__res", "readyState", "addEventListener", "src", "base", "decodeAudioData", "text", "warnID", "532663dCZTkZ", "by cocos super-html \nchannel : ", "audioLoadMode", "playMusic", "assets/", "audioEngine", ") failed", "is_audio", "length", "[super-html] Unable to run, please run on {", "version", "342838yxJwVn", "super_html_channel", "__audioSupport", "data:", "audio", "1ElhGji", "assetManager"];
var I = b;
function b(c, d) {
  c = c - 461;
  var e = a[c];
  return e;
}
(function(c, d) {
  var H = b;
  while (!![]) {
    try {
      var e = -parseInt(H(495)) + -parseInt(H(501)) + -parseInt(H(536)) + -parseInt(H(513)) + -parseInt(H(470)) * parseInt(H(475)) + -parseInt(H(526)) * parseInt(H(520)) + parseInt(H(516)) * parseInt(H(478));
      if (e === d)
        break;
      else
        c["push"](c["shift"]());
    } catch (f) {
      c["push"](c["shift"]());
    }
  }
})(a, 897880), window[I(511)] = function(c) {
  var J = I;
  for (let d in window[J(528)]) {
    if (c["test"](d))
      return d;
  }
  return "";
}, window["super_check_channel"] = function(c) {
  var K = I;
  if (!c)
    return console[K(519)](K(468) + window["super_html_channel"] + "}"), ![];
  return !![];
}, console["log"](I(537) + window[I(471)] + I(502)), window["super_boot_engine"] = function() {
  var a6 = I;
  super_eval(super_reg_search(/^cocos2d-js[a-zA-Z0-9-.]*.js$/)), super_eval(super_reg_search(/^physics[a-zA-Z0-9-.]*.js$/));
  let c = {};
  function d(r) {
    var L = b;
    if (c[r])
      return c[r];
    var s = window[L(528)][r], t = window[L(499)] || 0;
    return t && s && s[L(503)] && s["indexOf"](L(473)) == 0 && s[L(467)] > t && (s = s[L(504)](0, t) + s["slice"](t + 1)), c[r] = s, delete window["__res"][r], s;
  }
  function e(r) {
    var M = b, s = atob(r[M(505)](r[M(503)](",") + 1)), t = s[M(467)], u = new Uint8Array(t);
    while (t--) {
      u[t] = s[M(480)](t);
    }
    ;
    return u;
  }
  ;
  function f(r) {
    var N = b;
    return r = r[N(515)](/-/g, "+"), r = r["replace"](/_/g, "/"), r;
  }
  ;
  function g(r, s, t) {
    var O = b;
    s[O(484)] = O(534);
    var u = d(r);
    t(null, u);
  }
  ;
  function h(r, s, t) {
    var P = b;
    s["responseType"] = P(534);
    var u = d(r);
    t(null, JSON["parse"](u));
  }
  function i(r, s, t) {
    var S = b, u = new Image(), v = d(r);
    function w() {
      var Q = b;
      u[Q(512)](Q(507), w), u["removeEventListener"](Q(519), x), t && t(null, u);
    }
    ;
    function x() {
      var R = b;
      u[R(512)](R(507), w), u[R(512)](R(519), x), t && t(new Error("Load image (" + r + R(465)));
    }
    ;
    return u[S(530)](S(507), w), u[S(530)](S(519), x), u[S(531)] = v, u;
  }
  ;
  var j = null;
  (function() {
    var T = b, r = cc["sys"][T(472)], s = r[T(508)], t = r[T(514)], u = function(x, y, z) {
      var U = T;
      y[U(484)] = "arraybuffer";
      var A = d(x);
      A = f(A), A = e(A);
      A ? t[U(533)](A["buffer"], function(B) {
        z && z(null, B);
      }, function() {
        var V = U;
        z && z(V(496) + x, null);
      }) : z(U(517) + x, null);
      ;
    };
    function v(x, y, z) {
      var W = T, A = document[W(486)](W(474));
      A[W(527)] = ![];
      var B = d(x);
      A["src"] = B;
      var C = function() {
        var X = W;
        clearTimeout(D), A[X(512)](X(481), E, ![]), A[X(512)](X(519), F, ![]);
        if (r["USE_LOADER_EVENT"])
          A[X(512)](r[X(523)], E, ![]);
      }, D = setTimeout(function() {
        var Y = W;
        if (A[Y(529)] === 0)
          F();
        else
          E();
      }, 8e3), E = function() {
        C(), z && z(null, A);
      }, F = function() {
        var Z = W;
        C();
        var G = Z(509) + x;
        cc["log"](G), z && z(new Error(G));
      };
      A[W(530)](W(481), E, ![]), A[W(530)](W(519), F, ![]);
      if (r[W(523)])
        A[W(530)](r[W(523)], E, ![]);
      return A;
    }
    ;
    function w(x, y, z) {
      var a0 = T;
      y[a0(461)] !== cc[a0(490)][a0(506)][a0(518)] ? u(x, y, z) : v(x, y, z);
    }
    ;
    j = function(x, y, z) {
      var a1 = T;
      if (s[a1(467)] === 0)
        return new Error(a1(525));
      ;
      var A = r[a1(492)] ? w : v;
      A(x, y, z);
    };
  })();
  var k = null;
  (function() {
    k = function(r, s, t) {
      var u = d(r);
      u = e(u), t(null, u);
    };
  })();
  var l = function(r, s, t) {
    var u = d(r);
    u = f(u), u = e(u), t && t(null, u);
  };
  function m(r, s, t) {
    var a2 = b, u = r["replace"](/[.\/ "'\\]*/g, ""), v = d(r);
    if (v == null) {
      t();
      return;
    }
    ;
    var w = new FontFace(u, "url(" + v + ")");
    document[a2(497)][a2(494)](w), w[a2(507)](), w["loaded"]["then"](function() {
      t(null, u);
    }, function() {
      var a3 = a2;
      cc[a3(535)](4933, u), t(null, u);
    });
  }
  ;
  function n(r, s, t) {
    super_eval(r), t && t(null);
  }
  var o = null;
  (function() {
    const r = /^(?:\w+:\/\/|\.+\/).+/;
    o = function(s, t, u) {
      var a4 = b;
      let v = cc[a4(493)]["basename"](s), w = s;
      if (!r["test"](w))
        w = a4(463) + v;
      var x = t[a4(469)] || cc[a4(476)][a4(482)][a4(479)][v], y = 0, z = w + a4(489) + (x ? x + "." : "") + a4(485);
      let A = null, B = null;
      h(z, t, function(D, E) {
        var a5 = a4;
        D && (B = D), A = E, A && (A[a5(532)] = w + "/"), y++, y === 2 && (u && u(B, A));
      });
      var C = w + a4(488) + (x ? x + "." : "") + "js";
      n(C, t, function(D) {
        D && (B = D), y++, y === 2 && (u && u(B, A));
      });
    };
  })();
  var p = { ".png": i, ".jpg": i, ".bmp": i, ".jpeg": i, ".gif": i, ".ico": i, ".tiff": i, ".webp": i, ".image": i, ".mp3": j, ".ogg": j, ".wav": j, ".m4a": j, ".txt": g, ".xml": g, ".vsh": g, ".fsh": g, ".atlas": g, ".tmx": g, ".tsx": g, ".plist": g, ".fnt": g, ".json": h, ".ExportJson": h, ".mp4": l, ".avi": l, ".mov": l, ".mpg": l, ".mpeg": l, ".rm": l, ".rmvb": l, ".binary": k, ".bin": k, ".dbin": k, ".dbbin": k, ".skel": k, ".pvr": k, ".pkm": k, ".ttf": m, ".font": m, ".eot": m, ".woff": m, ".svg": m, ".ttc": m, ".js": n, "bundle": o, "default": g };
  cc[a6(476)][a6(482)][a6(483)] = n, cc[a6(476)]["downloader"]["register"](p);
  function q(r, s) {
    var a7 = a6;
    let t = r, u = t["split"](","), v = u[0]["match"](/:(.*?);/), w = (v && v["length"] > 1 ? v[1] : type) || type, x = window["atob"](u[1]), y = new ArrayBuffer(x[a7(467)]), z = new Uint8Array(y);
    for (let A = 0; A < x[a7(467)]; A++) {
      z[A] = x["charCodeAt"](A);
    }
    return new Blob([y], { "type": w });
  }
  if (cc["VideoPlayer"]) {
    const r = cc[a6(498)][a6(522)][a6(521)][a6(510)];
    cc[a6(498)][a6(522)][a6(521)][a6(510)] = function(s, t) {
      var a8 = a6, u = d(s);
      if (u)
        return u = q(u), u = URL[a8(477)](u), r[a8(500)](this, u, t);
      return r[a8(500)](this, s, t);
    };
  }
  try {
    if (window[a6(524)] && super_html[a6(466)] && cc[a6(464)]) {
      const s = cc[a6(464)][a6(462)];
      cc[a6(464)][a6(462)] = function(u, v) {
        var a9 = a6;
        if (!super_html[a9(466)]()) {
          window["super_music_ins"] = [u, v];
          return;
        }
        s[a9(500)](this, u, v);
      };
      const t = cc["audioEngine"][a6(487)];
      cc[a6(464)][a6(487)] = function(u, v) {
        var aa = a6;
        if (!super_html[aa(466)]())
          return;
        t[aa(500)](this, u, v);
      };
    }
  } catch (u) {
    console[a6(491)](u);
  }
  window["boot"]();
};
