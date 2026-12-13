"use strict";
(() => {
  // projects/bus-fever/vendor/engine.js
  var Fl = "180";
  var Zd = 0;
  var xc = 1;
  var jd = 2;
  var uh = 1;
  var $d = 2;
  var Xn = 3;
  var ci = 0;
  var Qt = 1;
  var Lt = 2;
  var ai = 0;
  var oi = 1;
  var Uo = 2;
  var _c = 3;
  var yc = 4;
  var Kd = 5;
  var Mi = 100;
  var Qd = 101;
  var Jd = 102;
  var ef = 103;
  var tf = 104;
  var nf = 200;
  var sf = 201;
  var rf = 202;
  var af = 203;
  var Fo = 204;
  var No = 205;
  var of = 206;
  var lf = 207;
  var cf = 208;
  var uf = 209;
  var hf = 210;
  var df = 211;
  var ff = 212;
  var pf = 213;
  var mf = 214;
  var Oo = 0;
  var Bo = 1;
  var zo = 2;
  var ds = 3;
  var ko = 4;
  var Vo = 5;
  var Ho = 6;
  var Go = 7;
  var Aa = 0;
  var gf = 1;
  var vf = 2;
  var li = 0;
  var xf = 1;
  var _f = 2;
  var yf = 3;
  var Mf = 4;
  var Sf = 5;
  var bf = 6;
  var wf = 7;
  var Mc = "attached";
  var Ef = "detached";
  var hh = 300;
  var fs = 301;
  var ps = 302;
  var ma = 303;
  var Wo = 304;
  var Ca = 306;
  var ms = 1e3;
  var qt = 1001;
  var Xo = 1002;
  var Yt = 1003;
  var Tf = 1004;
  var wr = 1005;
  var In = 1006;
  var Fa = 1007;
  var wi = 1008;
  var Nn = 1009;
  var dh = 1010;
  var fh = 1011;
  var er = 1012;
  var Nl = 1013;
  var Ti = 1014;
  var Dn = 1015;
  var Ss = 1016;
  var Ol = 1017;
  var Bl = 1018;
  var tr = 1020;
  var ph = 35902;
  var mh = 35899;
  var gh = 1021;
  var vh = 1022;
  var rn = 1023;
  var nr = 1026;
  var ir = 1027;
  var xh = 1028;
  var zl = 1029;
  var _h = 1030;
  var kl = 1031;
  var Vl = 1033;
  var la = 33776;
  var ca = 33777;
  var ua = 33778;
  var ha = 33779;
  var qo = 35840;
  var Yo = 35841;
  var Zo = 35842;
  var jo = 35843;
  var $o = 36196;
  var Ko = 37492;
  var Qo = 37496;
  var Jo = 37808;
  var el = 37809;
  var tl = 37810;
  var nl = 37811;
  var il = 37812;
  var sl = 37813;
  var rl = 37814;
  var al = 37815;
  var ol = 37816;
  var ll = 37817;
  var cl = 37818;
  var ul = 37819;
  var hl = 37820;
  var dl = 37821;
  var fl = 36492;
  var pl = 36494;
  var ml = 36495;
  var gl = 36283;
  var vl = 36284;
  var xl = 36285;
  var _l = 36286;
  var ga = 2300;
  var yl = 2301;
  var Na = 2302;
  var Sc = 2400;
  var bc = 2401;
  var wc = 2402;
  var Af = 2500;
  var Cf = 3200;
  var Rf = 3201;
  var Ra = 0;
  var Pf = 1;
  var ri = "";
  var Je = "srgb";
  var gs = "srgb-linear";
  var va = "linear";
  var it = "srgb";
  var Li = 7680;
  var Ec = 519;
  var If = 512;
  var Df = 513;
  var Lf = 514;
  var yh = 515;
  var Uf = 516;
  var Ff = 517;
  var Nf = 518;
  var Of = 519;
  var Ml = 35044;
  var Tc = "300 es";
  var Ln = 2e3;
  var xa = 2001;
  var bs = class {
    addEventListener(e, t) {
      this._listeners === void 0 && (this._listeners = {});
      const n = this._listeners;
      n[e] === void 0 && (n[e] = []), n[e].indexOf(t) === -1 && n[e].push(t);
    }
    hasEventListener(e, t) {
      const n = this._listeners;
      return n === void 0 ? false : n[e] !== void 0 && n[e].indexOf(t) !== -1;
    }
    removeEventListener(e, t) {
      const n = this._listeners;
      if (n === void 0)
        return;
      const i = n[e];
      if (i !== void 0) {
        const r = i.indexOf(t);
        r !== -1 && i.splice(r, 1);
      }
    }
    dispatchEvent(e) {
      const t = this._listeners;
      if (t === void 0)
        return;
      const n = t[e.type];
      if (n !== void 0) {
        e.target = this;
        const i = n.slice(0);
        for (let r = 0, a = i.length; r < a; r++)
          i[r].call(this, e);
        e.target = null;
      }
    }
  };
  var Nt = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "0a", "0b", "0c", "0d", "0e", "0f", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "1a", "1b", "1c", "1d", "1e", "1f", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "2a", "2b", "2c", "2d", "2e", "2f", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "3a", "3b", "3c", "3d", "3e", "3f", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "4a", "4b", "4c", "4d", "4e", "4f", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "5a", "5b", "5c", "5d", "5e", "5f", "60", "61", "62", "63", "64", "65", "66", "67", "68", "69", "6a", "6b", "6c", "6d", "6e", "6f", "70", "71", "72", "73", "74", "75", "76", "77", "78", "79", "7a", "7b", "7c", "7d", "7e", "7f", "80", "81", "82", "83", "84", "85", "86", "87", "88", "89", "8a", "8b", "8c", "8d", "8e", "8f", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99", "9a", "9b", "9c", "9d", "9e", "9f", "a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "aa", "ab", "ac", "ad", "ae", "af", "b0", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9", "ba", "bb", "bc", "bd", "be", "bf", "c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "ca", "cb", "cc", "cd", "ce", "cf", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9", "da", "db", "dc", "dd", "de", "df", "e0", "e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "ea", "eb", "ec", "ed", "ee", "ef", "f0", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "fa", "fb", "fc", "fd", "fe", "ff"];
  var Ac = 1234567;
  var cs = Math.PI / 180;
  var vs = 180 / Math.PI;
  function bn() {
    const s = Math.random() * 4294967295 | 0, e = Math.random() * 4294967295 | 0, t = Math.random() * 4294967295 | 0, n = Math.random() * 4294967295 | 0;
    return (Nt[s & 255] + Nt[s >> 8 & 255] + Nt[s >> 16 & 255] + Nt[s >> 24 & 255] + "-" + Nt[e & 255] + Nt[e >> 8 & 255] + "-" + Nt[e >> 16 & 15 | 64] + Nt[e >> 24 & 255] + "-" + Nt[t & 63 | 128] + Nt[t >> 8 & 255] + "-" + Nt[t >> 16 & 255] + Nt[t >> 24 & 255] + Nt[n & 255] + Nt[n >> 8 & 255] + Nt[n >> 16 & 255] + Nt[n >> 24 & 255]).toLowerCase();
  }
  function Xe(s, e, t) {
    return Math.max(e, Math.min(t, s));
  }
  function Hl(s, e) {
    return (s % e + e) % e;
  }
  function Bf(s, e, t, n, i) {
    return n + (s - e) * (i - n) / (t - e);
  }
  function zf(s, e, t) {
    return s !== e ? (t - s) / (e - s) : 0;
  }
  function Zs(s, e, t) {
    return (1 - t) * s + t * e;
  }
  function kf(s, e, t, n) {
    return Zs(s, e, 1 - Math.exp(-t * n));
  }
  function Vf(s, e = 1) {
    return e - Math.abs(Hl(s, e * 2) - e);
  }
  function Hf(s, e, t) {
    return s <= e ? 0 : s >= t ? 1 : (s = (s - e) / (t - e), s * s * (3 - 2 * s));
  }
  function Gf(s, e, t) {
    return s <= e ? 0 : s >= t ? 1 : (s = (s - e) / (t - e), s * s * s * (s * (s * 6 - 15) + 10));
  }
  function Wf(s, e) {
    return s + Math.floor(Math.random() * (e - s + 1));
  }
  function Xf(s, e) {
    return s + Math.random() * (e - s);
  }
  function qf(s) {
    return s * (0.5 - Math.random());
  }
  function Yf(s) {
    s !== void 0 && (Ac = s);
    let e = Ac += 1831565813;
    return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
  }
  function Zf(s) {
    return s * cs;
  }
  function jf(s) {
    return s * vs;
  }
  function $f(s) {
    return (s & s - 1) === 0 && s !== 0;
  }
  function Kf(s) {
    return Math.pow(2, Math.ceil(Math.log(s) / Math.LN2));
  }
  function Qf(s) {
    return Math.pow(2, Math.floor(Math.log(s) / Math.LN2));
  }
  function Jf(s, e, t, n, i) {
    const r = Math.cos, a = Math.sin, o = r(t / 2), l = a(t / 2), c = r((e + n) / 2), h = a((e + n) / 2), u = r((e - n) / 2), d = a((e - n) / 2), f = r((n - e) / 2), g = a((n - e) / 2);
    switch (i) {
      case "XYX":
        s.set(o * h, l * u, l * d, o * c);
        break;
      case "YZY":
        s.set(l * d, o * h, l * u, o * c);
        break;
      case "ZXZ":
        s.set(l * u, l * d, o * h, o * c);
        break;
      case "XZX":
        s.set(o * h, l * g, l * f, o * c);
        break;
      case "YXY":
        s.set(l * f, o * h, l * g, o * c);
        break;
      case "ZYZ":
        s.set(l * g, l * f, o * h, o * c);
        break;
      default:
        console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: " + i);
    }
  }
  function Mn(s, e) {
    switch (e.constructor) {
      case Float32Array:
        return s;
      case Uint32Array:
        return s / 4294967295;
      case Uint16Array:
        return s / 65535;
      case Uint8Array:
        return s / 255;
      case Int32Array:
        return Math.max(s / 2147483647, -1);
      case Int16Array:
        return Math.max(s / 32767, -1);
      case Int8Array:
        return Math.max(s / 127, -1);
      default:
        throw new Error("Invalid component type.");
    }
  }
  function tt(s, e) {
    switch (e.constructor) {
      case Float32Array:
        return s;
      case Uint32Array:
        return Math.round(s * 4294967295);
      case Uint16Array:
        return Math.round(s * 65535);
      case Uint8Array:
        return Math.round(s * 255);
      case Int32Array:
        return Math.round(s * 2147483647);
      case Int16Array:
        return Math.round(s * 32767);
      case Int8Array:
        return Math.round(s * 127);
      default:
        throw new Error("Invalid component type.");
    }
  }
  var _e = { DEG2RAD: cs, RAD2DEG: vs, generateUUID: bn, clamp: Xe, euclideanModulo: Hl, mapLinear: Bf, inverseLerp: zf, lerp: Zs, damp: kf, pingpong: Vf, smoothstep: Hf, smootherstep: Gf, randInt: Wf, randFloat: Xf, randFloatSpread: qf, seededRandom: Yf, degToRad: Zf, radToDeg: jf, isPowerOfTwo: $f, ceilPowerOfTwo: Kf, floorPowerOfTwo: Qf, setQuaternionFromProperEuler: Jf, normalize: tt, denormalize: Mn };
  var Ue = class _Ue {
    constructor(e = 0, t = 0) {
      _Ue.prototype.isVector2 = true, this.x = e, this.y = t;
    }
    get width() {
      return this.x;
    }
    set width(e) {
      this.x = e;
    }
    get height() {
      return this.y;
    }
    set height(e) {
      this.y = e;
    }
    set(e, t) {
      return this.x = e, this.y = t, this;
    }
    setScalar(e) {
      return this.x = e, this.y = e, this;
    }
    setX(e) {
      return this.x = e, this;
    }
    setY(e) {
      return this.y = e, this;
    }
    setComponent(e, t) {
      switch (e) {
        case 0:
          this.x = t;
          break;
        case 1:
          this.y = t;
          break;
        default:
          throw new Error("index is out of range: " + e);
      }
      return this;
    }
    getComponent(e) {
      switch (e) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        default:
          throw new Error("index is out of range: " + e);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y);
    }
    copy(e) {
      return this.x = e.x, this.y = e.y, this;
    }
    add(e) {
      return this.x += e.x, this.y += e.y, this;
    }
    addScalar(e) {
      return this.x += e, this.y += e, this;
    }
    addVectors(e, t) {
      return this.x = e.x + t.x, this.y = e.y + t.y, this;
    }
    addScaledVector(e, t) {
      return this.x += e.x * t, this.y += e.y * t, this;
    }
    sub(e) {
      return this.x -= e.x, this.y -= e.y, this;
    }
    subScalar(e) {
      return this.x -= e, this.y -= e, this;
    }
    subVectors(e, t) {
      return this.x = e.x - t.x, this.y = e.y - t.y, this;
    }
    multiply(e) {
      return this.x *= e.x, this.y *= e.y, this;
    }
    multiplyScalar(e) {
      return this.x *= e, this.y *= e, this;
    }
    divide(e) {
      return this.x /= e.x, this.y /= e.y, this;
    }
    divideScalar(e) {
      return this.multiplyScalar(1 / e);
    }
    applyMatrix3(e) {
      const t = this.x, n = this.y, i = e.elements;
      return this.x = i[0] * t + i[3] * n + i[6], this.y = i[1] * t + i[4] * n + i[7], this;
    }
    min(e) {
      return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this;
    }
    max(e) {
      return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this;
    }
    clamp(e, t) {
      return this.x = Xe(this.x, e.x, t.x), this.y = Xe(this.y, e.y, t.y), this;
    }
    clampScalar(e, t) {
      return this.x = Xe(this.x, e, t), this.y = Xe(this.y, e, t), this;
    }
    clampLength(e, t) {
      const n = this.length();
      return this.divideScalar(n || 1).multiplyScalar(Xe(n, e, t));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this;
    }
    dot(e) {
      return this.x * e.x + this.y * e.y;
    }
    cross(e) {
      return this.x * e.y - this.y * e.x;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    angle() {
      return Math.atan2(-this.y, -this.x) + Math.PI;
    }
    angleTo(e) {
      const t = Math.sqrt(this.lengthSq() * e.lengthSq());
      if (t === 0)
        return Math.PI / 2;
      const n = this.dot(e) / t;
      return Math.acos(Xe(n, -1, 1));
    }
    distanceTo(e) {
      return Math.sqrt(this.distanceToSquared(e));
    }
    distanceToSquared(e) {
      const t = this.x - e.x, n = this.y - e.y;
      return t * t + n * n;
    }
    manhattanDistanceTo(e) {
      return Math.abs(this.x - e.x) + Math.abs(this.y - e.y);
    }
    setLength(e) {
      return this.normalize().multiplyScalar(e);
    }
    lerp(e, t) {
      return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this;
    }
    lerpVectors(e, t, n) {
      return this.x = e.x + (t.x - e.x) * n, this.y = e.y + (t.y - e.y) * n, this;
    }
    equals(e) {
      return e.x === this.x && e.y === this.y;
    }
    fromArray(e, t = 0) {
      return this.x = e[t], this.y = e[t + 1], this;
    }
    toArray(e = [], t = 0) {
      return e[t] = this.x, e[t + 1] = this.y, e;
    }
    fromBufferAttribute(e, t) {
      return this.x = e.getX(t), this.y = e.getY(t), this;
    }
    rotateAround(e, t) {
      const n = Math.cos(t), i = Math.sin(t), r = this.x - e.x, a = this.y - e.y;
      return this.x = r * n - a * i + e.x, this.y = r * i + a * n + e.y, this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y;
    }
  };
  var Tt = class {
    constructor(e = 0, t = 0, n = 0, i = 1) {
      this.isQuaternion = true, this._x = e, this._y = t, this._z = n, this._w = i;
    }
    static slerpFlat(e, t, n, i, r, a, o) {
      let l = n[i + 0], c = n[i + 1], h = n[i + 2], u = n[i + 3];
      const d = r[a + 0], f = r[a + 1], g = r[a + 2], v = r[a + 3];
      if (o === 0) {
        e[t + 0] = l, e[t + 1] = c, e[t + 2] = h, e[t + 3] = u;
        return;
      }
      if (o === 1) {
        e[t + 0] = d, e[t + 1] = f, e[t + 2] = g, e[t + 3] = v;
        return;
      }
      if (u !== v || l !== d || c !== f || h !== g) {
        let m = 1 - o;
        const p = l * d + c * f + h * g + u * v, w = p >= 0 ? 1 : -1, y = 1 - p * p;
        if (y > Number.EPSILON) {
          const C = Math.sqrt(y), A = Math.atan2(C, p * w);
          m = Math.sin(m * A) / C, o = Math.sin(o * A) / C;
        }
        const x = o * w;
        if (l = l * m + d * x, c = c * m + f * x, h = h * m + g * x, u = u * m + v * x, m === 1 - o) {
          const C = 1 / Math.sqrt(l * l + c * c + h * h + u * u);
          l *= C, c *= C, h *= C, u *= C;
        }
      }
      e[t] = l, e[t + 1] = c, e[t + 2] = h, e[t + 3] = u;
    }
    static multiplyQuaternionsFlat(e, t, n, i, r, a) {
      const o = n[i], l = n[i + 1], c = n[i + 2], h = n[i + 3], u = r[a], d = r[a + 1], f = r[a + 2], g = r[a + 3];
      return e[t] = o * g + h * u + l * f - c * d, e[t + 1] = l * g + h * d + c * u - o * f, e[t + 2] = c * g + h * f + o * d - l * u, e[t + 3] = h * g - o * u - l * d - c * f, e;
    }
    get x() {
      return this._x;
    }
    set x(e) {
      this._x = e, this._onChangeCallback();
    }
    get y() {
      return this._y;
    }
    set y(e) {
      this._y = e, this._onChangeCallback();
    }
    get z() {
      return this._z;
    }
    set z(e) {
      this._z = e, this._onChangeCallback();
    }
    get w() {
      return this._w;
    }
    set w(e) {
      this._w = e, this._onChangeCallback();
    }
    set(e, t, n, i) {
      return this._x = e, this._y = t, this._z = n, this._w = i, this._onChangeCallback(), this;
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._w);
    }
    copy(e) {
      return this._x = e.x, this._y = e.y, this._z = e.z, this._w = e.w, this._onChangeCallback(), this;
    }
    setFromEuler(e, t = true) {
      const n = e._x, i = e._y, r = e._z, a = e._order, o = Math.cos, l = Math.sin, c = o(n / 2), h = o(i / 2), u = o(r / 2), d = l(n / 2), f = l(i / 2), g = l(r / 2);
      switch (a) {
        case "XYZ":
          this._x = d * h * u + c * f * g, this._y = c * f * u - d * h * g, this._z = c * h * g + d * f * u, this._w = c * h * u - d * f * g;
          break;
        case "YXZ":
          this._x = d * h * u + c * f * g, this._y = c * f * u - d * h * g, this._z = c * h * g - d * f * u, this._w = c * h * u + d * f * g;
          break;
        case "ZXY":
          this._x = d * h * u - c * f * g, this._y = c * f * u + d * h * g, this._z = c * h * g + d * f * u, this._w = c * h * u - d * f * g;
          break;
        case "ZYX":
          this._x = d * h * u - c * f * g, this._y = c * f * u + d * h * g, this._z = c * h * g - d * f * u, this._w = c * h * u + d * f * g;
          break;
        case "YZX":
          this._x = d * h * u + c * f * g, this._y = c * f * u + d * h * g, this._z = c * h * g - d * f * u, this._w = c * h * u - d * f * g;
          break;
        case "XZY":
          this._x = d * h * u - c * f * g, this._y = c * f * u - d * h * g, this._z = c * h * g + d * f * u, this._w = c * h * u + d * f * g;
          break;
        default:
          console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: " + a);
      }
      return t === true && this._onChangeCallback(), this;
    }
    setFromAxisAngle(e, t) {
      const n = t / 2, i = Math.sin(n);
      return this._x = e.x * i, this._y = e.y * i, this._z = e.z * i, this._w = Math.cos(n), this._onChangeCallback(), this;
    }
    setFromRotationMatrix(e) {
      const t = e.elements, n = t[0], i = t[4], r = t[8], a = t[1], o = t[5], l = t[9], c = t[2], h = t[6], u = t[10], d = n + o + u;
      if (d > 0) {
        const f = 0.5 / Math.sqrt(d + 1);
        this._w = 0.25 / f, this._x = (h - l) * f, this._y = (r - c) * f, this._z = (a - i) * f;
      } else if (n > o && n > u) {
        const f = 2 * Math.sqrt(1 + n - o - u);
        this._w = (h - l) / f, this._x = 0.25 * f, this._y = (i + a) / f, this._z = (r + c) / f;
      } else if (o > u) {
        const f = 2 * Math.sqrt(1 + o - n - u);
        this._w = (r - c) / f, this._x = (i + a) / f, this._y = 0.25 * f, this._z = (l + h) / f;
      } else {
        const f = 2 * Math.sqrt(1 + u - n - o);
        this._w = (a - i) / f, this._x = (r + c) / f, this._y = (l + h) / f, this._z = 0.25 * f;
      }
      return this._onChangeCallback(), this;
    }
    setFromUnitVectors(e, t) {
      let n = e.dot(t) + 1;
      return n < 1e-8 ? (n = 0, Math.abs(e.x) > Math.abs(e.z) ? (this._x = -e.y, this._y = e.x, this._z = 0, this._w = n) : (this._x = 0, this._y = -e.z, this._z = e.y, this._w = n)) : (this._x = e.y * t.z - e.z * t.y, this._y = e.z * t.x - e.x * t.z, this._z = e.x * t.y - e.y * t.x, this._w = n), this.normalize();
    }
    angleTo(e) {
      return 2 * Math.acos(Math.abs(Xe(this.dot(e), -1, 1)));
    }
    rotateTowards(e, t) {
      const n = this.angleTo(e);
      if (n === 0)
        return this;
      const i = Math.min(1, t / n);
      return this.slerp(e, i), this;
    }
    identity() {
      return this.set(0, 0, 0, 1);
    }
    invert() {
      return this.conjugate();
    }
    conjugate() {
      return this._x *= -1, this._y *= -1, this._z *= -1, this._onChangeCallback(), this;
    }
    dot(e) {
      return this._x * e._x + this._y * e._y + this._z * e._z + this._w * e._w;
    }
    lengthSq() {
      return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
    }
    length() {
      return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
    }
    normalize() {
      let e = this.length();
      return e === 0 ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (e = 1 / e, this._x = this._x * e, this._y = this._y * e, this._z = this._z * e, this._w = this._w * e), this._onChangeCallback(), this;
    }
    multiply(e) {
      return this.multiplyQuaternions(this, e);
    }
    premultiply(e) {
      return this.multiplyQuaternions(e, this);
    }
    multiplyQuaternions(e, t) {
      const n = e._x, i = e._y, r = e._z, a = e._w, o = t._x, l = t._y, c = t._z, h = t._w;
      return this._x = n * h + a * o + i * c - r * l, this._y = i * h + a * l + r * o - n * c, this._z = r * h + a * c + n * l - i * o, this._w = a * h - n * o - i * l - r * c, this._onChangeCallback(), this;
    }
    slerp(e, t) {
      if (t === 0)
        return this;
      if (t === 1)
        return this.copy(e);
      const n = this._x, i = this._y, r = this._z, a = this._w;
      let o = a * e._w + n * e._x + i * e._y + r * e._z;
      if (o < 0 ? (this._w = -e._w, this._x = -e._x, this._y = -e._y, this._z = -e._z, o = -o) : this.copy(e), o >= 1)
        return this._w = a, this._x = n, this._y = i, this._z = r, this;
      const l = 1 - o * o;
      if (l <= Number.EPSILON) {
        const f = 1 - t;
        return this._w = f * a + t * this._w, this._x = f * n + t * this._x, this._y = f * i + t * this._y, this._z = f * r + t * this._z, this.normalize(), this;
      }
      const c = Math.sqrt(l), h = Math.atan2(c, o), u = Math.sin((1 - t) * h) / c, d = Math.sin(t * h) / c;
      return this._w = a * u + this._w * d, this._x = n * u + this._x * d, this._y = i * u + this._y * d, this._z = r * u + this._z * d, this._onChangeCallback(), this;
    }
    slerpQuaternions(e, t, n) {
      return this.copy(e).slerp(t, n);
    }
    random() {
      const e = 2 * Math.PI * Math.random(), t = 2 * Math.PI * Math.random(), n = Math.random(), i = Math.sqrt(1 - n), r = Math.sqrt(n);
      return this.set(i * Math.sin(e), i * Math.cos(e), r * Math.sin(t), r * Math.cos(t));
    }
    equals(e) {
      return e._x === this._x && e._y === this._y && e._z === this._z && e._w === this._w;
    }
    fromArray(e, t = 0) {
      return this._x = e[t], this._y = e[t + 1], this._z = e[t + 2], this._w = e[t + 3], this._onChangeCallback(), this;
    }
    toArray(e = [], t = 0) {
      return e[t] = this._x, e[t + 1] = this._y, e[t + 2] = this._z, e[t + 3] = this._w, e;
    }
    fromBufferAttribute(e, t) {
      return this._x = e.getX(t), this._y = e.getY(t), this._z = e.getZ(t), this._w = e.getW(t), this._onChangeCallback(), this;
    }
    toJSON() {
      return this.toArray();
    }
    _onChange(e) {
      return this._onChangeCallback = e, this;
    }
    _onChangeCallback() {
    }
    *[Symbol.iterator]() {
      yield this._x, yield this._y, yield this._z, yield this._w;
    }
  };
  var P = class _P {
    constructor(e = 0, t = 0, n = 0) {
      _P.prototype.isVector3 = true, this.x = e, this.y = t, this.z = n;
    }
    set(e, t, n) {
      return n === void 0 && (n = this.z), this.x = e, this.y = t, this.z = n, this;
    }
    setScalar(e) {
      return this.x = e, this.y = e, this.z = e, this;
    }
    setX(e) {
      return this.x = e, this;
    }
    setY(e) {
      return this.y = e, this;
    }
    setZ(e) {
      return this.z = e, this;
    }
    setComponent(e, t) {
      switch (e) {
        case 0:
          this.x = t;
          break;
        case 1:
          this.y = t;
          break;
        case 2:
          this.z = t;
          break;
        default:
          throw new Error("index is out of range: " + e);
      }
      return this;
    }
    getComponent(e) {
      switch (e) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        default:
          throw new Error("index is out of range: " + e);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z);
    }
    copy(e) {
      return this.x = e.x, this.y = e.y, this.z = e.z, this;
    }
    add(e) {
      return this.x += e.x, this.y += e.y, this.z += e.z, this;
    }
    addScalar(e) {
      return this.x += e, this.y += e, this.z += e, this;
    }
    addVectors(e, t) {
      return this.x = e.x + t.x, this.y = e.y + t.y, this.z = e.z + t.z, this;
    }
    addScaledVector(e, t) {
      return this.x += e.x * t, this.y += e.y * t, this.z += e.z * t, this;
    }
    sub(e) {
      return this.x -= e.x, this.y -= e.y, this.z -= e.z, this;
    }
    subScalar(e) {
      return this.x -= e, this.y -= e, this.z -= e, this;
    }
    subVectors(e, t) {
      return this.x = e.x - t.x, this.y = e.y - t.y, this.z = e.z - t.z, this;
    }
    multiply(e) {
      return this.x *= e.x, this.y *= e.y, this.z *= e.z, this;
    }
    multiplyScalar(e) {
      return this.x *= e, this.y *= e, this.z *= e, this;
    }
    multiplyVectors(e, t) {
      return this.x = e.x * t.x, this.y = e.y * t.y, this.z = e.z * t.z, this;
    }
    applyEuler(e) {
      return this.applyQuaternion(Cc.setFromEuler(e));
    }
    applyAxisAngle(e, t) {
      return this.applyQuaternion(Cc.setFromAxisAngle(e, t));
    }
    applyMatrix3(e) {
      const t = this.x, n = this.y, i = this.z, r = e.elements;
      return this.x = r[0] * t + r[3] * n + r[6] * i, this.y = r[1] * t + r[4] * n + r[7] * i, this.z = r[2] * t + r[5] * n + r[8] * i, this;
    }
    applyNormalMatrix(e) {
      return this.applyMatrix3(e).normalize();
    }
    applyMatrix4(e) {
      const t = this.x, n = this.y, i = this.z, r = e.elements, a = 1 / (r[3] * t + r[7] * n + r[11] * i + r[15]);
      return this.x = (r[0] * t + r[4] * n + r[8] * i + r[12]) * a, this.y = (r[1] * t + r[5] * n + r[9] * i + r[13]) * a, this.z = (r[2] * t + r[6] * n + r[10] * i + r[14]) * a, this;
    }
    applyQuaternion(e) {
      const t = this.x, n = this.y, i = this.z, r = e.x, a = e.y, o = e.z, l = e.w, c = 2 * (a * i - o * n), h = 2 * (o * t - r * i), u = 2 * (r * n - a * t);
      return this.x = t + l * c + a * u - o * h, this.y = n + l * h + o * c - r * u, this.z = i + l * u + r * h - a * c, this;
    }
    project(e) {
      return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix);
    }
    unproject(e) {
      return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld);
    }
    transformDirection(e) {
      const t = this.x, n = this.y, i = this.z, r = e.elements;
      return this.x = r[0] * t + r[4] * n + r[8] * i, this.y = r[1] * t + r[5] * n + r[9] * i, this.z = r[2] * t + r[6] * n + r[10] * i, this.normalize();
    }
    divide(e) {
      return this.x /= e.x, this.y /= e.y, this.z /= e.z, this;
    }
    divideScalar(e) {
      return this.multiplyScalar(1 / e);
    }
    min(e) {
      return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this.z = Math.min(this.z, e.z), this;
    }
    max(e) {
      return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this.z = Math.max(this.z, e.z), this;
    }
    clamp(e, t) {
      return this.x = Xe(this.x, e.x, t.x), this.y = Xe(this.y, e.y, t.y), this.z = Xe(this.z, e.z, t.z), this;
    }
    clampScalar(e, t) {
      return this.x = Xe(this.x, e, t), this.y = Xe(this.y, e, t), this.z = Xe(this.z, e, t), this;
    }
    clampLength(e, t) {
      const n = this.length();
      return this.divideScalar(n || 1).multiplyScalar(Xe(n, e, t));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
    }
    dot(e) {
      return this.x * e.x + this.y * e.y + this.z * e.z;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(e) {
      return this.normalize().multiplyScalar(e);
    }
    lerp(e, t) {
      return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this.z += (e.z - this.z) * t, this;
    }
    lerpVectors(e, t, n) {
      return this.x = e.x + (t.x - e.x) * n, this.y = e.y + (t.y - e.y) * n, this.z = e.z + (t.z - e.z) * n, this;
    }
    cross(e) {
      return this.crossVectors(this, e);
    }
    crossVectors(e, t) {
      const n = e.x, i = e.y, r = e.z, a = t.x, o = t.y, l = t.z;
      return this.x = i * l - r * o, this.y = r * a - n * l, this.z = n * o - i * a, this;
    }
    projectOnVector(e) {
      const t = e.lengthSq();
      if (t === 0)
        return this.set(0, 0, 0);
      const n = e.dot(this) / t;
      return this.copy(e).multiplyScalar(n);
    }
    projectOnPlane(e) {
      return Oa.copy(this).projectOnVector(e), this.sub(Oa);
    }
    reflect(e) {
      return this.sub(Oa.copy(e).multiplyScalar(2 * this.dot(e)));
    }
    angleTo(e) {
      const t = Math.sqrt(this.lengthSq() * e.lengthSq());
      if (t === 0)
        return Math.PI / 2;
      const n = this.dot(e) / t;
      return Math.acos(Xe(n, -1, 1));
    }
    distanceTo(e) {
      return Math.sqrt(this.distanceToSquared(e));
    }
    distanceToSquared(e) {
      const t = this.x - e.x, n = this.y - e.y, i = this.z - e.z;
      return t * t + n * n + i * i;
    }
    manhattanDistanceTo(e) {
      return Math.abs(this.x - e.x) + Math.abs(this.y - e.y) + Math.abs(this.z - e.z);
    }
    setFromSpherical(e) {
      return this.setFromSphericalCoords(e.radius, e.phi, e.theta);
    }
    setFromSphericalCoords(e, t, n) {
      const i = Math.sin(t) * e;
      return this.x = i * Math.sin(n), this.y = Math.cos(t) * e, this.z = i * Math.cos(n), this;
    }
    setFromCylindrical(e) {
      return this.setFromCylindricalCoords(e.radius, e.theta, e.y);
    }
    setFromCylindricalCoords(e, t, n) {
      return this.x = e * Math.sin(t), this.y = n, this.z = e * Math.cos(t), this;
    }
    setFromMatrixPosition(e) {
      const t = e.elements;
      return this.x = t[12], this.y = t[13], this.z = t[14], this;
    }
    setFromMatrixScale(e) {
      const t = this.setFromMatrixColumn(e, 0).length(), n = this.setFromMatrixColumn(e, 1).length(), i = this.setFromMatrixColumn(e, 2).length();
      return this.x = t, this.y = n, this.z = i, this;
    }
    setFromMatrixColumn(e, t) {
      return this.fromArray(e.elements, t * 4);
    }
    setFromMatrix3Column(e, t) {
      return this.fromArray(e.elements, t * 3);
    }
    setFromEuler(e) {
      return this.x = e._x, this.y = e._y, this.z = e._z, this;
    }
    setFromColor(e) {
      return this.x = e.r, this.y = e.g, this.z = e.b, this;
    }
    equals(e) {
      return e.x === this.x && e.y === this.y && e.z === this.z;
    }
    fromArray(e, t = 0) {
      return this.x = e[t], this.y = e[t + 1], this.z = e[t + 2], this;
    }
    toArray(e = [], t = 0) {
      return e[t] = this.x, e[t + 1] = this.y, e[t + 2] = this.z, e;
    }
    fromBufferAttribute(e, t) {
      return this.x = e.getX(t), this.y = e.getY(t), this.z = e.getZ(t), this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
    }
    randomDirection() {
      const e = Math.random() * Math.PI * 2, t = Math.random() * 2 - 1, n = Math.sqrt(1 - t * t);
      return this.x = n * Math.cos(e), this.y = t, this.z = n * Math.sin(e), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y, yield this.z;
    }
  };
  var Oa = new P();
  var Cc = new Tt();
  var Oe = class _Oe {
    constructor(e, t, n, i, r, a, o, l, c) {
      _Oe.prototype.isMatrix3 = true, this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1], e !== void 0 && this.set(e, t, n, i, r, a, o, l, c);
    }
    set(e, t, n, i, r, a, o, l, c) {
      const h = this.elements;
      return h[0] = e, h[1] = i, h[2] = o, h[3] = t, h[4] = r, h[5] = l, h[6] = n, h[7] = a, h[8] = c, this;
    }
    identity() {
      return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
    }
    copy(e) {
      const t = this.elements, n = e.elements;
      return t[0] = n[0], t[1] = n[1], t[2] = n[2], t[3] = n[3], t[4] = n[4], t[5] = n[5], t[6] = n[6], t[7] = n[7], t[8] = n[8], this;
    }
    extractBasis(e, t, n) {
      return e.setFromMatrix3Column(this, 0), t.setFromMatrix3Column(this, 1), n.setFromMatrix3Column(this, 2), this;
    }
    setFromMatrix4(e) {
      const t = e.elements;
      return this.set(t[0], t[4], t[8], t[1], t[5], t[9], t[2], t[6], t[10]), this;
    }
    multiply(e) {
      return this.multiplyMatrices(this, e);
    }
    premultiply(e) {
      return this.multiplyMatrices(e, this);
    }
    multiplyMatrices(e, t) {
      const n = e.elements, i = t.elements, r = this.elements, a = n[0], o = n[3], l = n[6], c = n[1], h = n[4], u = n[7], d = n[2], f = n[5], g = n[8], v = i[0], m = i[3], p = i[6], w = i[1], y = i[4], x = i[7], C = i[2], A = i[5], R = i[8];
      return r[0] = a * v + o * w + l * C, r[3] = a * m + o * y + l * A, r[6] = a * p + o * x + l * R, r[1] = c * v + h * w + u * C, r[4] = c * m + h * y + u * A, r[7] = c * p + h * x + u * R, r[2] = d * v + f * w + g * C, r[5] = d * m + f * y + g * A, r[8] = d * p + f * x + g * R, this;
    }
    multiplyScalar(e) {
      const t = this.elements;
      return t[0] *= e, t[3] *= e, t[6] *= e, t[1] *= e, t[4] *= e, t[7] *= e, t[2] *= e, t[5] *= e, t[8] *= e, this;
    }
    determinant() {
      const e = this.elements, t = e[0], n = e[1], i = e[2], r = e[3], a = e[4], o = e[5], l = e[6], c = e[7], h = e[8];
      return t * a * h - t * o * c - n * r * h + n * o * l + i * r * c - i * a * l;
    }
    invert() {
      const e = this.elements, t = e[0], n = e[1], i = e[2], r = e[3], a = e[4], o = e[5], l = e[6], c = e[7], h = e[8], u = h * a - o * c, d = o * l - h * r, f = c * r - a * l, g = t * u + n * d + i * f;
      if (g === 0)
        return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
      const v = 1 / g;
      return e[0] = u * v, e[1] = (i * c - h * n) * v, e[2] = (o * n - i * a) * v, e[3] = d * v, e[4] = (h * t - i * l) * v, e[5] = (i * r - o * t) * v, e[6] = f * v, e[7] = (n * l - c * t) * v, e[8] = (a * t - n * r) * v, this;
    }
    transpose() {
      let e;
      const t = this.elements;
      return e = t[1], t[1] = t[3], t[3] = e, e = t[2], t[2] = t[6], t[6] = e, e = t[5], t[5] = t[7], t[7] = e, this;
    }
    getNormalMatrix(e) {
      return this.setFromMatrix4(e).invert().transpose();
    }
    transposeIntoArray(e) {
      const t = this.elements;
      return e[0] = t[0], e[1] = t[3], e[2] = t[6], e[3] = t[1], e[4] = t[4], e[5] = t[7], e[6] = t[2], e[7] = t[5], e[8] = t[8], this;
    }
    setUvTransform(e, t, n, i, r, a, o) {
      const l = Math.cos(r), c = Math.sin(r);
      return this.set(n * l, n * c, -n * (l * a + c * o) + a + e, -i * c, i * l, -i * (-c * a + l * o) + o + t, 0, 0, 1), this;
    }
    scale(e, t) {
      return this.premultiply(Ba.makeScale(e, t)), this;
    }
    rotate(e) {
      return this.premultiply(Ba.makeRotation(-e)), this;
    }
    translate(e, t) {
      return this.premultiply(Ba.makeTranslation(e, t)), this;
    }
    makeTranslation(e, t) {
      return e.isVector2 ? this.set(1, 0, e.x, 0, 1, e.y, 0, 0, 1) : this.set(1, 0, e, 0, 1, t, 0, 0, 1), this;
    }
    makeRotation(e) {
      const t = Math.cos(e), n = Math.sin(e);
      return this.set(t, -n, 0, n, t, 0, 0, 0, 1), this;
    }
    makeScale(e, t) {
      return this.set(e, 0, 0, 0, t, 0, 0, 0, 1), this;
    }
    equals(e) {
      const t = this.elements, n = e.elements;
      for (let i = 0; i < 9; i++)
        if (t[i] !== n[i])
          return false;
      return true;
    }
    fromArray(e, t = 0) {
      for (let n = 0; n < 9; n++)
        this.elements[n] = e[n + t];
      return this;
    }
    toArray(e = [], t = 0) {
      const n = this.elements;
      return e[t] = n[0], e[t + 1] = n[1], e[t + 2] = n[2], e[t + 3] = n[3], e[t + 4] = n[4], e[t + 5] = n[5], e[t + 6] = n[6], e[t + 7] = n[7], e[t + 8] = n[8], e;
    }
    clone() {
      return new this.constructor().fromArray(this.elements);
    }
  };
  var Ba = new Oe();
  function Mh(s) {
    for (let e = s.length - 1; e >= 0; --e)
      if (s[e] >= 65535)
        return true;
    return false;
  }
  function sr(s) {
    return document.createElementNS("http://www.w3.org/1999/xhtml", s);
  }
  function ep() {
    const s = sr("canvas");
    return s.style.display = "block", s;
  }
  var Rc = {};
  function rr(s) {
    s in Rc || (Rc[s] = true, console.warn(s));
  }
  function tp(s, e, t) {
    return new Promise(function(n, i) {
      function r() {
        switch (s.clientWaitSync(e, s.SYNC_FLUSH_COMMANDS_BIT, 0)) {
          case s.WAIT_FAILED:
            i();
            break;
          case s.TIMEOUT_EXPIRED:
            setTimeout(r, t);
            break;
          default:
            n();
        }
      }
      setTimeout(r, t);
    });
  }
  var Pc = new Oe().set(0.4123908, 0.3575843, 0.1804808, 0.212639, 0.7151687, 0.0721923, 0.0193308, 0.1191948, 0.9505322);
  var Ic = new Oe().set(3.2409699, -1.5373832, -0.4986108, -0.9692436, 1.8759675, 0.0415551, 0.0556301, -0.203977, 1.0569715);
  function np() {
    const s = { enabled: true, workingColorSpace: gs, spaces: {}, convert: function(i, r, a) {
      return this.enabled === false || r === a || !r || !a || (this.spaces[r].transfer === it && (i.r = Zn(i.r), i.g = Zn(i.g), i.b = Zn(i.b)), this.spaces[r].primaries !== this.spaces[a].primaries && (i.applyMatrix3(this.spaces[r].toXYZ), i.applyMatrix3(this.spaces[a].fromXYZ)), this.spaces[a].transfer === it && (i.r = us(i.r), i.g = us(i.g), i.b = us(i.b))), i;
    }, workingToColorSpace: function(i, r) {
      return this.convert(i, this.workingColorSpace, r);
    }, colorSpaceToWorking: function(i, r) {
      return this.convert(i, r, this.workingColorSpace);
    }, getPrimaries: function(i) {
      return this.spaces[i].primaries;
    }, getTransfer: function(i) {
      return i === ri ? va : this.spaces[i].transfer;
    }, getToneMappingMode: function(i) {
      return this.spaces[i].outputColorSpaceConfig.toneMappingMode || "standard";
    }, getLuminanceCoefficients: function(i, r = this.workingColorSpace) {
      return i.fromArray(this.spaces[r].luminanceCoefficients);
    }, define: function(i) {
      Object.assign(this.spaces, i);
    }, _getMatrix: function(i, r, a) {
      return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ);
    }, _getDrawingBufferColorSpace: function(i) {
      return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace;
    }, _getUnpackColorSpace: function(i = this.workingColorSpace) {
      return this.spaces[i].workingColorSpaceConfig.unpackColorSpace;
    }, fromWorkingColorSpace: function(i, r) {
      return rr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."), s.workingToColorSpace(i, r);
    }, toWorkingColorSpace: function(i, r) {
      return rr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."), s.colorSpaceToWorking(i, r);
    } }, e = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06], t = [0.2126, 0.7152, 0.0722], n = [0.3127, 0.329];
    return s.define({ [gs]: { primaries: e, whitePoint: n, transfer: va, toXYZ: Pc, fromXYZ: Ic, luminanceCoefficients: t, workingColorSpaceConfig: { unpackColorSpace: Je }, outputColorSpaceConfig: { drawingBufferColorSpace: Je } }, [Je]: { primaries: e, whitePoint: n, transfer: it, toXYZ: Pc, fromXYZ: Ic, luminanceCoefficients: t, outputColorSpaceConfig: { drawingBufferColorSpace: Je } } }), s;
  }
  var He = np();
  function Zn(s) {
    return s < 0.04045 ? s * 0.0773993808 : Math.pow(s * 0.9478672986 + 0.0521327014, 2.4);
  }
  function us(s) {
    return s < 31308e-7 ? s * 12.92 : 1.055 * Math.pow(s, 0.41666) - 0.055;
  }
  var Ui;
  var ip = class {
    static getDataURL(e, t = "image/png") {
      if (/^data:/i.test(e.src) || typeof HTMLCanvasElement > "u")
        return e.src;
      let n;
      if (e instanceof HTMLCanvasElement)
        n = e;
      else {
        Ui === void 0 && (Ui = sr("canvas")), Ui.width = e.width, Ui.height = e.height;
        const i = Ui.getContext("2d");
        e instanceof ImageData ? i.putImageData(e, 0, 0) : i.drawImage(e, 0, 0, e.width, e.height), n = Ui;
      }
      return n.toDataURL(t);
    }
    static sRGBToLinear(e) {
      if (typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap) {
        const t = sr("canvas");
        t.width = e.width, t.height = e.height;
        const n = t.getContext("2d");
        n.drawImage(e, 0, 0, e.width, e.height);
        const i = n.getImageData(0, 0, e.width, e.height), r = i.data;
        for (let a = 0; a < r.length; a++)
          r[a] = Zn(r[a] / 255) * 255;
        return n.putImageData(i, 0, 0), t;
      } else if (e.data) {
        const t = e.data.slice(0);
        for (let n = 0; n < t.length; n++)
          t instanceof Uint8Array || t instanceof Uint8ClampedArray ? t[n] = Math.floor(Zn(t[n] / 255) * 255) : t[n] = Zn(t[n]);
        return { data: t, width: e.width, height: e.height };
      } else
        return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), e;
    }
  };
  var sp = 0;
  var Gl = class {
    constructor(e = null) {
      this.isSource = true, Object.defineProperty(this, "id", { value: sp++ }), this.uuid = bn(), this.data = e, this.dataReady = true, this.version = 0;
    }
    getSize(e) {
      const t = this.data;
      return typeof HTMLVideoElement < "u" && t instanceof HTMLVideoElement ? e.set(t.videoWidth, t.videoHeight, 0) : t instanceof VideoFrame ? e.set(t.displayHeight, t.displayWidth, 0) : t !== null ? e.set(t.width, t.height, t.depth || 0) : e.set(0, 0, 0), e;
    }
    set needsUpdate(e) {
      e === true && this.version++;
    }
    toJSON(e) {
      const t = e === void 0 || typeof e == "string";
      if (!t && e.images[this.uuid] !== void 0)
        return e.images[this.uuid];
      const n = { uuid: this.uuid, url: "" }, i = this.data;
      if (i !== null) {
        let r;
        if (Array.isArray(i)) {
          r = [];
          for (let a = 0, o = i.length; a < o; a++)
            i[a].isDataTexture ? r.push(za(i[a].image)) : r.push(za(i[a]));
        } else
          r = za(i);
        n.url = r;
      }
      return t || (e.images[this.uuid] = n), n;
    }
  };
  function za(s) {
    return typeof HTMLImageElement < "u" && s instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && s instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && s instanceof ImageBitmap ? ip.getDataURL(s) : s.data ? { data: Array.from(s.data), width: s.width, height: s.height, type: s.data.constructor.name } : (console.warn("THREE.Texture: Unable to serialize Texture."), {});
  }
  var rp = 0;
  var ka = new P();
  var Ut = class _Ut extends bs {
    constructor(e = _Ut.DEFAULT_IMAGE, t = _Ut.DEFAULT_MAPPING, n = qt, i = qt, r = In, a = wi, o = rn, l = Nn, c = _Ut.DEFAULT_ANISOTROPY, h = ri) {
      super(), this.isTexture = true, Object.defineProperty(this, "id", { value: rp++ }), this.uuid = bn(), this.name = "", this.source = new Gl(e), this.mipmaps = [], this.mapping = t, this.channel = 0, this.wrapS = n, this.wrapT = i, this.magFilter = r, this.minFilter = a, this.anisotropy = c, this.format = o, this.internalFormat = null, this.type = l, this.offset = new Ue(0, 0), this.repeat = new Ue(1, 1), this.center = new Ue(0, 0), this.rotation = 0, this.matrixAutoUpdate = true, this.matrix = new Oe(), this.generateMipmaps = true, this.premultiplyAlpha = false, this.flipY = true, this.unpackAlignment = 4, this.colorSpace = h, this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, this.renderTarget = null, this.isRenderTargetTexture = false, this.isArrayTexture = !!(e && e.depth && e.depth > 1), this.pmremVersion = 0;
    }
    get width() {
      return this.source.getSize(ka).x;
    }
    get height() {
      return this.source.getSize(ka).y;
    }
    get depth() {
      return this.source.getSize(ka).z;
    }
    get image() {
      return this.source.data;
    }
    set image(e = null) {
      this.source.data = e;
    }
    updateMatrix() {
      this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
    }
    addUpdateRange(e, t) {
      this.updateRanges.push({ start: e, count: t });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(e) {
      return this.name = e.name, this.source = e.source, this.mipmaps = e.mipmaps.slice(0), this.mapping = e.mapping, this.channel = e.channel, this.wrapS = e.wrapS, this.wrapT = e.wrapT, this.magFilter = e.magFilter, this.minFilter = e.minFilter, this.anisotropy = e.anisotropy, this.format = e.format, this.internalFormat = e.internalFormat, this.type = e.type, this.offset.copy(e.offset), this.repeat.copy(e.repeat), this.center.copy(e.center), this.rotation = e.rotation, this.matrixAutoUpdate = e.matrixAutoUpdate, this.matrix.copy(e.matrix), this.generateMipmaps = e.generateMipmaps, this.premultiplyAlpha = e.premultiplyAlpha, this.flipY = e.flipY, this.unpackAlignment = e.unpackAlignment, this.colorSpace = e.colorSpace, this.renderTarget = e.renderTarget, this.isRenderTargetTexture = e.isRenderTargetTexture, this.isArrayTexture = e.isArrayTexture, this.userData = JSON.parse(JSON.stringify(e.userData)), this.needsUpdate = true, this;
    }
    setValues(e) {
      for (const t in e) {
        const n = e[t];
        if (n === void 0) {
          console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);
          continue;
        }
        const i = this[t];
        if (i === void 0) {
          console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);
          continue;
        }
        i && n && i.isVector2 && n.isVector2 || i && n && i.isVector3 && n.isVector3 || i && n && i.isMatrix3 && n.isMatrix3 ? i.copy(n) : this[t] = n;
      }
    }
    toJSON(e) {
      const t = e === void 0 || typeof e == "string";
      if (!t && e.textures[this.uuid] !== void 0)
        return e.textures[this.uuid];
      const n = { metadata: { version: 4.7, type: "Texture", generator: "Texture.toJSON" }, uuid: this.uuid, name: this.name, image: this.source.toJSON(e).uuid, mapping: this.mapping, channel: this.channel, repeat: [this.repeat.x, this.repeat.y], offset: [this.offset.x, this.offset.y], center: [this.center.x, this.center.y], rotation: this.rotation, wrap: [this.wrapS, this.wrapT], format: this.format, internalFormat: this.internalFormat, type: this.type, colorSpace: this.colorSpace, minFilter: this.minFilter, magFilter: this.magFilter, anisotropy: this.anisotropy, flipY: this.flipY, generateMipmaps: this.generateMipmaps, premultiplyAlpha: this.premultiplyAlpha, unpackAlignment: this.unpackAlignment };
      return Object.keys(this.userData).length > 0 && (n.userData = this.userData), t || (e.textures[this.uuid] = n), n;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
    transformUv(e) {
      if (this.mapping !== hh)
        return e;
      if (e.applyMatrix3(this.matrix), e.x < 0 || e.x > 1)
        switch (this.wrapS) {
          case ms:
            e.x = e.x - Math.floor(e.x);
            break;
          case qt:
            e.x = e.x < 0 ? 0 : 1;
            break;
          case Xo:
            Math.abs(Math.floor(e.x) % 2) === 1 ? e.x = Math.ceil(e.x) - e.x : e.x = e.x - Math.floor(e.x);
            break;
        }
      if (e.y < 0 || e.y > 1)
        switch (this.wrapT) {
          case ms:
            e.y = e.y - Math.floor(e.y);
            break;
          case qt:
            e.y = e.y < 0 ? 0 : 1;
            break;
          case Xo:
            Math.abs(Math.floor(e.y) % 2) === 1 ? e.y = Math.ceil(e.y) - e.y : e.y = e.y - Math.floor(e.y);
            break;
        }
      return this.flipY && (e.y = 1 - e.y), e;
    }
    set needsUpdate(e) {
      e === true && (this.version++, this.source.needsUpdate = true);
    }
    set needsPMREMUpdate(e) {
      e === true && this.pmremVersion++;
    }
  };
  Ut.DEFAULT_IMAGE = null;
  Ut.DEFAULT_MAPPING = hh;
  Ut.DEFAULT_ANISOTROPY = 1;
  var Ye = class _Ye {
    constructor(e = 0, t = 0, n = 0, i = 1) {
      _Ye.prototype.isVector4 = true, this.x = e, this.y = t, this.z = n, this.w = i;
    }
    get width() {
      return this.z;
    }
    set width(e) {
      this.z = e;
    }
    get height() {
      return this.w;
    }
    set height(e) {
      this.w = e;
    }
    set(e, t, n, i) {
      return this.x = e, this.y = t, this.z = n, this.w = i, this;
    }
    setScalar(e) {
      return this.x = e, this.y = e, this.z = e, this.w = e, this;
    }
    setX(e) {
      return this.x = e, this;
    }
    setY(e) {
      return this.y = e, this;
    }
    setZ(e) {
      return this.z = e, this;
    }
    setW(e) {
      return this.w = e, this;
    }
    setComponent(e, t) {
      switch (e) {
        case 0:
          this.x = t;
          break;
        case 1:
          this.y = t;
          break;
        case 2:
          this.z = t;
          break;
        case 3:
          this.w = t;
          break;
        default:
          throw new Error("index is out of range: " + e);
      }
      return this;
    }
    getComponent(e) {
      switch (e) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        case 3:
          return this.w;
        default:
          throw new Error("index is out of range: " + e);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z, this.w);
    }
    copy(e) {
      return this.x = e.x, this.y = e.y, this.z = e.z, this.w = e.w !== void 0 ? e.w : 1, this;
    }
    add(e) {
      return this.x += e.x, this.y += e.y, this.z += e.z, this.w += e.w, this;
    }
    addScalar(e) {
      return this.x += e, this.y += e, this.z += e, this.w += e, this;
    }
    addVectors(e, t) {
      return this.x = e.x + t.x, this.y = e.y + t.y, this.z = e.z + t.z, this.w = e.w + t.w, this;
    }
    addScaledVector(e, t) {
      return this.x += e.x * t, this.y += e.y * t, this.z += e.z * t, this.w += e.w * t, this;
    }
    sub(e) {
      return this.x -= e.x, this.y -= e.y, this.z -= e.z, this.w -= e.w, this;
    }
    subScalar(e) {
      return this.x -= e, this.y -= e, this.z -= e, this.w -= e, this;
    }
    subVectors(e, t) {
      return this.x = e.x - t.x, this.y = e.y - t.y, this.z = e.z - t.z, this.w = e.w - t.w, this;
    }
    multiply(e) {
      return this.x *= e.x, this.y *= e.y, this.z *= e.z, this.w *= e.w, this;
    }
    multiplyScalar(e) {
      return this.x *= e, this.y *= e, this.z *= e, this.w *= e, this;
    }
    applyMatrix4(e) {
      const t = this.x, n = this.y, i = this.z, r = this.w, a = e.elements;
      return this.x = a[0] * t + a[4] * n + a[8] * i + a[12] * r, this.y = a[1] * t + a[5] * n + a[9] * i + a[13] * r, this.z = a[2] * t + a[6] * n + a[10] * i + a[14] * r, this.w = a[3] * t + a[7] * n + a[11] * i + a[15] * r, this;
    }
    divide(e) {
      return this.x /= e.x, this.y /= e.y, this.z /= e.z, this.w /= e.w, this;
    }
    divideScalar(e) {
      return this.multiplyScalar(1 / e);
    }
    setAxisAngleFromQuaternion(e) {
      this.w = 2 * Math.acos(e.w);
      const t = Math.sqrt(1 - e.w * e.w);
      return t < 1e-4 ? (this.x = 1, this.y = 0, this.z = 0) : (this.x = e.x / t, this.y = e.y / t, this.z = e.z / t), this;
    }
    setAxisAngleFromRotationMatrix(e) {
      let t, n, i, r;
      const l = e.elements, c = l[0], h = l[4], u = l[8], d = l[1], f = l[5], g = l[9], v = l[2], m = l[6], p = l[10];
      if (Math.abs(h - d) < 0.01 && Math.abs(u - v) < 0.01 && Math.abs(g - m) < 0.01) {
        if (Math.abs(h + d) < 0.1 && Math.abs(u + v) < 0.1 && Math.abs(g + m) < 0.1 && Math.abs(c + f + p - 3) < 0.1)
          return this.set(1, 0, 0, 0), this;
        t = Math.PI;
        const y = (c + 1) / 2, x = (f + 1) / 2, C = (p + 1) / 2, A = (h + d) / 4, R = (u + v) / 4, D = (g + m) / 4;
        return y > x && y > C ? y < 0.01 ? (n = 0, i = 0.707106781, r = 0.707106781) : (n = Math.sqrt(y), i = A / n, r = R / n) : x > C ? x < 0.01 ? (n = 0.707106781, i = 0, r = 0.707106781) : (i = Math.sqrt(x), n = A / i, r = D / i) : C < 0.01 ? (n = 0.707106781, i = 0.707106781, r = 0) : (r = Math.sqrt(C), n = R / r, i = D / r), this.set(n, i, r, t), this;
      }
      let w = Math.sqrt((m - g) * (m - g) + (u - v) * (u - v) + (d - h) * (d - h));
      return Math.abs(w) < 1e-3 && (w = 1), this.x = (m - g) / w, this.y = (u - v) / w, this.z = (d - h) / w, this.w = Math.acos((c + f + p - 1) / 2), this;
    }
    setFromMatrixPosition(e) {
      const t = e.elements;
      return this.x = t[12], this.y = t[13], this.z = t[14], this.w = t[15], this;
    }
    min(e) {
      return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this.z = Math.min(this.z, e.z), this.w = Math.min(this.w, e.w), this;
    }
    max(e) {
      return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this.z = Math.max(this.z, e.z), this.w = Math.max(this.w, e.w), this;
    }
    clamp(e, t) {
      return this.x = Xe(this.x, e.x, t.x), this.y = Xe(this.y, e.y, t.y), this.z = Xe(this.z, e.z, t.z), this.w = Xe(this.w, e.w, t.w), this;
    }
    clampScalar(e, t) {
      return this.x = Xe(this.x, e, t), this.y = Xe(this.y, e, t), this.z = Xe(this.z, e, t), this.w = Xe(this.w, e, t), this;
    }
    clampLength(e, t) {
      const n = this.length();
      return this.divideScalar(n || 1).multiplyScalar(Xe(n, e, t));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this.w = Math.floor(this.w), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this.w = Math.ceil(this.w), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this.w = Math.round(this.w), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this.w = Math.trunc(this.w), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this.z = -this.z, this.w = -this.w, this;
    }
    dot(e) {
      return this.x * e.x + this.y * e.y + this.z * e.z + this.w * e.w;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(e) {
      return this.normalize().multiplyScalar(e);
    }
    lerp(e, t) {
      return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this.z += (e.z - this.z) * t, this.w += (e.w - this.w) * t, this;
    }
    lerpVectors(e, t, n) {
      return this.x = e.x + (t.x - e.x) * n, this.y = e.y + (t.y - e.y) * n, this.z = e.z + (t.z - e.z) * n, this.w = e.w + (t.w - e.w) * n, this;
    }
    equals(e) {
      return e.x === this.x && e.y === this.y && e.z === this.z && e.w === this.w;
    }
    fromArray(e, t = 0) {
      return this.x = e[t], this.y = e[t + 1], this.z = e[t + 2], this.w = e[t + 3], this;
    }
    toArray(e = [], t = 0) {
      return e[t] = this.x, e[t + 1] = this.y, e[t + 2] = this.z, e[t + 3] = this.w, e;
    }
    fromBufferAttribute(e, t) {
      return this.x = e.getX(t), this.y = e.getY(t), this.z = e.getZ(t), this.w = e.getW(t), this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this.w = Math.random(), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y, yield this.z, yield this.w;
    }
  };
  var ap = class extends bs {
    constructor(e = 1, t = 1, n = {}) {
      super(), n = Object.assign({ generateMipmaps: false, internalFormat: null, minFilter: In, depthBuffer: true, stencilBuffer: false, resolveDepthBuffer: true, resolveStencilBuffer: true, depthTexture: null, samples: 0, count: 1, depth: 1, multiview: false }, n), this.isRenderTarget = true, this.width = e, this.height = t, this.depth = n.depth, this.scissor = new Ye(0, 0, e, t), this.scissorTest = false, this.viewport = new Ye(0, 0, e, t);
      const i = { width: e, height: t, depth: n.depth }, r = new Ut(i);
      this.textures = [];
      const a = n.count;
      for (let o = 0; o < a; o++)
        this.textures[o] = r.clone(), this.textures[o].isRenderTargetTexture = true, this.textures[o].renderTarget = this;
      this._setTextureOptions(n), this.depthBuffer = n.depthBuffer, this.stencilBuffer = n.stencilBuffer, this.resolveDepthBuffer = n.resolveDepthBuffer, this.resolveStencilBuffer = n.resolveStencilBuffer, this._depthTexture = null, this.depthTexture = n.depthTexture, this.samples = n.samples, this.multiview = n.multiview;
    }
    _setTextureOptions(e = {}) {
      const t = { minFilter: In, generateMipmaps: false, flipY: false, internalFormat: null };
      e.mapping !== void 0 && (t.mapping = e.mapping), e.wrapS !== void 0 && (t.wrapS = e.wrapS), e.wrapT !== void 0 && (t.wrapT = e.wrapT), e.wrapR !== void 0 && (t.wrapR = e.wrapR), e.magFilter !== void 0 && (t.magFilter = e.magFilter), e.minFilter !== void 0 && (t.minFilter = e.minFilter), e.format !== void 0 && (t.format = e.format), e.type !== void 0 && (t.type = e.type), e.anisotropy !== void 0 && (t.anisotropy = e.anisotropy), e.colorSpace !== void 0 && (t.colorSpace = e.colorSpace), e.flipY !== void 0 && (t.flipY = e.flipY), e.generateMipmaps !== void 0 && (t.generateMipmaps = e.generateMipmaps), e.internalFormat !== void 0 && (t.internalFormat = e.internalFormat);
      for (let n = 0; n < this.textures.length; n++)
        this.textures[n].setValues(t);
    }
    get texture() {
      return this.textures[0];
    }
    set texture(e) {
      this.textures[0] = e;
    }
    set depthTexture(e) {
      this._depthTexture !== null && (this._depthTexture.renderTarget = null), e !== null && (e.renderTarget = this), this._depthTexture = e;
    }
    get depthTexture() {
      return this._depthTexture;
    }
    setSize(e, t, n = 1) {
      if (this.width !== e || this.height !== t || this.depth !== n) {
        this.width = e, this.height = t, this.depth = n;
        for (let i = 0, r = this.textures.length; i < r; i++)
          this.textures[i].image.width = e, this.textures[i].image.height = t, this.textures[i].image.depth = n, this.textures[i].isArrayTexture = this.textures[i].image.depth > 1;
        this.dispose();
      }
      this.viewport.set(0, 0, e, t), this.scissor.set(0, 0, e, t);
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(e) {
      this.width = e.width, this.height = e.height, this.depth = e.depth, this.scissor.copy(e.scissor), this.scissorTest = e.scissorTest, this.viewport.copy(e.viewport), this.textures.length = 0;
      for (let t = 0, n = e.textures.length; t < n; t++) {
        this.textures[t] = e.textures[t].clone(), this.textures[t].isRenderTargetTexture = true, this.textures[t].renderTarget = this;
        const i = Object.assign({}, e.textures[t].image);
        this.textures[t].source = new Gl(i);
      }
      return this.depthBuffer = e.depthBuffer, this.stencilBuffer = e.stencilBuffer, this.resolveDepthBuffer = e.resolveDepthBuffer, this.resolveStencilBuffer = e.resolveStencilBuffer, e.depthTexture !== null && (this.depthTexture = e.depthTexture.clone()), this.samples = e.samples, this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
  };
  var Ai = class extends ap {
    constructor(e = 1, t = 1, n = {}) {
      super(e, t, n), this.isWebGLRenderTarget = true;
    }
  };
  var Sh = class extends Ut {
    constructor(e = null, t = 1, n = 1, i = 1) {
      super(null), this.isDataArrayTexture = true, this.image = { data: e, width: t, height: n, depth: i }, this.magFilter = Yt, this.minFilter = Yt, this.wrapR = qt, this.generateMipmaps = false, this.flipY = false, this.unpackAlignment = 1, this.layerUpdates = /* @__PURE__ */ new Set();
    }
    addLayerUpdate(e) {
      this.layerUpdates.add(e);
    }
    clearLayerUpdates() {
      this.layerUpdates.clear();
    }
  };
  var op = class extends Ut {
    constructor(e = null, t = 1, n = 1, i = 1) {
      super(null), this.isData3DTexture = true, this.image = { data: e, width: t, height: n, depth: i }, this.magFilter = Yt, this.minFilter = Yt, this.wrapR = qt, this.generateMipmaps = false, this.flipY = false, this.unpackAlignment = 1;
    }
  };
  var Fn = class {
    constructor(e = new P(1 / 0, 1 / 0, 1 / 0), t = new P(-1 / 0, -1 / 0, -1 / 0)) {
      this.isBox3 = true, this.min = e, this.max = t;
    }
    set(e, t) {
      return this.min.copy(e), this.max.copy(t), this;
    }
    setFromArray(e) {
      this.makeEmpty();
      for (let t = 0, n = e.length; t < n; t += 3)
        this.expandByPoint(mn.fromArray(e, t));
      return this;
    }
    setFromBufferAttribute(e) {
      this.makeEmpty();
      for (let t = 0, n = e.count; t < n; t++)
        this.expandByPoint(mn.fromBufferAttribute(e, t));
      return this;
    }
    setFromPoints(e) {
      this.makeEmpty();
      for (let t = 0, n = e.length; t < n; t++)
        this.expandByPoint(e[t]);
      return this;
    }
    setFromCenterAndSize(e, t) {
      const n = mn.copy(t).multiplyScalar(0.5);
      return this.min.copy(e).sub(n), this.max.copy(e).add(n), this;
    }
    setFromObject(e, t = false) {
      return this.makeEmpty(), this.expandByObject(e, t);
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(e) {
      return this.min.copy(e.min), this.max.copy(e.max), this;
    }
    makeEmpty() {
      return this.min.x = this.min.y = this.min.z = 1 / 0, this.max.x = this.max.y = this.max.z = -1 / 0, this;
    }
    isEmpty() {
      return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
    }
    getCenter(e) {
      return this.isEmpty() ? e.set(0, 0, 0) : e.addVectors(this.min, this.max).multiplyScalar(0.5);
    }
    getSize(e) {
      return this.isEmpty() ? e.set(0, 0, 0) : e.subVectors(this.max, this.min);
    }
    expandByPoint(e) {
      return this.min.min(e), this.max.max(e), this;
    }
    expandByVector(e) {
      return this.min.sub(e), this.max.add(e), this;
    }
    expandByScalar(e) {
      return this.min.addScalar(-e), this.max.addScalar(e), this;
    }
    expandByObject(e, t = false) {
      e.updateWorldMatrix(false, false);
      const n = e.geometry;
      if (n !== void 0) {
        const r = n.getAttribute("position");
        if (t === true && r !== void 0 && e.isInstancedMesh !== true)
          for (let a = 0, o = r.count; a < o; a++)
            e.isMesh === true ? e.getVertexPosition(a, mn) : mn.fromBufferAttribute(r, a), mn.applyMatrix4(e.matrixWorld), this.expandByPoint(mn);
        else
          e.boundingBox !== void 0 ? (e.boundingBox === null && e.computeBoundingBox(), Er.copy(e.boundingBox)) : (n.boundingBox === null && n.computeBoundingBox(), Er.copy(n.boundingBox)), Er.applyMatrix4(e.matrixWorld), this.union(Er);
      }
      const i = e.children;
      for (let r = 0, a = i.length; r < a; r++)
        this.expandByObject(i[r], t);
      return this;
    }
    containsPoint(e) {
      return e.x >= this.min.x && e.x <= this.max.x && e.y >= this.min.y && e.y <= this.max.y && e.z >= this.min.z && e.z <= this.max.z;
    }
    containsBox(e) {
      return this.min.x <= e.min.x && e.max.x <= this.max.x && this.min.y <= e.min.y && e.max.y <= this.max.y && this.min.z <= e.min.z && e.max.z <= this.max.z;
    }
    getParameter(e, t) {
      return t.set((e.x - this.min.x) / (this.max.x - this.min.x), (e.y - this.min.y) / (this.max.y - this.min.y), (e.z - this.min.z) / (this.max.z - this.min.z));
    }
    intersectsBox(e) {
      return e.max.x >= this.min.x && e.min.x <= this.max.x && e.max.y >= this.min.y && e.min.y <= this.max.y && e.max.z >= this.min.z && e.min.z <= this.max.z;
    }
    intersectsSphere(e) {
      return this.clampPoint(e.center, mn), mn.distanceToSquared(e.center) <= e.radius * e.radius;
    }
    intersectsPlane(e) {
      let t, n;
      return e.normal.x > 0 ? (t = e.normal.x * this.min.x, n = e.normal.x * this.max.x) : (t = e.normal.x * this.max.x, n = e.normal.x * this.min.x), e.normal.y > 0 ? (t += e.normal.y * this.min.y, n += e.normal.y * this.max.y) : (t += e.normal.y * this.max.y, n += e.normal.y * this.min.y), e.normal.z > 0 ? (t += e.normal.z * this.min.z, n += e.normal.z * this.max.z) : (t += e.normal.z * this.max.z, n += e.normal.z * this.min.z), t <= -e.constant && n >= -e.constant;
    }
    intersectsTriangle(e) {
      if (this.isEmpty())
        return false;
      this.getCenter(Ds), Tr.subVectors(this.max, Ds), Fi.subVectors(e.a, Ds), Ni.subVectors(e.b, Ds), Oi.subVectors(e.c, Ds), Kn.subVectors(Ni, Fi), Qn.subVectors(Oi, Ni), fi.subVectors(Fi, Oi);
      let t = [0, -Kn.z, Kn.y, 0, -Qn.z, Qn.y, 0, -fi.z, fi.y, Kn.z, 0, -Kn.x, Qn.z, 0, -Qn.x, fi.z, 0, -fi.x, -Kn.y, Kn.x, 0, -Qn.y, Qn.x, 0, -fi.y, fi.x, 0];
      return !Va(t, Fi, Ni, Oi, Tr) || (t = [1, 0, 0, 0, 1, 0, 0, 0, 1], !Va(t, Fi, Ni, Oi, Tr)) ? false : (Ar.crossVectors(Kn, Qn), t = [Ar.x, Ar.y, Ar.z], Va(t, Fi, Ni, Oi, Tr));
    }
    clampPoint(e, t) {
      return t.copy(e).clamp(this.min, this.max);
    }
    distanceToPoint(e) {
      return this.clampPoint(e, mn).distanceTo(e);
    }
    getBoundingSphere(e) {
      return this.isEmpty() ? e.makeEmpty() : (this.getCenter(e.center), e.radius = this.getSize(mn).length() * 0.5), e;
    }
    intersect(e) {
      return this.min.max(e.min), this.max.min(e.max), this.isEmpty() && this.makeEmpty(), this;
    }
    union(e) {
      return this.min.min(e.min), this.max.max(e.max), this;
    }
    applyMatrix4(e) {
      return this.isEmpty() ? this : (Bn[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(e), Bn[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(e), Bn[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(e), Bn[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(e), Bn[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(e), Bn[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(e), Bn[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(e), Bn[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(e), this.setFromPoints(Bn), this);
    }
    translate(e) {
      return this.min.add(e), this.max.add(e), this;
    }
    equals(e) {
      return e.min.equals(this.min) && e.max.equals(this.max);
    }
    toJSON() {
      return { min: this.min.toArray(), max: this.max.toArray() };
    }
    fromJSON(e) {
      return this.min.fromArray(e.min), this.max.fromArray(e.max), this;
    }
  };
  var Bn = [new P(), new P(), new P(), new P(), new P(), new P(), new P(), new P()];
  var mn = new P();
  var Er = new Fn();
  var Fi = new P();
  var Ni = new P();
  var Oi = new P();
  var Kn = new P();
  var Qn = new P();
  var fi = new P();
  var Ds = new P();
  var Tr = new P();
  var Ar = new P();
  var pi = new P();
  function Va(s, e, t, n, i) {
    for (let r = 0, a = s.length - 3; r <= a; r += 3) {
      pi.fromArray(s, r);
      const o = i.x * Math.abs(pi.x) + i.y * Math.abs(pi.y) + i.z * Math.abs(pi.z), l = e.dot(pi), c = t.dot(pi), h = n.dot(pi);
      if (Math.max(-Math.max(l, c, h), Math.min(l, c, h)) > o)
        return false;
    }
    return true;
  }
  var lp = new Fn();
  var Ls = new P();
  var Ha = new P();
  var ws = class {
    constructor(e = new P(), t = -1) {
      this.isSphere = true, this.center = e, this.radius = t;
    }
    set(e, t) {
      return this.center.copy(e), this.radius = t, this;
    }
    setFromPoints(e, t) {
      const n = this.center;
      t !== void 0 ? n.copy(t) : lp.setFromPoints(e).getCenter(n);
      let i = 0;
      for (let r = 0, a = e.length; r < a; r++)
        i = Math.max(i, n.distanceToSquared(e[r]));
      return this.radius = Math.sqrt(i), this;
    }
    copy(e) {
      return this.center.copy(e.center), this.radius = e.radius, this;
    }
    isEmpty() {
      return this.radius < 0;
    }
    makeEmpty() {
      return this.center.set(0, 0, 0), this.radius = -1, this;
    }
    containsPoint(e) {
      return e.distanceToSquared(this.center) <= this.radius * this.radius;
    }
    distanceToPoint(e) {
      return e.distanceTo(this.center) - this.radius;
    }
    intersectsSphere(e) {
      const t = this.radius + e.radius;
      return e.center.distanceToSquared(this.center) <= t * t;
    }
    intersectsBox(e) {
      return e.intersectsSphere(this);
    }
    intersectsPlane(e) {
      return Math.abs(e.distanceToPoint(this.center)) <= this.radius;
    }
    clampPoint(e, t) {
      const n = this.center.distanceToSquared(e);
      return t.copy(e), n > this.radius * this.radius && (t.sub(this.center).normalize(), t.multiplyScalar(this.radius).add(this.center)), t;
    }
    getBoundingBox(e) {
      return this.isEmpty() ? (e.makeEmpty(), e) : (e.set(this.center, this.center), e.expandByScalar(this.radius), e);
    }
    applyMatrix4(e) {
      return this.center.applyMatrix4(e), this.radius = this.radius * e.getMaxScaleOnAxis(), this;
    }
    translate(e) {
      return this.center.add(e), this;
    }
    expandByPoint(e) {
      if (this.isEmpty())
        return this.center.copy(e), this.radius = 0, this;
      Ls.subVectors(e, this.center);
      const t = Ls.lengthSq();
      if (t > this.radius * this.radius) {
        const n = Math.sqrt(t), i = (n - this.radius) * 0.5;
        this.center.addScaledVector(Ls, i / n), this.radius += i;
      }
      return this;
    }
    union(e) {
      return e.isEmpty() ? this : this.isEmpty() ? (this.copy(e), this) : (this.center.equals(e.center) === true ? this.radius = Math.max(this.radius, e.radius) : (Ha.subVectors(e.center, this.center).setLength(e.radius), this.expandByPoint(Ls.copy(e.center).add(Ha)), this.expandByPoint(Ls.copy(e.center).sub(Ha))), this);
    }
    equals(e) {
      return e.center.equals(this.center) && e.radius === this.radius;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    toJSON() {
      return { radius: this.radius, center: this.center.toArray() };
    }
    fromJSON(e) {
      return this.radius = e.radius, this.center.fromArray(e.center), this;
    }
  };
  var zn = new P();
  var Ga = new P();
  var Cr = new P();
  var Jn = new P();
  var Wa = new P();
  var Rr = new P();
  var Xa = new P();
  var Pa = class {
    constructor(e = new P(), t = new P(0, 0, -1)) {
      this.origin = e, this.direction = t;
    }
    set(e, t) {
      return this.origin.copy(e), this.direction.copy(t), this;
    }
    copy(e) {
      return this.origin.copy(e.origin), this.direction.copy(e.direction), this;
    }
    at(e, t) {
      return t.copy(this.origin).addScaledVector(this.direction, e);
    }
    lookAt(e) {
      return this.direction.copy(e).sub(this.origin).normalize(), this;
    }
    recast(e) {
      return this.origin.copy(this.at(e, zn)), this;
    }
    closestPointToPoint(e, t) {
      t.subVectors(e, this.origin);
      const n = t.dot(this.direction);
      return n < 0 ? t.copy(this.origin) : t.copy(this.origin).addScaledVector(this.direction, n);
    }
    distanceToPoint(e) {
      return Math.sqrt(this.distanceSqToPoint(e));
    }
    distanceSqToPoint(e) {
      const t = zn.subVectors(e, this.origin).dot(this.direction);
      return t < 0 ? this.origin.distanceToSquared(e) : (zn.copy(this.origin).addScaledVector(this.direction, t), zn.distanceToSquared(e));
    }
    distanceSqToSegment(e, t, n, i) {
      Ga.copy(e).add(t).multiplyScalar(0.5), Cr.copy(t).sub(e).normalize(), Jn.copy(this.origin).sub(Ga);
      const r = e.distanceTo(t) * 0.5, a = -this.direction.dot(Cr), o = Jn.dot(this.direction), l = -Jn.dot(Cr), c = Jn.lengthSq(), h = Math.abs(1 - a * a);
      let u, d, f, g;
      if (h > 0)
        if (u = a * l - o, d = a * o - l, g = r * h, u >= 0)
          if (d >= -g)
            if (d <= g) {
              const v = 1 / h;
              u *= v, d *= v, f = u * (u + a * d + 2 * o) + d * (a * u + d + 2 * l) + c;
            } else
              d = r, u = Math.max(0, -(a * d + o)), f = -u * u + d * (d + 2 * l) + c;
          else
            d = -r, u = Math.max(0, -(a * d + o)), f = -u * u + d * (d + 2 * l) + c;
        else
          d <= -g ? (u = Math.max(0, -(-a * r + o)), d = u > 0 ? -r : Math.min(Math.max(-r, -l), r), f = -u * u + d * (d + 2 * l) + c) : d <= g ? (u = 0, d = Math.min(Math.max(-r, -l), r), f = d * (d + 2 * l) + c) : (u = Math.max(0, -(a * r + o)), d = u > 0 ? r : Math.min(Math.max(-r, -l), r), f = -u * u + d * (d + 2 * l) + c);
      else
        d = a > 0 ? -r : r, u = Math.max(0, -(a * d + o)), f = -u * u + d * (d + 2 * l) + c;
      return n && n.copy(this.origin).addScaledVector(this.direction, u), i && i.copy(Ga).addScaledVector(Cr, d), f;
    }
    intersectSphere(e, t) {
      zn.subVectors(e.center, this.origin);
      const n = zn.dot(this.direction), i = zn.dot(zn) - n * n, r = e.radius * e.radius;
      if (i > r)
        return null;
      const a = Math.sqrt(r - i), o = n - a, l = n + a;
      return l < 0 ? null : o < 0 ? this.at(l, t) : this.at(o, t);
    }
    intersectsSphere(e) {
      return e.radius < 0 ? false : this.distanceSqToPoint(e.center) <= e.radius * e.radius;
    }
    distanceToPlane(e) {
      const t = e.normal.dot(this.direction);
      if (t === 0)
        return e.distanceToPoint(this.origin) === 0 ? 0 : null;
      const n = -(this.origin.dot(e.normal) + e.constant) / t;
      return n >= 0 ? n : null;
    }
    intersectPlane(e, t) {
      const n = this.distanceToPlane(e);
      return n === null ? null : this.at(n, t);
    }
    intersectsPlane(e) {
      const t = e.distanceToPoint(this.origin);
      return t === 0 || e.normal.dot(this.direction) * t < 0;
    }
    intersectBox(e, t) {
      let n, i, r, a, o, l;
      const c = 1 / this.direction.x, h = 1 / this.direction.y, u = 1 / this.direction.z, d = this.origin;
      return c >= 0 ? (n = (e.min.x - d.x) * c, i = (e.max.x - d.x) * c) : (n = (e.max.x - d.x) * c, i = (e.min.x - d.x) * c), h >= 0 ? (r = (e.min.y - d.y) * h, a = (e.max.y - d.y) * h) : (r = (e.max.y - d.y) * h, a = (e.min.y - d.y) * h), n > a || r > i || ((r > n || isNaN(n)) && (n = r), (a < i || isNaN(i)) && (i = a), u >= 0 ? (o = (e.min.z - d.z) * u, l = (e.max.z - d.z) * u) : (o = (e.max.z - d.z) * u, l = (e.min.z - d.z) * u), n > l || o > i) || ((o > n || n !== n) && (n = o), (l < i || i !== i) && (i = l), i < 0) ? null : this.at(n >= 0 ? n : i, t);
    }
    intersectsBox(e) {
      return this.intersectBox(e, zn) !== null;
    }
    intersectTriangle(e, t, n, i, r) {
      Wa.subVectors(t, e), Rr.subVectors(n, e), Xa.crossVectors(Wa, Rr);
      let a = this.direction.dot(Xa), o;
      if (a > 0) {
        if (i)
          return null;
        o = 1;
      } else if (a < 0)
        o = -1, a = -a;
      else
        return null;
      Jn.subVectors(this.origin, e);
      const l = o * this.direction.dot(Rr.crossVectors(Jn, Rr));
      if (l < 0)
        return null;
      const c = o * this.direction.dot(Wa.cross(Jn));
      if (c < 0 || l + c > a)
        return null;
      const h = -o * Jn.dot(Xa);
      return h < 0 ? null : this.at(h / a, r);
    }
    applyMatrix4(e) {
      return this.origin.applyMatrix4(e), this.direction.transformDirection(e), this;
    }
    equals(e) {
      return e.origin.equals(this.origin) && e.direction.equals(this.direction);
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  var Ee = class _Ee {
    constructor(e, t, n, i, r, a, o, l, c, h, u, d, f, g, v, m) {
      _Ee.prototype.isMatrix4 = true, this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], e !== void 0 && this.set(e, t, n, i, r, a, o, l, c, h, u, d, f, g, v, m);
    }
    set(e, t, n, i, r, a, o, l, c, h, u, d, f, g, v, m) {
      const p = this.elements;
      return p[0] = e, p[4] = t, p[8] = n, p[12] = i, p[1] = r, p[5] = a, p[9] = o, p[13] = l, p[2] = c, p[6] = h, p[10] = u, p[14] = d, p[3] = f, p[7] = g, p[11] = v, p[15] = m, this;
    }
    identity() {
      return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
    }
    clone() {
      return new _Ee().fromArray(this.elements);
    }
    copy(e) {
      const t = this.elements, n = e.elements;
      return t[0] = n[0], t[1] = n[1], t[2] = n[2], t[3] = n[3], t[4] = n[4], t[5] = n[5], t[6] = n[6], t[7] = n[7], t[8] = n[8], t[9] = n[9], t[10] = n[10], t[11] = n[11], t[12] = n[12], t[13] = n[13], t[14] = n[14], t[15] = n[15], this;
    }
    copyPosition(e) {
      const t = this.elements, n = e.elements;
      return t[12] = n[12], t[13] = n[13], t[14] = n[14], this;
    }
    setFromMatrix3(e) {
      const t = e.elements;
      return this.set(t[0], t[3], t[6], 0, t[1], t[4], t[7], 0, t[2], t[5], t[8], 0, 0, 0, 0, 1), this;
    }
    extractBasis(e, t, n) {
      return e.setFromMatrixColumn(this, 0), t.setFromMatrixColumn(this, 1), n.setFromMatrixColumn(this, 2), this;
    }
    makeBasis(e, t, n) {
      return this.set(e.x, t.x, n.x, 0, e.y, t.y, n.y, 0, e.z, t.z, n.z, 0, 0, 0, 0, 1), this;
    }
    extractRotation(e) {
      const t = this.elements, n = e.elements, i = 1 / Bi.setFromMatrixColumn(e, 0).length(), r = 1 / Bi.setFromMatrixColumn(e, 1).length(), a = 1 / Bi.setFromMatrixColumn(e, 2).length();
      return t[0] = n[0] * i, t[1] = n[1] * i, t[2] = n[2] * i, t[3] = 0, t[4] = n[4] * r, t[5] = n[5] * r, t[6] = n[6] * r, t[7] = 0, t[8] = n[8] * a, t[9] = n[9] * a, t[10] = n[10] * a, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, this;
    }
    makeRotationFromEuler(e) {
      const t = this.elements, n = e.x, i = e.y, r = e.z, a = Math.cos(n), o = Math.sin(n), l = Math.cos(i), c = Math.sin(i), h = Math.cos(r), u = Math.sin(r);
      if (e.order === "XYZ") {
        const d = a * h, f = a * u, g = o * h, v = o * u;
        t[0] = l * h, t[4] = -l * u, t[8] = c, t[1] = f + g * c, t[5] = d - v * c, t[9] = -o * l, t[2] = v - d * c, t[6] = g + f * c, t[10] = a * l;
      } else if (e.order === "YXZ") {
        const d = l * h, f = l * u, g = c * h, v = c * u;
        t[0] = d + v * o, t[4] = g * o - f, t[8] = a * c, t[1] = a * u, t[5] = a * h, t[9] = -o, t[2] = f * o - g, t[6] = v + d * o, t[10] = a * l;
      } else if (e.order === "ZXY") {
        const d = l * h, f = l * u, g = c * h, v = c * u;
        t[0] = d - v * o, t[4] = -a * u, t[8] = g + f * o, t[1] = f + g * o, t[5] = a * h, t[9] = v - d * o, t[2] = -a * c, t[6] = o, t[10] = a * l;
      } else if (e.order === "ZYX") {
        const d = a * h, f = a * u, g = o * h, v = o * u;
        t[0] = l * h, t[4] = g * c - f, t[8] = d * c + v, t[1] = l * u, t[5] = v * c + d, t[9] = f * c - g, t[2] = -c, t[6] = o * l, t[10] = a * l;
      } else if (e.order === "YZX") {
        const d = a * l, f = a * c, g = o * l, v = o * c;
        t[0] = l * h, t[4] = v - d * u, t[8] = g * u + f, t[1] = u, t[5] = a * h, t[9] = -o * h, t[2] = -c * h, t[6] = f * u + g, t[10] = d - v * u;
      } else if (e.order === "XZY") {
        const d = a * l, f = a * c, g = o * l, v = o * c;
        t[0] = l * h, t[4] = -u, t[8] = c * h, t[1] = d * u + v, t[5] = a * h, t[9] = f * u - g, t[2] = g * u - f, t[6] = o * h, t[10] = v * u + d;
      }
      return t[3] = 0, t[7] = 0, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, this;
    }
    makeRotationFromQuaternion(e) {
      return this.compose(cp, e, up);
    }
    lookAt(e, t, n) {
      const i = this.elements;
      return tn.subVectors(e, t), tn.lengthSq() === 0 && (tn.z = 1), tn.normalize(), ei.crossVectors(n, tn), ei.lengthSq() === 0 && (Math.abs(n.z) === 1 ? tn.x += 1e-4 : tn.z += 1e-4, tn.normalize(), ei.crossVectors(n, tn)), ei.normalize(), Pr.crossVectors(tn, ei), i[0] = ei.x, i[4] = Pr.x, i[8] = tn.x, i[1] = ei.y, i[5] = Pr.y, i[9] = tn.y, i[2] = ei.z, i[6] = Pr.z, i[10] = tn.z, this;
    }
    multiply(e) {
      return this.multiplyMatrices(this, e);
    }
    premultiply(e) {
      return this.multiplyMatrices(e, this);
    }
    multiplyMatrices(e, t) {
      const n = e.elements, i = t.elements, r = this.elements, a = n[0], o = n[4], l = n[8], c = n[12], h = n[1], u = n[5], d = n[9], f = n[13], g = n[2], v = n[6], m = n[10], p = n[14], w = n[3], y = n[7], x = n[11], C = n[15], A = i[0], R = i[4], D = i[8], M = i[12], S = i[1], E = i[5], L = i[9], O = i[13], H = i[2], X = i[6], W = i[10], $ = i[14], G = i[3], ie = i[7], ue = i[11], be = i[15];
      return r[0] = a * A + o * S + l * H + c * G, r[4] = a * R + o * E + l * X + c * ie, r[8] = a * D + o * L + l * W + c * ue, r[12] = a * M + o * O + l * $ + c * be, r[1] = h * A + u * S + d * H + f * G, r[5] = h * R + u * E + d * X + f * ie, r[9] = h * D + u * L + d * W + f * ue, r[13] = h * M + u * O + d * $ + f * be, r[2] = g * A + v * S + m * H + p * G, r[6] = g * R + v * E + m * X + p * ie, r[10] = g * D + v * L + m * W + p * ue, r[14] = g * M + v * O + m * $ + p * be, r[3] = w * A + y * S + x * H + C * G, r[7] = w * R + y * E + x * X + C * ie, r[11] = w * D + y * L + x * W + C * ue, r[15] = w * M + y * O + x * $ + C * be, this;
    }
    multiplyScalar(e) {
      const t = this.elements;
      return t[0] *= e, t[4] *= e, t[8] *= e, t[12] *= e, t[1] *= e, t[5] *= e, t[9] *= e, t[13] *= e, t[2] *= e, t[6] *= e, t[10] *= e, t[14] *= e, t[3] *= e, t[7] *= e, t[11] *= e, t[15] *= e, this;
    }
    determinant() {
      const e = this.elements, t = e[0], n = e[4], i = e[8], r = e[12], a = e[1], o = e[5], l = e[9], c = e[13], h = e[2], u = e[6], d = e[10], f = e[14], g = e[3], v = e[7], m = e[11], p = e[15];
      return g * (+r * l * u - i * c * u - r * o * d + n * c * d + i * o * f - n * l * f) + v * (+t * l * f - t * c * d + r * a * d - i * a * f + i * c * h - r * l * h) + m * (+t * c * u - t * o * f - r * a * u + n * a * f + r * o * h - n * c * h) + p * (-i * o * h - t * l * u + t * o * d + i * a * u - n * a * d + n * l * h);
    }
    transpose() {
      const e = this.elements;
      let t;
      return t = e[1], e[1] = e[4], e[4] = t, t = e[2], e[2] = e[8], e[8] = t, t = e[6], e[6] = e[9], e[9] = t, t = e[3], e[3] = e[12], e[12] = t, t = e[7], e[7] = e[13], e[13] = t, t = e[11], e[11] = e[14], e[14] = t, this;
    }
    setPosition(e, t, n) {
      const i = this.elements;
      return e.isVector3 ? (i[12] = e.x, i[13] = e.y, i[14] = e.z) : (i[12] = e, i[13] = t, i[14] = n), this;
    }
    invert() {
      const e = this.elements, t = e[0], n = e[1], i = e[2], r = e[3], a = e[4], o = e[5], l = e[6], c = e[7], h = e[8], u = e[9], d = e[10], f = e[11], g = e[12], v = e[13], m = e[14], p = e[15], w = u * m * c - v * d * c + v * l * f - o * m * f - u * l * p + o * d * p, y = g * d * c - h * m * c - g * l * f + a * m * f + h * l * p - a * d * p, x = h * v * c - g * u * c + g * o * f - a * v * f - h * o * p + a * u * p, C = g * u * l - h * v * l - g * o * d + a * v * d + h * o * m - a * u * m, A = t * w + n * y + i * x + r * C;
      if (A === 0)
        return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      const R = 1 / A;
      return e[0] = w * R, e[1] = (v * d * r - u * m * r - v * i * f + n * m * f + u * i * p - n * d * p) * R, e[2] = (o * m * r - v * l * r + v * i * c - n * m * c - o * i * p + n * l * p) * R, e[3] = (u * l * r - o * d * r - u * i * c + n * d * c + o * i * f - n * l * f) * R, e[4] = y * R, e[5] = (h * m * r - g * d * r + g * i * f - t * m * f - h * i * p + t * d * p) * R, e[6] = (g * l * r - a * m * r - g * i * c + t * m * c + a * i * p - t * l * p) * R, e[7] = (a * d * r - h * l * r + h * i * c - t * d * c - a * i * f + t * l * f) * R, e[8] = x * R, e[9] = (g * u * r - h * v * r - g * n * f + t * v * f + h * n * p - t * u * p) * R, e[10] = (a * v * r - g * o * r + g * n * c - t * v * c - a * n * p + t * o * p) * R, e[11] = (h * o * r - a * u * r - h * n * c + t * u * c + a * n * f - t * o * f) * R, e[12] = C * R, e[13] = (h * v * i - g * u * i + g * n * d - t * v * d - h * n * m + t * u * m) * R, e[14] = (g * o * i - a * v * i - g * n * l + t * v * l + a * n * m - t * o * m) * R, e[15] = (a * u * i - h * o * i + h * n * l - t * u * l - a * n * d + t * o * d) * R, this;
    }
    scale(e) {
      const t = this.elements, n = e.x, i = e.y, r = e.z;
      return t[0] *= n, t[4] *= i, t[8] *= r, t[1] *= n, t[5] *= i, t[9] *= r, t[2] *= n, t[6] *= i, t[10] *= r, t[3] *= n, t[7] *= i, t[11] *= r, this;
    }
    getMaxScaleOnAxis() {
      const e = this.elements, t = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], n = e[4] * e[4] + e[5] * e[5] + e[6] * e[6], i = e[8] * e[8] + e[9] * e[9] + e[10] * e[10];
      return Math.sqrt(Math.max(t, n, i));
    }
    makeTranslation(e, t, n) {
      return e.isVector3 ? this.set(1, 0, 0, e.x, 0, 1, 0, e.y, 0, 0, 1, e.z, 0, 0, 0, 1) : this.set(1, 0, 0, e, 0, 1, 0, t, 0, 0, 1, n, 0, 0, 0, 1), this;
    }
    makeRotationX(e) {
      const t = Math.cos(e), n = Math.sin(e);
      return this.set(1, 0, 0, 0, 0, t, -n, 0, 0, n, t, 0, 0, 0, 0, 1), this;
    }
    makeRotationY(e) {
      const t = Math.cos(e), n = Math.sin(e);
      return this.set(t, 0, n, 0, 0, 1, 0, 0, -n, 0, t, 0, 0, 0, 0, 1), this;
    }
    makeRotationZ(e) {
      const t = Math.cos(e), n = Math.sin(e);
      return this.set(t, -n, 0, 0, n, t, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
    }
    makeRotationAxis(e, t) {
      const n = Math.cos(t), i = Math.sin(t), r = 1 - n, a = e.x, o = e.y, l = e.z, c = r * a, h = r * o;
      return this.set(c * a + n, c * o - i * l, c * l + i * o, 0, c * o + i * l, h * o + n, h * l - i * a, 0, c * l - i * o, h * l + i * a, r * l * l + n, 0, 0, 0, 0, 1), this;
    }
    makeScale(e, t, n) {
      return this.set(e, 0, 0, 0, 0, t, 0, 0, 0, 0, n, 0, 0, 0, 0, 1), this;
    }
    makeShear(e, t, n, i, r, a) {
      return this.set(1, n, r, 0, e, 1, a, 0, t, i, 1, 0, 0, 0, 0, 1), this;
    }
    compose(e, t, n) {
      const i = this.elements, r = t._x, a = t._y, o = t._z, l = t._w, c = r + r, h = a + a, u = o + o, d = r * c, f = r * h, g = r * u, v = a * h, m = a * u, p = o * u, w = l * c, y = l * h, x = l * u, C = n.x, A = n.y, R = n.z;
      return i[0] = (1 - (v + p)) * C, i[1] = (f + x) * C, i[2] = (g - y) * C, i[3] = 0, i[4] = (f - x) * A, i[5] = (1 - (d + p)) * A, i[6] = (m + w) * A, i[7] = 0, i[8] = (g + y) * R, i[9] = (m - w) * R, i[10] = (1 - (d + v)) * R, i[11] = 0, i[12] = e.x, i[13] = e.y, i[14] = e.z, i[15] = 1, this;
    }
    decompose(e, t, n) {
      const i = this.elements;
      let r = Bi.set(i[0], i[1], i[2]).length();
      const a = Bi.set(i[4], i[5], i[6]).length(), o = Bi.set(i[8], i[9], i[10]).length();
      this.determinant() < 0 && (r = -r), e.x = i[12], e.y = i[13], e.z = i[14], gn.copy(this);
      const c = 1 / r, h = 1 / a, u = 1 / o;
      return gn.elements[0] *= c, gn.elements[1] *= c, gn.elements[2] *= c, gn.elements[4] *= h, gn.elements[5] *= h, gn.elements[6] *= h, gn.elements[8] *= u, gn.elements[9] *= u, gn.elements[10] *= u, t.setFromRotationMatrix(gn), n.x = r, n.y = a, n.z = o, this;
    }
    makePerspective(e, t, n, i, r, a, o = Ln, l = false) {
      const c = this.elements, h = 2 * r / (t - e), u = 2 * r / (n - i), d = (t + e) / (t - e), f = (n + i) / (n - i);
      let g, v;
      if (l)
        g = r / (a - r), v = a * r / (a - r);
      else if (o === Ln)
        g = -(a + r) / (a - r), v = -2 * a * r / (a - r);
      else if (o === xa)
        g = -a / (a - r), v = -a * r / (a - r);
      else
        throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + o);
      return c[0] = h, c[4] = 0, c[8] = d, c[12] = 0, c[1] = 0, c[5] = u, c[9] = f, c[13] = 0, c[2] = 0, c[6] = 0, c[10] = g, c[14] = v, c[3] = 0, c[7] = 0, c[11] = -1, c[15] = 0, this;
    }
    makeOrthographic(e, t, n, i, r, a, o = Ln, l = false) {
      const c = this.elements, h = 2 / (t - e), u = 2 / (n - i), d = -(t + e) / (t - e), f = -(n + i) / (n - i);
      let g, v;
      if (l)
        g = 1 / (a - r), v = a / (a - r);
      else if (o === Ln)
        g = -2 / (a - r), v = -(a + r) / (a - r);
      else if (o === xa)
        g = -1 / (a - r), v = -r / (a - r);
      else
        throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + o);
      return c[0] = h, c[4] = 0, c[8] = 0, c[12] = d, c[1] = 0, c[5] = u, c[9] = 0, c[13] = f, c[2] = 0, c[6] = 0, c[10] = g, c[14] = v, c[3] = 0, c[7] = 0, c[11] = 0, c[15] = 1, this;
    }
    equals(e) {
      const t = this.elements, n = e.elements;
      for (let i = 0; i < 16; i++)
        if (t[i] !== n[i])
          return false;
      return true;
    }
    fromArray(e, t = 0) {
      for (let n = 0; n < 16; n++)
        this.elements[n] = e[n + t];
      return this;
    }
    toArray(e = [], t = 0) {
      const n = this.elements;
      return e[t] = n[0], e[t + 1] = n[1], e[t + 2] = n[2], e[t + 3] = n[3], e[t + 4] = n[4], e[t + 5] = n[5], e[t + 6] = n[6], e[t + 7] = n[7], e[t + 8] = n[8], e[t + 9] = n[9], e[t + 10] = n[10], e[t + 11] = n[11], e[t + 12] = n[12], e[t + 13] = n[13], e[t + 14] = n[14], e[t + 15] = n[15], e;
    }
  };
  var Bi = new P();
  var gn = new Ee();
  var cp = new P(0, 0, 0);
  var up = new P(1, 1, 1);
  var ei = new P();
  var Pr = new P();
  var tn = new P();
  var Dc = new Ee();
  var Lc = new Tt();
  var gt = class _gt {
    constructor(e = 0, t = 0, n = 0, i = _gt.DEFAULT_ORDER) {
      this.isEuler = true, this._x = e, this._y = t, this._z = n, this._order = i;
    }
    get x() {
      return this._x;
    }
    set x(e) {
      this._x = e, this._onChangeCallback();
    }
    get y() {
      return this._y;
    }
    set y(e) {
      this._y = e, this._onChangeCallback();
    }
    get z() {
      return this._z;
    }
    set z(e) {
      this._z = e, this._onChangeCallback();
    }
    get order() {
      return this._order;
    }
    set order(e) {
      this._order = e, this._onChangeCallback();
    }
    set(e, t, n, i = this._order) {
      return this._x = e, this._y = t, this._z = n, this._order = i, this._onChangeCallback(), this;
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._order);
    }
    copy(e) {
      return this._x = e._x, this._y = e._y, this._z = e._z, this._order = e._order, this._onChangeCallback(), this;
    }
    setFromRotationMatrix(e, t = this._order, n = true) {
      const i = e.elements, r = i[0], a = i[4], o = i[8], l = i[1], c = i[5], h = i[9], u = i[2], d = i[6], f = i[10];
      switch (t) {
        case "XYZ":
          this._y = Math.asin(Xe(o, -1, 1)), Math.abs(o) < 0.9999999 ? (this._x = Math.atan2(-h, f), this._z = Math.atan2(-a, r)) : (this._x = Math.atan2(d, c), this._z = 0);
          break;
        case "YXZ":
          this._x = Math.asin(-Xe(h, -1, 1)), Math.abs(h) < 0.9999999 ? (this._y = Math.atan2(o, f), this._z = Math.atan2(l, c)) : (this._y = Math.atan2(-u, r), this._z = 0);
          break;
        case "ZXY":
          this._x = Math.asin(Xe(d, -1, 1)), Math.abs(d) < 0.9999999 ? (this._y = Math.atan2(-u, f), this._z = Math.atan2(-a, c)) : (this._y = 0, this._z = Math.atan2(l, r));
          break;
        case "ZYX":
          this._y = Math.asin(-Xe(u, -1, 1)), Math.abs(u) < 0.9999999 ? (this._x = Math.atan2(d, f), this._z = Math.atan2(l, r)) : (this._x = 0, this._z = Math.atan2(-a, c));
          break;
        case "YZX":
          this._z = Math.asin(Xe(l, -1, 1)), Math.abs(l) < 0.9999999 ? (this._x = Math.atan2(-h, c), this._y = Math.atan2(-u, r)) : (this._x = 0, this._y = Math.atan2(o, f));
          break;
        case "XZY":
          this._z = Math.asin(-Xe(a, -1, 1)), Math.abs(a) < 0.9999999 ? (this._x = Math.atan2(d, c), this._y = Math.atan2(o, r)) : (this._x = Math.atan2(-h, f), this._y = 0);
          break;
        default:
          console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: " + t);
      }
      return this._order = t, n === true && this._onChangeCallback(), this;
    }
    setFromQuaternion(e, t, n) {
      return Dc.makeRotationFromQuaternion(e), this.setFromRotationMatrix(Dc, t, n);
    }
    setFromVector3(e, t = this._order) {
      return this.set(e.x, e.y, e.z, t);
    }
    reorder(e) {
      return Lc.setFromEuler(this), this.setFromQuaternion(Lc, e);
    }
    equals(e) {
      return e._x === this._x && e._y === this._y && e._z === this._z && e._order === this._order;
    }
    fromArray(e) {
      return this._x = e[0], this._y = e[1], this._z = e[2], e[3] !== void 0 && (this._order = e[3]), this._onChangeCallback(), this;
    }
    toArray(e = [], t = 0) {
      return e[t] = this._x, e[t + 1] = this._y, e[t + 2] = this._z, e[t + 3] = this._order, e;
    }
    _onChange(e) {
      return this._onChangeCallback = e, this;
    }
    _onChangeCallback() {
    }
    *[Symbol.iterator]() {
      yield this._x, yield this._y, yield this._z, yield this._order;
    }
  };
  gt.DEFAULT_ORDER = "XYZ";
  var Wl = class {
    constructor() {
      this.mask = 1;
    }
    set(e) {
      this.mask = (1 << e | 0) >>> 0;
    }
    enable(e) {
      this.mask |= 1 << e | 0;
    }
    enableAll() {
      this.mask = -1;
    }
    toggle(e) {
      this.mask ^= 1 << e | 0;
    }
    disable(e) {
      this.mask &= ~(1 << e | 0);
    }
    disableAll() {
      this.mask = 0;
    }
    test(e) {
      return (this.mask & e.mask) !== 0;
    }
    isEnabled(e) {
      return (this.mask & (1 << e | 0)) !== 0;
    }
  };
  var hp = 0;
  var Uc = new P();
  var zi = new Tt();
  var kn = new Ee();
  var Ir = new P();
  var Us = new P();
  var dp = new P();
  var fp = new Tt();
  var Fc = new P(1, 0, 0);
  var Nc = new P(0, 1, 0);
  var Oc = new P(0, 0, 1);
  var Bc = { type: "added" };
  var pp = { type: "removed" };
  var ki = { type: "childadded", child: null };
  var qa = { type: "childremoved", child: null };
  var ot = class _ot extends bs {
    constructor() {
      super(), this.isObject3D = true, Object.defineProperty(this, "id", { value: hp++ }), this.uuid = bn(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = _ot.DEFAULT_UP.clone();
      const e = new P(), t = new gt(), n = new Tt(), i = new P(1, 1, 1);
      function r() {
        n.setFromEuler(t, false);
      }
      function a() {
        t.setFromQuaternion(n, void 0, false);
      }
      t._onChange(r), n._onChange(a), Object.defineProperties(this, { position: { configurable: true, enumerable: true, value: e }, rotation: { configurable: true, enumerable: true, value: t }, quaternion: { configurable: true, enumerable: true, value: n }, scale: { configurable: true, enumerable: true, value: i }, modelViewMatrix: { value: new Ee() }, normalMatrix: { value: new Oe() } }), this.matrix = new Ee(), this.matrixWorld = new Ee(), this.matrixAutoUpdate = _ot.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = _ot.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = false, this.layers = new Wl(), this.visible = true, this.castShadow = false, this.receiveShadow = false, this.frustumCulled = true, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, this.customDistanceMaterial = void 0, this.userData = {};
    }
    onBeforeShadow() {
    }
    onAfterShadow() {
    }
    onBeforeRender() {
    }
    onAfterRender() {
    }
    applyMatrix4(e) {
      this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(e), this.matrix.decompose(this.position, this.quaternion, this.scale);
    }
    applyQuaternion(e) {
      return this.quaternion.premultiply(e), this;
    }
    setRotationFromAxisAngle(e, t) {
      this.quaternion.setFromAxisAngle(e, t);
    }
    setRotationFromEuler(e) {
      this.quaternion.setFromEuler(e, true);
    }
    setRotationFromMatrix(e) {
      this.quaternion.setFromRotationMatrix(e);
    }
    setRotationFromQuaternion(e) {
      this.quaternion.copy(e);
    }
    rotateOnAxis(e, t) {
      return zi.setFromAxisAngle(e, t), this.quaternion.multiply(zi), this;
    }
    rotateOnWorldAxis(e, t) {
      return zi.setFromAxisAngle(e, t), this.quaternion.premultiply(zi), this;
    }
    rotateX(e) {
      return this.rotateOnAxis(Fc, e);
    }
    rotateY(e) {
      return this.rotateOnAxis(Nc, e);
    }
    rotateZ(e) {
      return this.rotateOnAxis(Oc, e);
    }
    translateOnAxis(e, t) {
      return Uc.copy(e).applyQuaternion(this.quaternion), this.position.add(Uc.multiplyScalar(t)), this;
    }
    translateX(e) {
      return this.translateOnAxis(Fc, e);
    }
    translateY(e) {
      return this.translateOnAxis(Nc, e);
    }
    translateZ(e) {
      return this.translateOnAxis(Oc, e);
    }
    localToWorld(e) {
      return this.updateWorldMatrix(true, false), e.applyMatrix4(this.matrixWorld);
    }
    worldToLocal(e) {
      return this.updateWorldMatrix(true, false), e.applyMatrix4(kn.copy(this.matrixWorld).invert());
    }
    lookAt(e, t, n) {
      e.isVector3 ? Ir.copy(e) : Ir.set(e, t, n);
      const i = this.parent;
      this.updateWorldMatrix(true, false), Us.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? kn.lookAt(Us, Ir, this.up) : kn.lookAt(Ir, Us, this.up), this.quaternion.setFromRotationMatrix(kn), i && (kn.extractRotation(i.matrixWorld), zi.setFromRotationMatrix(kn), this.quaternion.premultiply(zi.invert()));
    }
    add(e) {
      if (arguments.length > 1) {
        for (let t = 0; t < arguments.length; t++)
          this.add(arguments[t]);
        return this;
      }
      return e === this ? (console.error("THREE.Object3D.add: object can't be added as a child of itself.", e), this) : (e && e.isObject3D ? (e.removeFromParent(), e.parent = this, this.children.push(e), e.dispatchEvent(Bc), ki.child = e, this.dispatchEvent(ki), ki.child = null) : console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.", e), this);
    }
    remove(e) {
      if (arguments.length > 1) {
        for (let n = 0; n < arguments.length; n++)
          this.remove(arguments[n]);
        return this;
      }
      const t = this.children.indexOf(e);
      return t !== -1 && (e.parent = null, this.children.splice(t, 1), e.dispatchEvent(pp), qa.child = e, this.dispatchEvent(qa), qa.child = null), this;
    }
    removeFromParent() {
      const e = this.parent;
      return e !== null && e.remove(this), this;
    }
    clear() {
      return this.remove(...this.children);
    }
    attach(e) {
      return this.updateWorldMatrix(true, false), kn.copy(this.matrixWorld).invert(), e.parent !== null && (e.parent.updateWorldMatrix(true, false), kn.multiply(e.parent.matrixWorld)), e.applyMatrix4(kn), e.removeFromParent(), e.parent = this, this.children.push(e), e.updateWorldMatrix(false, true), e.dispatchEvent(Bc), ki.child = e, this.dispatchEvent(ki), ki.child = null, this;
    }
    getObjectById(e) {
      return this.getObjectByProperty("id", e);
    }
    getObjectByName(e) {
      return this.getObjectByProperty("name", e);
    }
    getObjectByProperty(e, t) {
      if (this[e] === t)
        return this;
      for (let n = 0, i = this.children.length; n < i; n++) {
        const a = this.children[n].getObjectByProperty(e, t);
        if (a !== void 0)
          return a;
      }
    }
    getObjectsByProperty(e, t, n = []) {
      this[e] === t && n.push(this);
      const i = this.children;
      for (let r = 0, a = i.length; r < a; r++)
        i[r].getObjectsByProperty(e, t, n);
      return n;
    }
    getWorldPosition(e) {
      return this.updateWorldMatrix(true, false), e.setFromMatrixPosition(this.matrixWorld);
    }
    getWorldQuaternion(e) {
      return this.updateWorldMatrix(true, false), this.matrixWorld.decompose(Us, e, dp), e;
    }
    getWorldScale(e) {
      return this.updateWorldMatrix(true, false), this.matrixWorld.decompose(Us, fp, e), e;
    }
    getWorldDirection(e) {
      this.updateWorldMatrix(true, false);
      const t = this.matrixWorld.elements;
      return e.set(t[8], t[9], t[10]).normalize();
    }
    raycast() {
    }
    traverse(e) {
      e(this);
      const t = this.children;
      for (let n = 0, i = t.length; n < i; n++)
        t[n].traverse(e);
    }
    traverseVisible(e) {
      if (this.visible === false)
        return;
      e(this);
      const t = this.children;
      for (let n = 0, i = t.length; n < i; n++)
        t[n].traverseVisible(e);
    }
    traverseAncestors(e) {
      const t = this.parent;
      t !== null && (e(t), t.traverseAncestors(e));
    }
    updateMatrix() {
      this.matrix.compose(this.position, this.quaternion, this.scale), this.matrixWorldNeedsUpdate = true;
    }
    updateMatrixWorld(e) {
      this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || e) && (this.matrixWorldAutoUpdate === true && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = false, e = true);
      const t = this.children;
      for (let n = 0, i = t.length; n < i; n++)
        t[n].updateMatrixWorld(e);
    }
    updateWorldMatrix(e, t) {
      const n = this.parent;
      if (e === true && n !== null && n.updateWorldMatrix(true, false), this.matrixAutoUpdate && this.updateMatrix(), this.matrixWorldAutoUpdate === true && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), t === true) {
        const i = this.children;
        for (let r = 0, a = i.length; r < a; r++)
          i[r].updateWorldMatrix(false, true);
      }
    }
    toJSON(e) {
      const t = e === void 0 || typeof e == "string", n = {};
      t && (e = { geometries: {}, materials: {}, textures: {}, images: {}, shapes: {}, skeletons: {}, animations: {}, nodes: {} }, n.metadata = { version: 4.7, type: "Object", generator: "Object3D.toJSON" });
      const i = {};
      i.uuid = this.uuid, i.type = this.type, this.name !== "" && (i.name = this.name), this.castShadow === true && (i.castShadow = true), this.receiveShadow === true && (i.receiveShadow = true), this.visible === false && (i.visible = false), this.frustumCulled === false && (i.frustumCulled = false), this.renderOrder !== 0 && (i.renderOrder = this.renderOrder), Object.keys(this.userData).length > 0 && (i.userData = this.userData), i.layers = this.layers.mask, i.matrix = this.matrix.toArray(), i.up = this.up.toArray(), this.matrixAutoUpdate === false && (i.matrixAutoUpdate = false), this.isInstancedMesh && (i.type = "InstancedMesh", i.count = this.count, i.instanceMatrix = this.instanceMatrix.toJSON(), this.instanceColor !== null && (i.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (i.type = "BatchedMesh", i.perObjectFrustumCulled = this.perObjectFrustumCulled, i.sortObjects = this.sortObjects, i.drawRanges = this._drawRanges, i.reservedRanges = this._reservedRanges, i.geometryInfo = this._geometryInfo.map((o) => ({ ...o, boundingBox: o.boundingBox ? o.boundingBox.toJSON() : void 0, boundingSphere: o.boundingSphere ? o.boundingSphere.toJSON() : void 0 })), i.instanceInfo = this._instanceInfo.map((o) => ({ ...o })), i.availableInstanceIds = this._availableInstanceIds.slice(), i.availableGeometryIds = this._availableGeometryIds.slice(), i.nextIndexStart = this._nextIndexStart, i.nextVertexStart = this._nextVertexStart, i.geometryCount = this._geometryCount, i.maxInstanceCount = this._maxInstanceCount, i.maxVertexCount = this._maxVertexCount, i.maxIndexCount = this._maxIndexCount, i.geometryInitialized = this._geometryInitialized, i.matricesTexture = this._matricesTexture.toJSON(e), i.indirectTexture = this._indirectTexture.toJSON(e), this._colorsTexture !== null && (i.colorsTexture = this._colorsTexture.toJSON(e)), this.boundingSphere !== null && (i.boundingSphere = this.boundingSphere.toJSON()), this.boundingBox !== null && (i.boundingBox = this.boundingBox.toJSON()));
      function r(o, l) {
        return o[l.uuid] === void 0 && (o[l.uuid] = l.toJSON(e)), l.uuid;
      }
      if (this.isScene)
        this.background && (this.background.isColor ? i.background = this.background.toJSON() : this.background.isTexture && (i.background = this.background.toJSON(e).uuid)), this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== true && (i.environment = this.environment.toJSON(e).uuid);
      else if (this.isMesh || this.isLine || this.isPoints) {
        i.geometry = r(e.geometries, this.geometry);
        const o = this.geometry.parameters;
        if (o !== void 0 && o.shapes !== void 0) {
          const l = o.shapes;
          if (Array.isArray(l))
            for (let c = 0, h = l.length; c < h; c++) {
              const u = l[c];
              r(e.shapes, u);
            }
          else
            r(e.shapes, l);
        }
      }
      if (this.isSkinnedMesh && (i.bindMode = this.bindMode, i.bindMatrix = this.bindMatrix.toArray(), this.skeleton !== void 0 && (r(e.skeletons, this.skeleton), i.skeleton = this.skeleton.uuid)), this.material !== void 0)
        if (Array.isArray(this.material)) {
          const o = [];
          for (let l = 0, c = this.material.length; l < c; l++)
            o.push(r(e.materials, this.material[l]));
          i.material = o;
        } else
          i.material = r(e.materials, this.material);
      if (this.children.length > 0) {
        i.children = [];
        for (let o = 0; o < this.children.length; o++)
          i.children.push(this.children[o].toJSON(e).object);
      }
      if (this.animations.length > 0) {
        i.animations = [];
        for (let o = 0; o < this.animations.length; o++) {
          const l = this.animations[o];
          i.animations.push(r(e.animations, l));
        }
      }
      if (t) {
        const o = a(e.geometries), l = a(e.materials), c = a(e.textures), h = a(e.images), u = a(e.shapes), d = a(e.skeletons), f = a(e.animations), g = a(e.nodes);
        o.length > 0 && (n.geometries = o), l.length > 0 && (n.materials = l), c.length > 0 && (n.textures = c), h.length > 0 && (n.images = h), u.length > 0 && (n.shapes = u), d.length > 0 && (n.skeletons = d), f.length > 0 && (n.animations = f), g.length > 0 && (n.nodes = g);
      }
      return n.object = i, n;
      function a(o) {
        const l = [];
        for (const c in o) {
          const h = o[c];
          delete h.metadata, l.push(h);
        }
        return l;
      }
    }
    clone(e) {
      return new this.constructor().copy(this, e);
    }
    copy(e, t = true) {
      if (this.name = e.name, this.up.copy(e.up), this.position.copy(e.position), this.rotation.order = e.rotation.order, this.quaternion.copy(e.quaternion), this.scale.copy(e.scale), this.matrix.copy(e.matrix), this.matrixWorld.copy(e.matrixWorld), this.matrixAutoUpdate = e.matrixAutoUpdate, this.matrixWorldAutoUpdate = e.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = e.matrixWorldNeedsUpdate, this.layers.mask = e.layers.mask, this.visible = e.visible, this.castShadow = e.castShadow, this.receiveShadow = e.receiveShadow, this.frustumCulled = e.frustumCulled, this.renderOrder = e.renderOrder, this.animations = e.animations.slice(), this.userData = JSON.parse(JSON.stringify(e.userData)), t === true)
        for (let n = 0; n < e.children.length; n++) {
          const i = e.children[n];
          this.add(i.clone());
        }
      return this;
    }
  };
  ot.DEFAULT_UP = new P(0, 1, 0);
  ot.DEFAULT_MATRIX_AUTO_UPDATE = true;
  ot.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = true;
  var vn = new P();
  var Vn = new P();
  var Ya = new P();
  var Hn = new P();
  var Vi = new P();
  var Hi = new P();
  var zc = new P();
  var Za = new P();
  var ja = new P();
  var $a = new P();
  var Ka = new Ye();
  var Qa = new Ye();
  var Ja = new Ye();
  var sn = class _sn {
    constructor(e = new P(), t = new P(), n = new P()) {
      this.a = e, this.b = t, this.c = n;
    }
    static getNormal(e, t, n, i) {
      i.subVectors(n, t), vn.subVectors(e, t), i.cross(vn);
      const r = i.lengthSq();
      return r > 0 ? i.multiplyScalar(1 / Math.sqrt(r)) : i.set(0, 0, 0);
    }
    static getBarycoord(e, t, n, i, r) {
      vn.subVectors(i, t), Vn.subVectors(n, t), Ya.subVectors(e, t);
      const a = vn.dot(vn), o = vn.dot(Vn), l = vn.dot(Ya), c = Vn.dot(Vn), h = Vn.dot(Ya), u = a * c - o * o;
      if (u === 0)
        return r.set(0, 0, 0), null;
      const d = 1 / u, f = (c * l - o * h) * d, g = (a * h - o * l) * d;
      return r.set(1 - f - g, g, f);
    }
    static containsPoint(e, t, n, i) {
      return this.getBarycoord(e, t, n, i, Hn) === null ? false : Hn.x >= 0 && Hn.y >= 0 && Hn.x + Hn.y <= 1;
    }
    static getInterpolation(e, t, n, i, r, a, o, l) {
      return this.getBarycoord(e, t, n, i, Hn) === null ? (l.x = 0, l.y = 0, "z" in l && (l.z = 0), "w" in l && (l.w = 0), null) : (l.setScalar(0), l.addScaledVector(r, Hn.x), l.addScaledVector(a, Hn.y), l.addScaledVector(o, Hn.z), l);
    }
    static getInterpolatedAttribute(e, t, n, i, r, a) {
      return Ka.setScalar(0), Qa.setScalar(0), Ja.setScalar(0), Ka.fromBufferAttribute(e, t), Qa.fromBufferAttribute(e, n), Ja.fromBufferAttribute(e, i), a.setScalar(0), a.addScaledVector(Ka, r.x), a.addScaledVector(Qa, r.y), a.addScaledVector(Ja, r.z), a;
    }
    static isFrontFacing(e, t, n, i) {
      return vn.subVectors(n, t), Vn.subVectors(e, t), vn.cross(Vn).dot(i) < 0;
    }
    set(e, t, n) {
      return this.a.copy(e), this.b.copy(t), this.c.copy(n), this;
    }
    setFromPointsAndIndices(e, t, n, i) {
      return this.a.copy(e[t]), this.b.copy(e[n]), this.c.copy(e[i]), this;
    }
    setFromAttributeAndIndices(e, t, n, i) {
      return this.a.fromBufferAttribute(e, t), this.b.fromBufferAttribute(e, n), this.c.fromBufferAttribute(e, i), this;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(e) {
      return this.a.copy(e.a), this.b.copy(e.b), this.c.copy(e.c), this;
    }
    getArea() {
      return vn.subVectors(this.c, this.b), Vn.subVectors(this.a, this.b), vn.cross(Vn).length() * 0.5;
    }
    getMidpoint(e) {
      return e.addVectors(this.a, this.b).add(this.c).multiplyScalar(1 / 3);
    }
    getNormal(e) {
      return _sn.getNormal(this.a, this.b, this.c, e);
    }
    getPlane(e) {
      return e.setFromCoplanarPoints(this.a, this.b, this.c);
    }
    getBarycoord(e, t) {
      return _sn.getBarycoord(e, this.a, this.b, this.c, t);
    }
    getInterpolation(e, t, n, i, r) {
      return _sn.getInterpolation(e, this.a, this.b, this.c, t, n, i, r);
    }
    containsPoint(e) {
      return _sn.containsPoint(e, this.a, this.b, this.c);
    }
    isFrontFacing(e) {
      return _sn.isFrontFacing(this.a, this.b, this.c, e);
    }
    intersectsBox(e) {
      return e.intersectsTriangle(this);
    }
    closestPointToPoint(e, t) {
      const n = this.a, i = this.b, r = this.c;
      let a, o;
      Vi.subVectors(i, n), Hi.subVectors(r, n), Za.subVectors(e, n);
      const l = Vi.dot(Za), c = Hi.dot(Za);
      if (l <= 0 && c <= 0)
        return t.copy(n);
      ja.subVectors(e, i);
      const h = Vi.dot(ja), u = Hi.dot(ja);
      if (h >= 0 && u <= h)
        return t.copy(i);
      const d = l * u - h * c;
      if (d <= 0 && l >= 0 && h <= 0)
        return a = l / (l - h), t.copy(n).addScaledVector(Vi, a);
      $a.subVectors(e, r);
      const f = Vi.dot($a), g = Hi.dot($a);
      if (g >= 0 && f <= g)
        return t.copy(r);
      const v = f * c - l * g;
      if (v <= 0 && c >= 0 && g <= 0)
        return o = c / (c - g), t.copy(n).addScaledVector(Hi, o);
      const m = h * g - f * u;
      if (m <= 0 && u - h >= 0 && f - g >= 0)
        return zc.subVectors(r, i), o = (u - h) / (u - h + (f - g)), t.copy(i).addScaledVector(zc, o);
      const p = 1 / (m + v + d);
      return a = v * p, o = d * p, t.copy(n).addScaledVector(Vi, a).addScaledVector(Hi, o);
    }
    equals(e) {
      return e.a.equals(this.a) && e.b.equals(this.b) && e.c.equals(this.c);
    }
  };
  var bh = { aliceblue: 15792383, antiquewhite: 16444375, aqua: 65535, aquamarine: 8388564, azure: 15794175, beige: 16119260, bisque: 16770244, black: 0, blanchedalmond: 16772045, blue: 255, blueviolet: 9055202, brown: 10824234, burlywood: 14596231, cadetblue: 6266528, chartreuse: 8388352, chocolate: 13789470, coral: 16744272, cornflowerblue: 6591981, cornsilk: 16775388, crimson: 14423100, cyan: 65535, darkblue: 139, darkcyan: 35723, darkgoldenrod: 12092939, darkgray: 11119017, darkgreen: 25600, darkgrey: 11119017, darkkhaki: 12433259, darkmagenta: 9109643, darkolivegreen: 5597999, darkorange: 16747520, darkorchid: 10040012, darkred: 9109504, darksalmon: 15308410, darkseagreen: 9419919, darkslateblue: 4734347, darkslategray: 3100495, darkslategrey: 3100495, darkturquoise: 52945, darkviolet: 9699539, deeppink: 16716947, deepskyblue: 49151, dimgray: 6908265, dimgrey: 6908265, dodgerblue: 2003199, firebrick: 11674146, floralwhite: 16775920, forestgreen: 2263842, fuchsia: 16711935, gainsboro: 14474460, ghostwhite: 16316671, gold: 16766720, goldenrod: 14329120, gray: 8421504, green: 32768, greenyellow: 11403055, grey: 8421504, honeydew: 15794160, hotpink: 16738740, indianred: 13458524, indigo: 4915330, ivory: 16777200, khaki: 15787660, lavender: 15132410, lavenderblush: 16773365, lawngreen: 8190976, lemonchiffon: 16775885, lightblue: 11393254, lightcoral: 15761536, lightcyan: 14745599, lightgoldenrodyellow: 16448210, lightgray: 13882323, lightgreen: 9498256, lightgrey: 13882323, lightpink: 16758465, lightsalmon: 16752762, lightseagreen: 2142890, lightskyblue: 8900346, lightslategray: 7833753, lightslategrey: 7833753, lightsteelblue: 11584734, lightyellow: 16777184, lime: 65280, limegreen: 3329330, linen: 16445670, magenta: 16711935, maroon: 8388608, mediumaquamarine: 6737322, mediumblue: 205, mediumorchid: 12211667, mediumpurple: 9662683, mediumseagreen: 3978097, mediumslateblue: 8087790, mediumspringgreen: 64154, mediumturquoise: 4772300, mediumvioletred: 13047173, midnightblue: 1644912, mintcream: 16121850, mistyrose: 16770273, moccasin: 16770229, navajowhite: 16768685, navy: 128, oldlace: 16643558, olive: 8421376, olivedrab: 7048739, orange: 16753920, orangered: 16729344, orchid: 14315734, palegoldenrod: 15657130, palegreen: 10025880, paleturquoise: 11529966, palevioletred: 14381203, papayawhip: 16773077, peachpuff: 16767673, peru: 13468991, pink: 16761035, plum: 14524637, powderblue: 11591910, purple: 8388736, rebeccapurple: 6697881, red: 16711680, rosybrown: 12357519, royalblue: 4286945, saddlebrown: 9127187, salmon: 16416882, sandybrown: 16032864, seagreen: 3050327, seashell: 16774638, sienna: 10506797, silver: 12632256, skyblue: 8900331, slateblue: 6970061, slategray: 7372944, slategrey: 7372944, snow: 16775930, springgreen: 65407, steelblue: 4620980, tan: 13808780, teal: 32896, thistle: 14204888, tomato: 16737095, turquoise: 4251856, violet: 15631086, wheat: 16113331, white: 16777215, whitesmoke: 16119285, yellow: 16776960, yellowgreen: 10145074 };
  var ti = { h: 0, s: 0, l: 0 };
  var Dr = { h: 0, s: 0, l: 0 };
  function eo(s, e, t) {
    return t < 0 && (t += 1), t > 1 && (t -= 1), t < 1 / 6 ? s + (e - s) * 6 * t : t < 1 / 2 ? e : t < 2 / 3 ? s + (e - s) * 6 * (2 / 3 - t) : s;
  }
  var Te = class {
    constructor(e, t, n) {
      return this.isColor = true, this.r = 1, this.g = 1, this.b = 1, this.set(e, t, n);
    }
    set(e, t, n) {
      if (t === void 0 && n === void 0) {
        const i = e;
        i && i.isColor ? this.copy(i) : typeof i == "number" ? this.setHex(i) : typeof i == "string" && this.setStyle(i);
      } else
        this.setRGB(e, t, n);
      return this;
    }
    setScalar(e) {
      return this.r = e, this.g = e, this.b = e, this;
    }
    setHex(e, t = Je) {
      return e = Math.floor(e), this.r = (e >> 16 & 255) / 255, this.g = (e >> 8 & 255) / 255, this.b = (e & 255) / 255, He.colorSpaceToWorking(this, t), this;
    }
    setRGB(e, t, n, i = He.workingColorSpace) {
      return this.r = e, this.g = t, this.b = n, He.colorSpaceToWorking(this, i), this;
    }
    setHSL(e, t, n, i = He.workingColorSpace) {
      if (e = Hl(e, 1), t = Xe(t, 0, 1), n = Xe(n, 0, 1), t === 0)
        this.r = this.g = this.b = n;
      else {
        const r = n <= 0.5 ? n * (1 + t) : n + t - n * t, a = 2 * n - r;
        this.r = eo(a, r, e + 1 / 3), this.g = eo(a, r, e), this.b = eo(a, r, e - 1 / 3);
      }
      return He.colorSpaceToWorking(this, i), this;
    }
    setStyle(e, t = Je) {
      function n(r) {
        r !== void 0 && parseFloat(r) < 1 && console.warn("THREE.Color: Alpha component of " + e + " will be ignored.");
      }
      let i;
      if (i = /^(\w+)\(([^\)]*)\)/.exec(e)) {
        let r;
        const a = i[1], o = i[2];
        switch (a) {
          case "rgb":
          case "rgba":
            if (r = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))
              return n(r[4]), this.setRGB(Math.min(255, parseInt(r[1], 10)) / 255, Math.min(255, parseInt(r[2], 10)) / 255, Math.min(255, parseInt(r[3], 10)) / 255, t);
            if (r = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))
              return n(r[4]), this.setRGB(Math.min(100, parseInt(r[1], 10)) / 100, Math.min(100, parseInt(r[2], 10)) / 100, Math.min(100, parseInt(r[3], 10)) / 100, t);
            break;
          case "hsl":
          case "hsla":
            if (r = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))
              return n(r[4]), this.setHSL(parseFloat(r[1]) / 360, parseFloat(r[2]) / 100, parseFloat(r[3]) / 100, t);
            break;
          default:
            console.warn("THREE.Color: Unknown color model " + e);
        }
      } else if (i = /^\#([A-Fa-f\d]+)$/.exec(e)) {
        const r = i[1], a = r.length;
        if (a === 3)
          return this.setRGB(parseInt(r.charAt(0), 16) / 15, parseInt(r.charAt(1), 16) / 15, parseInt(r.charAt(2), 16) / 15, t);
        if (a === 6)
          return this.setHex(parseInt(r, 16), t);
        console.warn("THREE.Color: Invalid hex color " + e);
      } else if (e && e.length > 0)
        return this.setColorName(e, t);
      return this;
    }
    setColorName(e, t = Je) {
      const n = bh[e.toLowerCase()];
      return n !== void 0 ? this.setHex(n, t) : console.warn("THREE.Color: Unknown color " + e), this;
    }
    clone() {
      return new this.constructor(this.r, this.g, this.b);
    }
    copy(e) {
      return this.r = e.r, this.g = e.g, this.b = e.b, this;
    }
    copySRGBToLinear(e) {
      return this.r = Zn(e.r), this.g = Zn(e.g), this.b = Zn(e.b), this;
    }
    copyLinearToSRGB(e) {
      return this.r = us(e.r), this.g = us(e.g), this.b = us(e.b), this;
    }
    convertSRGBToLinear() {
      return this.copySRGBToLinear(this), this;
    }
    convertLinearToSRGB() {
      return this.copyLinearToSRGB(this), this;
    }
    getHex(e = Je) {
      return He.workingToColorSpace(Ot.copy(this), e), Math.round(Xe(Ot.r * 255, 0, 255)) * 65536 + Math.round(Xe(Ot.g * 255, 0, 255)) * 256 + Math.round(Xe(Ot.b * 255, 0, 255));
    }
    getHexString(e = Je) {
      return ("000000" + this.getHex(e).toString(16)).slice(-6);
    }
    getHSL(e, t = He.workingColorSpace) {
      He.workingToColorSpace(Ot.copy(this), t);
      const n = Ot.r, i = Ot.g, r = Ot.b, a = Math.max(n, i, r), o = Math.min(n, i, r);
      let l, c;
      const h = (o + a) / 2;
      if (o === a)
        l = 0, c = 0;
      else {
        const u = a - o;
        switch (c = h <= 0.5 ? u / (a + o) : u / (2 - a - o), a) {
          case n:
            l = (i - r) / u + (i < r ? 6 : 0);
            break;
          case i:
            l = (r - n) / u + 2;
            break;
          case r:
            l = (n - i) / u + 4;
            break;
        }
        l /= 6;
      }
      return e.h = l, e.s = c, e.l = h, e;
    }
    getRGB(e, t = He.workingColorSpace) {
      return He.workingToColorSpace(Ot.copy(this), t), e.r = Ot.r, e.g = Ot.g, e.b = Ot.b, e;
    }
    getStyle(e = Je) {
      He.workingToColorSpace(Ot.copy(this), e);
      const t = Ot.r, n = Ot.g, i = Ot.b;
      return e !== Je ? `color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})` : `rgb(${Math.round(t * 255)},${Math.round(n * 255)},${Math.round(i * 255)})`;
    }
    offsetHSL(e, t, n) {
      return this.getHSL(ti), this.setHSL(ti.h + e, ti.s + t, ti.l + n);
    }
    add(e) {
      return this.r += e.r, this.g += e.g, this.b += e.b, this;
    }
    addColors(e, t) {
      return this.r = e.r + t.r, this.g = e.g + t.g, this.b = e.b + t.b, this;
    }
    addScalar(e) {
      return this.r += e, this.g += e, this.b += e, this;
    }
    sub(e) {
      return this.r = Math.max(0, this.r - e.r), this.g = Math.max(0, this.g - e.g), this.b = Math.max(0, this.b - e.b), this;
    }
    multiply(e) {
      return this.r *= e.r, this.g *= e.g, this.b *= e.b, this;
    }
    multiplyScalar(e) {
      return this.r *= e, this.g *= e, this.b *= e, this;
    }
    lerp(e, t) {
      return this.r += (e.r - this.r) * t, this.g += (e.g - this.g) * t, this.b += (e.b - this.b) * t, this;
    }
    lerpColors(e, t, n) {
      return this.r = e.r + (t.r - e.r) * n, this.g = e.g + (t.g - e.g) * n, this.b = e.b + (t.b - e.b) * n, this;
    }
    lerpHSL(e, t) {
      this.getHSL(ti), e.getHSL(Dr);
      const n = Zs(ti.h, Dr.h, t), i = Zs(ti.s, Dr.s, t), r = Zs(ti.l, Dr.l, t);
      return this.setHSL(n, i, r), this;
    }
    setFromVector3(e) {
      return this.r = e.x, this.g = e.y, this.b = e.z, this;
    }
    applyMatrix3(e) {
      const t = this.r, n = this.g, i = this.b, r = e.elements;
      return this.r = r[0] * t + r[3] * n + r[6] * i, this.g = r[1] * t + r[4] * n + r[7] * i, this.b = r[2] * t + r[5] * n + r[8] * i, this;
    }
    equals(e) {
      return e.r === this.r && e.g === this.g && e.b === this.b;
    }
    fromArray(e, t = 0) {
      return this.r = e[t], this.g = e[t + 1], this.b = e[t + 2], this;
    }
    toArray(e = [], t = 0) {
      return e[t] = this.r, e[t + 1] = this.g, e[t + 2] = this.b, e;
    }
    fromBufferAttribute(e, t) {
      return this.r = e.getX(t), this.g = e.getY(t), this.b = e.getZ(t), this;
    }
    toJSON() {
      return this.getHex();
    }
    *[Symbol.iterator]() {
      yield this.r, yield this.g, yield this.b;
    }
  };
  var Ot = new Te();
  Te.NAMES = bh;
  var mp = 0;
  var jn = class extends bs {
    constructor() {
      super(), this.isMaterial = true, Object.defineProperty(this, "id", { value: mp++ }), this.uuid = bn(), this.name = "", this.type = "Material", this.blending = oi, this.side = ci, this.vertexColors = false, this.opacity = 1, this.transparent = false, this.alphaHash = false, this.blendSrc = Fo, this.blendDst = No, this.blendEquation = Mi, this.blendSrcAlpha = null, this.blendDstAlpha = null, this.blendEquationAlpha = null, this.blendColor = new Te(0, 0, 0), this.blendAlpha = 0, this.depthFunc = ds, this.depthTest = true, this.depthWrite = true, this.stencilWriteMask = 255, this.stencilFunc = Ec, this.stencilRef = 0, this.stencilFuncMask = 255, this.stencilFail = Li, this.stencilZFail = Li, this.stencilZPass = Li, this.stencilWrite = false, this.clippingPlanes = null, this.clipIntersection = false, this.clipShadows = false, this.shadowSide = null, this.colorWrite = true, this.precision = null, this.polygonOffset = false, this.polygonOffsetFactor = 0, this.polygonOffsetUnits = 0, this.dithering = false, this.alphaToCoverage = false, this.premultipliedAlpha = false, this.forceSinglePass = false, this.allowOverride = true, this.visible = true, this.toneMapped = true, this.userData = {}, this.version = 0, this._alphaTest = 0;
    }
    get alphaTest() {
      return this._alphaTest;
    }
    set alphaTest(e) {
      this._alphaTest > 0 != e > 0 && this.version++, this._alphaTest = e;
    }
    onBeforeRender() {
    }
    onBeforeCompile() {
    }
    customProgramCacheKey() {
      return this.onBeforeCompile.toString();
    }
    setValues(e) {
      if (e !== void 0)
        for (const t in e) {
          const n = e[t];
          if (n === void 0) {
            console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);
            continue;
          }
          const i = this[t];
          if (i === void 0) {
            console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);
            continue;
          }
          i && i.isColor ? i.set(n) : i && i.isVector3 && n && n.isVector3 ? i.copy(n) : this[t] = n;
        }
    }
    toJSON(e) {
      const t = e === void 0 || typeof e == "string";
      t && (e = { textures: {}, images: {} });
      const n = { metadata: { version: 4.7, type: "Material", generator: "Material.toJSON" } };
      n.uuid = this.uuid, n.type = this.type, this.name !== "" && (n.name = this.name), this.color && this.color.isColor && (n.color = this.color.getHex()), this.roughness !== void 0 && (n.roughness = this.roughness), this.metalness !== void 0 && (n.metalness = this.metalness), this.sheen !== void 0 && (n.sheen = this.sheen), this.sheenColor && this.sheenColor.isColor && (n.sheenColor = this.sheenColor.getHex()), this.sheenRoughness !== void 0 && (n.sheenRoughness = this.sheenRoughness), this.emissive && this.emissive.isColor && (n.emissive = this.emissive.getHex()), this.emissiveIntensity !== void 0 && this.emissiveIntensity !== 1 && (n.emissiveIntensity = this.emissiveIntensity), this.specular && this.specular.isColor && (n.specular = this.specular.getHex()), this.specularIntensity !== void 0 && (n.specularIntensity = this.specularIntensity), this.specularColor && this.specularColor.isColor && (n.specularColor = this.specularColor.getHex()), this.shininess !== void 0 && (n.shininess = this.shininess), this.clearcoat !== void 0 && (n.clearcoat = this.clearcoat), this.clearcoatRoughness !== void 0 && (n.clearcoatRoughness = this.clearcoatRoughness), this.clearcoatMap && this.clearcoatMap.isTexture && (n.clearcoatMap = this.clearcoatMap.toJSON(e).uuid), this.clearcoatRoughnessMap && this.clearcoatRoughnessMap.isTexture && (n.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(e).uuid), this.clearcoatNormalMap && this.clearcoatNormalMap.isTexture && (n.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(e).uuid, n.clearcoatNormalScale = this.clearcoatNormalScale.toArray()), this.sheenColorMap && this.sheenColorMap.isTexture && (n.sheenColorMap = this.sheenColorMap.toJSON(e).uuid), this.sheenRoughnessMap && this.sheenRoughnessMap.isTexture && (n.sheenRoughnessMap = this.sheenRoughnessMap.toJSON(e).uuid), this.dispersion !== void 0 && (n.dispersion = this.dispersion), this.iridescence !== void 0 && (n.iridescence = this.iridescence), this.iridescenceIOR !== void 0 && (n.iridescenceIOR = this.iridescenceIOR), this.iridescenceThicknessRange !== void 0 && (n.iridescenceThicknessRange = this.iridescenceThicknessRange), this.iridescenceMap && this.iridescenceMap.isTexture && (n.iridescenceMap = this.iridescenceMap.toJSON(e).uuid), this.iridescenceThicknessMap && this.iridescenceThicknessMap.isTexture && (n.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(e).uuid), this.anisotropy !== void 0 && (n.anisotropy = this.anisotropy), this.anisotropyRotation !== void 0 && (n.anisotropyRotation = this.anisotropyRotation), this.anisotropyMap && this.anisotropyMap.isTexture && (n.anisotropyMap = this.anisotropyMap.toJSON(e).uuid), this.map && this.map.isTexture && (n.map = this.map.toJSON(e).uuid), this.matcap && this.matcap.isTexture && (n.matcap = this.matcap.toJSON(e).uuid), this.alphaMap && this.alphaMap.isTexture && (n.alphaMap = this.alphaMap.toJSON(e).uuid), this.lightMap && this.lightMap.isTexture && (n.lightMap = this.lightMap.toJSON(e).uuid, n.lightMapIntensity = this.lightMapIntensity), this.aoMap && this.aoMap.isTexture && (n.aoMap = this.aoMap.toJSON(e).uuid, n.aoMapIntensity = this.aoMapIntensity), this.bumpMap && this.bumpMap.isTexture && (n.bumpMap = this.bumpMap.toJSON(e).uuid, n.bumpScale = this.bumpScale), this.normalMap && this.normalMap.isTexture && (n.normalMap = this.normalMap.toJSON(e).uuid, n.normalMapType = this.normalMapType, n.normalScale = this.normalScale.toArray()), this.displacementMap && this.displacementMap.isTexture && (n.displacementMap = this.displacementMap.toJSON(e).uuid, n.displacementScale = this.displacementScale, n.displacementBias = this.displacementBias), this.roughnessMap && this.roughnessMap.isTexture && (n.roughnessMap = this.roughnessMap.toJSON(e).uuid), this.metalnessMap && this.metalnessMap.isTexture && (n.metalnessMap = this.metalnessMap.toJSON(e).uuid), this.emissiveMap && this.emissiveMap.isTexture && (n.emissiveMap = this.emissiveMap.toJSON(e).uuid), this.specularMap && this.specularMap.isTexture && (n.specularMap = this.specularMap.toJSON(e).uuid), this.specularIntensityMap && this.specularIntensityMap.isTexture && (n.specularIntensityMap = this.specularIntensityMap.toJSON(e).uuid), this.specularColorMap && this.specularColorMap.isTexture && (n.specularColorMap = this.specularColorMap.toJSON(e).uuid), this.envMap && this.envMap.isTexture && (n.envMap = this.envMap.toJSON(e).uuid, this.combine !== void 0 && (n.combine = this.combine)), this.envMapRotation !== void 0 && (n.envMapRotation = this.envMapRotation.toArray()), this.envMapIntensity !== void 0 && (n.envMapIntensity = this.envMapIntensity), this.reflectivity !== void 0 && (n.reflectivity = this.reflectivity), this.refractionRatio !== void 0 && (n.refractionRatio = this.refractionRatio), this.gradientMap && this.gradientMap.isTexture && (n.gradientMap = this.gradientMap.toJSON(e).uuid), this.transmission !== void 0 && (n.transmission = this.transmission), this.transmissionMap && this.transmissionMap.isTexture && (n.transmissionMap = this.transmissionMap.toJSON(e).uuid), this.thickness !== void 0 && (n.thickness = this.thickness), this.thicknessMap && this.thicknessMap.isTexture && (n.thicknessMap = this.thicknessMap.toJSON(e).uuid), this.attenuationDistance !== void 0 && this.attenuationDistance !== 1 / 0 && (n.attenuationDistance = this.attenuationDistance), this.attenuationColor !== void 0 && (n.attenuationColor = this.attenuationColor.getHex()), this.size !== void 0 && (n.size = this.size), this.shadowSide !== null && (n.shadowSide = this.shadowSide), this.sizeAttenuation !== void 0 && (n.sizeAttenuation = this.sizeAttenuation), this.blending !== oi && (n.blending = this.blending), this.side !== ci && (n.side = this.side), this.vertexColors === true && (n.vertexColors = true), this.opacity < 1 && (n.opacity = this.opacity), this.transparent === true && (n.transparent = true), this.blendSrc !== Fo && (n.blendSrc = this.blendSrc), this.blendDst !== No && (n.blendDst = this.blendDst), this.blendEquation !== Mi && (n.blendEquation = this.blendEquation), this.blendSrcAlpha !== null && (n.blendSrcAlpha = this.blendSrcAlpha), this.blendDstAlpha !== null && (n.blendDstAlpha = this.blendDstAlpha), this.blendEquationAlpha !== null && (n.blendEquationAlpha = this.blendEquationAlpha), this.blendColor && this.blendColor.isColor && (n.blendColor = this.blendColor.getHex()), this.blendAlpha !== 0 && (n.blendAlpha = this.blendAlpha), this.depthFunc !== ds && (n.depthFunc = this.depthFunc), this.depthTest === false && (n.depthTest = this.depthTest), this.depthWrite === false && (n.depthWrite = this.depthWrite), this.colorWrite === false && (n.colorWrite = this.colorWrite), this.stencilWriteMask !== 255 && (n.stencilWriteMask = this.stencilWriteMask), this.stencilFunc !== Ec && (n.stencilFunc = this.stencilFunc), this.stencilRef !== 0 && (n.stencilRef = this.stencilRef), this.stencilFuncMask !== 255 && (n.stencilFuncMask = this.stencilFuncMask), this.stencilFail !== Li && (n.stencilFail = this.stencilFail), this.stencilZFail !== Li && (n.stencilZFail = this.stencilZFail), this.stencilZPass !== Li && (n.stencilZPass = this.stencilZPass), this.stencilWrite === true && (n.stencilWrite = this.stencilWrite), this.rotation !== void 0 && this.rotation !== 0 && (n.rotation = this.rotation), this.polygonOffset === true && (n.polygonOffset = true), this.polygonOffsetFactor !== 0 && (n.polygonOffsetFactor = this.polygonOffsetFactor), this.polygonOffsetUnits !== 0 && (n.polygonOffsetUnits = this.polygonOffsetUnits), this.linewidth !== void 0 && this.linewidth !== 1 && (n.linewidth = this.linewidth), this.dashSize !== void 0 && (n.dashSize = this.dashSize), this.gapSize !== void 0 && (n.gapSize = this.gapSize), this.scale !== void 0 && (n.scale = this.scale), this.dithering === true && (n.dithering = true), this.alphaTest > 0 && (n.alphaTest = this.alphaTest), this.alphaHash === true && (n.alphaHash = true), this.alphaToCoverage === true && (n.alphaToCoverage = true), this.premultipliedAlpha === true && (n.premultipliedAlpha = true), this.forceSinglePass === true && (n.forceSinglePass = true), this.wireframe === true && (n.wireframe = true), this.wireframeLinewidth > 1 && (n.wireframeLinewidth = this.wireframeLinewidth), this.wireframeLinecap !== "round" && (n.wireframeLinecap = this.wireframeLinecap), this.wireframeLinejoin !== "round" && (n.wireframeLinejoin = this.wireframeLinejoin), this.flatShading === true && (n.flatShading = true), this.visible === false && (n.visible = false), this.toneMapped === false && (n.toneMapped = false), this.fog === false && (n.fog = false), Object.keys(this.userData).length > 0 && (n.userData = this.userData);
      function i(r) {
        const a = [];
        for (const o in r) {
          const l = r[o];
          delete l.metadata, a.push(l);
        }
        return a;
      }
      if (t) {
        const r = i(e.textures), a = i(e.images);
        r.length > 0 && (n.textures = r), a.length > 0 && (n.images = a);
      }
      return n;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(e) {
      this.name = e.name, this.blending = e.blending, this.side = e.side, this.vertexColors = e.vertexColors, this.opacity = e.opacity, this.transparent = e.transparent, this.blendSrc = e.blendSrc, this.blendDst = e.blendDst, this.blendEquation = e.blendEquation, this.blendSrcAlpha = e.blendSrcAlpha, this.blendDstAlpha = e.blendDstAlpha, this.blendEquationAlpha = e.blendEquationAlpha, this.blendColor.copy(e.blendColor), this.blendAlpha = e.blendAlpha, this.depthFunc = e.depthFunc, this.depthTest = e.depthTest, this.depthWrite = e.depthWrite, this.stencilWriteMask = e.stencilWriteMask, this.stencilFunc = e.stencilFunc, this.stencilRef = e.stencilRef, this.stencilFuncMask = e.stencilFuncMask, this.stencilFail = e.stencilFail, this.stencilZFail = e.stencilZFail, this.stencilZPass = e.stencilZPass, this.stencilWrite = e.stencilWrite;
      const t = e.clippingPlanes;
      let n = null;
      if (t !== null) {
        const i = t.length;
        n = new Array(i);
        for (let r = 0; r !== i; ++r)
          n[r] = t[r].clone();
      }
      return this.clippingPlanes = n, this.clipIntersection = e.clipIntersection, this.clipShadows = e.clipShadows, this.shadowSide = e.shadowSide, this.colorWrite = e.colorWrite, this.precision = e.precision, this.polygonOffset = e.polygonOffset, this.polygonOffsetFactor = e.polygonOffsetFactor, this.polygonOffsetUnits = e.polygonOffsetUnits, this.dithering = e.dithering, this.alphaTest = e.alphaTest, this.alphaHash = e.alphaHash, this.alphaToCoverage = e.alphaToCoverage, this.premultipliedAlpha = e.premultipliedAlpha, this.forceSinglePass = e.forceSinglePass, this.visible = e.visible, this.toneMapped = e.toneMapped, this.userData = JSON.parse(JSON.stringify(e.userData)), this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
    set needsUpdate(e) {
      e === true && this.version++;
    }
  };
  var yn = class extends jn {
    constructor(e) {
      super(), this.isMeshBasicMaterial = true, this.type = "MeshBasicMaterial", this.color = new Te(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new gt(), this.combine = Aa, this.reflectivity = 1, this.refractionRatio = 0.98, this.wireframe = false, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.fog = true, this.setValues(e);
    }
    copy(e) {
      return super.copy(e), this.color.copy(e.color), this.map = e.map, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.specularMap = e.specularMap, this.alphaMap = e.alphaMap, this.envMap = e.envMap, this.envMapRotation.copy(e.envMapRotation), this.combine = e.combine, this.reflectivity = e.reflectivity, this.refractionRatio = e.refractionRatio, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.fog = e.fog, this;
    }
  };
  var bt = new P();
  var Lr = new Ue();
  var gp = 0;
  var kt = class {
    constructor(e, t, n = false) {
      if (Array.isArray(e))
        throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");
      this.isBufferAttribute = true, Object.defineProperty(this, "id", { value: gp++ }), this.name = "", this.array = e, this.itemSize = t, this.count = e !== void 0 ? e.length / t : 0, this.normalized = n, this.usage = Ml, this.updateRanges = [], this.gpuType = Dn, this.version = 0;
    }
    onUploadCallback() {
    }
    set needsUpdate(e) {
      e === true && this.version++;
    }
    setUsage(e) {
      return this.usage = e, this;
    }
    addUpdateRange(e, t) {
      this.updateRanges.push({ start: e, count: t });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    copy(e) {
      return this.name = e.name, this.array = new e.array.constructor(e.array), this.itemSize = e.itemSize, this.count = e.count, this.normalized = e.normalized, this.usage = e.usage, this.gpuType = e.gpuType, this;
    }
    copyAt(e, t, n) {
      e *= this.itemSize, n *= t.itemSize;
      for (let i = 0, r = this.itemSize; i < r; i++)
        this.array[e + i] = t.array[n + i];
      return this;
    }
    copyArray(e) {
      return this.array.set(e), this;
    }
    applyMatrix3(e) {
      if (this.itemSize === 2)
        for (let t = 0, n = this.count; t < n; t++)
          Lr.fromBufferAttribute(this, t), Lr.applyMatrix3(e), this.setXY(t, Lr.x, Lr.y);
      else if (this.itemSize === 3)
        for (let t = 0, n = this.count; t < n; t++)
          bt.fromBufferAttribute(this, t), bt.applyMatrix3(e), this.setXYZ(t, bt.x, bt.y, bt.z);
      return this;
    }
    applyMatrix4(e) {
      for (let t = 0, n = this.count; t < n; t++)
        bt.fromBufferAttribute(this, t), bt.applyMatrix4(e), this.setXYZ(t, bt.x, bt.y, bt.z);
      return this;
    }
    applyNormalMatrix(e) {
      for (let t = 0, n = this.count; t < n; t++)
        bt.fromBufferAttribute(this, t), bt.applyNormalMatrix(e), this.setXYZ(t, bt.x, bt.y, bt.z);
      return this;
    }
    transformDirection(e) {
      for (let t = 0, n = this.count; t < n; t++)
        bt.fromBufferAttribute(this, t), bt.transformDirection(e), this.setXYZ(t, bt.x, bt.y, bt.z);
      return this;
    }
    set(e, t = 0) {
      return this.array.set(e, t), this;
    }
    getComponent(e, t) {
      let n = this.array[e * this.itemSize + t];
      return this.normalized && (n = Mn(n, this.array)), n;
    }
    setComponent(e, t, n) {
      return this.normalized && (n = tt(n, this.array)), this.array[e * this.itemSize + t] = n, this;
    }
    getX(e) {
      let t = this.array[e * this.itemSize];
      return this.normalized && (t = Mn(t, this.array)), t;
    }
    setX(e, t) {
      return this.normalized && (t = tt(t, this.array)), this.array[e * this.itemSize] = t, this;
    }
    getY(e) {
      let t = this.array[e * this.itemSize + 1];
      return this.normalized && (t = Mn(t, this.array)), t;
    }
    setY(e, t) {
      return this.normalized && (t = tt(t, this.array)), this.array[e * this.itemSize + 1] = t, this;
    }
    getZ(e) {
      let t = this.array[e * this.itemSize + 2];
      return this.normalized && (t = Mn(t, this.array)), t;
    }
    setZ(e, t) {
      return this.normalized && (t = tt(t, this.array)), this.array[e * this.itemSize + 2] = t, this;
    }
    getW(e) {
      let t = this.array[e * this.itemSize + 3];
      return this.normalized && (t = Mn(t, this.array)), t;
    }
    setW(e, t) {
      return this.normalized && (t = tt(t, this.array)), this.array[e * this.itemSize + 3] = t, this;
    }
    setXY(e, t, n) {
      return e *= this.itemSize, this.normalized && (t = tt(t, this.array), n = tt(n, this.array)), this.array[e + 0] = t, this.array[e + 1] = n, this;
    }
    setXYZ(e, t, n, i) {
      return e *= this.itemSize, this.normalized && (t = tt(t, this.array), n = tt(n, this.array), i = tt(i, this.array)), this.array[e + 0] = t, this.array[e + 1] = n, this.array[e + 2] = i, this;
    }
    setXYZW(e, t, n, i, r) {
      return e *= this.itemSize, this.normalized && (t = tt(t, this.array), n = tt(n, this.array), i = tt(i, this.array), r = tt(r, this.array)), this.array[e + 0] = t, this.array[e + 1] = n, this.array[e + 2] = i, this.array[e + 3] = r, this;
    }
    onUpload(e) {
      return this.onUploadCallback = e, this;
    }
    clone() {
      return new this.constructor(this.array, this.itemSize).copy(this);
    }
    toJSON() {
      const e = { itemSize: this.itemSize, type: this.array.constructor.name, array: Array.from(this.array), normalized: this.normalized };
      return this.name !== "" && (e.name = this.name), this.usage !== Ml && (e.usage = this.usage), e;
    }
  };
  var Xl = class extends kt {
    constructor(e, t, n) {
      super(new Uint16Array(e), t, n);
    }
  };
  var wh = class extends kt {
    constructor(e, t, n) {
      super(new Uint32Array(e), t, n);
    }
  };
  var yt = class extends kt {
    constructor(e, t, n) {
      super(new Float32Array(e), t, n);
    }
  };
  var vp = 0;
  var ln = new Ee();
  var to = new ot();
  var Gi = new P();
  var nn = new Fn();
  var Fs = new Fn();
  var Dt = new P();
  var Ft = class _Ft extends bs {
    constructor() {
      super(), this.isBufferGeometry = true, Object.defineProperty(this, "id", { value: vp++ }), this.uuid = bn(), this.name = "", this.type = "BufferGeometry", this.index = null, this.indirect = null, this.attributes = {}, this.morphAttributes = {}, this.morphTargetsRelative = false, this.groups = [], this.boundingBox = null, this.boundingSphere = null, this.drawRange = { start: 0, count: 1 / 0 }, this.userData = {};
    }
    getIndex() {
      return this.index;
    }
    setIndex(e) {
      return Array.isArray(e) ? this.index = new (Mh(e) ? wh : Xl)(e, 1) : this.index = e, this;
    }
    setIndirect(e) {
      return this.indirect = e, this;
    }
    getIndirect() {
      return this.indirect;
    }
    getAttribute(e) {
      return this.attributes[e];
    }
    setAttribute(e, t) {
      return this.attributes[e] = t, this;
    }
    deleteAttribute(e) {
      return delete this.attributes[e], this;
    }
    hasAttribute(e) {
      return this.attributes[e] !== void 0;
    }
    addGroup(e, t, n = 0) {
      this.groups.push({ start: e, count: t, materialIndex: n });
    }
    clearGroups() {
      this.groups = [];
    }
    setDrawRange(e, t) {
      this.drawRange.start = e, this.drawRange.count = t;
    }
    applyMatrix4(e) {
      const t = this.attributes.position;
      t !== void 0 && (t.applyMatrix4(e), t.needsUpdate = true);
      const n = this.attributes.normal;
      if (n !== void 0) {
        const r = new Oe().getNormalMatrix(e);
        n.applyNormalMatrix(r), n.needsUpdate = true;
      }
      const i = this.attributes.tangent;
      return i !== void 0 && (i.transformDirection(e), i.needsUpdate = true), this.boundingBox !== null && this.computeBoundingBox(), this.boundingSphere !== null && this.computeBoundingSphere(), this;
    }
    applyQuaternion(e) {
      return ln.makeRotationFromQuaternion(e), this.applyMatrix4(ln), this;
    }
    rotateX(e) {
      return ln.makeRotationX(e), this.applyMatrix4(ln), this;
    }
    rotateY(e) {
      return ln.makeRotationY(e), this.applyMatrix4(ln), this;
    }
    rotateZ(e) {
      return ln.makeRotationZ(e), this.applyMatrix4(ln), this;
    }
    translate(e, t, n) {
      return ln.makeTranslation(e, t, n), this.applyMatrix4(ln), this;
    }
    scale(e, t, n) {
      return ln.makeScale(e, t, n), this.applyMatrix4(ln), this;
    }
    lookAt(e) {
      return to.lookAt(e), to.updateMatrix(), this.applyMatrix4(to.matrix), this;
    }
    center() {
      return this.computeBoundingBox(), this.boundingBox.getCenter(Gi).negate(), this.translate(Gi.x, Gi.y, Gi.z), this;
    }
    setFromPoints(e) {
      const t = this.getAttribute("position");
      if (t === void 0) {
        const n = [];
        for (let i = 0, r = e.length; i < r; i++) {
          const a = e[i];
          n.push(a.x, a.y, a.z || 0);
        }
        this.setAttribute("position", new yt(n, 3));
      } else {
        const n = Math.min(e.length, t.count);
        for (let i = 0; i < n; i++) {
          const r = e[i];
          t.setXYZ(i, r.x, r.y, r.z || 0);
        }
        e.length > t.count && console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."), t.needsUpdate = true;
      }
      return this;
    }
    computeBoundingBox() {
      this.boundingBox === null && (this.boundingBox = new Fn());
      const e = this.attributes.position, t = this.morphAttributes.position;
      if (e && e.isGLBufferAttribute) {
        console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.", this), this.boundingBox.set(new P(-1 / 0, -1 / 0, -1 / 0), new P(1 / 0, 1 / 0, 1 / 0));
        return;
      }
      if (e !== void 0) {
        if (this.boundingBox.setFromBufferAttribute(e), t)
          for (let n = 0, i = t.length; n < i; n++) {
            const r = t[n];
            nn.setFromBufferAttribute(r), this.morphTargetsRelative ? (Dt.addVectors(this.boundingBox.min, nn.min), this.boundingBox.expandByPoint(Dt), Dt.addVectors(this.boundingBox.max, nn.max), this.boundingBox.expandByPoint(Dt)) : (this.boundingBox.expandByPoint(nn.min), this.boundingBox.expandByPoint(nn.max));
          }
      } else
        this.boundingBox.makeEmpty();
      (isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) && console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.', this);
    }
    computeBoundingSphere() {
      this.boundingSphere === null && (this.boundingSphere = new ws());
      const e = this.attributes.position, t = this.morphAttributes.position;
      if (e && e.isGLBufferAttribute) {
        console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.", this), this.boundingSphere.set(new P(), 1 / 0);
        return;
      }
      if (e) {
        const n = this.boundingSphere.center;
        if (nn.setFromBufferAttribute(e), t)
          for (let r = 0, a = t.length; r < a; r++) {
            const o = t[r];
            Fs.setFromBufferAttribute(o), this.morphTargetsRelative ? (Dt.addVectors(nn.min, Fs.min), nn.expandByPoint(Dt), Dt.addVectors(nn.max, Fs.max), nn.expandByPoint(Dt)) : (nn.expandByPoint(Fs.min), nn.expandByPoint(Fs.max));
          }
        nn.getCenter(n);
        let i = 0;
        for (let r = 0, a = e.count; r < a; r++)
          Dt.fromBufferAttribute(e, r), i = Math.max(i, n.distanceToSquared(Dt));
        if (t)
          for (let r = 0, a = t.length; r < a; r++) {
            const o = t[r], l = this.morphTargetsRelative;
            for (let c = 0, h = o.count; c < h; c++)
              Dt.fromBufferAttribute(o, c), l && (Gi.fromBufferAttribute(e, c), Dt.add(Gi)), i = Math.max(i, n.distanceToSquared(Dt));
          }
        this.boundingSphere.radius = Math.sqrt(i), isNaN(this.boundingSphere.radius) && console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.', this);
      }
    }
    computeTangents() {
      const e = this.index, t = this.attributes;
      if (e === null || t.position === void 0 || t.normal === void 0 || t.uv === void 0) {
        console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");
        return;
      }
      const n = t.position, i = t.normal, r = t.uv;
      this.hasAttribute("tangent") === false && this.setAttribute("tangent", new kt(new Float32Array(4 * n.count), 4));
      const a = this.getAttribute("tangent"), o = [], l = [];
      for (let D = 0; D < n.count; D++)
        o[D] = new P(), l[D] = new P();
      const c = new P(), h = new P(), u = new P(), d = new Ue(), f = new Ue(), g = new Ue(), v = new P(), m = new P();
      function p(D, M, S) {
        c.fromBufferAttribute(n, D), h.fromBufferAttribute(n, M), u.fromBufferAttribute(n, S), d.fromBufferAttribute(r, D), f.fromBufferAttribute(r, M), g.fromBufferAttribute(r, S), h.sub(c), u.sub(c), f.sub(d), g.sub(d);
        const E = 1 / (f.x * g.y - g.x * f.y);
        isFinite(E) && (v.copy(h).multiplyScalar(g.y).addScaledVector(u, -f.y).multiplyScalar(E), m.copy(u).multiplyScalar(f.x).addScaledVector(h, -g.x).multiplyScalar(E), o[D].add(v), o[M].add(v), o[S].add(v), l[D].add(m), l[M].add(m), l[S].add(m));
      }
      let w = this.groups;
      w.length === 0 && (w = [{ start: 0, count: e.count }]);
      for (let D = 0, M = w.length; D < M; ++D) {
        const S = w[D], E = S.start, L = S.count;
        for (let O = E, H = E + L; O < H; O += 3)
          p(e.getX(O + 0), e.getX(O + 1), e.getX(O + 2));
      }
      const y = new P(), x = new P(), C = new P(), A = new P();
      function R(D) {
        C.fromBufferAttribute(i, D), A.copy(C);
        const M = o[D];
        y.copy(M), y.sub(C.multiplyScalar(C.dot(M))).normalize(), x.crossVectors(A, M);
        const E = x.dot(l[D]) < 0 ? -1 : 1;
        a.setXYZW(D, y.x, y.y, y.z, E);
      }
      for (let D = 0, M = w.length; D < M; ++D) {
        const S = w[D], E = S.start, L = S.count;
        for (let O = E, H = E + L; O < H; O += 3)
          R(e.getX(O + 0)), R(e.getX(O + 1)), R(e.getX(O + 2));
      }
    }
    computeVertexNormals() {
      const e = this.index, t = this.getAttribute("position");
      if (t !== void 0) {
        let n = this.getAttribute("normal");
        if (n === void 0)
          n = new kt(new Float32Array(t.count * 3), 3), this.setAttribute("normal", n);
        else
          for (let d = 0, f = n.count; d < f; d++)
            n.setXYZ(d, 0, 0, 0);
        const i = new P(), r = new P(), a = new P(), o = new P(), l = new P(), c = new P(), h = new P(), u = new P();
        if (e)
          for (let d = 0, f = e.count; d < f; d += 3) {
            const g = e.getX(d + 0), v = e.getX(d + 1), m = e.getX(d + 2);
            i.fromBufferAttribute(t, g), r.fromBufferAttribute(t, v), a.fromBufferAttribute(t, m), h.subVectors(a, r), u.subVectors(i, r), h.cross(u), o.fromBufferAttribute(n, g), l.fromBufferAttribute(n, v), c.fromBufferAttribute(n, m), o.add(h), l.add(h), c.add(h), n.setXYZ(g, o.x, o.y, o.z), n.setXYZ(v, l.x, l.y, l.z), n.setXYZ(m, c.x, c.y, c.z);
          }
        else
          for (let d = 0, f = t.count; d < f; d += 3)
            i.fromBufferAttribute(t, d + 0), r.fromBufferAttribute(t, d + 1), a.fromBufferAttribute(t, d + 2), h.subVectors(a, r), u.subVectors(i, r), h.cross(u), n.setXYZ(d + 0, h.x, h.y, h.z), n.setXYZ(d + 1, h.x, h.y, h.z), n.setXYZ(d + 2, h.x, h.y, h.z);
        this.normalizeNormals(), n.needsUpdate = true;
      }
    }
    normalizeNormals() {
      const e = this.attributes.normal;
      for (let t = 0, n = e.count; t < n; t++)
        Dt.fromBufferAttribute(e, t), Dt.normalize(), e.setXYZ(t, Dt.x, Dt.y, Dt.z);
    }
    toNonIndexed() {
      function e(o, l) {
        const c = o.array, h = o.itemSize, u = o.normalized, d = new c.constructor(l.length * h);
        let f = 0, g = 0;
        for (let v = 0, m = l.length; v < m; v++) {
          o.isInterleavedBufferAttribute ? f = l[v] * o.data.stride + o.offset : f = l[v] * h;
          for (let p = 0; p < h; p++)
            d[g++] = c[f++];
        }
        return new kt(d, h, u);
      }
      if (this.index === null)
        return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."), this;
      const t = new _Ft(), n = this.index.array, i = this.attributes;
      for (const o in i) {
        const l = i[o], c = e(l, n);
        t.setAttribute(o, c);
      }
      const r = this.morphAttributes;
      for (const o in r) {
        const l = [], c = r[o];
        for (let h = 0, u = c.length; h < u; h++) {
          const d = c[h], f = e(d, n);
          l.push(f);
        }
        t.morphAttributes[o] = l;
      }
      t.morphTargetsRelative = this.morphTargetsRelative;
      const a = this.groups;
      for (let o = 0, l = a.length; o < l; o++) {
        const c = a[o];
        t.addGroup(c.start, c.count, c.materialIndex);
      }
      return t;
    }
    toJSON() {
      const e = { metadata: { version: 4.7, type: "BufferGeometry", generator: "BufferGeometry.toJSON" } };
      if (e.uuid = this.uuid, e.type = this.type, this.name !== "" && (e.name = this.name), Object.keys(this.userData).length > 0 && (e.userData = this.userData), this.parameters !== void 0) {
        const l = this.parameters;
        for (const c in l)
          l[c] !== void 0 && (e[c] = l[c]);
        return e;
      }
      e.data = { attributes: {} };
      const t = this.index;
      t !== null && (e.data.index = { type: t.array.constructor.name, array: Array.prototype.slice.call(t.array) });
      const n = this.attributes;
      for (const l in n) {
        const c = n[l];
        e.data.attributes[l] = c.toJSON(e.data);
      }
      const i = {};
      let r = false;
      for (const l in this.morphAttributes) {
        const c = this.morphAttributes[l], h = [];
        for (let u = 0, d = c.length; u < d; u++) {
          const f = c[u];
          h.push(f.toJSON(e.data));
        }
        h.length > 0 && (i[l] = h, r = true);
      }
      r && (e.data.morphAttributes = i, e.data.morphTargetsRelative = this.morphTargetsRelative);
      const a = this.groups;
      a.length > 0 && (e.data.groups = JSON.parse(JSON.stringify(a)));
      const o = this.boundingSphere;
      return o !== null && (e.data.boundingSphere = o.toJSON()), e;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(e) {
      this.index = null, this.attributes = {}, this.morphAttributes = {}, this.groups = [], this.boundingBox = null, this.boundingSphere = null;
      const t = {};
      this.name = e.name;
      const n = e.index;
      n !== null && this.setIndex(n.clone());
      const i = e.attributes;
      for (const c in i) {
        const h = i[c];
        this.setAttribute(c, h.clone(t));
      }
      const r = e.morphAttributes;
      for (const c in r) {
        const h = [], u = r[c];
        for (let d = 0, f = u.length; d < f; d++)
          h.push(u[d].clone(t));
        this.morphAttributes[c] = h;
      }
      this.morphTargetsRelative = e.morphTargetsRelative;
      const a = e.groups;
      for (let c = 0, h = a.length; c < h; c++) {
        const u = a[c];
        this.addGroup(u.start, u.count, u.materialIndex);
      }
      const o = e.boundingBox;
      o !== null && (this.boundingBox = o.clone());
      const l = e.boundingSphere;
      return l !== null && (this.boundingSphere = l.clone()), this.drawRange.start = e.drawRange.start, this.drawRange.count = e.drawRange.count, this.userData = e.userData, this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
  };
  var kc = new Ee();
  var mi = new Pa();
  var Ur = new ws();
  var Vc = new P();
  var Fr = new P();
  var Nr = new P();
  var Or = new P();
  var no = new P();
  var Br = new P();
  var Hc = new P();
  var zr = new P();
  var At = class extends ot {
    constructor(e = new Ft(), t = new yn()) {
      super(), this.isMesh = true, this.type = "Mesh", this.geometry = e, this.material = t, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.count = 1, this.updateMorphTargets();
    }
    copy(e, t) {
      return super.copy(e, t), e.morphTargetInfluences !== void 0 && (this.morphTargetInfluences = e.morphTargetInfluences.slice()), e.morphTargetDictionary !== void 0 && (this.morphTargetDictionary = Object.assign({}, e.morphTargetDictionary)), this.material = Array.isArray(e.material) ? e.material.slice() : e.material, this.geometry = e.geometry, this;
    }
    updateMorphTargets() {
      const t = this.geometry.morphAttributes, n = Object.keys(t);
      if (n.length > 0) {
        const i = t[n[0]];
        if (i !== void 0) {
          this.morphTargetInfluences = [], this.morphTargetDictionary = {};
          for (let r = 0, a = i.length; r < a; r++) {
            const o = i[r].name || String(r);
            this.morphTargetInfluences.push(0), this.morphTargetDictionary[o] = r;
          }
        }
      }
    }
    getVertexPosition(e, t) {
      const n = this.geometry, i = n.attributes.position, r = n.morphAttributes.position, a = n.morphTargetsRelative;
      t.fromBufferAttribute(i, e);
      const o = this.morphTargetInfluences;
      if (r && o) {
        Br.set(0, 0, 0);
        for (let l = 0, c = r.length; l < c; l++) {
          const h = o[l], u = r[l];
          h !== 0 && (no.fromBufferAttribute(u, e), a ? Br.addScaledVector(no, h) : Br.addScaledVector(no.sub(t), h));
        }
        t.add(Br);
      }
      return t;
    }
    raycast(e, t) {
      const n = this.geometry, i = this.material, r = this.matrixWorld;
      i !== void 0 && (n.boundingSphere === null && n.computeBoundingSphere(), Ur.copy(n.boundingSphere), Ur.applyMatrix4(r), mi.copy(e.ray).recast(e.near), !(Ur.containsPoint(mi.origin) === false && (mi.intersectSphere(Ur, Vc) === null || mi.origin.distanceToSquared(Vc) > (e.far - e.near) ** 2)) && (kc.copy(r).invert(), mi.copy(e.ray).applyMatrix4(kc), !(n.boundingBox !== null && mi.intersectsBox(n.boundingBox) === false) && this._computeIntersections(e, t, mi)));
    }
    _computeIntersections(e, t, n) {
      let i;
      const r = this.geometry, a = this.material, o = r.index, l = r.attributes.position, c = r.attributes.uv, h = r.attributes.uv1, u = r.attributes.normal, d = r.groups, f = r.drawRange;
      if (o !== null)
        if (Array.isArray(a))
          for (let g = 0, v = d.length; g < v; g++) {
            const m = d[g], p = a[m.materialIndex], w = Math.max(m.start, f.start), y = Math.min(o.count, Math.min(m.start + m.count, f.start + f.count));
            for (let x = w, C = y; x < C; x += 3) {
              const A = o.getX(x), R = o.getX(x + 1), D = o.getX(x + 2);
              i = kr(this, p, e, n, c, h, u, A, R, D), i && (i.faceIndex = Math.floor(x / 3), i.face.materialIndex = m.materialIndex, t.push(i));
            }
          }
        else {
          const g = Math.max(0, f.start), v = Math.min(o.count, f.start + f.count);
          for (let m = g, p = v; m < p; m += 3) {
            const w = o.getX(m), y = o.getX(m + 1), x = o.getX(m + 2);
            i = kr(this, a, e, n, c, h, u, w, y, x), i && (i.faceIndex = Math.floor(m / 3), t.push(i));
          }
        }
      else if (l !== void 0)
        if (Array.isArray(a))
          for (let g = 0, v = d.length; g < v; g++) {
            const m = d[g], p = a[m.materialIndex], w = Math.max(m.start, f.start), y = Math.min(l.count, Math.min(m.start + m.count, f.start + f.count));
            for (let x = w, C = y; x < C; x += 3) {
              const A = x, R = x + 1, D = x + 2;
              i = kr(this, p, e, n, c, h, u, A, R, D), i && (i.faceIndex = Math.floor(x / 3), i.face.materialIndex = m.materialIndex, t.push(i));
            }
          }
        else {
          const g = Math.max(0, f.start), v = Math.min(l.count, f.start + f.count);
          for (let m = g, p = v; m < p; m += 3) {
            const w = m, y = m + 1, x = m + 2;
            i = kr(this, a, e, n, c, h, u, w, y, x), i && (i.faceIndex = Math.floor(m / 3), t.push(i));
          }
        }
    }
  };
  function xp(s, e, t, n, i, r, a, o) {
    let l;
    if (e.side === Qt ? l = n.intersectTriangle(a, r, i, true, o) : l = n.intersectTriangle(i, r, a, e.side === ci, o), l === null)
      return null;
    zr.copy(o), zr.applyMatrix4(s.matrixWorld);
    const c = t.ray.origin.distanceTo(zr);
    return c < t.near || c > t.far ? null : { distance: c, point: zr.clone(), object: s };
  }
  function kr(s, e, t, n, i, r, a, o, l, c) {
    s.getVertexPosition(o, Fr), s.getVertexPosition(l, Nr), s.getVertexPosition(c, Or);
    const h = xp(s, e, t, n, Fr, Nr, Or, Hc);
    if (h) {
      const u = new P();
      sn.getBarycoord(Hc, Fr, Nr, Or, u), i && (h.uv = sn.getInterpolatedAttribute(i, o, l, c, u, new Ue())), r && (h.uv1 = sn.getInterpolatedAttribute(r, o, l, c, u, new Ue())), a && (h.normal = sn.getInterpolatedAttribute(a, o, l, c, u, new P()), h.normal.dot(n.direction) > 0 && h.normal.multiplyScalar(-1));
      const d = { a: o, b: l, c, normal: new P(), materialIndex: 0 };
      sn.getNormal(Fr, Nr, Or, d.normal), h.face = d, h.barycoord = u;
    }
    return h;
  }
  var Ii = class _Ii extends Ft {
    constructor(e = 1, t = 1, n = 1, i = 1, r = 1, a = 1) {
      super(), this.type = "BoxGeometry", this.parameters = { width: e, height: t, depth: n, widthSegments: i, heightSegments: r, depthSegments: a };
      const o = this;
      i = Math.floor(i), r = Math.floor(r), a = Math.floor(a);
      const l = [], c = [], h = [], u = [];
      let d = 0, f = 0;
      g("z", "y", "x", -1, -1, n, t, e, a, r, 0), g("z", "y", "x", 1, -1, n, t, -e, a, r, 1), g("x", "z", "y", 1, 1, e, n, t, i, a, 2), g("x", "z", "y", 1, -1, e, n, -t, i, a, 3), g("x", "y", "z", 1, -1, e, t, n, i, r, 4), g("x", "y", "z", -1, -1, e, t, -n, i, r, 5), this.setIndex(l), this.setAttribute("position", new yt(c, 3)), this.setAttribute("normal", new yt(h, 3)), this.setAttribute("uv", new yt(u, 2));
      function g(v, m, p, w, y, x, C, A, R, D, M) {
        const S = x / R, E = C / D, L = x / 2, O = C / 2, H = A / 2, X = R + 1, W = D + 1;
        let $ = 0, G = 0;
        const ie = new P();
        for (let ue = 0; ue < W; ue++) {
          const be = ue * E - O;
          for (let Be = 0; Be < X; Be++) {
            const $e = Be * S - L;
            ie[v] = $e * w, ie[m] = be * y, ie[p] = H, c.push(ie.x, ie.y, ie.z), ie[v] = 0, ie[m] = 0, ie[p] = A > 0 ? 1 : -1, h.push(ie.x, ie.y, ie.z), u.push(Be / R), u.push(1 - ue / D), $ += 1;
          }
        }
        for (let ue = 0; ue < D; ue++)
          for (let be = 0; be < R; be++) {
            const Be = d + be + X * ue, $e = d + be + X * (ue + 1), st = d + (be + 1) + X * (ue + 1), Ze = d + (be + 1) + X * ue;
            l.push(Be, $e, Ze), l.push($e, st, Ze), G += 6;
          }
        o.addGroup(f, G, M), f += G, d += $;
      }
    }
    copy(e) {
      return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
    }
    static fromJSON(e) {
      return new _Ii(e.width, e.height, e.depth, e.widthSegments, e.heightSegments, e.depthSegments);
    }
  };
  function xs(s) {
    const e = {};
    for (const t in s) {
      e[t] = {};
      for (const n in s[t]) {
        const i = s[t][n];
        i && (i.isColor || i.isMatrix3 || i.isMatrix4 || i.isVector2 || i.isVector3 || i.isVector4 || i.isTexture || i.isQuaternion) ? i.isRenderTargetTexture ? (console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."), e[t][n] = null) : e[t][n] = i.clone() : Array.isArray(i) ? e[t][n] = i.slice() : e[t][n] = i;
      }
    }
    return e;
  }
  function Gt(s) {
    const e = {};
    for (let t = 0; t < s.length; t++) {
      const n = xs(s[t]);
      for (const i in n)
        e[i] = n[i];
    }
    return e;
  }
  function _p(s) {
    const e = [];
    for (let t = 0; t < s.length; t++)
      e.push(s[t].clone());
    return e;
  }
  function Eh(s) {
    const e = s.getRenderTarget();
    return e === null ? s.outputColorSpace : e.isXRRenderTarget === true ? e.texture.colorSpace : He.workingColorSpace;
  }
  var yp = { clone: xs, merge: Gt };
  var Mp = `void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`;
  var Sp = `void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;
  var ui = class extends jn {
    constructor(e) {
      super(), this.isShaderMaterial = true, this.type = "ShaderMaterial", this.defines = {}, this.uniforms = {}, this.uniformsGroups = [], this.vertexShader = Mp, this.fragmentShader = Sp, this.linewidth = 1, this.wireframe = false, this.wireframeLinewidth = 1, this.fog = false, this.lights = false, this.clipping = false, this.forceSinglePass = true, this.extensions = { clipCullDistance: false, multiDraw: false }, this.defaultAttributeValues = { color: [1, 1, 1], uv: [0, 0], uv1: [0, 0] }, this.index0AttributeName = void 0, this.uniformsNeedUpdate = false, this.glslVersion = null, e !== void 0 && this.setValues(e);
    }
    copy(e) {
      return super.copy(e), this.fragmentShader = e.fragmentShader, this.vertexShader = e.vertexShader, this.uniforms = xs(e.uniforms), this.uniformsGroups = _p(e.uniformsGroups), this.defines = Object.assign({}, e.defines), this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.fog = e.fog, this.lights = e.lights, this.clipping = e.clipping, this.extensions = Object.assign({}, e.extensions), this.glslVersion = e.glslVersion, this;
    }
    toJSON(e) {
      const t = super.toJSON(e);
      t.glslVersion = this.glslVersion, t.uniforms = {};
      for (const i in this.uniforms) {
        const a = this.uniforms[i].value;
        a && a.isTexture ? t.uniforms[i] = { type: "t", value: a.toJSON(e).uuid } : a && a.isColor ? t.uniforms[i] = { type: "c", value: a.getHex() } : a && a.isVector2 ? t.uniforms[i] = { type: "v2", value: a.toArray() } : a && a.isVector3 ? t.uniforms[i] = { type: "v3", value: a.toArray() } : a && a.isVector4 ? t.uniforms[i] = { type: "v4", value: a.toArray() } : a && a.isMatrix3 ? t.uniforms[i] = { type: "m3", value: a.toArray() } : a && a.isMatrix4 ? t.uniforms[i] = { type: "m4", value: a.toArray() } : t.uniforms[i] = { value: a };
      }
      Object.keys(this.defines).length > 0 && (t.defines = this.defines), t.vertexShader = this.vertexShader, t.fragmentShader = this.fragmentShader, t.lights = this.lights, t.clipping = this.clipping;
      const n = {};
      for (const i in this.extensions)
        this.extensions[i] === true && (n[i] = true);
      return Object.keys(n).length > 0 && (t.extensions = n), t;
    }
  };
  var Th = class extends ot {
    constructor() {
      super(), this.isCamera = true, this.type = "Camera", this.matrixWorldInverse = new Ee(), this.projectionMatrix = new Ee(), this.projectionMatrixInverse = new Ee(), this.coordinateSystem = Ln, this._reversedDepth = false;
    }
    get reversedDepth() {
      return this._reversedDepth;
    }
    copy(e, t) {
      return super.copy(e, t), this.matrixWorldInverse.copy(e.matrixWorldInverse), this.projectionMatrix.copy(e.projectionMatrix), this.projectionMatrixInverse.copy(e.projectionMatrixInverse), this.coordinateSystem = e.coordinateSystem, this;
    }
    getWorldDirection(e) {
      return super.getWorldDirection(e).negate();
    }
    updateMatrixWorld(e) {
      super.updateMatrixWorld(e), this.matrixWorldInverse.copy(this.matrixWorld).invert();
    }
    updateWorldMatrix(e, t) {
      super.updateWorldMatrix(e, t), this.matrixWorldInverse.copy(this.matrixWorld).invert();
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  var ni = new P();
  var Gc = new Ue();
  var Wc = new Ue();
  var Xt = class extends Th {
    constructor(e = 50, t = 1, n = 0.1, i = 2e3) {
      super(), this.isPerspectiveCamera = true, this.type = "PerspectiveCamera", this.fov = e, this.zoom = 1, this.near = n, this.far = i, this.focus = 10, this.aspect = t, this.view = null, this.filmGauge = 35, this.filmOffset = 0, this.updateProjectionMatrix();
    }
    copy(e, t) {
      return super.copy(e, t), this.fov = e.fov, this.zoom = e.zoom, this.near = e.near, this.far = e.far, this.focus = e.focus, this.aspect = e.aspect, this.view = e.view === null ? null : Object.assign({}, e.view), this.filmGauge = e.filmGauge, this.filmOffset = e.filmOffset, this;
    }
    setFocalLength(e) {
      const t = 0.5 * this.getFilmHeight() / e;
      this.fov = vs * 2 * Math.atan(t), this.updateProjectionMatrix();
    }
    getFocalLength() {
      const e = Math.tan(cs * 0.5 * this.fov);
      return 0.5 * this.getFilmHeight() / e;
    }
    getEffectiveFOV() {
      return vs * 2 * Math.atan(Math.tan(cs * 0.5 * this.fov) / this.zoom);
    }
    getFilmWidth() {
      return this.filmGauge * Math.min(this.aspect, 1);
    }
    getFilmHeight() {
      return this.filmGauge / Math.max(this.aspect, 1);
    }
    getViewBounds(e, t, n) {
      ni.set(-1, -1, 0.5).applyMatrix4(this.projectionMatrixInverse), t.set(ni.x, ni.y).multiplyScalar(-e / ni.z), ni.set(1, 1, 0.5).applyMatrix4(this.projectionMatrixInverse), n.set(ni.x, ni.y).multiplyScalar(-e / ni.z);
    }
    getViewSize(e, t) {
      return this.getViewBounds(e, Gc, Wc), t.subVectors(Wc, Gc);
    }
    setViewOffset(e, t, n, i, r, a) {
      this.aspect = e / t, this.view === null && (this.view = { enabled: true, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }), this.view.enabled = true, this.view.fullWidth = e, this.view.fullHeight = t, this.view.offsetX = n, this.view.offsetY = i, this.view.width = r, this.view.height = a, this.updateProjectionMatrix();
    }
    clearViewOffset() {
      this.view !== null && (this.view.enabled = false), this.updateProjectionMatrix();
    }
    updateProjectionMatrix() {
      const e = this.near;
      let t = e * Math.tan(cs * 0.5 * this.fov) / this.zoom, n = 2 * t, i = this.aspect * n, r = -0.5 * i;
      const a = this.view;
      if (this.view !== null && this.view.enabled) {
        const l = a.fullWidth, c = a.fullHeight;
        r += a.offsetX * i / l, t -= a.offsetY * n / c, i *= a.width / l, n *= a.height / c;
      }
      const o = this.filmOffset;
      o !== 0 && (r += e * o / this.getFilmWidth()), this.projectionMatrix.makePerspective(r, r + i, t, t - n, e, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }
    toJSON(e) {
      const t = super.toJSON(e);
      return t.object.fov = this.fov, t.object.zoom = this.zoom, t.object.near = this.near, t.object.far = this.far, t.object.focus = this.focus, t.object.aspect = this.aspect, this.view !== null && (t.object.view = Object.assign({}, this.view)), t.object.filmGauge = this.filmGauge, t.object.filmOffset = this.filmOffset, t;
    }
  };
  var Wi = -90;
  var Xi = 1;
  var bp = class extends ot {
    constructor(e, t, n) {
      super(), this.type = "CubeCamera", this.renderTarget = n, this.coordinateSystem = null, this.activeMipmapLevel = 0;
      const i = new Xt(Wi, Xi, e, t);
      i.layers = this.layers, this.add(i);
      const r = new Xt(Wi, Xi, e, t);
      r.layers = this.layers, this.add(r);
      const a = new Xt(Wi, Xi, e, t);
      a.layers = this.layers, this.add(a);
      const o = new Xt(Wi, Xi, e, t);
      o.layers = this.layers, this.add(o);
      const l = new Xt(Wi, Xi, e, t);
      l.layers = this.layers, this.add(l);
      const c = new Xt(Wi, Xi, e, t);
      c.layers = this.layers, this.add(c);
    }
    updateCoordinateSystem() {
      const e = this.coordinateSystem, t = this.children.concat(), [n, i, r, a, o, l] = t;
      for (const c of t)
        this.remove(c);
      if (e === Ln)
        n.up.set(0, 1, 0), n.lookAt(1, 0, 0), i.up.set(0, 1, 0), i.lookAt(-1, 0, 0), r.up.set(0, 0, -1), r.lookAt(0, 1, 0), a.up.set(0, 0, 1), a.lookAt(0, -1, 0), o.up.set(0, 1, 0), o.lookAt(0, 0, 1), l.up.set(0, 1, 0), l.lookAt(0, 0, -1);
      else if (e === xa)
        n.up.set(0, -1, 0), n.lookAt(-1, 0, 0), i.up.set(0, -1, 0), i.lookAt(1, 0, 0), r.up.set(0, 0, 1), r.lookAt(0, 1, 0), a.up.set(0, 0, -1), a.lookAt(0, -1, 0), o.up.set(0, -1, 0), o.lookAt(0, 0, 1), l.up.set(0, -1, 0), l.lookAt(0, 0, -1);
      else
        throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: " + e);
      for (const c of t)
        this.add(c), c.updateMatrixWorld();
    }
    update(e, t) {
      this.parent === null && this.updateMatrixWorld();
      const { renderTarget: n, activeMipmapLevel: i } = this;
      this.coordinateSystem !== e.coordinateSystem && (this.coordinateSystem = e.coordinateSystem, this.updateCoordinateSystem());
      const [r, a, o, l, c, h] = this.children, u = e.getRenderTarget(), d = e.getActiveCubeFace(), f = e.getActiveMipmapLevel(), g = e.xr.enabled;
      e.xr.enabled = false;
      const v = n.texture.generateMipmaps;
      n.texture.generateMipmaps = false, e.setRenderTarget(n, 0, i), e.render(t, r), e.setRenderTarget(n, 1, i), e.render(t, a), e.setRenderTarget(n, 2, i), e.render(t, o), e.setRenderTarget(n, 3, i), e.render(t, l), e.setRenderTarget(n, 4, i), e.render(t, c), n.texture.generateMipmaps = v, e.setRenderTarget(n, 5, i), e.render(t, h), e.setRenderTarget(u, d, f), e.xr.enabled = g, n.texture.needsPMREMUpdate = true;
    }
  };
  var Ah = class extends Ut {
    constructor(e = [], t = fs, n, i, r, a, o, l, c, h) {
      super(e, t, n, i, r, a, o, l, c, h), this.isCubeTexture = true, this.flipY = false;
    }
    get images() {
      return this.image;
    }
    set images(e) {
      this.image = e;
    }
  };
  var wp = class extends Ai {
    constructor(e = 1, t = {}) {
      super(e, e, t), this.isWebGLCubeRenderTarget = true;
      const n = { width: e, height: e, depth: 1 }, i = [n, n, n, n, n, n];
      this.texture = new Ah(i), this._setTextureOptions(t), this.texture.isRenderTargetTexture = true;
    }
    fromEquirectangularTexture(e, t) {
      this.texture.type = t.type, this.texture.colorSpace = t.colorSpace, this.texture.generateMipmaps = t.generateMipmaps, this.texture.minFilter = t.minFilter, this.texture.magFilter = t.magFilter;
      const n = { uniforms: { tEquirect: { value: null } }, vertexShader: `

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`, fragmentShader: `

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			` }, i = new Ii(5, 5, 5), r = new ui({ name: "CubemapFromEquirect", uniforms: xs(n.uniforms), vertexShader: n.vertexShader, fragmentShader: n.fragmentShader, side: Qt, blending: ai });
      r.uniforms.tEquirect.value = t;
      const a = new At(i, r), o = t.minFilter;
      return t.minFilter === wi && (t.minFilter = In), new bp(1, 10, this).update(e, a), t.minFilter = o, a.geometry.dispose(), a.material.dispose(), this;
    }
    clear(e, t = true, n = true, i = true) {
      const r = e.getRenderTarget();
      for (let a = 0; a < 6; a++)
        e.setRenderTarget(this, a), e.clear(t, n, i);
      e.setRenderTarget(r);
    }
  };
  var zt = class extends ot {
    constructor() {
      super(), this.isGroup = true, this.type = "Group";
    }
  };
  var Ep = { type: "move" };
  var io = class {
    constructor() {
      this._targetRay = null, this._grip = null, this._hand = null;
    }
    getHandSpace() {
      return this._hand === null && (this._hand = new zt(), this._hand.matrixAutoUpdate = false, this._hand.visible = false, this._hand.joints = {}, this._hand.inputState = { pinching: false }), this._hand;
    }
    getTargetRaySpace() {
      return this._targetRay === null && (this._targetRay = new zt(), this._targetRay.matrixAutoUpdate = false, this._targetRay.visible = false, this._targetRay.hasLinearVelocity = false, this._targetRay.linearVelocity = new P(), this._targetRay.hasAngularVelocity = false, this._targetRay.angularVelocity = new P()), this._targetRay;
    }
    getGripSpace() {
      return this._grip === null && (this._grip = new zt(), this._grip.matrixAutoUpdate = false, this._grip.visible = false, this._grip.hasLinearVelocity = false, this._grip.linearVelocity = new P(), this._grip.hasAngularVelocity = false, this._grip.angularVelocity = new P()), this._grip;
    }
    dispatchEvent(e) {
      return this._targetRay !== null && this._targetRay.dispatchEvent(e), this._grip !== null && this._grip.dispatchEvent(e), this._hand !== null && this._hand.dispatchEvent(e), this;
    }
    connect(e) {
      if (e && e.hand) {
        const t = this._hand;
        if (t)
          for (const n of e.hand.values())
            this._getHandJoint(t, n);
      }
      return this.dispatchEvent({ type: "connected", data: e }), this;
    }
    disconnect(e) {
      return this.dispatchEvent({ type: "disconnected", data: e }), this._targetRay !== null && (this._targetRay.visible = false), this._grip !== null && (this._grip.visible = false), this._hand !== null && (this._hand.visible = false), this;
    }
    update(e, t, n) {
      let i = null, r = null, a = null;
      const o = this._targetRay, l = this._grip, c = this._hand;
      if (e && t.session.visibilityState !== "visible-blurred") {
        if (c && e.hand) {
          a = true;
          for (const v of e.hand.values()) {
            const m = t.getJointPose(v, n), p = this._getHandJoint(c, v);
            m !== null && (p.matrix.fromArray(m.transform.matrix), p.matrix.decompose(p.position, p.rotation, p.scale), p.matrixWorldNeedsUpdate = true, p.jointRadius = m.radius), p.visible = m !== null;
          }
          const h = c.joints["index-finger-tip"], u = c.joints["thumb-tip"], d = h.position.distanceTo(u.position), f = 0.02, g = 5e-3;
          c.inputState.pinching && d > f + g ? (c.inputState.pinching = false, this.dispatchEvent({ type: "pinchend", handedness: e.handedness, target: this })) : !c.inputState.pinching && d <= f - g && (c.inputState.pinching = true, this.dispatchEvent({ type: "pinchstart", handedness: e.handedness, target: this }));
        } else
          l !== null && e.gripSpace && (r = t.getPose(e.gripSpace, n), r !== null && (l.matrix.fromArray(r.transform.matrix), l.matrix.decompose(l.position, l.rotation, l.scale), l.matrixWorldNeedsUpdate = true, r.linearVelocity ? (l.hasLinearVelocity = true, l.linearVelocity.copy(r.linearVelocity)) : l.hasLinearVelocity = false, r.angularVelocity ? (l.hasAngularVelocity = true, l.angularVelocity.copy(r.angularVelocity)) : l.hasAngularVelocity = false));
        o !== null && (i = t.getPose(e.targetRaySpace, n), i === null && r !== null && (i = r), i !== null && (o.matrix.fromArray(i.transform.matrix), o.matrix.decompose(o.position, o.rotation, o.scale), o.matrixWorldNeedsUpdate = true, i.linearVelocity ? (o.hasLinearVelocity = true, o.linearVelocity.copy(i.linearVelocity)) : o.hasLinearVelocity = false, i.angularVelocity ? (o.hasAngularVelocity = true, o.angularVelocity.copy(i.angularVelocity)) : o.hasAngularVelocity = false, this.dispatchEvent(Ep)));
      }
      return o !== null && (o.visible = i !== null), l !== null && (l.visible = r !== null), c !== null && (c.visible = a !== null), this;
    }
    _getHandJoint(e, t) {
      if (e.joints[t.jointName] === void 0) {
        const n = new zt();
        n.matrixAutoUpdate = false, n.visible = false, e.joints[t.jointName] = n, e.add(n);
      }
      return e.joints[t.jointName];
    }
  };
  var Tp = class extends ot {
    constructor() {
      super(), this.isScene = true, this.type = "Scene", this.background = null, this.environment = null, this.fog = null, this.backgroundBlurriness = 0, this.backgroundIntensity = 1, this.backgroundRotation = new gt(), this.environmentIntensity = 1, this.environmentRotation = new gt(), this.overrideMaterial = null, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
    }
    copy(e, t) {
      return super.copy(e, t), e.background !== null && (this.background = e.background.clone()), e.environment !== null && (this.environment = e.environment.clone()), e.fog !== null && (this.fog = e.fog.clone()), this.backgroundBlurriness = e.backgroundBlurriness, this.backgroundIntensity = e.backgroundIntensity, this.backgroundRotation.copy(e.backgroundRotation), this.environmentIntensity = e.environmentIntensity, this.environmentRotation.copy(e.environmentRotation), e.overrideMaterial !== null && (this.overrideMaterial = e.overrideMaterial.clone()), this.matrixAutoUpdate = e.matrixAutoUpdate, this;
    }
    toJSON(e) {
      const t = super.toJSON(e);
      return this.fog !== null && (t.object.fog = this.fog.toJSON()), this.backgroundBlurriness > 0 && (t.object.backgroundBlurriness = this.backgroundBlurriness), this.backgroundIntensity !== 1 && (t.object.backgroundIntensity = this.backgroundIntensity), t.object.backgroundRotation = this.backgroundRotation.toArray(), this.environmentIntensity !== 1 && (t.object.environmentIntensity = this.environmentIntensity), t.object.environmentRotation = this.environmentRotation.toArray(), t;
    }
  };
  var Ap = class {
    constructor(e, t) {
      this.isInterleavedBuffer = true, this.array = e, this.stride = t, this.count = e !== void 0 ? e.length / t : 0, this.usage = Ml, this.updateRanges = [], this.version = 0, this.uuid = bn();
    }
    onUploadCallback() {
    }
    set needsUpdate(e) {
      e === true && this.version++;
    }
    setUsage(e) {
      return this.usage = e, this;
    }
    addUpdateRange(e, t) {
      this.updateRanges.push({ start: e, count: t });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    copy(e) {
      return this.array = new e.array.constructor(e.array), this.count = e.count, this.stride = e.stride, this.usage = e.usage, this;
    }
    copyAt(e, t, n) {
      e *= this.stride, n *= t.stride;
      for (let i = 0, r = this.stride; i < r; i++)
        this.array[e + i] = t.array[n + i];
      return this;
    }
    set(e, t = 0) {
      return this.array.set(e, t), this;
    }
    clone(e) {
      e.arrayBuffers === void 0 && (e.arrayBuffers = {}), this.array.buffer._uuid === void 0 && (this.array.buffer._uuid = bn()), e.arrayBuffers[this.array.buffer._uuid] === void 0 && (e.arrayBuffers[this.array.buffer._uuid] = this.array.slice(0).buffer);
      const t = new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]), n = new this.constructor(t, this.stride);
      return n.setUsage(this.usage), n;
    }
    onUpload(e) {
      return this.onUploadCallback = e, this;
    }
    toJSON(e) {
      return e.arrayBuffers === void 0 && (e.arrayBuffers = {}), this.array.buffer._uuid === void 0 && (this.array.buffer._uuid = bn()), e.arrayBuffers[this.array.buffer._uuid] === void 0 && (e.arrayBuffers[this.array.buffer._uuid] = Array.from(new Uint32Array(this.array.buffer))), { uuid: this.uuid, buffer: this.array.buffer._uuid, type: this.array.constructor.name, stride: this.stride };
    }
  };
  var Ht = new P();
  var _a = class __a {
    constructor(e, t, n, i = false) {
      this.isInterleavedBufferAttribute = true, this.name = "", this.data = e, this.itemSize = t, this.offset = n, this.normalized = i;
    }
    get count() {
      return this.data.count;
    }
    get array() {
      return this.data.array;
    }
    set needsUpdate(e) {
      this.data.needsUpdate = e;
    }
    applyMatrix4(e) {
      for (let t = 0, n = this.data.count; t < n; t++)
        Ht.fromBufferAttribute(this, t), Ht.applyMatrix4(e), this.setXYZ(t, Ht.x, Ht.y, Ht.z);
      return this;
    }
    applyNormalMatrix(e) {
      for (let t = 0, n = this.count; t < n; t++)
        Ht.fromBufferAttribute(this, t), Ht.applyNormalMatrix(e), this.setXYZ(t, Ht.x, Ht.y, Ht.z);
      return this;
    }
    transformDirection(e) {
      for (let t = 0, n = this.count; t < n; t++)
        Ht.fromBufferAttribute(this, t), Ht.transformDirection(e), this.setXYZ(t, Ht.x, Ht.y, Ht.z);
      return this;
    }
    getComponent(e, t) {
      let n = this.array[e * this.data.stride + this.offset + t];
      return this.normalized && (n = Mn(n, this.array)), n;
    }
    setComponent(e, t, n) {
      return this.normalized && (n = tt(n, this.array)), this.data.array[e * this.data.stride + this.offset + t] = n, this;
    }
    setX(e, t) {
      return this.normalized && (t = tt(t, this.array)), this.data.array[e * this.data.stride + this.offset] = t, this;
    }
    setY(e, t) {
      return this.normalized && (t = tt(t, this.array)), this.data.array[e * this.data.stride + this.offset + 1] = t, this;
    }
    setZ(e, t) {
      return this.normalized && (t = tt(t, this.array)), this.data.array[e * this.data.stride + this.offset + 2] = t, this;
    }
    setW(e, t) {
      return this.normalized && (t = tt(t, this.array)), this.data.array[e * this.data.stride + this.offset + 3] = t, this;
    }
    getX(e) {
      let t = this.data.array[e * this.data.stride + this.offset];
      return this.normalized && (t = Mn(t, this.array)), t;
    }
    getY(e) {
      let t = this.data.array[e * this.data.stride + this.offset + 1];
      return this.normalized && (t = Mn(t, this.array)), t;
    }
    getZ(e) {
      let t = this.data.array[e * this.data.stride + this.offset + 2];
      return this.normalized && (t = Mn(t, this.array)), t;
    }
    getW(e) {
      let t = this.data.array[e * this.data.stride + this.offset + 3];
      return this.normalized && (t = Mn(t, this.array)), t;
    }
    setXY(e, t, n) {
      return e = e * this.data.stride + this.offset, this.normalized && (t = tt(t, this.array), n = tt(n, this.array)), this.data.array[e + 0] = t, this.data.array[e + 1] = n, this;
    }
    setXYZ(e, t, n, i) {
      return e = e * this.data.stride + this.offset, this.normalized && (t = tt(t, this.array), n = tt(n, this.array), i = tt(i, this.array)), this.data.array[e + 0] = t, this.data.array[e + 1] = n, this.data.array[e + 2] = i, this;
    }
    setXYZW(e, t, n, i, r) {
      return e = e * this.data.stride + this.offset, this.normalized && (t = tt(t, this.array), n = tt(n, this.array), i = tt(i, this.array), r = tt(r, this.array)), this.data.array[e + 0] = t, this.data.array[e + 1] = n, this.data.array[e + 2] = i, this.data.array[e + 3] = r, this;
    }
    clone(e) {
      if (e === void 0) {
        console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");
        const t = [];
        for (let n = 0; n < this.count; n++) {
          const i = n * this.data.stride + this.offset;
          for (let r = 0; r < this.itemSize; r++)
            t.push(this.data.array[i + r]);
        }
        return new kt(new this.array.constructor(t), this.itemSize, this.normalized);
      } else
        return e.interleavedBuffers === void 0 && (e.interleavedBuffers = {}), e.interleavedBuffers[this.data.uuid] === void 0 && (e.interleavedBuffers[this.data.uuid] = this.data.clone(e)), new __a(e.interleavedBuffers[this.data.uuid], this.itemSize, this.offset, this.normalized);
    }
    toJSON(e) {
      if (e === void 0) {
        console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");
        const t = [];
        for (let n = 0; n < this.count; n++) {
          const i = n * this.data.stride + this.offset;
          for (let r = 0; r < this.itemSize; r++)
            t.push(this.data.array[i + r]);
        }
        return { itemSize: this.itemSize, type: this.array.constructor.name, array: t, normalized: this.normalized };
      } else
        return e.interleavedBuffers === void 0 && (e.interleavedBuffers = {}), e.interleavedBuffers[this.data.uuid] === void 0 && (e.interleavedBuffers[this.data.uuid] = this.data.toJSON(e)), { isInterleavedBufferAttribute: true, itemSize: this.itemSize, data: this.data.uuid, offset: this.offset, normalized: this.normalized };
    }
  };
  var ya = class extends jn {
    constructor(e) {
      super(), this.isSpriteMaterial = true, this.type = "SpriteMaterial", this.color = new Te(16777215), this.map = null, this.alphaMap = null, this.rotation = 0, this.sizeAttenuation = true, this.transparent = true, this.fog = true, this.setValues(e);
    }
    copy(e) {
      return super.copy(e), this.color.copy(e.color), this.map = e.map, this.alphaMap = e.alphaMap, this.rotation = e.rotation, this.sizeAttenuation = e.sizeAttenuation, this.fog = e.fog, this;
    }
  };
  var qi;
  var Ns = new P();
  var Yi = new P();
  var Zi = new P();
  var ji = new Ue();
  var Os = new Ue();
  var Ch = new Ee();
  var Vr = new P();
  var Bs = new P();
  var Hr = new P();
  var Xc = new Ue();
  var so = new Ue();
  var qc = new Ue();
  var Sl = class extends ot {
    constructor(e = new ya()) {
      if (super(), this.isSprite = true, this.type = "Sprite", qi === void 0) {
        qi = new Ft();
        const t = new Float32Array([-0.5, -0.5, 0, 0, 0, 0.5, -0.5, 0, 1, 0, 0.5, 0.5, 0, 1, 1, -0.5, 0.5, 0, 0, 1]), n = new Ap(t, 5);
        qi.setIndex([0, 1, 2, 0, 2, 3]), qi.setAttribute("position", new _a(n, 3, 0, false)), qi.setAttribute("uv", new _a(n, 2, 3, false));
      }
      this.geometry = qi, this.material = e, this.center = new Ue(0.5, 0.5), this.count = 1;
    }
    raycast(e, t) {
      e.camera === null && console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'), Yi.setFromMatrixScale(this.matrixWorld), Ch.copy(e.camera.matrixWorld), this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse, this.matrixWorld), Zi.setFromMatrixPosition(this.modelViewMatrix), e.camera.isPerspectiveCamera && this.material.sizeAttenuation === false && Yi.multiplyScalar(-Zi.z);
      const n = this.material.rotation;
      let i, r;
      n !== 0 && (r = Math.cos(n), i = Math.sin(n));
      const a = this.center;
      Gr(Vr.set(-0.5, -0.5, 0), Zi, a, Yi, i, r), Gr(Bs.set(0.5, -0.5, 0), Zi, a, Yi, i, r), Gr(Hr.set(0.5, 0.5, 0), Zi, a, Yi, i, r), Xc.set(0, 0), so.set(1, 0), qc.set(1, 1);
      let o = e.ray.intersectTriangle(Vr, Bs, Hr, false, Ns);
      if (o === null && (Gr(Bs.set(-0.5, 0.5, 0), Zi, a, Yi, i, r), so.set(0, 1), o = e.ray.intersectTriangle(Vr, Hr, Bs, false, Ns), o === null))
        return;
      const l = e.ray.origin.distanceTo(Ns);
      l < e.near || l > e.far || t.push({ distance: l, point: Ns.clone(), uv: sn.getInterpolation(Ns, Vr, Bs, Hr, Xc, so, qc, new Ue()), face: null, object: this });
    }
    copy(e, t) {
      return super.copy(e, t), e.center !== void 0 && this.center.copy(e.center), this.material = e.material, this;
    }
  };
  function Gr(s, e, t, n, i, r) {
    ji.subVectors(s, t).addScalar(0.5).multiply(n), i !== void 0 ? (Os.x = r * ji.x - i * ji.y, Os.y = i * ji.x + r * ji.y) : Os.copy(ji), s.copy(e), s.x += Os.x, s.y += Os.y, s.applyMatrix4(Ch);
  }
  var Yc = new P();
  var Zc = new Ye();
  var jc = new Ye();
  var Cp = new P();
  var $c = new Ee();
  var Wr = new P();
  var ro = new ws();
  var Kc = new Ee();
  var ao = new Pa();
  var Rp = class extends At {
    constructor(e, t) {
      super(e, t), this.isSkinnedMesh = true, this.type = "SkinnedMesh", this.bindMode = Mc, this.bindMatrix = new Ee(), this.bindMatrixInverse = new Ee(), this.boundingBox = null, this.boundingSphere = null;
    }
    computeBoundingBox() {
      const e = this.geometry;
      this.boundingBox === null && (this.boundingBox = new Fn()), this.boundingBox.makeEmpty();
      const t = e.getAttribute("position");
      for (let n = 0; n < t.count; n++)
        this.getVertexPosition(n, Wr), this.boundingBox.expandByPoint(Wr);
    }
    computeBoundingSphere() {
      const e = this.geometry;
      this.boundingSphere === null && (this.boundingSphere = new ws()), this.boundingSphere.makeEmpty();
      const t = e.getAttribute("position");
      for (let n = 0; n < t.count; n++)
        this.getVertexPosition(n, Wr), this.boundingSphere.expandByPoint(Wr);
    }
    copy(e, t) {
      return super.copy(e, t), this.bindMode = e.bindMode, this.bindMatrix.copy(e.bindMatrix), this.bindMatrixInverse.copy(e.bindMatrixInverse), this.skeleton = e.skeleton, e.boundingBox !== null && (this.boundingBox = e.boundingBox.clone()), e.boundingSphere !== null && (this.boundingSphere = e.boundingSphere.clone()), this;
    }
    raycast(e, t) {
      const n = this.material, i = this.matrixWorld;
      n !== void 0 && (this.boundingSphere === null && this.computeBoundingSphere(), ro.copy(this.boundingSphere), ro.applyMatrix4(i), e.ray.intersectsSphere(ro) !== false && (Kc.copy(i).invert(), ao.copy(e.ray).applyMatrix4(Kc), !(this.boundingBox !== null && ao.intersectsBox(this.boundingBox) === false) && this._computeIntersections(e, t, ao)));
    }
    getVertexPosition(e, t) {
      return super.getVertexPosition(e, t), this.applyBoneTransform(e, t), t;
    }
    bind(e, t) {
      this.skeleton = e, t === void 0 && (this.updateMatrixWorld(true), this.skeleton.calculateInverses(), t = this.matrixWorld), this.bindMatrix.copy(t), this.bindMatrixInverse.copy(t).invert();
    }
    pose() {
      this.skeleton.pose();
    }
    normalizeSkinWeights() {
      const e = new Ye(), t = this.geometry.attributes.skinWeight;
      for (let n = 0, i = t.count; n < i; n++) {
        e.fromBufferAttribute(t, n);
        const r = 1 / e.manhattanLength();
        r !== 1 / 0 ? e.multiplyScalar(r) : e.set(1, 0, 0, 0), t.setXYZW(n, e.x, e.y, e.z, e.w);
      }
    }
    updateMatrixWorld(e) {
      super.updateMatrixWorld(e), this.bindMode === Mc ? this.bindMatrixInverse.copy(this.matrixWorld).invert() : this.bindMode === Ef ? this.bindMatrixInverse.copy(this.bindMatrix).invert() : console.warn("THREE.SkinnedMesh: Unrecognized bindMode: " + this.bindMode);
    }
    applyBoneTransform(e, t) {
      const n = this.skeleton, i = this.geometry;
      Zc.fromBufferAttribute(i.attributes.skinIndex, e), jc.fromBufferAttribute(i.attributes.skinWeight, e), Yc.copy(t).applyMatrix4(this.bindMatrix), t.set(0, 0, 0);
      for (let r = 0; r < 4; r++) {
        const a = jc.getComponent(r);
        if (a !== 0) {
          const o = Zc.getComponent(r);
          $c.multiplyMatrices(n.bones[o].matrixWorld, n.boneInverses[o]), t.addScaledVector(Cp.copy(Yc).applyMatrix4($c), a);
        }
      }
      return t.applyMatrix4(this.bindMatrixInverse);
    }
  };
  var bl = class extends ot {
    constructor() {
      super(), this.isBone = true, this.type = "Bone";
    }
  };
  var Rh = class extends Ut {
    constructor(e = null, t = 1, n = 1, i, r, a, o, l, c = Yt, h = Yt, u, d) {
      super(null, a, o, l, c, h, i, r, u, d), this.isDataTexture = true, this.image = { data: e, width: t, height: n }, this.generateMipmaps = false, this.flipY = false, this.unpackAlignment = 1;
    }
  };
  var Qc = new Ee();
  var Pp = new Ee();
  var ql = class _ql {
    constructor(e = [], t = []) {
      this.uuid = bn(), this.bones = e.slice(0), this.boneInverses = t, this.boneMatrices = null, this.boneTexture = null, this.init();
    }
    init() {
      const e = this.bones, t = this.boneInverses;
      if (this.boneMatrices = new Float32Array(e.length * 16), t.length === 0)
        this.calculateInverses();
      else if (e.length !== t.length) {
        console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."), this.boneInverses = [];
        for (let n = 0, i = this.bones.length; n < i; n++)
          this.boneInverses.push(new Ee());
      }
    }
    calculateInverses() {
      this.boneInverses.length = 0;
      for (let e = 0, t = this.bones.length; e < t; e++) {
        const n = new Ee();
        this.bones[e] && n.copy(this.bones[e].matrixWorld).invert(), this.boneInverses.push(n);
      }
    }
    pose() {
      for (let e = 0, t = this.bones.length; e < t; e++) {
        const n = this.bones[e];
        n && n.matrixWorld.copy(this.boneInverses[e]).invert();
      }
      for (let e = 0, t = this.bones.length; e < t; e++) {
        const n = this.bones[e];
        n && (n.parent && n.parent.isBone ? (n.matrix.copy(n.parent.matrixWorld).invert(), n.matrix.multiply(n.matrixWorld)) : n.matrix.copy(n.matrixWorld), n.matrix.decompose(n.position, n.quaternion, n.scale));
      }
    }
    update() {
      const e = this.bones, t = this.boneInverses, n = this.boneMatrices, i = this.boneTexture;
      for (let r = 0, a = e.length; r < a; r++) {
        const o = e[r] ? e[r].matrixWorld : Pp;
        Qc.multiplyMatrices(o, t[r]), Qc.toArray(n, r * 16);
      }
      i !== null && (i.needsUpdate = true);
    }
    clone() {
      return new _ql(this.bones, this.boneInverses);
    }
    computeBoneTexture() {
      let e = Math.sqrt(this.bones.length * 4);
      e = Math.ceil(e / 4) * 4, e = Math.max(e, 4);
      const t = new Float32Array(e * e * 4);
      t.set(this.boneMatrices);
      const n = new Rh(t, e, e, rn, Dn);
      return n.needsUpdate = true, this.boneMatrices = t, this.boneTexture = n, this;
    }
    getBoneByName(e) {
      for (let t = 0, n = this.bones.length; t < n; t++) {
        const i = this.bones[t];
        if (i.name === e)
          return i;
      }
    }
    dispose() {
      this.boneTexture !== null && (this.boneTexture.dispose(), this.boneTexture = null);
    }
    fromJSON(e, t) {
      this.uuid = e.uuid;
      for (let n = 0, i = e.bones.length; n < i; n++) {
        const r = e.bones[n];
        let a = t[r];
        a === void 0 && (console.warn("THREE.Skeleton: No bone found with UUID:", r), a = new bl()), this.bones.push(a), this.boneInverses.push(new Ee().fromArray(e.boneInverses[n]));
      }
      return this.init(), this;
    }
    toJSON() {
      const e = { metadata: { version: 4.7, type: "Skeleton", generator: "Skeleton.toJSON" }, bones: [], boneInverses: [] };
      e.uuid = this.uuid;
      const t = this.bones, n = this.boneInverses;
      for (let i = 0, r = t.length; i < r; i++) {
        const a = t[i];
        e.bones.push(a.uuid);
        const o = n[i];
        e.boneInverses.push(o.toArray());
      }
      return e;
    }
  };
  var oo = new P();
  var Ip = new P();
  var Dp = new Oe();
  var _i = class {
    constructor(e = new P(1, 0, 0), t = 0) {
      this.isPlane = true, this.normal = e, this.constant = t;
    }
    set(e, t) {
      return this.normal.copy(e), this.constant = t, this;
    }
    setComponents(e, t, n, i) {
      return this.normal.set(e, t, n), this.constant = i, this;
    }
    setFromNormalAndCoplanarPoint(e, t) {
      return this.normal.copy(e), this.constant = -t.dot(this.normal), this;
    }
    setFromCoplanarPoints(e, t, n) {
      const i = oo.subVectors(n, t).cross(Ip.subVectors(e, t)).normalize();
      return this.setFromNormalAndCoplanarPoint(i, e), this;
    }
    copy(e) {
      return this.normal.copy(e.normal), this.constant = e.constant, this;
    }
    normalize() {
      const e = 1 / this.normal.length();
      return this.normal.multiplyScalar(e), this.constant *= e, this;
    }
    negate() {
      return this.constant *= -1, this.normal.negate(), this;
    }
    distanceToPoint(e) {
      return this.normal.dot(e) + this.constant;
    }
    distanceToSphere(e) {
      return this.distanceToPoint(e.center) - e.radius;
    }
    projectPoint(e, t) {
      return t.copy(e).addScaledVector(this.normal, -this.distanceToPoint(e));
    }
    intersectLine(e, t) {
      const n = e.delta(oo), i = this.normal.dot(n);
      if (i === 0)
        return this.distanceToPoint(e.start) === 0 ? t.copy(e.start) : null;
      const r = -(e.start.dot(this.normal) + this.constant) / i;
      return r < 0 || r > 1 ? null : t.copy(e.start).addScaledVector(n, r);
    }
    intersectsLine(e) {
      const t = this.distanceToPoint(e.start), n = this.distanceToPoint(e.end);
      return t < 0 && n > 0 || n < 0 && t > 0;
    }
    intersectsBox(e) {
      return e.intersectsPlane(this);
    }
    intersectsSphere(e) {
      return e.intersectsPlane(this);
    }
    coplanarPoint(e) {
      return e.copy(this.normal).multiplyScalar(-this.constant);
    }
    applyMatrix4(e, t) {
      const n = t || Dp.getNormalMatrix(e), i = this.coplanarPoint(oo).applyMatrix4(e), r = this.normal.applyMatrix3(n).normalize();
      return this.constant = -i.dot(r), this;
    }
    translate(e) {
      return this.constant -= e.dot(this.normal), this;
    }
    equals(e) {
      return e.normal.equals(this.normal) && e.constant === this.constant;
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  var gi = new ws();
  var Lp = new Ue(0.5, 0.5);
  var Xr = new P();
  var Yl = class {
    constructor(e = new _i(), t = new _i(), n = new _i(), i = new _i(), r = new _i(), a = new _i()) {
      this.planes = [e, t, n, i, r, a];
    }
    set(e, t, n, i, r, a) {
      const o = this.planes;
      return o[0].copy(e), o[1].copy(t), o[2].copy(n), o[3].copy(i), o[4].copy(r), o[5].copy(a), this;
    }
    copy(e) {
      const t = this.planes;
      for (let n = 0; n < 6; n++)
        t[n].copy(e.planes[n]);
      return this;
    }
    setFromProjectionMatrix(e, t = Ln, n = false) {
      const i = this.planes, r = e.elements, a = r[0], o = r[1], l = r[2], c = r[3], h = r[4], u = r[5], d = r[6], f = r[7], g = r[8], v = r[9], m = r[10], p = r[11], w = r[12], y = r[13], x = r[14], C = r[15];
      if (i[0].setComponents(c - a, f - h, p - g, C - w).normalize(), i[1].setComponents(c + a, f + h, p + g, C + w).normalize(), i[2].setComponents(c + o, f + u, p + v, C + y).normalize(), i[3].setComponents(c - o, f - u, p - v, C - y).normalize(), n)
        i[4].setComponents(l, d, m, x).normalize(), i[5].setComponents(c - l, f - d, p - m, C - x).normalize();
      else if (i[4].setComponents(c - l, f - d, p - m, C - x).normalize(), t === Ln)
        i[5].setComponents(c + l, f + d, p + m, C + x).normalize();
      else if (t === xa)
        i[5].setComponents(l, d, m, x).normalize();
      else
        throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: " + t);
      return this;
    }
    intersectsObject(e) {
      if (e.boundingSphere !== void 0)
        e.boundingSphere === null && e.computeBoundingSphere(), gi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);
      else {
        const t = e.geometry;
        t.boundingSphere === null && t.computeBoundingSphere(), gi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld);
      }
      return this.intersectsSphere(gi);
    }
    intersectsSprite(e) {
      gi.center.set(0, 0, 0);
      const t = Lp.distanceTo(e.center);
      return gi.radius = 0.7071067811865476 + t, gi.applyMatrix4(e.matrixWorld), this.intersectsSphere(gi);
    }
    intersectsSphere(e) {
      const t = this.planes, n = e.center, i = -e.radius;
      for (let r = 0; r < 6; r++)
        if (t[r].distanceToPoint(n) < i)
          return false;
      return true;
    }
    intersectsBox(e) {
      const t = this.planes;
      for (let n = 0; n < 6; n++) {
        const i = t[n];
        if (Xr.x = i.normal.x > 0 ? e.max.x : e.min.x, Xr.y = i.normal.y > 0 ? e.max.y : e.min.y, Xr.z = i.normal.z > 0 ? e.max.z : e.min.z, i.distanceToPoint(Xr) < 0)
          return false;
      }
      return true;
    }
    containsPoint(e) {
      const t = this.planes;
      for (let n = 0; n < 6; n++)
        if (t[n].distanceToPoint(e) < 0)
          return false;
      return true;
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  var ar = class extends jn {
    constructor(e) {
      super(), this.isLineBasicMaterial = true, this.type = "LineBasicMaterial", this.color = new Te(16777215), this.map = null, this.linewidth = 1, this.linecap = "round", this.linejoin = "round", this.fog = true, this.setValues(e);
    }
    copy(e) {
      return super.copy(e), this.color.copy(e.color), this.map = e.map, this.linewidth = e.linewidth, this.linecap = e.linecap, this.linejoin = e.linejoin, this.fog = e.fog, this;
    }
  };
  var Ma = new P();
  var Sa = new P();
  var Jc = new Ee();
  var zs = new Pa();
  var qr = new ws();
  var lo = new P();
  var eu = new P();
  var Zl = class extends ot {
    constructor(e = new Ft(), t = new ar()) {
      super(), this.isLine = true, this.type = "Line", this.geometry = e, this.material = t, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.updateMorphTargets();
    }
    copy(e, t) {
      return super.copy(e, t), this.material = Array.isArray(e.material) ? e.material.slice() : e.material, this.geometry = e.geometry, this;
    }
    computeLineDistances() {
      const e = this.geometry;
      if (e.index === null) {
        const t = e.attributes.position, n = [0];
        for (let i = 1, r = t.count; i < r; i++)
          Ma.fromBufferAttribute(t, i - 1), Sa.fromBufferAttribute(t, i), n[i] = n[i - 1], n[i] += Ma.distanceTo(Sa);
        e.setAttribute("lineDistance", new yt(n, 1));
      } else
        console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
      return this;
    }
    raycast(e, t) {
      const n = this.geometry, i = this.matrixWorld, r = e.params.Line.threshold, a = n.drawRange;
      if (n.boundingSphere === null && n.computeBoundingSphere(), qr.copy(n.boundingSphere), qr.applyMatrix4(i), qr.radius += r, e.ray.intersectsSphere(qr) === false)
        return;
      Jc.copy(i).invert(), zs.copy(e.ray).applyMatrix4(Jc);
      const o = r / ((this.scale.x + this.scale.y + this.scale.z) / 3), l = o * o, c = this.isLineSegments ? 2 : 1, h = n.index, d = n.attributes.position;
      if (h !== null) {
        const f = Math.max(0, a.start), g = Math.min(h.count, a.start + a.count);
        for (let v = f, m = g - 1; v < m; v += c) {
          const p = h.getX(v), w = h.getX(v + 1), y = Yr(this, e, zs, l, p, w, v);
          y && t.push(y);
        }
        if (this.isLineLoop) {
          const v = h.getX(g - 1), m = h.getX(f), p = Yr(this, e, zs, l, v, m, g - 1);
          p && t.push(p);
        }
      } else {
        const f = Math.max(0, a.start), g = Math.min(d.count, a.start + a.count);
        for (let v = f, m = g - 1; v < m; v += c) {
          const p = Yr(this, e, zs, l, v, v + 1, v);
          p && t.push(p);
        }
        if (this.isLineLoop) {
          const v = Yr(this, e, zs, l, g - 1, f, g - 1);
          v && t.push(v);
        }
      }
    }
    updateMorphTargets() {
      const t = this.geometry.morphAttributes, n = Object.keys(t);
      if (n.length > 0) {
        const i = t[n[0]];
        if (i !== void 0) {
          this.morphTargetInfluences = [], this.morphTargetDictionary = {};
          for (let r = 0, a = i.length; r < a; r++) {
            const o = i[r].name || String(r);
            this.morphTargetInfluences.push(0), this.morphTargetDictionary[o] = r;
          }
        }
      }
    }
  };
  function Yr(s, e, t, n, i, r, a) {
    const o = s.geometry.attributes.position;
    if (Ma.fromBufferAttribute(o, i), Sa.fromBufferAttribute(o, r), t.distanceSqToSegment(Ma, Sa, lo, eu) > n)
      return;
    lo.applyMatrix4(s.matrixWorld);
    const c = e.ray.origin.distanceTo(lo);
    if (!(c < e.near || c > e.far))
      return { distance: c, point: eu.clone().applyMatrix4(s.matrixWorld), index: a, face: null, faceIndex: null, barycoord: null, object: s };
  }
  var tu = new P();
  var nu = new P();
  var Up = class extends Zl {
    constructor(e, t) {
      super(e, t), this.isLineSegments = true, this.type = "LineSegments";
    }
    computeLineDistances() {
      const e = this.geometry;
      if (e.index === null) {
        const t = e.attributes.position, n = [];
        for (let i = 0, r = t.count; i < r; i += 2)
          tu.fromBufferAttribute(t, i), nu.fromBufferAttribute(t, i + 1), n[i] = i === 0 ? 0 : n[i - 1], n[i + 1] = n[i] + tu.distanceTo(nu);
        e.setAttribute("lineDistance", new yt(n, 1));
      } else
        console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
      return this;
    }
  };
  var Fp = class extends Ut {
    constructor(e, t, n, i, r, a, o, l, c) {
      super(e, t, n, i, r, a, o, l, c), this.isCanvasTexture = true, this.needsUpdate = true;
    }
  };
  var Ph = class extends Ut {
    constructor(e, t, n = Ti, i, r, a, o = Yt, l = Yt, c, h = nr, u = 1) {
      if (h !== nr && h !== ir)
        throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");
      const d = { width: e, height: t, depth: u };
      super(d, i, r, a, o, l, h, n, c), this.isDepthTexture = true, this.flipY = false, this.generateMipmaps = false, this.compareFunction = null;
    }
    copy(e) {
      return super.copy(e), this.source = new Gl(Object.assign({}, e.image)), this.compareFunction = e.compareFunction, this;
    }
    toJSON(e) {
      const t = super.toJSON(e);
      return this.compareFunction !== null && (t.compareFunction = this.compareFunction), t;
    }
  };
  var Ih = class extends Ut {
    constructor(e = null) {
      super(), this.sourceTexture = e, this.isExternalTexture = true;
    }
    copy(e) {
      return super.copy(e), this.sourceTexture = e.sourceTexture, this;
    }
  };
  var jl = class _jl extends Ft {
    constructor(e = 1, t = 1, n = 4, i = 8, r = 1) {
      super(), this.type = "CapsuleGeometry", this.parameters = { radius: e, height: t, capSegments: n, radialSegments: i, heightSegments: r }, t = Math.max(0, t), n = Math.max(1, Math.floor(n)), i = Math.max(3, Math.floor(i)), r = Math.max(1, Math.floor(r));
      const a = [], o = [], l = [], c = [], h = t / 2, u = Math.PI / 2 * e, d = t, f = 2 * u + d, g = n * 2 + r, v = i + 1, m = new P(), p = new P();
      for (let w = 0; w <= g; w++) {
        let y = 0, x = 0, C = 0, A = 0;
        if (w <= n) {
          const M = w / n, S = M * Math.PI / 2;
          x = -h - e * Math.cos(S), C = e * Math.sin(S), A = -e * Math.cos(S), y = M * u;
        } else if (w <= n + r) {
          const M = (w - n) / r;
          x = -h + M * t, C = e, A = 0, y = u + M * d;
        } else {
          const M = (w - n - r) / n, S = M * Math.PI / 2;
          x = h + e * Math.sin(S), C = e * Math.cos(S), A = e * Math.sin(S), y = u + d + M * u;
        }
        const R = Math.max(0, Math.min(1, y / f));
        let D = 0;
        w === 0 ? D = 0.5 / i : w === g && (D = -0.5 / i);
        for (let M = 0; M <= i; M++) {
          const S = M / i, E = S * Math.PI * 2, L = Math.sin(E), O = Math.cos(E);
          p.x = -C * O, p.y = x, p.z = C * L, o.push(p.x, p.y, p.z), m.set(-C * O, A, C * L), m.normalize(), l.push(m.x, m.y, m.z), c.push(S + D, R);
        }
        if (w > 0) {
          const M = (w - 1) * v;
          for (let S = 0; S < i; S++) {
            const E = M + S, L = M + S + 1, O = w * v + S, H = w * v + S + 1;
            a.push(E, L, O), a.push(L, H, O);
          }
        }
      }
      this.setIndex(a), this.setAttribute("position", new yt(o, 3)), this.setAttribute("normal", new yt(l, 3)), this.setAttribute("uv", new yt(c, 2));
    }
    copy(e) {
      return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
    }
    static fromJSON(e) {
      return new _jl(e.radius, e.height, e.capSegments, e.radialSegments, e.heightSegments);
    }
  };
  var $l = class _$l extends Ft {
    constructor(e = 1, t = 1, n = 1, i = 32, r = 1, a = false, o = 0, l = Math.PI * 2) {
      super(), this.type = "CylinderGeometry", this.parameters = { radiusTop: e, radiusBottom: t, height: n, radialSegments: i, heightSegments: r, openEnded: a, thetaStart: o, thetaLength: l };
      const c = this;
      i = Math.floor(i), r = Math.floor(r);
      const h = [], u = [], d = [], f = [];
      let g = 0;
      const v = [], m = n / 2;
      let p = 0;
      w(), a === false && (e > 0 && y(true), t > 0 && y(false)), this.setIndex(h), this.setAttribute("position", new yt(u, 3)), this.setAttribute("normal", new yt(d, 3)), this.setAttribute("uv", new yt(f, 2));
      function w() {
        const x = new P(), C = new P();
        let A = 0;
        const R = (t - e) / n;
        for (let D = 0; D <= r; D++) {
          const M = [], S = D / r, E = S * (t - e) + e;
          for (let L = 0; L <= i; L++) {
            const O = L / i, H = O * l + o, X = Math.sin(H), W = Math.cos(H);
            C.x = E * X, C.y = -S * n + m, C.z = E * W, u.push(C.x, C.y, C.z), x.set(X, R, W).normalize(), d.push(x.x, x.y, x.z), f.push(O, 1 - S), M.push(g++);
          }
          v.push(M);
        }
        for (let D = 0; D < i; D++)
          for (let M = 0; M < r; M++) {
            const S = v[M][D], E = v[M + 1][D], L = v[M + 1][D + 1], O = v[M][D + 1];
            (e > 0 || M !== 0) && (h.push(S, E, O), A += 3), (t > 0 || M !== r - 1) && (h.push(E, L, O), A += 3);
          }
        c.addGroup(p, A, 0), p += A;
      }
      function y(x) {
        const C = g, A = new Ue(), R = new P();
        let D = 0;
        const M = x === true ? e : t, S = x === true ? 1 : -1;
        for (let L = 1; L <= i; L++)
          u.push(0, m * S, 0), d.push(0, S, 0), f.push(0.5, 0.5), g++;
        const E = g;
        for (let L = 0; L <= i; L++) {
          const H = L / i * l + o, X = Math.cos(H), W = Math.sin(H);
          R.x = M * W, R.y = m * S, R.z = M * X, u.push(R.x, R.y, R.z), d.push(0, S, 0), A.x = X * 0.5 + 0.5, A.y = W * 0.5 * S + 0.5, f.push(A.x, A.y), g++;
        }
        for (let L = 0; L < i; L++) {
          const O = C + L, H = E + L;
          x === true ? h.push(H, H + 1, O) : h.push(H + 1, H, O), D += 3;
        }
        c.addGroup(p, D, x === true ? 1 : 2), p += D;
      }
    }
    copy(e) {
      return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
    }
    static fromJSON(e) {
      return new _$l(e.radiusTop, e.radiusBottom, e.height, e.radialSegments, e.heightSegments, e.openEnded, e.thetaStart, e.thetaLength);
    }
  };
  var Kl = class _Kl extends $l {
    constructor(e = 1, t = 1, n = 32, i = 1, r = false, a = 0, o = Math.PI * 2) {
      super(0, e, t, n, i, r, a, o), this.type = "ConeGeometry", this.parameters = { radius: e, height: t, radialSegments: n, heightSegments: i, openEnded: r, thetaStart: a, thetaLength: o };
    }
    static fromJSON(e) {
      return new _Kl(e.radius, e.height, e.radialSegments, e.heightSegments, e.openEnded, e.thetaStart, e.thetaLength);
    }
  };
  var Zr = new P();
  var jr = new P();
  var co = new P();
  var $r = new sn();
  var Np = class extends Ft {
    constructor(e = null, t = 1) {
      if (super(), this.type = "EdgesGeometry", this.parameters = { geometry: e, thresholdAngle: t }, e !== null) {
        const i = Math.pow(10, 4), r = Math.cos(cs * t), a = e.getIndex(), o = e.getAttribute("position"), l = a ? a.count : o.count, c = [0, 0, 0], h = ["a", "b", "c"], u = new Array(3), d = {}, f = [];
        for (let g = 0; g < l; g += 3) {
          a ? (c[0] = a.getX(g), c[1] = a.getX(g + 1), c[2] = a.getX(g + 2)) : (c[0] = g, c[1] = g + 1, c[2] = g + 2);
          const { a: v, b: m, c: p } = $r;
          if (v.fromBufferAttribute(o, c[0]), m.fromBufferAttribute(o, c[1]), p.fromBufferAttribute(o, c[2]), $r.getNormal(co), u[0] = `${Math.round(v.x * i)},${Math.round(v.y * i)},${Math.round(v.z * i)}`, u[1] = `${Math.round(m.x * i)},${Math.round(m.y * i)},${Math.round(m.z * i)}`, u[2] = `${Math.round(p.x * i)},${Math.round(p.y * i)},${Math.round(p.z * i)}`, !(u[0] === u[1] || u[1] === u[2] || u[2] === u[0]))
            for (let w = 0; w < 3; w++) {
              const y = (w + 1) % 3, x = u[w], C = u[y], A = $r[h[w]], R = $r[h[y]], D = `${x}_${C}`, M = `${C}_${x}`;
              M in d && d[M] ? (co.dot(d[M].normal) <= r && (f.push(A.x, A.y, A.z), f.push(R.x, R.y, R.z)), d[M] = null) : D in d || (d[D] = { index0: c[w], index1: c[y], normal: co.clone() });
            }
        }
        for (const g in d)
          if (d[g]) {
            const { index0: v, index1: m } = d[g];
            Zr.fromBufferAttribute(o, v), jr.fromBufferAttribute(o, m), f.push(Zr.x, Zr.y, Zr.z), f.push(jr.x, jr.y, jr.z);
          }
        this.setAttribute("position", new yt(f, 3));
      }
    }
    copy(e) {
      return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
    }
  };
  var Ql = class {
    constructor() {
      this.type = "Curve", this.arcLengthDivisions = 200, this.needsUpdate = false, this.cacheArcLengths = null;
    }
    getPoint() {
      console.warn("THREE.Curve: .getPoint() not implemented.");
    }
    getPointAt(e, t) {
      const n = this.getUtoTmapping(e);
      return this.getPoint(n, t);
    }
    getPoints(e = 5) {
      const t = [];
      for (let n = 0; n <= e; n++)
        t.push(this.getPoint(n / e));
      return t;
    }
    getSpacedPoints(e = 5) {
      const t = [];
      for (let n = 0; n <= e; n++)
        t.push(this.getPointAt(n / e));
      return t;
    }
    getLength() {
      const e = this.getLengths();
      return e[e.length - 1];
    }
    getLengths(e = this.arcLengthDivisions) {
      if (this.cacheArcLengths && this.cacheArcLengths.length === e + 1 && !this.needsUpdate)
        return this.cacheArcLengths;
      this.needsUpdate = false;
      const t = [];
      let n, i = this.getPoint(0), r = 0;
      t.push(0);
      for (let a = 1; a <= e; a++)
        n = this.getPoint(a / e), r += n.distanceTo(i), t.push(r), i = n;
      return this.cacheArcLengths = t, t;
    }
    updateArcLengths() {
      this.needsUpdate = true, this.getLengths();
    }
    getUtoTmapping(e, t = null) {
      const n = this.getLengths();
      let i = 0;
      const r = n.length;
      let a;
      t ? a = t : a = e * n[r - 1];
      let o = 0, l = r - 1, c;
      for (; o <= l; )
        if (i = Math.floor(o + (l - o) / 2), c = n[i] - a, c < 0)
          o = i + 1;
        else if (c > 0)
          l = i - 1;
        else {
          l = i;
          break;
        }
      if (i = l, n[i] === a)
        return i / (r - 1);
      const h = n[i], d = n[i + 1] - h, f = (a - h) / d;
      return (i + f) / (r - 1);
    }
    getTangent(e, t) {
      let i = e - 1e-4, r = e + 1e-4;
      i < 0 && (i = 0), r > 1 && (r = 1);
      const a = this.getPoint(i), o = this.getPoint(r), l = t || (a.isVector2 ? new Ue() : new P());
      return l.copy(o).sub(a).normalize(), l;
    }
    getTangentAt(e, t) {
      const n = this.getUtoTmapping(e);
      return this.getTangent(n, t);
    }
    computeFrenetFrames(e, t = false) {
      const n = new P(), i = [], r = [], a = [], o = new P(), l = new Ee();
      for (let f = 0; f <= e; f++) {
        const g = f / e;
        i[f] = this.getTangentAt(g, new P());
      }
      r[0] = new P(), a[0] = new P();
      let c = Number.MAX_VALUE;
      const h = Math.abs(i[0].x), u = Math.abs(i[0].y), d = Math.abs(i[0].z);
      h <= c && (c = h, n.set(1, 0, 0)), u <= c && (c = u, n.set(0, 1, 0)), d <= c && n.set(0, 0, 1), o.crossVectors(i[0], n).normalize(), r[0].crossVectors(i[0], o), a[0].crossVectors(i[0], r[0]);
      for (let f = 1; f <= e; f++) {
        if (r[f] = r[f - 1].clone(), a[f] = a[f - 1].clone(), o.crossVectors(i[f - 1], i[f]), o.length() > Number.EPSILON) {
          o.normalize();
          const g = Math.acos(Xe(i[f - 1].dot(i[f]), -1, 1));
          r[f].applyMatrix4(l.makeRotationAxis(o, g));
        }
        a[f].crossVectors(i[f], r[f]);
      }
      if (t === true) {
        let f = Math.acos(Xe(r[0].dot(r[e]), -1, 1));
        f /= e, i[0].dot(o.crossVectors(r[0], r[e])) > 0 && (f = -f);
        for (let g = 1; g <= e; g++)
          r[g].applyMatrix4(l.makeRotationAxis(i[g], f * g)), a[g].crossVectors(i[g], r[g]);
      }
      return { tangents: i, normals: r, binormals: a };
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(e) {
      return this.arcLengthDivisions = e.arcLengthDivisions, this;
    }
    toJSON() {
      const e = { metadata: { version: 4.7, type: "Curve", generator: "Curve.toJSON" } };
      return e.arcLengthDivisions = this.arcLengthDivisions, e.type = this.type, e;
    }
    fromJSON(e) {
      return this.arcLengthDivisions = e.arcLengthDivisions, this;
    }
  };
  function Jl() {
    let s = 0, e = 0, t = 0, n = 0;
    function i(r, a, o, l) {
      s = r, e = o, t = -3 * r + 3 * a - 2 * o - l, n = 2 * r - 2 * a + o + l;
    }
    return { initCatmullRom: function(r, a, o, l, c) {
      i(a, o, c * (o - r), c * (l - a));
    }, initNonuniformCatmullRom: function(r, a, o, l, c, h, u) {
      let d = (a - r) / c - (o - r) / (c + h) + (o - a) / h, f = (o - a) / h - (l - a) / (h + u) + (l - o) / u;
      d *= h, f *= h, i(a, o, d, f);
    }, calc: function(r) {
      const a = r * r, o = a * r;
      return s + e * r + t * a + n * o;
    } };
  }
  var Kr = new P();
  var uo = new Jl();
  var ho = new Jl();
  var fo = new Jl();
  var Dh = class extends Ql {
    constructor(e = [], t = false, n = "centripetal", i = 0.5) {
      super(), this.isCatmullRomCurve3 = true, this.type = "CatmullRomCurve3", this.points = e, this.closed = t, this.curveType = n, this.tension = i;
    }
    getPoint(e, t = new P()) {
      const n = t, i = this.points, r = i.length, a = (r - (this.closed ? 0 : 1)) * e;
      let o = Math.floor(a), l = a - o;
      this.closed ? o += o > 0 ? 0 : (Math.floor(Math.abs(o) / r) + 1) * r : l === 0 && o === r - 1 && (o = r - 2, l = 1);
      let c, h;
      this.closed || o > 0 ? c = i[(o - 1) % r] : (Kr.subVectors(i[0], i[1]).add(i[0]), c = Kr);
      const u = i[o % r], d = i[(o + 1) % r];
      if (this.closed || o + 2 < r ? h = i[(o + 2) % r] : (Kr.subVectors(i[r - 1], i[r - 2]).add(i[r - 1]), h = Kr), this.curveType === "centripetal" || this.curveType === "chordal") {
        const f = this.curveType === "chordal" ? 0.5 : 0.25;
        let g = Math.pow(c.distanceToSquared(u), f), v = Math.pow(u.distanceToSquared(d), f), m = Math.pow(d.distanceToSquared(h), f);
        v < 1e-4 && (v = 1), g < 1e-4 && (g = v), m < 1e-4 && (m = v), uo.initNonuniformCatmullRom(c.x, u.x, d.x, h.x, g, v, m), ho.initNonuniformCatmullRom(c.y, u.y, d.y, h.y, g, v, m), fo.initNonuniformCatmullRom(c.z, u.z, d.z, h.z, g, v, m);
      } else
        this.curveType === "catmullrom" && (uo.initCatmullRom(c.x, u.x, d.x, h.x, this.tension), ho.initCatmullRom(c.y, u.y, d.y, h.y, this.tension), fo.initCatmullRom(c.z, u.z, d.z, h.z, this.tension));
      return n.set(uo.calc(l), ho.calc(l), fo.calc(l)), n;
    }
    copy(e) {
      super.copy(e), this.points = [];
      for (let t = 0, n = e.points.length; t < n; t++) {
        const i = e.points[t];
        this.points.push(i.clone());
      }
      return this.closed = e.closed, this.curveType = e.curveType, this.tension = e.tension, this;
    }
    toJSON() {
      const e = super.toJSON();
      e.points = [];
      for (let t = 0, n = this.points.length; t < n; t++) {
        const i = this.points[t];
        e.points.push(i.toArray());
      }
      return e.closed = this.closed, e.curveType = this.curveType, e.tension = this.tension, e;
    }
    fromJSON(e) {
      super.fromJSON(e), this.points = [];
      for (let t = 0, n = e.points.length; t < n; t++) {
        const i = e.points[t];
        this.points.push(new P().fromArray(i));
      }
      return this.closed = e.closed, this.curveType = e.curveType, this.tension = e.tension, this;
    }
  };
  function Op(s, e, t = 2) {
    const n = e && e.length, i = n ? e[0] * t : s.length;
    let r = Lh(s, 0, i, t, true);
    const a = [];
    if (!r || r.next === r.prev)
      return a;
    let o, l, c;
    if (n && (r = Hp(s, e, r, t)), s.length > 80 * t) {
      o = 1 / 0, l = 1 / 0;
      let h = -1 / 0, u = -1 / 0;
      for (let d = t; d < i; d += t) {
        const f = s[d], g = s[d + 1];
        f < o && (o = f), g < l && (l = g), f > h && (h = f), g > u && (u = g);
      }
      c = Math.max(h - o, u - l), c = c !== 0 ? 32767 / c : 0;
    }
    return or(r, a, t, o, l, c, 0), a;
  }
  function Lh(s, e, t, n, i) {
    let r;
    if (i === Jp(s, e, t, n) > 0)
      for (let a = e; a < t; a += n)
        r = iu(a / n | 0, s[a], s[a + 1], r);
    else
      for (let a = t - n; a >= e; a -= n)
        r = iu(a / n | 0, s[a], s[a + 1], r);
    return r && _s(r, r.next) && (cr(r), r = r.next), r;
  }
  function Ci(s, e) {
    if (!s)
      return s;
    e || (e = s);
    let t = s, n;
    do
      if (n = false, !t.steiner && (_s(t, t.next) || vt(t.prev, t, t.next) === 0)) {
        if (cr(t), t = e = t.prev, t === t.next)
          break;
        n = true;
      } else
        t = t.next;
    while (n || t !== e);
    return e;
  }
  function or(s, e, t, n, i, r, a) {
    if (!s)
      return;
    !a && r && Yp(s, n, i, r);
    let o = s;
    for (; s.prev !== s.next; ) {
      const l = s.prev, c = s.next;
      if (r ? zp(s, n, i, r) : Bp(s)) {
        e.push(l.i, s.i, c.i), cr(s), s = c.next, o = c.next;
        continue;
      }
      if (s = c, s === o) {
        a ? a === 1 ? (s = kp(Ci(s), e), or(s, e, t, n, i, r, 2)) : a === 2 && Vp(s, e, t, n, i, r) : or(Ci(s), e, t, n, i, r, 1);
        break;
      }
    }
  }
  function Bp(s) {
    const e = s.prev, t = s, n = s.next;
    if (vt(e, t, n) >= 0)
      return false;
    const i = e.x, r = t.x, a = n.x, o = e.y, l = t.y, c = n.y, h = Math.min(i, r, a), u = Math.min(o, l, c), d = Math.max(i, r, a), f = Math.max(o, l, c);
    let g = n.next;
    for (; g !== e; ) {
      if (g.x >= h && g.x <= d && g.y >= u && g.y <= f && Gs(i, o, r, l, a, c, g.x, g.y) && vt(g.prev, g, g.next) >= 0)
        return false;
      g = g.next;
    }
    return true;
  }
  function zp(s, e, t, n) {
    const i = s.prev, r = s, a = s.next;
    if (vt(i, r, a) >= 0)
      return false;
    const o = i.x, l = r.x, c = a.x, h = i.y, u = r.y, d = a.y, f = Math.min(o, l, c), g = Math.min(h, u, d), v = Math.max(o, l, c), m = Math.max(h, u, d), p = wl(f, g, e, t, n), w = wl(v, m, e, t, n);
    let y = s.prevZ, x = s.nextZ;
    for (; y && y.z >= p && x && x.z <= w; ) {
      if (y.x >= f && y.x <= v && y.y >= g && y.y <= m && y !== i && y !== a && Gs(o, h, l, u, c, d, y.x, y.y) && vt(y.prev, y, y.next) >= 0 || (y = y.prevZ, x.x >= f && x.x <= v && x.y >= g && x.y <= m && x !== i && x !== a && Gs(o, h, l, u, c, d, x.x, x.y) && vt(x.prev, x, x.next) >= 0))
        return false;
      x = x.nextZ;
    }
    for (; y && y.z >= p; ) {
      if (y.x >= f && y.x <= v && y.y >= g && y.y <= m && y !== i && y !== a && Gs(o, h, l, u, c, d, y.x, y.y) && vt(y.prev, y, y.next) >= 0)
        return false;
      y = y.prevZ;
    }
    for (; x && x.z <= w; ) {
      if (x.x >= f && x.x <= v && x.y >= g && x.y <= m && x !== i && x !== a && Gs(o, h, l, u, c, d, x.x, x.y) && vt(x.prev, x, x.next) >= 0)
        return false;
      x = x.nextZ;
    }
    return true;
  }
  function kp(s, e) {
    let t = s;
    do {
      const n = t.prev, i = t.next.next;
      !_s(n, i) && Fh(n, t, t.next, i) && lr(n, i) && lr(i, n) && (e.push(n.i, t.i, i.i), cr(t), cr(t.next), t = s = i), t = t.next;
    } while (t !== s);
    return Ci(t);
  }
  function Vp(s, e, t, n, i, r) {
    let a = s;
    do {
      let o = a.next.next;
      for (; o !== a.prev; ) {
        if (a.i !== o.i && $p(a, o)) {
          let l = Nh(a, o);
          a = Ci(a, a.next), l = Ci(l, l.next), or(a, e, t, n, i, r, 0), or(l, e, t, n, i, r, 0);
          return;
        }
        o = o.next;
      }
      a = a.next;
    } while (a !== s);
  }
  function Hp(s, e, t, n) {
    const i = [];
    for (let r = 0, a = e.length; r < a; r++) {
      const o = e[r] * n, l = r < a - 1 ? e[r + 1] * n : s.length, c = Lh(s, o, l, n, false);
      c === c.next && (c.steiner = true), i.push(jp(c));
    }
    i.sort(Gp);
    for (let r = 0; r < i.length; r++)
      t = Wp(i[r], t);
    return t;
  }
  function Gp(s, e) {
    let t = s.x - e.x;
    if (t === 0 && (t = s.y - e.y, t === 0)) {
      const n = (s.next.y - s.y) / (s.next.x - s.x), i = (e.next.y - e.y) / (e.next.x - e.x);
      t = n - i;
    }
    return t;
  }
  function Wp(s, e) {
    const t = Xp(s, e);
    if (!t)
      return e;
    const n = Nh(t, s);
    return Ci(n, n.next), Ci(t, t.next);
  }
  function Xp(s, e) {
    let t = e;
    const n = s.x, i = s.y;
    let r = -1 / 0, a;
    if (_s(s, t))
      return t;
    do {
      if (_s(s, t.next))
        return t.next;
      if (i <= t.y && i >= t.next.y && t.next.y !== t.y) {
        const u = t.x + (i - t.y) * (t.next.x - t.x) / (t.next.y - t.y);
        if (u <= n && u > r && (r = u, a = t.x < t.next.x ? t : t.next, u === n))
          return a;
      }
      t = t.next;
    } while (t !== e);
    if (!a)
      return null;
    const o = a, l = a.x, c = a.y;
    let h = 1 / 0;
    t = a;
    do {
      if (n >= t.x && t.x >= l && n !== t.x && Uh(i < c ? n : r, i, l, c, i < c ? r : n, i, t.x, t.y)) {
        const u = Math.abs(i - t.y) / (n - t.x);
        lr(t, s) && (u < h || u === h && (t.x > a.x || t.x === a.x && qp(a, t))) && (a = t, h = u);
      }
      t = t.next;
    } while (t !== o);
    return a;
  }
  function qp(s, e) {
    return vt(s.prev, s, e.prev) < 0 && vt(e.next, s, s.next) < 0;
  }
  function Yp(s, e, t, n) {
    let i = s;
    do
      i.z === 0 && (i.z = wl(i.x, i.y, e, t, n)), i.prevZ = i.prev, i.nextZ = i.next, i = i.next;
    while (i !== s);
    i.prevZ.nextZ = null, i.prevZ = null, Zp(i);
  }
  function Zp(s) {
    let e, t = 1;
    do {
      let n = s, i;
      s = null;
      let r = null;
      for (e = 0; n; ) {
        e++;
        let a = n, o = 0;
        for (let c = 0; c < t && (o++, a = a.nextZ, !!a); c++)
          ;
        let l = t;
        for (; o > 0 || l > 0 && a; )
          o !== 0 && (l === 0 || !a || n.z <= a.z) ? (i = n, n = n.nextZ, o--) : (i = a, a = a.nextZ, l--), r ? r.nextZ = i : s = i, i.prevZ = r, r = i;
        n = a;
      }
      r.nextZ = null, t *= 2;
    } while (e > 1);
    return s;
  }
  function wl(s, e, t, n, i) {
    return s = (s - t) * i | 0, e = (e - n) * i | 0, s = (s | s << 8) & 16711935, s = (s | s << 4) & 252645135, s = (s | s << 2) & 858993459, s = (s | s << 1) & 1431655765, e = (e | e << 8) & 16711935, e = (e | e << 4) & 252645135, e = (e | e << 2) & 858993459, e = (e | e << 1) & 1431655765, s | e << 1;
  }
  function jp(s) {
    let e = s, t = s;
    do
      (e.x < t.x || e.x === t.x && e.y < t.y) && (t = e), e = e.next;
    while (e !== s);
    return t;
  }
  function Uh(s, e, t, n, i, r, a, o) {
    return (i - a) * (e - o) >= (s - a) * (r - o) && (s - a) * (n - o) >= (t - a) * (e - o) && (t - a) * (r - o) >= (i - a) * (n - o);
  }
  function Gs(s, e, t, n, i, r, a, o) {
    return !(s === a && e === o) && Uh(s, e, t, n, i, r, a, o);
  }
  function $p(s, e) {
    return s.next.i !== e.i && s.prev.i !== e.i && !Kp(s, e) && (lr(s, e) && lr(e, s) && Qp(s, e) && (vt(s.prev, s, e.prev) || vt(s, e.prev, e)) || _s(s, e) && vt(s.prev, s, s.next) > 0 && vt(e.prev, e, e.next) > 0);
  }
  function vt(s, e, t) {
    return (e.y - s.y) * (t.x - e.x) - (e.x - s.x) * (t.y - e.y);
  }
  function _s(s, e) {
    return s.x === e.x && s.y === e.y;
  }
  function Fh(s, e, t, n) {
    const i = Jr(vt(s, e, t)), r = Jr(vt(s, e, n)), a = Jr(vt(t, n, s)), o = Jr(vt(t, n, e));
    return !!(i !== r && a !== o || i === 0 && Qr(s, t, e) || r === 0 && Qr(s, n, e) || a === 0 && Qr(t, s, n) || o === 0 && Qr(t, e, n));
  }
  function Qr(s, e, t) {
    return e.x <= Math.max(s.x, t.x) && e.x >= Math.min(s.x, t.x) && e.y <= Math.max(s.y, t.y) && e.y >= Math.min(s.y, t.y);
  }
  function Jr(s) {
    return s > 0 ? 1 : s < 0 ? -1 : 0;
  }
  function Kp(s, e) {
    let t = s;
    do {
      if (t.i !== s.i && t.next.i !== s.i && t.i !== e.i && t.next.i !== e.i && Fh(t, t.next, s, e))
        return true;
      t = t.next;
    } while (t !== s);
    return false;
  }
  function lr(s, e) {
    return vt(s.prev, s, s.next) < 0 ? vt(s, e, s.next) >= 0 && vt(s, s.prev, e) >= 0 : vt(s, e, s.prev) < 0 || vt(s, s.next, e) < 0;
  }
  function Qp(s, e) {
    let t = s, n = false;
    const i = (s.x + e.x) / 2, r = (s.y + e.y) / 2;
    do
      t.y > r != t.next.y > r && t.next.y !== t.y && i < (t.next.x - t.x) * (r - t.y) / (t.next.y - t.y) + t.x && (n = !n), t = t.next;
    while (t !== s);
    return n;
  }
  function Nh(s, e) {
    const t = El(s.i, s.x, s.y), n = El(e.i, e.x, e.y), i = s.next, r = e.prev;
    return s.next = e, e.prev = s, t.next = i, i.prev = t, n.next = t, t.prev = n, r.next = n, n.prev = r, n;
  }
  function iu(s, e, t, n) {
    const i = El(s, e, t);
    return n ? (i.next = n.next, i.prev = n, n.next.prev = i, n.next = i) : (i.prev = i, i.next = i), i;
  }
  function cr(s) {
    s.next.prev = s.prev, s.prev.next = s.next, s.prevZ && (s.prevZ.nextZ = s.nextZ), s.nextZ && (s.nextZ.prevZ = s.prevZ);
  }
  function El(s, e, t) {
    return { i: s, x: e, y: t, prev: null, next: null, z: 0, prevZ: null, nextZ: null, steiner: false };
  }
  function Jp(s, e, t, n) {
    let i = 0;
    for (let r = e, a = t - n; r < t; r += n)
      i += (s[a] - s[r]) * (s[r + 1] + s[a + 1]), a = r;
    return i;
  }
  var em = class {
    static triangulate(e, t, n = 2) {
      return Op(e, t, n);
    }
  };
  var ec = class _ec {
    static area(e) {
      const t = e.length;
      let n = 0;
      for (let i = t - 1, r = 0; r < t; i = r++)
        n += e[i].x * e[r].y - e[r].x * e[i].y;
      return n * 0.5;
    }
    static isClockWise(e) {
      return _ec.area(e) < 0;
    }
    static triangulateShape(e, t) {
      const n = [], i = [], r = [];
      su(e), ru(n, e);
      let a = e.length;
      t.forEach(su);
      for (let l = 0; l < t.length; l++)
        i.push(a), a += t[l].length, ru(n, t[l]);
      const o = em.triangulate(n, i);
      for (let l = 0; l < o.length; l += 3)
        r.push(o.slice(l, l + 3));
      return r;
    }
  };
  function su(s) {
    const e = s.length;
    e > 2 && s[e - 1].equals(s[0]) && s.pop();
  }
  function ru(s, e) {
    for (let t = 0; t < e.length; t++)
      s.push(e[t].x), s.push(e[t].y);
  }
  var ys = class _ys extends Ft {
    constructor(e = 1, t = 1, n = 1, i = 1) {
      super(), this.type = "PlaneGeometry", this.parameters = { width: e, height: t, widthSegments: n, heightSegments: i };
      const r = e / 2, a = t / 2, o = Math.floor(n), l = Math.floor(i), c = o + 1, h = l + 1, u = e / o, d = t / l, f = [], g = [], v = [], m = [];
      for (let p = 0; p < h; p++) {
        const w = p * d - a;
        for (let y = 0; y < c; y++) {
          const x = y * u - r;
          g.push(x, -w, 0), v.push(0, 0, 1), m.push(y / o), m.push(1 - p / l);
        }
      }
      for (let p = 0; p < l; p++)
        for (let w = 0; w < o; w++) {
          const y = w + c * p, x = w + c * (p + 1), C = w + 1 + c * (p + 1), A = w + 1 + c * p;
          f.push(y, x, A), f.push(x, C, A);
        }
      this.setIndex(f), this.setAttribute("position", new yt(g, 3)), this.setAttribute("normal", new yt(v, 3)), this.setAttribute("uv", new yt(m, 2));
    }
    copy(e) {
      return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
    }
    static fromJSON(e) {
      return new _ys(e.width, e.height, e.widthSegments, e.heightSegments);
    }
  };
  var Si = class extends jn {
    constructor(e) {
      super(), this.isMeshStandardMaterial = true, this.type = "MeshStandardMaterial", this.defines = { STANDARD: "" }, this.color = new Te(16777215), this.roughness = 1, this.metalness = 0, this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.emissive = new Te(0), this.emissiveIntensity = 1, this.emissiveMap = null, this.bumpMap = null, this.bumpScale = 1, this.normalMap = null, this.normalMapType = Ra, this.normalScale = new Ue(1, 1), this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.roughnessMap = null, this.metalnessMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new gt(), this.envMapIntensity = 1, this.wireframe = false, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.flatShading = false, this.fog = true, this.setValues(e);
    }
    copy(e) {
      return super.copy(e), this.defines = { STANDARD: "" }, this.color.copy(e.color), this.roughness = e.roughness, this.metalness = e.metalness, this.map = e.map, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.emissive.copy(e.emissive), this.emissiveMap = e.emissiveMap, this.emissiveIntensity = e.emissiveIntensity, this.bumpMap = e.bumpMap, this.bumpScale = e.bumpScale, this.normalMap = e.normalMap, this.normalMapType = e.normalMapType, this.normalScale.copy(e.normalScale), this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this.roughnessMap = e.roughnessMap, this.metalnessMap = e.metalnessMap, this.alphaMap = e.alphaMap, this.envMap = e.envMap, this.envMapRotation.copy(e.envMapRotation), this.envMapIntensity = e.envMapIntensity, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.flatShading = e.flatShading, this.fog = e.fog, this;
    }
  };
  var ea = class extends jn {
    constructor(e) {
      super(), this.isMeshPhongMaterial = true, this.type = "MeshPhongMaterial", this.color = new Te(16777215), this.specular = new Te(1118481), this.shininess = 30, this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.emissive = new Te(0), this.emissiveIntensity = 1, this.emissiveMap = null, this.bumpMap = null, this.bumpScale = 1, this.normalMap = null, this.normalMapType = Ra, this.normalScale = new Ue(1, 1), this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new gt(), this.combine = Aa, this.reflectivity = 1, this.refractionRatio = 0.98, this.wireframe = false, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.flatShading = false, this.fog = true, this.setValues(e);
    }
    copy(e) {
      return super.copy(e), this.color.copy(e.color), this.specular.copy(e.specular), this.shininess = e.shininess, this.map = e.map, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.emissive.copy(e.emissive), this.emissiveMap = e.emissiveMap, this.emissiveIntensity = e.emissiveIntensity, this.bumpMap = e.bumpMap, this.bumpScale = e.bumpScale, this.normalMap = e.normalMap, this.normalMapType = e.normalMapType, this.normalScale.copy(e.normalScale), this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this.specularMap = e.specularMap, this.alphaMap = e.alphaMap, this.envMap = e.envMap, this.envMapRotation.copy(e.envMapRotation), this.combine = e.combine, this.reflectivity = e.reflectivity, this.refractionRatio = e.refractionRatio, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.flatShading = e.flatShading, this.fog = e.fog, this;
    }
  };
  var tm = class extends jn {
    constructor(e) {
      super(), this.isMeshLambertMaterial = true, this.type = "MeshLambertMaterial", this.color = new Te(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.emissive = new Te(0), this.emissiveIntensity = 1, this.emissiveMap = null, this.bumpMap = null, this.bumpScale = 1, this.normalMap = null, this.normalMapType = Ra, this.normalScale = new Ue(1, 1), this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new gt(), this.combine = Aa, this.reflectivity = 1, this.refractionRatio = 0.98, this.wireframe = false, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.flatShading = false, this.fog = true, this.setValues(e);
    }
    copy(e) {
      return super.copy(e), this.color.copy(e.color), this.map = e.map, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.emissive.copy(e.emissive), this.emissiveMap = e.emissiveMap, this.emissiveIntensity = e.emissiveIntensity, this.bumpMap = e.bumpMap, this.bumpScale = e.bumpScale, this.normalMap = e.normalMap, this.normalMapType = e.normalMapType, this.normalScale.copy(e.normalScale), this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this.specularMap = e.specularMap, this.alphaMap = e.alphaMap, this.envMap = e.envMap, this.envMapRotation.copy(e.envMapRotation), this.combine = e.combine, this.reflectivity = e.reflectivity, this.refractionRatio = e.refractionRatio, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.flatShading = e.flatShading, this.fog = e.fog, this;
    }
  };
  var nm = class extends jn {
    constructor(e) {
      super(), this.isMeshDepthMaterial = true, this.type = "MeshDepthMaterial", this.depthPacking = Cf, this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.wireframe = false, this.wireframeLinewidth = 1, this.setValues(e);
    }
    copy(e) {
      return super.copy(e), this.depthPacking = e.depthPacking, this.map = e.map, this.alphaMap = e.alphaMap, this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this;
    }
  };
  var im = class extends jn {
    constructor(e) {
      super(), this.isMeshDistanceMaterial = true, this.type = "MeshDistanceMaterial", this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.setValues(e);
    }
    copy(e) {
      return super.copy(e), this.map = e.map, this.alphaMap = e.alphaMap, this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this;
    }
  };
  function ta(s, e) {
    return !s || s.constructor === e ? s : typeof e.BYTES_PER_ELEMENT == "number" ? new e(s) : Array.prototype.slice.call(s);
  }
  function sm(s) {
    return ArrayBuffer.isView(s) && !(s instanceof DataView);
  }
  function rm(s) {
    function e(i, r) {
      return s[i] - s[r];
    }
    const t = s.length, n = new Array(t);
    for (let i = 0; i !== t; ++i)
      n[i] = i;
    return n.sort(e), n;
  }
  function au(s, e, t) {
    const n = s.length, i = new s.constructor(n);
    for (let r = 0, a = 0; a !== n; ++r) {
      const o = t[r] * e;
      for (let l = 0; l !== e; ++l)
        i[a++] = s[o + l];
    }
    return i;
  }
  function Oh(s, e, t, n) {
    let i = 1, r = s[0];
    for (; r !== void 0 && r[n] === void 0; )
      r = s[i++];
    if (r === void 0)
      return;
    let a = r[n];
    if (a !== void 0)
      if (Array.isArray(a))
        do
          a = r[n], a !== void 0 && (e.push(r.time), t.push(...a)), r = s[i++];
        while (r !== void 0);
      else if (a.toArray !== void 0)
        do
          a = r[n], a !== void 0 && (e.push(r.time), a.toArray(t, t.length)), r = s[i++];
        while (r !== void 0);
      else
        do
          a = r[n], a !== void 0 && (e.push(r.time), t.push(a)), r = s[i++];
        while (r !== void 0);
  }
  var Ia = class {
    constructor(e, t, n, i) {
      this.parameterPositions = e, this._cachedIndex = 0, this.resultBuffer = i !== void 0 ? i : new t.constructor(n), this.sampleValues = t, this.valueSize = n, this.settings = null, this.DefaultSettings_ = {};
    }
    evaluate(e) {
      const t = this.parameterPositions;
      let n = this._cachedIndex, i = t[n], r = t[n - 1];
      n: {
        e: {
          let a;
          t: {
            i: if (!(e < i)) {
              for (let o = n + 2; ; ) {
                if (i === void 0) {
                  if (e < r)
                    break i;
                  return n = t.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
                }
                if (n === o)
                  break;
                if (r = i, i = t[++n], e < i)
                  break e;
              }
              a = t.length;
              break t;
            }
            if (!(e >= r)) {
              const o = t[1];
              e < o && (n = 2, r = o);
              for (let l = n - 2; ; ) {
                if (r === void 0)
                  return this._cachedIndex = 0, this.copySampleValue_(0);
                if (n === l)
                  break;
                if (i = r, r = t[--n - 1], e >= r)
                  break e;
              }
              a = n, n = 0;
              break t;
            }
            break n;
          }
          for (; n < a; ) {
            const o = n + a >>> 1;
            e < t[o] ? a = o : n = o + 1;
          }
          if (i = t[n], r = t[n - 1], r === void 0)
            return this._cachedIndex = 0, this.copySampleValue_(0);
          if (i === void 0)
            return n = t.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
        }
        this._cachedIndex = n, this.intervalChanged_(n, r, i);
      }
      return this.interpolate_(n, r, e, i);
    }
    getSettings_() {
      return this.settings || this.DefaultSettings_;
    }
    copySampleValue_(e) {
      const t = this.resultBuffer, n = this.sampleValues, i = this.valueSize, r = e * i;
      for (let a = 0; a !== i; ++a)
        t[a] = n[r + a];
      return t;
    }
    interpolate_() {
      throw new Error("call to abstract method");
    }
    intervalChanged_() {
    }
  };
  var am = class extends Ia {
    constructor(e, t, n, i) {
      super(e, t, n, i), this._weightPrev = -0, this._offsetPrev = -0, this._weightNext = -0, this._offsetNext = -0, this.DefaultSettings_ = { endingStart: Sc, endingEnd: Sc };
    }
    intervalChanged_(e, t, n) {
      const i = this.parameterPositions;
      let r = e - 2, a = e + 1, o = i[r], l = i[a];
      if (o === void 0)
        switch (this.getSettings_().endingStart) {
          case bc:
            r = e, o = 2 * t - n;
            break;
          case wc:
            r = i.length - 2, o = t + i[r] - i[r + 1];
            break;
          default:
            r = e, o = n;
        }
      if (l === void 0)
        switch (this.getSettings_().endingEnd) {
          case bc:
            a = e, l = 2 * n - t;
            break;
          case wc:
            a = 1, l = n + i[1] - i[0];
            break;
          default:
            a = e - 1, l = t;
        }
      const c = (n - t) * 0.5, h = this.valueSize;
      this._weightPrev = c / (t - o), this._weightNext = c / (l - n), this._offsetPrev = r * h, this._offsetNext = a * h;
    }
    interpolate_(e, t, n, i) {
      const r = this.resultBuffer, a = this.sampleValues, o = this.valueSize, l = e * o, c = l - o, h = this._offsetPrev, u = this._offsetNext, d = this._weightPrev, f = this._weightNext, g = (n - t) / (i - t), v = g * g, m = v * g, p = -d * m + 2 * d * v - d * g, w = (1 + d) * m + (-1.5 - 2 * d) * v + (-0.5 + d) * g + 1, y = (-1 - f) * m + (1.5 + f) * v + 0.5 * g, x = f * m - f * v;
      for (let C = 0; C !== o; ++C)
        r[C] = p * a[h + C] + w * a[c + C] + y * a[l + C] + x * a[u + C];
      return r;
    }
  };
  var om = class extends Ia {
    constructor(e, t, n, i) {
      super(e, t, n, i);
    }
    interpolate_(e, t, n, i) {
      const r = this.resultBuffer, a = this.sampleValues, o = this.valueSize, l = e * o, c = l - o, h = (n - t) / (i - t), u = 1 - h;
      for (let d = 0; d !== o; ++d)
        r[d] = a[c + d] * u + a[l + d] * h;
      return r;
    }
  };
  var lm = class extends Ia {
    constructor(e, t, n, i) {
      super(e, t, n, i);
    }
    interpolate_(e) {
      return this.copySampleValue_(e - 1);
    }
  };
  var wn = class {
    constructor(e, t, n, i) {
      if (e === void 0)
        throw new Error("THREE.KeyframeTrack: track name is undefined");
      if (t === void 0 || t.length === 0)
        throw new Error("THREE.KeyframeTrack: no keyframes in track named " + e);
      this.name = e, this.times = ta(t, this.TimeBufferType), this.values = ta(n, this.ValueBufferType), this.setInterpolation(i || this.DefaultInterpolation);
    }
    static toJSON(e) {
      const t = e.constructor;
      let n;
      if (t.toJSON !== this.toJSON)
        n = t.toJSON(e);
      else {
        n = { name: e.name, times: ta(e.times, Array), values: ta(e.values, Array) };
        const i = e.getInterpolation();
        i !== e.DefaultInterpolation && (n.interpolation = i);
      }
      return n.type = e.ValueTypeName, n;
    }
    InterpolantFactoryMethodDiscrete(e) {
      return new lm(this.times, this.values, this.getValueSize(), e);
    }
    InterpolantFactoryMethodLinear(e) {
      return new om(this.times, this.values, this.getValueSize(), e);
    }
    InterpolantFactoryMethodSmooth(e) {
      return new am(this.times, this.values, this.getValueSize(), e);
    }
    setInterpolation(e) {
      let t;
      switch (e) {
        case ga:
          t = this.InterpolantFactoryMethodDiscrete;
          break;
        case yl:
          t = this.InterpolantFactoryMethodLinear;
          break;
        case Na:
          t = this.InterpolantFactoryMethodSmooth;
          break;
      }
      if (t === void 0) {
        const n = "unsupported interpolation for " + this.ValueTypeName + " keyframe track named " + this.name;
        if (this.createInterpolant === void 0)
          if (e !== this.DefaultInterpolation)
            this.setInterpolation(this.DefaultInterpolation);
          else
            throw new Error(n);
        return console.warn("THREE.KeyframeTrack:", n), this;
      }
      return this.createInterpolant = t, this;
    }
    getInterpolation() {
      switch (this.createInterpolant) {
        case this.InterpolantFactoryMethodDiscrete:
          return ga;
        case this.InterpolantFactoryMethodLinear:
          return yl;
        case this.InterpolantFactoryMethodSmooth:
          return Na;
      }
    }
    getValueSize() {
      return this.values.length / this.times.length;
    }
    shift(e) {
      if (e !== 0) {
        const t = this.times;
        for (let n = 0, i = t.length; n !== i; ++n)
          t[n] += e;
      }
      return this;
    }
    scale(e) {
      if (e !== 1) {
        const t = this.times;
        for (let n = 0, i = t.length; n !== i; ++n)
          t[n] *= e;
      }
      return this;
    }
    trim(e, t) {
      const n = this.times, i = n.length;
      let r = 0, a = i - 1;
      for (; r !== i && n[r] < e; )
        ++r;
      for (; a !== -1 && n[a] > t; )
        --a;
      if (++a, r !== 0 || a !== i) {
        r >= a && (a = Math.max(a, 1), r = a - 1);
        const o = this.getValueSize();
        this.times = n.slice(r, a), this.values = this.values.slice(r * o, a * o);
      }
      return this;
    }
    validate() {
      let e = true;
      const t = this.getValueSize();
      t - Math.floor(t) !== 0 && (console.error("THREE.KeyframeTrack: Invalid value size in track.", this), e = false);
      const n = this.times, i = this.values, r = n.length;
      r === 0 && (console.error("THREE.KeyframeTrack: Track is empty.", this), e = false);
      let a = null;
      for (let o = 0; o !== r; o++) {
        const l = n[o];
        if (typeof l == "number" && isNaN(l)) {
          console.error("THREE.KeyframeTrack: Time is not a valid number.", this, o, l), e = false;
          break;
        }
        if (a !== null && a > l) {
          console.error("THREE.KeyframeTrack: Out of order keys.", this, o, l, a), e = false;
          break;
        }
        a = l;
      }
      if (i !== void 0 && sm(i))
        for (let o = 0, l = i.length; o !== l; ++o) {
          const c = i[o];
          if (isNaN(c)) {
            console.error("THREE.KeyframeTrack: Value is not a valid number.", this, o, c), e = false;
            break;
          }
        }
      return e;
    }
    optimize() {
      const e = this.times.slice(), t = this.values.slice(), n = this.getValueSize(), i = this.getInterpolation() === Na, r = e.length - 1;
      let a = 1;
      for (let o = 1; o < r; ++o) {
        let l = false;
        const c = e[o], h = e[o + 1];
        if (c !== h && (o !== 1 || c !== e[0]))
          if (i)
            l = true;
          else {
            const u = o * n, d = u - n, f = u + n;
            for (let g = 0; g !== n; ++g) {
              const v = t[u + g];
              if (v !== t[d + g] || v !== t[f + g]) {
                l = true;
                break;
              }
            }
          }
        if (l) {
          if (o !== a) {
            e[a] = e[o];
            const u = o * n, d = a * n;
            for (let f = 0; f !== n; ++f)
              t[d + f] = t[u + f];
          }
          ++a;
        }
      }
      if (r > 0) {
        e[a] = e[r];
        for (let o = r * n, l = a * n, c = 0; c !== n; ++c)
          t[l + c] = t[o + c];
        ++a;
      }
      return a !== e.length ? (this.times = e.slice(0, a), this.values = t.slice(0, a * n)) : (this.times = e, this.values = t), this;
    }
    clone() {
      const e = this.times.slice(), t = this.values.slice(), n = this.constructor, i = new n(this.name, e, t);
      return i.createInterpolant = this.createInterpolant, i;
    }
  };
  wn.prototype.ValueTypeName = "";
  wn.prototype.TimeBufferType = Float32Array;
  wn.prototype.ValueBufferType = Float32Array;
  wn.prototype.DefaultInterpolation = yl;
  var Es = class extends wn {
    constructor(e, t, n) {
      super(e, t, n);
    }
  };
  Es.prototype.ValueTypeName = "bool";
  Es.prototype.ValueBufferType = Array;
  Es.prototype.DefaultInterpolation = ga;
  Es.prototype.InterpolantFactoryMethodLinear = void 0;
  Es.prototype.InterpolantFactoryMethodSmooth = void 0;
  var Bh = class extends wn {
    constructor(e, t, n, i) {
      super(e, t, n, i);
    }
  };
  Bh.prototype.ValueTypeName = "color";
  var ur = class extends wn {
    constructor(e, t, n, i) {
      super(e, t, n, i);
    }
  };
  ur.prototype.ValueTypeName = "number";
  var cm = class extends Ia {
    constructor(e, t, n, i) {
      super(e, t, n, i);
    }
    interpolate_(e, t, n, i) {
      const r = this.resultBuffer, a = this.sampleValues, o = this.valueSize, l = (n - t) / (i - t);
      let c = e * o;
      for (let h = c + o; c !== h; c += 4)
        Tt.slerpFlat(r, 0, a, c - o, a, c, l);
      return r;
    }
  };
  var Ms = class extends wn {
    constructor(e, t, n, i) {
      super(e, t, n, i);
    }
    InterpolantFactoryMethodLinear(e) {
      return new cm(this.times, this.values, this.getValueSize(), e);
    }
  };
  Ms.prototype.ValueTypeName = "quaternion";
  Ms.prototype.InterpolantFactoryMethodSmooth = void 0;
  var Ts = class extends wn {
    constructor(e, t, n) {
      super(e, t, n);
    }
  };
  Ts.prototype.ValueTypeName = "string";
  Ts.prototype.ValueBufferType = Array;
  Ts.prototype.DefaultInterpolation = ga;
  Ts.prototype.InterpolantFactoryMethodLinear = void 0;
  Ts.prototype.InterpolantFactoryMethodSmooth = void 0;
  var hr = class extends wn {
    constructor(e, t, n, i) {
      super(e, t, n, i);
    }
  };
  hr.prototype.ValueTypeName = "vector";
  var um = class {
    constructor(e = "", t = -1, n = [], i = Af) {
      this.name = e, this.tracks = n, this.duration = t, this.blendMode = i, this.uuid = bn(), this.userData = {}, this.duration < 0 && this.resetDuration();
    }
    static parse(e) {
      const t = [], n = e.tracks, i = 1 / (e.fps || 1);
      for (let a = 0, o = n.length; a !== o; ++a)
        t.push(dm(n[a]).scale(i));
      const r = new this(e.name, e.duration, t, e.blendMode);
      return r.uuid = e.uuid, r.userData = JSON.parse(e.userData || "{}"), r;
    }
    static toJSON(e) {
      const t = [], n = e.tracks, i = { name: e.name, duration: e.duration, tracks: t, uuid: e.uuid, blendMode: e.blendMode, userData: JSON.stringify(e.userData) };
      for (let r = 0, a = n.length; r !== a; ++r)
        t.push(wn.toJSON(n[r]));
      return i;
    }
    static CreateFromMorphTargetSequence(e, t, n, i) {
      const r = t.length, a = [];
      for (let o = 0; o < r; o++) {
        let l = [], c = [];
        l.push((o + r - 1) % r, o, (o + 1) % r), c.push(0, 1, 0);
        const h = rm(l);
        l = au(l, 1, h), c = au(c, 1, h), !i && l[0] === 0 && (l.push(r), c.push(c[0])), a.push(new ur(".morphTargetInfluences[" + t[o].name + "]", l, c).scale(1 / n));
      }
      return new this(e, -1, a);
    }
    static findByName(e, t) {
      let n = e;
      if (!Array.isArray(e)) {
        const i = e;
        n = i.geometry && i.geometry.animations || i.animations;
      }
      for (let i = 0; i < n.length; i++)
        if (n[i].name === t)
          return n[i];
      return null;
    }
    static CreateClipsFromMorphTargetSequences(e, t, n) {
      const i = {}, r = /^([\w-]*?)([\d]+)$/;
      for (let o = 0, l = e.length; o < l; o++) {
        const c = e[o], h = c.name.match(r);
        if (h && h.length > 1) {
          const u = h[1];
          let d = i[u];
          d || (i[u] = d = []), d.push(c);
        }
      }
      const a = [];
      for (const o in i)
        a.push(this.CreateFromMorphTargetSequence(o, i[o], t, n));
      return a;
    }
    static parseAnimation(e, t) {
      if (console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"), !e)
        return console.error("THREE.AnimationClip: No animation in JSONLoader data."), null;
      const n = function(u, d, f, g, v) {
        if (f.length !== 0) {
          const m = [], p = [];
          Oh(f, m, p, g), m.length !== 0 && v.push(new u(d, m, p));
        }
      }, i = [], r = e.name || "default", a = e.fps || 30, o = e.blendMode;
      let l = e.length || -1;
      const c = e.hierarchy || [];
      for (let u = 0; u < c.length; u++) {
        const d = c[u].keys;
        if (!(!d || d.length === 0))
          if (d[0].morphTargets) {
            const f = {};
            let g;
            for (g = 0; g < d.length; g++)
              if (d[g].morphTargets)
                for (let v = 0; v < d[g].morphTargets.length; v++)
                  f[d[g].morphTargets[v]] = -1;
            for (const v in f) {
              const m = [], p = [];
              for (let w = 0; w !== d[g].morphTargets.length; ++w) {
                const y = d[g];
                m.push(y.time), p.push(y.morphTarget === v ? 1 : 0);
              }
              i.push(new ur(".morphTargetInfluence[" + v + "]", m, p));
            }
            l = f.length * a;
          } else {
            const f = ".bones[" + t[u].name + "]";
            n(hr, f + ".position", d, "pos", i), n(Ms, f + ".quaternion", d, "rot", i), n(hr, f + ".scale", d, "scl", i);
          }
      }
      return i.length === 0 ? null : new this(r, l, i, o);
    }
    resetDuration() {
      const e = this.tracks;
      let t = 0;
      for (let n = 0, i = e.length; n !== i; ++n) {
        const r = this.tracks[n];
        t = Math.max(t, r.times[r.times.length - 1]);
      }
      return this.duration = t, this;
    }
    trim() {
      for (let e = 0; e < this.tracks.length; e++)
        this.tracks[e].trim(0, this.duration);
      return this;
    }
    validate() {
      let e = true;
      for (let t = 0; t < this.tracks.length; t++)
        e = e && this.tracks[t].validate();
      return e;
    }
    optimize() {
      for (let e = 0; e < this.tracks.length; e++)
        this.tracks[e].optimize();
      return this;
    }
    clone() {
      const e = [];
      for (let n = 0; n < this.tracks.length; n++)
        e.push(this.tracks[n].clone());
      const t = new this.constructor(this.name, this.duration, e, this.blendMode);
      return t.userData = JSON.parse(JSON.stringify(this.userData)), t;
    }
    toJSON() {
      return this.constructor.toJSON(this);
    }
  };
  function hm(s) {
    switch (s.toLowerCase()) {
      case "scalar":
      case "double":
      case "float":
      case "number":
      case "integer":
        return ur;
      case "vector":
      case "vector2":
      case "vector3":
      case "vector4":
        return hr;
      case "color":
        return Bh;
      case "quaternion":
        return Ms;
      case "bool":
      case "boolean":
        return Es;
      case "string":
        return Ts;
    }
    throw new Error("THREE.KeyframeTrack: Unsupported typeName: " + s);
  }
  function dm(s) {
    if (s.type === void 0)
      throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");
    const e = hm(s.type);
    if (s.times === void 0) {
      const t = [], n = [];
      Oh(s.keys, t, n, "value"), s.times = t, s.values = n;
    }
    return e.parse !== void 0 ? e.parse(s) : new e(s.name, s.times, s.values, s.interpolation);
  }
  var js = { enabled: false, files: {}, add: function(s, e) {
    this.enabled !== false && (this.files[s] = e);
  }, get: function(s) {
    if (this.enabled !== false)
      return this.files[s];
  }, remove: function(s) {
    delete this.files[s];
  }, clear: function() {
    this.files = {};
  } };
  var zh = class {
    constructor(e, t, n) {
      const i = this;
      let r = false, a = 0, o = 0, l;
      const c = [];
      this.onStart = void 0, this.onLoad = e, this.onProgress = t, this.onError = n, this.abortController = new AbortController(), this.itemStart = function(h) {
        o++, r === false && i.onStart !== void 0 && i.onStart(h, a, o), r = true;
      }, this.itemEnd = function(h) {
        a++, i.onProgress !== void 0 && i.onProgress(h, a, o), a === o && (r = false, i.onLoad !== void 0 && i.onLoad());
      }, this.itemError = function(h) {
        i.onError !== void 0 && i.onError(h);
      }, this.resolveURL = function(h) {
        return l ? l(h) : h;
      }, this.setURLModifier = function(h) {
        return l = h, this;
      }, this.addHandler = function(h, u) {
        return c.push(h, u), this;
      }, this.removeHandler = function(h) {
        const u = c.indexOf(h);
        return u !== -1 && c.splice(u, 2), this;
      }, this.getHandler = function(h) {
        for (let u = 0, d = c.length; u < d; u += 2) {
          const f = c[u], g = c[u + 1];
          if (f.global && (f.lastIndex = 0), f.test(h))
            return g;
        }
        return null;
      }, this.abort = function() {
        return this.abortController.abort(), this.abortController = new AbortController(), this;
      };
    }
  };
  var fm = new zh();
  var Ri = class {
    constructor(e) {
      this.manager = e !== void 0 ? e : fm, this.crossOrigin = "anonymous", this.withCredentials = false, this.path = "", this.resourcePath = "", this.requestHeader = {};
    }
    load() {
    }
    loadAsync(e, t) {
      const n = this;
      return new Promise(function(i, r) {
        n.load(e, i, t, r);
      });
    }
    parse() {
    }
    setCrossOrigin(e) {
      return this.crossOrigin = e, this;
    }
    setWithCredentials(e) {
      return this.withCredentials = e, this;
    }
    setPath(e) {
      return this.path = e, this;
    }
    setResourcePath(e) {
      return this.resourcePath = e, this;
    }
    setRequestHeader(e) {
      return this.requestHeader = e, this;
    }
    abort() {
      return this;
    }
  };
  Ri.DEFAULT_MATERIAL_NAME = "__DEFAULT";
  var Gn = {};
  var pm = class extends Error {
    constructor(e, t) {
      super(e), this.response = t;
    }
  };
  var mm = class extends Ri {
    constructor(e) {
      super(e), this.mimeType = "", this.responseType = "", this._abortController = new AbortController();
    }
    load(e, t, n, i) {
      e === void 0 && (e = ""), this.path !== void 0 && (e = this.path + e), e = this.manager.resolveURL(e);
      const r = js.get(`file:${e}`);
      if (r !== void 0)
        return this.manager.itemStart(e), setTimeout(() => {
          t && t(r), this.manager.itemEnd(e);
        }, 0), r;
      if (Gn[e] !== void 0) {
        Gn[e].push({ onLoad: t, onProgress: n, onError: i });
        return;
      }
      Gn[e] = [], Gn[e].push({ onLoad: t, onProgress: n, onError: i });
      const a = new Request(e, { headers: new Headers(this.requestHeader), credentials: this.withCredentials ? "include" : "same-origin", signal: typeof AbortSignal.any == "function" ? AbortSignal.any([this._abortController.signal, this.manager.abortController.signal]) : this._abortController.signal }), o = this.mimeType, l = this.responseType;
      fetch(a).then((c) => {
        if (c.status === 200 || c.status === 0) {
          if (c.status === 0 && console.warn("THREE.FileLoader: HTTP Status 0 received."), typeof ReadableStream > "u" || c.body === void 0 || c.body.getReader === void 0)
            return c;
          const h = Gn[e], u = c.body.getReader(), d = c.headers.get("X-File-Size") || c.headers.get("Content-Length"), f = d ? parseInt(d) : 0, g = f !== 0;
          let v = 0;
          const m = new ReadableStream({ start(p) {
            w();
            function w() {
              u.read().then(({ done: y, value: x }) => {
                if (y)
                  p.close();
                else {
                  v += x.byteLength;
                  const C = new ProgressEvent("progress", { lengthComputable: g, loaded: v, total: f });
                  for (let A = 0, R = h.length; A < R; A++) {
                    const D = h[A];
                    D.onProgress && D.onProgress(C);
                  }
                  p.enqueue(x), w();
                }
              }, (y) => {
                p.error(y);
              });
            }
          } });
          return new Response(m);
        } else
          throw new pm(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`, c);
      }).then((c) => {
        switch (l) {
          case "arraybuffer":
            return c.arrayBuffer();
          case "blob":
            return c.blob();
          case "document":
            return c.text().then((h) => new DOMParser().parseFromString(h, o));
          case "json":
            return c.json();
          default:
            if (o === "")
              return c.text();
            {
              const u = /charset="?([^;"\s]*)"?/i.exec(o), d = u && u[1] ? u[1].toLowerCase() : void 0, f = new TextDecoder(d);
              return c.arrayBuffer().then((g) => f.decode(g));
            }
        }
      }).then((c) => {
        js.add(`file:${e}`, c);
        const h = Gn[e];
        delete Gn[e];
        for (let u = 0, d = h.length; u < d; u++) {
          const f = h[u];
          f.onLoad && f.onLoad(c);
        }
      }).catch((c) => {
        const h = Gn[e];
        if (h === void 0)
          throw this.manager.itemError(e), c;
        delete Gn[e];
        for (let u = 0, d = h.length; u < d; u++) {
          const f = h[u];
          f.onError && f.onError(c);
        }
        this.manager.itemError(e);
      }).finally(() => {
        this.manager.itemEnd(e);
      }), this.manager.itemStart(e);
    }
    setResponseType(e) {
      return this.responseType = e, this;
    }
    setMimeType(e) {
      return this.mimeType = e, this;
    }
    abort() {
      return this._abortController.abort(), this._abortController = new AbortController(), this;
    }
  };
  var $i = /* @__PURE__ */ new WeakMap();
  var gm = class extends Ri {
    constructor(e) {
      super(e);
    }
    load(e, t, n, i) {
      this.path !== void 0 && (e = this.path + e), e = this.manager.resolveURL(e);
      const r = this, a = js.get(`image:${e}`);
      if (a !== void 0) {
        if (a.complete === true)
          r.manager.itemStart(e), setTimeout(function() {
            t && t(a), r.manager.itemEnd(e);
          }, 0);
        else {
          let u = $i.get(a);
          u === void 0 && (u = [], $i.set(a, u)), u.push({ onLoad: t, onError: i });
        }
        return a;
      }
      const o = sr("img");
      function l() {
        h(), t && t(this);
        const u = $i.get(this) || [];
        for (let d = 0; d < u.length; d++) {
          const f = u[d];
          f.onLoad && f.onLoad(this);
        }
        $i.delete(this), r.manager.itemEnd(e);
      }
      function c(u) {
        h(), i && i(u), js.remove(`image:${e}`);
        const d = $i.get(this) || [];
        for (let f = 0; f < d.length; f++) {
          const g = d[f];
          g.onError && g.onError(u);
        }
        $i.delete(this), r.manager.itemError(e), r.manager.itemEnd(e);
      }
      function h() {
        o.removeEventListener("load", l, false), o.removeEventListener("error", c, false);
      }
      return o.addEventListener("load", l, false), o.addEventListener("error", c, false), e.slice(0, 5) !== "data:" && this.crossOrigin !== void 0 && (o.crossOrigin = this.crossOrigin), js.add(`image:${e}`, o), r.manager.itemStart(e), o.src = e, o;
    }
  };
  var kh = class extends Ri {
    constructor(e) {
      super(e);
    }
    load(e, t, n, i) {
      const r = new Ut(), a = new gm(this.manager);
      return a.setCrossOrigin(this.crossOrigin), a.setPath(this.path), a.load(e, function(o) {
        r.image = o, r.needsUpdate = true, t !== void 0 && t(r);
      }, n, i), r;
    }
  };
  var mr = class extends ot {
    constructor(e, t = 1) {
      super(), this.isLight = true, this.type = "Light", this.color = new Te(e), this.intensity = t;
    }
    dispose() {
    }
    copy(e, t) {
      return super.copy(e, t), this.color.copy(e.color), this.intensity = e.intensity, this;
    }
    toJSON(e) {
      const t = super.toJSON(e);
      return t.object.color = this.color.getHex(), t.object.intensity = this.intensity, this.groundColor !== void 0 && (t.object.groundColor = this.groundColor.getHex()), this.distance !== void 0 && (t.object.distance = this.distance), this.angle !== void 0 && (t.object.angle = this.angle), this.decay !== void 0 && (t.object.decay = this.decay), this.penumbra !== void 0 && (t.object.penumbra = this.penumbra), this.shadow !== void 0 && (t.object.shadow = this.shadow.toJSON()), this.target !== void 0 && (t.object.target = this.target.uuid), t;
    }
  };
  var vm = class extends mr {
    constructor(e, t, n) {
      super(e, n), this.isHemisphereLight = true, this.type = "HemisphereLight", this.position.copy(ot.DEFAULT_UP), this.updateMatrix(), this.groundColor = new Te(t);
    }
    copy(e, t) {
      return super.copy(e, t), this.groundColor.copy(e.groundColor), this;
    }
  };
  var po = new Ee();
  var ou = new P();
  var lu = new P();
  var tc = class {
    constructor(e) {
      this.camera = e, this.intensity = 1, this.bias = 0, this.normalBias = 0, this.radius = 1, this.blurSamples = 8, this.mapSize = new Ue(512, 512), this.mapType = Nn, this.map = null, this.mapPass = null, this.matrix = new Ee(), this.autoUpdate = true, this.needsUpdate = false, this._frustum = new Yl(), this._frameExtents = new Ue(1, 1), this._viewportCount = 1, this._viewports = [new Ye(0, 0, 1, 1)];
    }
    getViewportCount() {
      return this._viewportCount;
    }
    getFrustum() {
      return this._frustum;
    }
    updateMatrices(e) {
      const t = this.camera, n = this.matrix;
      ou.setFromMatrixPosition(e.matrixWorld), t.position.copy(ou), lu.setFromMatrixPosition(e.target.matrixWorld), t.lookAt(lu), t.updateMatrixWorld(), po.multiplyMatrices(t.projectionMatrix, t.matrixWorldInverse), this._frustum.setFromProjectionMatrix(po, t.coordinateSystem, t.reversedDepth), t.reversedDepth ? n.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 1, 0, 0, 0, 0, 1) : n.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1), n.multiply(po);
    }
    getViewport(e) {
      return this._viewports[e];
    }
    getFrameExtents() {
      return this._frameExtents;
    }
    dispose() {
      this.map && this.map.dispose(), this.mapPass && this.mapPass.dispose();
    }
    copy(e) {
      return this.camera = e.camera.clone(), this.intensity = e.intensity, this.bias = e.bias, this.radius = e.radius, this.autoUpdate = e.autoUpdate, this.needsUpdate = e.needsUpdate, this.normalBias = e.normalBias, this.blurSamples = e.blurSamples, this.mapSize.copy(e.mapSize), this;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    toJSON() {
      const e = {};
      return this.intensity !== 1 && (e.intensity = this.intensity), this.bias !== 0 && (e.bias = this.bias), this.normalBias !== 0 && (e.normalBias = this.normalBias), this.radius !== 1 && (e.radius = this.radius), (this.mapSize.x !== 512 || this.mapSize.y !== 512) && (e.mapSize = this.mapSize.toArray()), e.camera = this.camera.toJSON(false).object, delete e.camera.matrix, e;
    }
  };
  var xm = class extends tc {
    constructor() {
      super(new Xt(50, 1, 0.5, 500)), this.isSpotLightShadow = true, this.focus = 1, this.aspect = 1;
    }
    updateMatrices(e) {
      const t = this.camera, n = vs * 2 * e.angle * this.focus, i = this.mapSize.width / this.mapSize.height * this.aspect, r = e.distance || t.far;
      (n !== t.fov || i !== t.aspect || r !== t.far) && (t.fov = n, t.aspect = i, t.far = r, t.updateProjectionMatrix()), super.updateMatrices(e);
    }
    copy(e) {
      return super.copy(e), this.focus = e.focus, this;
    }
  };
  var _m = class extends mr {
    constructor(e, t, n = 0, i = Math.PI / 3, r = 0, a = 2) {
      super(e, t), this.isSpotLight = true, this.type = "SpotLight", this.position.copy(ot.DEFAULT_UP), this.updateMatrix(), this.target = new ot(), this.distance = n, this.angle = i, this.penumbra = r, this.decay = a, this.map = null, this.shadow = new xm();
    }
    get power() {
      return this.intensity * Math.PI;
    }
    set power(e) {
      this.intensity = e / Math.PI;
    }
    dispose() {
      this.shadow.dispose();
    }
    copy(e, t) {
      return super.copy(e, t), this.distance = e.distance, this.angle = e.angle, this.penumbra = e.penumbra, this.decay = e.decay, this.target = e.target.clone(), this.shadow = e.shadow.clone(), this;
    }
  };
  var cu = new Ee();
  var ks = new P();
  var mo = new P();
  var ym = class extends tc {
    constructor() {
      super(new Xt(90, 1, 0.5, 500)), this.isPointLightShadow = true, this._frameExtents = new Ue(4, 2), this._viewportCount = 6, this._viewports = [new Ye(2, 1, 1, 1), new Ye(0, 1, 1, 1), new Ye(3, 1, 1, 1), new Ye(1, 1, 1, 1), new Ye(3, 0, 1, 1), new Ye(1, 0, 1, 1)], this._cubeDirections = [new P(1, 0, 0), new P(-1, 0, 0), new P(0, 0, 1), new P(0, 0, -1), new P(0, 1, 0), new P(0, -1, 0)], this._cubeUps = [new P(0, 1, 0), new P(0, 1, 0), new P(0, 1, 0), new P(0, 1, 0), new P(0, 0, 1), new P(0, 0, -1)];
    }
    updateMatrices(e, t = 0) {
      const n = this.camera, i = this.matrix, r = e.distance || n.far;
      r !== n.far && (n.far = r, n.updateProjectionMatrix()), ks.setFromMatrixPosition(e.matrixWorld), n.position.copy(ks), mo.copy(n.position), mo.add(this._cubeDirections[t]), n.up.copy(this._cubeUps[t]), n.lookAt(mo), n.updateMatrixWorld(), i.makeTranslation(-ks.x, -ks.y, -ks.z), cu.multiplyMatrices(n.projectionMatrix, n.matrixWorldInverse), this._frustum.setFromProjectionMatrix(cu, n.coordinateSystem, n.reversedDepth);
    }
  };
  var uu = class extends mr {
    constructor(e, t, n = 0, i = 2) {
      super(e, t), this.isPointLight = true, this.type = "PointLight", this.distance = n, this.decay = i, this.shadow = new ym();
    }
    get power() {
      return this.intensity * 4 * Math.PI;
    }
    set power(e) {
      this.intensity = e / (4 * Math.PI);
    }
    dispose() {
      this.shadow.dispose();
    }
    copy(e, t) {
      return super.copy(e, t), this.distance = e.distance, this.decay = e.decay, this.shadow = e.shadow.clone(), this;
    }
  };
  var Vh = class extends Th {
    constructor(e = -1, t = 1, n = 1, i = -1, r = 0.1, a = 2e3) {
      super(), this.isOrthographicCamera = true, this.type = "OrthographicCamera", this.zoom = 1, this.view = null, this.left = e, this.right = t, this.top = n, this.bottom = i, this.near = r, this.far = a, this.updateProjectionMatrix();
    }
    copy(e, t) {
      return super.copy(e, t), this.left = e.left, this.right = e.right, this.top = e.top, this.bottom = e.bottom, this.near = e.near, this.far = e.far, this.zoom = e.zoom, this.view = e.view === null ? null : Object.assign({}, e.view), this;
    }
    setViewOffset(e, t, n, i, r, a) {
      this.view === null && (this.view = { enabled: true, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }), this.view.enabled = true, this.view.fullWidth = e, this.view.fullHeight = t, this.view.offsetX = n, this.view.offsetY = i, this.view.width = r, this.view.height = a, this.updateProjectionMatrix();
    }
    clearViewOffset() {
      this.view !== null && (this.view.enabled = false), this.updateProjectionMatrix();
    }
    updateProjectionMatrix() {
      const e = (this.right - this.left) / (2 * this.zoom), t = (this.top - this.bottom) / (2 * this.zoom), n = (this.right + this.left) / 2, i = (this.top + this.bottom) / 2;
      let r = n - e, a = n + e, o = i + t, l = i - t;
      if (this.view !== null && this.view.enabled) {
        const c = (this.right - this.left) / this.view.fullWidth / this.zoom, h = (this.top - this.bottom) / this.view.fullHeight / this.zoom;
        r += c * this.view.offsetX, a = r + c * this.view.width, o -= h * this.view.offsetY, l = o - h * this.view.height;
      }
      this.projectionMatrix.makeOrthographic(r, a, o, l, this.near, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }
    toJSON(e) {
      const t = super.toJSON(e);
      return t.object.zoom = this.zoom, t.object.left = this.left, t.object.right = this.right, t.object.top = this.top, t.object.bottom = this.bottom, t.object.near = this.near, t.object.far = this.far, this.view !== null && (t.object.view = Object.assign({}, this.view)), t;
    }
  };
  var Mm = class extends tc {
    constructor() {
      super(new Vh(-5, 5, 5, -5, 0.5, 500)), this.isDirectionalLightShadow = true;
    }
  };
  var Hh = class extends mr {
    constructor(e, t) {
      super(e, t), this.isDirectionalLight = true, this.type = "DirectionalLight", this.position.copy(ot.DEFAULT_UP), this.updateMatrix(), this.target = new ot(), this.shadow = new Mm();
    }
    dispose() {
      this.shadow.dispose();
    }
    copy(e) {
      return super.copy(e), this.target = e.target.clone(), this.shadow = e.shadow.clone(), this;
    }
  };
  var Sm = class extends mr {
    constructor(e, t) {
      super(e, t), this.isAmbientLight = true, this.type = "AmbientLight";
    }
  };
  var bm = class {
    static extractUrlBase(e) {
      const t = e.lastIndexOf("/");
      return t === -1 ? "./" : e.slice(0, t + 1);
    }
    static resolveURL(e, t) {
      return typeof e != "string" || e === "" ? "" : (/^https?:\/\//i.test(t) && /^\//.test(e) && (t = t.replace(/(^https?:\/\/[^\/]+).*/i, "$1")), /^(https?:)?\/\//i.test(e) || /^data:.*,.*$/i.test(e) || /^blob:.*$/i.test(e) ? e : t + e);
    }
  };
  var wm = class extends Xt {
    constructor(e = []) {
      super(), this.isArrayCamera = true, this.isMultiViewCamera = false, this.cameras = e;
    }
  };
  var nc = "\\[\\]\\.:\\/";
  var Em = new RegExp("[" + nc + "]", "g");
  var ic = "[^" + nc + "]";
  var Tm = "[^" + nc.replace("\\.", "") + "]";
  var Am = /((?:WC+[\/:])*)/.source.replace("WC", ic);
  var Cm = /(WCOD+)?/.source.replace("WCOD", Tm);
  var Rm = /(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC", ic);
  var Pm = /\.(WC+)(?:\[(.+)\])?/.source.replace("WC", ic);
  var Im = new RegExp("^" + Am + Cm + Rm + Pm + "$");
  var Dm = ["material", "materials", "bones", "map"];
  var Lm = class {
    constructor(e, t, n) {
      const i = n || Qe.parseTrackName(t);
      this._targetGroup = e, this._bindings = e.subscribe_(t, i);
    }
    getValue(e, t) {
      this.bind();
      const n = this._targetGroup.nCachedObjects_, i = this._bindings[n];
      i !== void 0 && i.getValue(e, t);
    }
    setValue(e, t) {
      const n = this._bindings;
      for (let i = this._targetGroup.nCachedObjects_, r = n.length; i !== r; ++i)
        n[i].setValue(e, t);
    }
    bind() {
      const e = this._bindings;
      for (let t = this._targetGroup.nCachedObjects_, n = e.length; t !== n; ++t)
        e[t].bind();
    }
    unbind() {
      const e = this._bindings;
      for (let t = this._targetGroup.nCachedObjects_, n = e.length; t !== n; ++t)
        e[t].unbind();
    }
  };
  var Qe = class _Qe {
    constructor(e, t, n) {
      this.path = t, this.parsedPath = n || _Qe.parseTrackName(t), this.node = _Qe.findNode(e, this.parsedPath.nodeName), this.rootNode = e, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
    }
    static create(e, t, n) {
      return e && e.isAnimationObjectGroup ? new _Qe.Composite(e, t, n) : new _Qe(e, t, n);
    }
    static sanitizeNodeName(e) {
      return e.replace(/\s/g, "_").replace(Em, "");
    }
    static parseTrackName(e) {
      const t = Im.exec(e);
      if (t === null)
        throw new Error("PropertyBinding: Cannot parse trackName: " + e);
      const n = { nodeName: t[2], objectName: t[3], objectIndex: t[4], propertyName: t[5], propertyIndex: t[6] }, i = n.nodeName && n.nodeName.lastIndexOf(".");
      if (i !== void 0 && i !== -1) {
        const r = n.nodeName.substring(i + 1);
        Dm.indexOf(r) !== -1 && (n.nodeName = n.nodeName.substring(0, i), n.objectName = r);
      }
      if (n.propertyName === null || n.propertyName.length === 0)
        throw new Error("PropertyBinding: can not parse propertyName from trackName: " + e);
      return n;
    }
    static findNode(e, t) {
      if (t === void 0 || t === "" || t === "." || t === -1 || t === e.name || t === e.uuid)
        return e;
      if (e.skeleton) {
        const n = e.skeleton.getBoneByName(t);
        if (n !== void 0)
          return n;
      }
      if (e.children) {
        const n = function(r) {
          for (let a = 0; a < r.length; a++) {
            const o = r[a];
            if (o.name === t || o.uuid === t)
              return o;
            const l = n(o.children);
            if (l)
              return l;
          }
          return null;
        }, i = n(e.children);
        if (i)
          return i;
      }
      return null;
    }
    _getValue_unavailable() {
    }
    _setValue_unavailable() {
    }
    _getValue_direct(e, t) {
      e[t] = this.targetObject[this.propertyName];
    }
    _getValue_array(e, t) {
      const n = this.resolvedProperty;
      for (let i = 0, r = n.length; i !== r; ++i)
        e[t++] = n[i];
    }
    _getValue_arrayElement(e, t) {
      e[t] = this.resolvedProperty[this.propertyIndex];
    }
    _getValue_toArray(e, t) {
      this.resolvedProperty.toArray(e, t);
    }
    _setValue_direct(e, t) {
      this.targetObject[this.propertyName] = e[t];
    }
    _setValue_direct_setNeedsUpdate(e, t) {
      this.targetObject[this.propertyName] = e[t], this.targetObject.needsUpdate = true;
    }
    _setValue_direct_setMatrixWorldNeedsUpdate(e, t) {
      this.targetObject[this.propertyName] = e[t], this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _setValue_array(e, t) {
      const n = this.resolvedProperty;
      for (let i = 0, r = n.length; i !== r; ++i)
        n[i] = e[t++];
    }
    _setValue_array_setNeedsUpdate(e, t) {
      const n = this.resolvedProperty;
      for (let i = 0, r = n.length; i !== r; ++i)
        n[i] = e[t++];
      this.targetObject.needsUpdate = true;
    }
    _setValue_array_setMatrixWorldNeedsUpdate(e, t) {
      const n = this.resolvedProperty;
      for (let i = 0, r = n.length; i !== r; ++i)
        n[i] = e[t++];
      this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _setValue_arrayElement(e, t) {
      this.resolvedProperty[this.propertyIndex] = e[t];
    }
    _setValue_arrayElement_setNeedsUpdate(e, t) {
      this.resolvedProperty[this.propertyIndex] = e[t], this.targetObject.needsUpdate = true;
    }
    _setValue_arrayElement_setMatrixWorldNeedsUpdate(e, t) {
      this.resolvedProperty[this.propertyIndex] = e[t], this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _setValue_fromArray(e, t) {
      this.resolvedProperty.fromArray(e, t);
    }
    _setValue_fromArray_setNeedsUpdate(e, t) {
      this.resolvedProperty.fromArray(e, t), this.targetObject.needsUpdate = true;
    }
    _setValue_fromArray_setMatrixWorldNeedsUpdate(e, t) {
      this.resolvedProperty.fromArray(e, t), this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _getValue_unbound(e, t) {
      this.bind(), this.getValue(e, t);
    }
    _setValue_unbound(e, t) {
      this.bind(), this.setValue(e, t);
    }
    bind() {
      let e = this.node;
      const t = this.parsedPath, n = t.objectName, i = t.propertyName;
      let r = t.propertyIndex;
      if (e || (e = _Qe.findNode(this.rootNode, t.nodeName), this.node = e), this.getValue = this._getValue_unavailable, this.setValue = this._setValue_unavailable, !e) {
        console.warn("THREE.PropertyBinding: No target node found for track: " + this.path + ".");
        return;
      }
      if (n) {
        let c = t.objectIndex;
        switch (n) {
          case "materials":
            if (!e.material) {
              console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.", this);
              return;
            }
            if (!e.material.materials) {
              console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.", this);
              return;
            }
            e = e.material.materials;
            break;
          case "bones":
            if (!e.skeleton) {
              console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.", this);
              return;
            }
            e = e.skeleton.bones;
            for (let h = 0; h < e.length; h++)
              if (e[h].name === c) {
                c = h;
                break;
              }
            break;
          case "map":
            if ("map" in e) {
              e = e.map;
              break;
            }
            if (!e.material) {
              console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.", this);
              return;
            }
            if (!e.material.map) {
              console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.", this);
              return;
            }
            e = e.material.map;
            break;
          default:
            if (e[n] === void 0) {
              console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.", this);
              return;
            }
            e = e[n];
        }
        if (c !== void 0) {
          if (e[c] === void 0) {
            console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.", this, e);
            return;
          }
          e = e[c];
        }
      }
      const a = e[i];
      if (a === void 0) {
        const c = t.nodeName;
        console.error("THREE.PropertyBinding: Trying to update property for track: " + c + "." + i + " but it wasn't found.", e);
        return;
      }
      let o = this.Versioning.None;
      this.targetObject = e, e.isMaterial === true ? o = this.Versioning.NeedsUpdate : e.isObject3D === true && (o = this.Versioning.MatrixWorldNeedsUpdate);
      let l = this.BindingType.Direct;
      if (r !== void 0) {
        if (i === "morphTargetInfluences") {
          if (!e.geometry) {
            console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.", this);
            return;
          }
          if (!e.geometry.morphAttributes) {
            console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.", this);
            return;
          }
          e.morphTargetDictionary[r] !== void 0 && (r = e.morphTargetDictionary[r]);
        }
        l = this.BindingType.ArrayElement, this.resolvedProperty = a, this.propertyIndex = r;
      } else
        a.fromArray !== void 0 && a.toArray !== void 0 ? (l = this.BindingType.HasFromToArray, this.resolvedProperty = a) : Array.isArray(a) ? (l = this.BindingType.EntireArray, this.resolvedProperty = a) : this.propertyName = i;
      this.getValue = this.GetterByBindingType[l], this.setValue = this.SetterByBindingTypeAndVersioning[l][o];
    }
    unbind() {
      this.node = null, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
    }
  };
  Qe.Composite = Lm;
  Qe.prototype.BindingType = { Direct: 0, EntireArray: 1, ArrayElement: 2, HasFromToArray: 3 };
  Qe.prototype.Versioning = { None: 0, NeedsUpdate: 1, MatrixWorldNeedsUpdate: 2 };
  Qe.prototype.GetterByBindingType = [Qe.prototype._getValue_direct, Qe.prototype._getValue_array, Qe.prototype._getValue_arrayElement, Qe.prototype._getValue_toArray];
  Qe.prototype.SetterByBindingTypeAndVersioning = [[Qe.prototype._setValue_direct, Qe.prototype._setValue_direct_setNeedsUpdate, Qe.prototype._setValue_direct_setMatrixWorldNeedsUpdate], [Qe.prototype._setValue_array, Qe.prototype._setValue_array_setNeedsUpdate, Qe.prototype._setValue_array_setMatrixWorldNeedsUpdate], [Qe.prototype._setValue_arrayElement, Qe.prototype._setValue_arrayElement_setNeedsUpdate, Qe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate], [Qe.prototype._setValue_fromArray, Qe.prototype._setValue_fromArray_setNeedsUpdate, Qe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];
  var hu = new Ee();
  var Um = class {
    constructor(e, t, n = 0, i = 1 / 0) {
      this.ray = new Pa(e, t), this.near = n, this.far = i, this.camera = null, this.layers = new Wl(), this.params = { Mesh: {}, Line: { threshold: 1 }, LOD: {}, Points: { threshold: 1 }, Sprite: {} };
    }
    set(e, t) {
      this.ray.set(e, t);
    }
    setFromCamera(e, t) {
      t.isPerspectiveCamera ? (this.ray.origin.setFromMatrixPosition(t.matrixWorld), this.ray.direction.set(e.x, e.y, 0.5).unproject(t).sub(this.ray.origin).normalize(), this.camera = t) : t.isOrthographicCamera ? (this.ray.origin.set(e.x, e.y, (t.near + t.far) / (t.near - t.far)).unproject(t), this.ray.direction.set(0, 0, -1).transformDirection(t.matrixWorld), this.camera = t) : console.error("THREE.Raycaster: Unsupported camera type: " + t.type);
    }
    setFromXRController(e) {
      return hu.identity().extractRotation(e.matrixWorld), this.ray.origin.setFromMatrixPosition(e.matrixWorld), this.ray.direction.set(0, 0, -1).applyMatrix4(hu), this;
    }
    intersectObject(e, t = true, n = []) {
      return Tl(e, this, n, t), n.sort(du), n;
    }
    intersectObjects(e, t = true, n = []) {
      for (let i = 0, r = e.length; i < r; i++)
        Tl(e[i], this, n, t);
      return n.sort(du), n;
    }
  };
  function du(s, e) {
    return s.distance - e.distance;
  }
  function Tl(s, e, t, n) {
    let i = true;
    if (s.layers.test(e.layers) && s.raycast(e, t) === false && (i = false), i === true && n === true) {
      const r = s.children;
      for (let a = 0, o = r.length; a < o; a++)
        Tl(r[a], e, t, true);
    }
  }
  function fu(s, e, t, n) {
    const i = Fm(n);
    switch (t) {
      case gh:
        return s * e;
      case xh:
        return s * e / i.components * i.byteLength;
      case zl:
        return s * e / i.components * i.byteLength;
      case _h:
        return s * e * 2 / i.components * i.byteLength;
      case kl:
        return s * e * 2 / i.components * i.byteLength;
      case vh:
        return s * e * 3 / i.components * i.byteLength;
      case rn:
        return s * e * 4 / i.components * i.byteLength;
      case Vl:
        return s * e * 4 / i.components * i.byteLength;
      case la:
      case ca:
        return Math.floor((s + 3) / 4) * Math.floor((e + 3) / 4) * 8;
      case ua:
      case ha:
        return Math.floor((s + 3) / 4) * Math.floor((e + 3) / 4) * 16;
      case Yo:
      case jo:
        return Math.max(s, 16) * Math.max(e, 8) / 4;
      case qo:
      case Zo:
        return Math.max(s, 8) * Math.max(e, 8) / 2;
      case $o:
      case Ko:
        return Math.floor((s + 3) / 4) * Math.floor((e + 3) / 4) * 8;
      case Qo:
        return Math.floor((s + 3) / 4) * Math.floor((e + 3) / 4) * 16;
      case Jo:
        return Math.floor((s + 3) / 4) * Math.floor((e + 3) / 4) * 16;
      case el:
        return Math.floor((s + 4) / 5) * Math.floor((e + 3) / 4) * 16;
      case tl:
        return Math.floor((s + 4) / 5) * Math.floor((e + 4) / 5) * 16;
      case nl:
        return Math.floor((s + 5) / 6) * Math.floor((e + 4) / 5) * 16;
      case il:
        return Math.floor((s + 5) / 6) * Math.floor((e + 5) / 6) * 16;
      case sl:
        return Math.floor((s + 7) / 8) * Math.floor((e + 4) / 5) * 16;
      case rl:
        return Math.floor((s + 7) / 8) * Math.floor((e + 5) / 6) * 16;
      case al:
        return Math.floor((s + 7) / 8) * Math.floor((e + 7) / 8) * 16;
      case ol:
        return Math.floor((s + 9) / 10) * Math.floor((e + 4) / 5) * 16;
      case ll:
        return Math.floor((s + 9) / 10) * Math.floor((e + 5) / 6) * 16;
      case cl:
        return Math.floor((s + 9) / 10) * Math.floor((e + 7) / 8) * 16;
      case ul:
        return Math.floor((s + 9) / 10) * Math.floor((e + 9) / 10) * 16;
      case hl:
        return Math.floor((s + 11) / 12) * Math.floor((e + 9) / 10) * 16;
      case dl:
        return Math.floor((s + 11) / 12) * Math.floor((e + 11) / 12) * 16;
      case fl:
      case pl:
      case ml:
        return Math.ceil(s / 4) * Math.ceil(e / 4) * 16;
      case gl:
      case vl:
        return Math.ceil(s / 4) * Math.ceil(e / 4) * 8;
      case xl:
      case _l:
        return Math.ceil(s / 4) * Math.ceil(e / 4) * 16;
    }
    throw new Error(`Unable to determine texture byte length for ${t} format.`);
  }
  function Fm(s) {
    switch (s) {
      case Nn:
      case dh:
        return { byteLength: 1, components: 1 };
      case er:
      case fh:
      case Ss:
        return { byteLength: 2, components: 1 };
      case Ol:
      case Bl:
        return { byteLength: 2, components: 4 };
      case Ti:
      case Nl:
      case Dn:
        return { byteLength: 4, components: 1 };
      case ph:
      case mh:
        return { byteLength: 4, components: 3 };
    }
    throw new Error(`Unknown texture type ${s}.`);
  }
  typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: { revision: Fl } }));
  typeof window < "u" && (window.__THREE__ ? console.warn("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = Fl);
  function Gh() {
    let s = null, e = false, t = null, n = null;
    function i(r, a) {
      t(r, a), n = s.requestAnimationFrame(i);
    }
    return { start: function() {
      e !== true && t !== null && (n = s.requestAnimationFrame(i), e = true);
    }, stop: function() {
      s.cancelAnimationFrame(n), e = false;
    }, setAnimationLoop: function(r) {
      t = r;
    }, setContext: function(r) {
      s = r;
    } };
  }
  function Nm(s) {
    const e = /* @__PURE__ */ new WeakMap();
    function t(o, l) {
      const c = o.array, h = o.usage, u = c.byteLength, d = s.createBuffer();
      s.bindBuffer(l, d), s.bufferData(l, c, h), o.onUploadCallback();
      let f;
      if (c instanceof Float32Array)
        f = s.FLOAT;
      else if (typeof Float16Array < "u" && c instanceof Float16Array)
        f = s.HALF_FLOAT;
      else if (c instanceof Uint16Array)
        o.isFloat16BufferAttribute ? f = s.HALF_FLOAT : f = s.UNSIGNED_SHORT;
      else if (c instanceof Int16Array)
        f = s.SHORT;
      else if (c instanceof Uint32Array)
        f = s.UNSIGNED_INT;
      else if (c instanceof Int32Array)
        f = s.INT;
      else if (c instanceof Int8Array)
        f = s.BYTE;
      else if (c instanceof Uint8Array)
        f = s.UNSIGNED_BYTE;
      else if (c instanceof Uint8ClampedArray)
        f = s.UNSIGNED_BYTE;
      else
        throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: " + c);
      return { buffer: d, type: f, bytesPerElement: c.BYTES_PER_ELEMENT, version: o.version, size: u };
    }
    function n(o, l, c) {
      const h = l.array, u = l.updateRanges;
      if (s.bindBuffer(c, o), u.length === 0)
        s.bufferSubData(c, 0, h);
      else {
        u.sort((f, g) => f.start - g.start);
        let d = 0;
        for (let f = 1; f < u.length; f++) {
          const g = u[d], v = u[f];
          v.start <= g.start + g.count + 1 ? g.count = Math.max(g.count, v.start + v.count - g.start) : (++d, u[d] = v);
        }
        u.length = d + 1;
        for (let f = 0, g = u.length; f < g; f++) {
          const v = u[f];
          s.bufferSubData(c, v.start * h.BYTES_PER_ELEMENT, h, v.start, v.count);
        }
        l.clearUpdateRanges();
      }
      l.onUploadCallback();
    }
    function i(o) {
      return o.isInterleavedBufferAttribute && (o = o.data), e.get(o);
    }
    function r(o) {
      o.isInterleavedBufferAttribute && (o = o.data);
      const l = e.get(o);
      l && (s.deleteBuffer(l.buffer), e.delete(o));
    }
    function a(o, l) {
      if (o.isInterleavedBufferAttribute && (o = o.data), o.isGLBufferAttribute) {
        const h = e.get(o);
        (!h || h.version < o.version) && e.set(o, { buffer: o.buffer, type: o.type, bytesPerElement: o.elementSize, version: o.version });
        return;
      }
      const c = e.get(o);
      if (c === void 0)
        e.set(o, t(o, l));
      else if (c.version < o.version) {
        if (c.size !== o.array.byteLength)
          throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");
        n(c.buffer, o, l), c.version = o.version;
      }
    }
    return { get: i, remove: r, update: a };
  }
  var Om = `#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`;
  var Bm = `#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`;
  var zm = `#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`;
  var km = `#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`;
  var Vm = `#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`;
  var Hm = `#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`;
  var Gm = `#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`;
  var Wm = `#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`;
  var Xm = `#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`;
  var qm = `#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`;
  var Ym = `vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`;
  var Zm = `vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`;
  var jm = `float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`;
  var $m = `#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`;
  var Km = `#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`;
  var Qm = `#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`;
  var Jm = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`;
  var e0 = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`;
  var t0 = `#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`;
  var n0 = `#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`;
  var i0 = `#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`;
  var s0 = `#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`;
  var r0 = `#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`;
  var a0 = `#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`;
  var o0 = `#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`;
  var l0 = `vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`;
  var c0 = `#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`;
  var u0 = `#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`;
  var h0 = `#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`;
  var d0 = `#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`;
  var f0 = "gl_FragColor = linearToOutputTexel( gl_FragColor );";
  var p0 = `vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`;
  var m0 = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`;
  var g0 = `#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`;
  var v0 = `#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`;
  var x0 = `#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`;
  var _0 = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`;
  var y0 = `#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`;
  var M0 = `#ifdef USE_FOG
	varying float vFogDepth;
#endif`;
  var S0 = `#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`;
  var b0 = `#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`;
  var w0 = `#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`;
  var E0 = `#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`;
  var T0 = `LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`;
  var A0 = `varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`;
  var C0 = `uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`;
  var R0 = `#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`;
  var P0 = `ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`;
  var I0 = `varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`;
  var D0 = `BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`;
  var L0 = `varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`;
  var U0 = `PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`;
  var F0 = `struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`;
  var N0 = `
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`;
  var O0 = `#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`;
  var B0 = `#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`;
  var z0 = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`;
  var k0 = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`;
  var V0 = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`;
  var H0 = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`;
  var G0 = `#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`;
  var W0 = `#ifdef USE_MAP
	uniform sampler2D map;
#endif`;
  var X0 = `#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`;
  var q0 = `#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`;
  var Y0 = `float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`;
  var Z0 = `#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`;
  var j0 = `#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`;
  var $0 = `#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`;
  var K0 = `#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`;
  var Q0 = `#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`;
  var J0 = `#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`;
  var eg = `float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`;
  var tg = `#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`;
  var ng = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`;
  var ig = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`;
  var sg = `#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`;
  var rg = `#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`;
  var ag = `#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`;
  var og = `#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`;
  var lg = `#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`;
  var cg = `#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`;
  var ug = `#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`;
  var hg = `vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`;
  var dg = `#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`;
  var fg = `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`;
  var pg = `#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`;
  var mg = `#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`;
  var gg = `float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`;
  var vg = `#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`;
  var xg = `#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`;
  var _g = `#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`;
  var yg = `#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`;
  var Mg = `float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`;
  var Sg = `#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`;
  var bg = `#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`;
  var wg = `#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`;
  var Eg = `#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`;
  var Tg = `float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`;
  var Ag = `#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`;
  var Cg = `#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`;
  var Rg = `#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`;
  var Pg = `#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`;
  var Ig = `#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`;
  var Dg = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`;
  var Lg = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`;
  var Ug = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`;
  var Fg = `#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;
  var Ng = `varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`;
  var Og = `uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;
  var Bg = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`;
  var zg = `#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;
  var kg = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`;
  var Vg = `uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;
  var Hg = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`;
  var Gg = `#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`;
  var Wg = `#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`;
  var Xg = `#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`;
  var qg = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`;
  var Yg = `uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;
  var Zg = `uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`;
  var jg = `uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`;
  var $g = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`;
  var Kg = `uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`;
  var Qg = `#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`;
  var Jg = `#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`;
  var e1 = `#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`;
  var t1 = `#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`;
  var n1 = `#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`;
  var i1 = `#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`;
  var s1 = `#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`;
  var r1 = `#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`;
  var a1 = `#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`;
  var o1 = `#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`;
  var l1 = `#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`;
  var c1 = `#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`;
  var u1 = `uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`;
  var h1 = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`;
  var d1 = `#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`;
  var f1 = `uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`;
  var p1 = `uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`;
  var m1 = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`;
  var Ve = { alphahash_fragment: Om, alphahash_pars_fragment: Bm, alphamap_fragment: zm, alphamap_pars_fragment: km, alphatest_fragment: Vm, alphatest_pars_fragment: Hm, aomap_fragment: Gm, aomap_pars_fragment: Wm, batching_pars_vertex: Xm, batching_vertex: qm, begin_vertex: Ym, beginnormal_vertex: Zm, bsdfs: jm, iridescence_fragment: $m, bumpmap_pars_fragment: Km, clipping_planes_fragment: Qm, clipping_planes_pars_fragment: Jm, clipping_planes_pars_vertex: e0, clipping_planes_vertex: t0, color_fragment: n0, color_pars_fragment: i0, color_pars_vertex: s0, color_vertex: r0, common: a0, cube_uv_reflection_fragment: o0, defaultnormal_vertex: l0, displacementmap_pars_vertex: c0, displacementmap_vertex: u0, emissivemap_fragment: h0, emissivemap_pars_fragment: d0, colorspace_fragment: f0, colorspace_pars_fragment: p0, envmap_fragment: m0, envmap_common_pars_fragment: g0, envmap_pars_fragment: v0, envmap_pars_vertex: x0, envmap_physical_pars_fragment: R0, envmap_vertex: _0, fog_vertex: y0, fog_pars_vertex: M0, fog_fragment: S0, fog_pars_fragment: b0, gradientmap_pars_fragment: w0, lightmap_pars_fragment: E0, lights_lambert_fragment: T0, lights_lambert_pars_fragment: A0, lights_pars_begin: C0, lights_toon_fragment: P0, lights_toon_pars_fragment: I0, lights_phong_fragment: D0, lights_phong_pars_fragment: L0, lights_physical_fragment: U0, lights_physical_pars_fragment: F0, lights_fragment_begin: N0, lights_fragment_maps: O0, lights_fragment_end: B0, logdepthbuf_fragment: z0, logdepthbuf_pars_fragment: k0, logdepthbuf_pars_vertex: V0, logdepthbuf_vertex: H0, map_fragment: G0, map_pars_fragment: W0, map_particle_fragment: X0, map_particle_pars_fragment: q0, metalnessmap_fragment: Y0, metalnessmap_pars_fragment: Z0, morphinstance_vertex: j0, morphcolor_vertex: $0, morphnormal_vertex: K0, morphtarget_pars_vertex: Q0, morphtarget_vertex: J0, normal_fragment_begin: eg, normal_fragment_maps: tg, normal_pars_fragment: ng, normal_pars_vertex: ig, normal_vertex: sg, normalmap_pars_fragment: rg, clearcoat_normal_fragment_begin: ag, clearcoat_normal_fragment_maps: og, clearcoat_pars_fragment: lg, iridescence_pars_fragment: cg, opaque_fragment: ug, packing: hg, premultiplied_alpha_fragment: dg, project_vertex: fg, dithering_fragment: pg, dithering_pars_fragment: mg, roughnessmap_fragment: gg, roughnessmap_pars_fragment: vg, shadowmap_pars_fragment: xg, shadowmap_pars_vertex: _g, shadowmap_vertex: yg, shadowmask_pars_fragment: Mg, skinbase_vertex: Sg, skinning_pars_vertex: bg, skinning_vertex: wg, skinnormal_vertex: Eg, specularmap_fragment: Tg, specularmap_pars_fragment: Ag, tonemapping_fragment: Cg, tonemapping_pars_fragment: Rg, transmission_fragment: Pg, transmission_pars_fragment: Ig, uv_pars_fragment: Dg, uv_pars_vertex: Lg, uv_vertex: Ug, worldpos_vertex: Fg, background_vert: Ng, background_frag: Og, backgroundCube_vert: Bg, backgroundCube_frag: zg, cube_vert: kg, cube_frag: Vg, depth_vert: Hg, depth_frag: Gg, distanceRGBA_vert: Wg, distanceRGBA_frag: Xg, equirect_vert: qg, equirect_frag: Yg, linedashed_vert: Zg, linedashed_frag: jg, meshbasic_vert: $g, meshbasic_frag: Kg, meshlambert_vert: Qg, meshlambert_frag: Jg, meshmatcap_vert: e1, meshmatcap_frag: t1, meshnormal_vert: n1, meshnormal_frag: i1, meshphong_vert: s1, meshphong_frag: r1, meshphysical_vert: a1, meshphysical_frag: o1, meshtoon_vert: l1, meshtoon_frag: c1, points_vert: u1, points_frag: h1, shadow_vert: d1, shadow_frag: f1, sprite_vert: p1, sprite_frag: m1 };
  var ae = { common: { diffuse: { value: new Te(16777215) }, opacity: { value: 1 }, map: { value: null }, mapTransform: { value: new Oe() }, alphaMap: { value: null }, alphaMapTransform: { value: new Oe() }, alphaTest: { value: 0 } }, specularmap: { specularMap: { value: null }, specularMapTransform: { value: new Oe() } }, envmap: { envMap: { value: null }, envMapRotation: { value: new Oe() }, flipEnvMap: { value: -1 }, reflectivity: { value: 1 }, ior: { value: 1.5 }, refractionRatio: { value: 0.98 } }, aomap: { aoMap: { value: null }, aoMapIntensity: { value: 1 }, aoMapTransform: { value: new Oe() } }, lightmap: { lightMap: { value: null }, lightMapIntensity: { value: 1 }, lightMapTransform: { value: new Oe() } }, bumpmap: { bumpMap: { value: null }, bumpMapTransform: { value: new Oe() }, bumpScale: { value: 1 } }, normalmap: { normalMap: { value: null }, normalMapTransform: { value: new Oe() }, normalScale: { value: new Ue(1, 1) } }, displacementmap: { displacementMap: { value: null }, displacementMapTransform: { value: new Oe() }, displacementScale: { value: 1 }, displacementBias: { value: 0 } }, emissivemap: { emissiveMap: { value: null }, emissiveMapTransform: { value: new Oe() } }, metalnessmap: { metalnessMap: { value: null }, metalnessMapTransform: { value: new Oe() } }, roughnessmap: { roughnessMap: { value: null }, roughnessMapTransform: { value: new Oe() } }, gradientmap: { gradientMap: { value: null } }, fog: { fogDensity: { value: 25e-5 }, fogNear: { value: 1 }, fogFar: { value: 2e3 }, fogColor: { value: new Te(16777215) } }, lights: { ambientLightColor: { value: [] }, lightProbe: { value: [] }, directionalLights: { value: [], properties: { direction: {}, color: {} } }, directionalLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} } }, directionalShadowMap: { value: [] }, directionalShadowMatrix: { value: [] }, spotLights: { value: [], properties: { color: {}, position: {}, direction: {}, distance: {}, coneCos: {}, penumbraCos: {}, decay: {} } }, spotLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} } }, spotLightMap: { value: [] }, spotShadowMap: { value: [] }, spotLightMatrix: { value: [] }, pointLights: { value: [], properties: { color: {}, position: {}, decay: {}, distance: {} } }, pointLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {}, shadowCameraNear: {}, shadowCameraFar: {} } }, pointShadowMap: { value: [] }, pointShadowMatrix: { value: [] }, hemisphereLights: { value: [], properties: { direction: {}, skyColor: {}, groundColor: {} } }, rectAreaLights: { value: [], properties: { color: {}, position: {}, width: {}, height: {} } }, ltc_1: { value: null }, ltc_2: { value: null } }, points: { diffuse: { value: new Te(16777215) }, opacity: { value: 1 }, size: { value: 1 }, scale: { value: 1 }, map: { value: null }, alphaMap: { value: null }, alphaMapTransform: { value: new Oe() }, alphaTest: { value: 0 }, uvTransform: { value: new Oe() } }, sprite: { diffuse: { value: new Te(16777215) }, opacity: { value: 1 }, center: { value: new Ue(0.5, 0.5) }, rotation: { value: 0 }, map: { value: null }, mapTransform: { value: new Oe() }, alphaMap: { value: null }, alphaMapTransform: { value: new Oe() }, alphaTest: { value: 0 } } };
  var Rn = { basic: { uniforms: Gt([ae.common, ae.specularmap, ae.envmap, ae.aomap, ae.lightmap, ae.fog]), vertexShader: Ve.meshbasic_vert, fragmentShader: Ve.meshbasic_frag }, lambert: { uniforms: Gt([ae.common, ae.specularmap, ae.envmap, ae.aomap, ae.lightmap, ae.emissivemap, ae.bumpmap, ae.normalmap, ae.displacementmap, ae.fog, ae.lights, { emissive: { value: new Te(0) } }]), vertexShader: Ve.meshlambert_vert, fragmentShader: Ve.meshlambert_frag }, phong: { uniforms: Gt([ae.common, ae.specularmap, ae.envmap, ae.aomap, ae.lightmap, ae.emissivemap, ae.bumpmap, ae.normalmap, ae.displacementmap, ae.fog, ae.lights, { emissive: { value: new Te(0) }, specular: { value: new Te(1118481) }, shininess: { value: 30 } }]), vertexShader: Ve.meshphong_vert, fragmentShader: Ve.meshphong_frag }, standard: { uniforms: Gt([ae.common, ae.envmap, ae.aomap, ae.lightmap, ae.emissivemap, ae.bumpmap, ae.normalmap, ae.displacementmap, ae.roughnessmap, ae.metalnessmap, ae.fog, ae.lights, { emissive: { value: new Te(0) }, roughness: { value: 1 }, metalness: { value: 0 }, envMapIntensity: { value: 1 } }]), vertexShader: Ve.meshphysical_vert, fragmentShader: Ve.meshphysical_frag }, toon: { uniforms: Gt([ae.common, ae.aomap, ae.lightmap, ae.emissivemap, ae.bumpmap, ae.normalmap, ae.displacementmap, ae.gradientmap, ae.fog, ae.lights, { emissive: { value: new Te(0) } }]), vertexShader: Ve.meshtoon_vert, fragmentShader: Ve.meshtoon_frag }, matcap: { uniforms: Gt([ae.common, ae.bumpmap, ae.normalmap, ae.displacementmap, ae.fog, { matcap: { value: null } }]), vertexShader: Ve.meshmatcap_vert, fragmentShader: Ve.meshmatcap_frag }, points: { uniforms: Gt([ae.points, ae.fog]), vertexShader: Ve.points_vert, fragmentShader: Ve.points_frag }, dashed: { uniforms: Gt([ae.common, ae.fog, { scale: { value: 1 }, dashSize: { value: 1 }, totalSize: { value: 2 } }]), vertexShader: Ve.linedashed_vert, fragmentShader: Ve.linedashed_frag }, depth: { uniforms: Gt([ae.common, ae.displacementmap]), vertexShader: Ve.depth_vert, fragmentShader: Ve.depth_frag }, normal: { uniforms: Gt([ae.common, ae.bumpmap, ae.normalmap, ae.displacementmap, { opacity: { value: 1 } }]), vertexShader: Ve.meshnormal_vert, fragmentShader: Ve.meshnormal_frag }, sprite: { uniforms: Gt([ae.sprite, ae.fog]), vertexShader: Ve.sprite_vert, fragmentShader: Ve.sprite_frag }, background: { uniforms: { uvTransform: { value: new Oe() }, t2D: { value: null }, backgroundIntensity: { value: 1 } }, vertexShader: Ve.background_vert, fragmentShader: Ve.background_frag }, backgroundCube: { uniforms: { envMap: { value: null }, flipEnvMap: { value: -1 }, backgroundBlurriness: { value: 0 }, backgroundIntensity: { value: 1 }, backgroundRotation: { value: new Oe() } }, vertexShader: Ve.backgroundCube_vert, fragmentShader: Ve.backgroundCube_frag }, cube: { uniforms: { tCube: { value: null }, tFlip: { value: -1 }, opacity: { value: 1 } }, vertexShader: Ve.cube_vert, fragmentShader: Ve.cube_frag }, equirect: { uniforms: { tEquirect: { value: null } }, vertexShader: Ve.equirect_vert, fragmentShader: Ve.equirect_frag }, distanceRGBA: { uniforms: Gt([ae.common, ae.displacementmap, { referencePosition: { value: new P() }, nearDistance: { value: 1 }, farDistance: { value: 1e3 } }]), vertexShader: Ve.distanceRGBA_vert, fragmentShader: Ve.distanceRGBA_frag }, shadow: { uniforms: Gt([ae.lights, ae.fog, { color: { value: new Te(0) }, opacity: { value: 1 } }]), vertexShader: Ve.shadow_vert, fragmentShader: Ve.shadow_frag } };
  Rn.physical = { uniforms: Gt([Rn.standard.uniforms, { clearcoat: { value: 0 }, clearcoatMap: { value: null }, clearcoatMapTransform: { value: new Oe() }, clearcoatNormalMap: { value: null }, clearcoatNormalMapTransform: { value: new Oe() }, clearcoatNormalScale: { value: new Ue(1, 1) }, clearcoatRoughness: { value: 0 }, clearcoatRoughnessMap: { value: null }, clearcoatRoughnessMapTransform: { value: new Oe() }, dispersion: { value: 0 }, iridescence: { value: 0 }, iridescenceMap: { value: null }, iridescenceMapTransform: { value: new Oe() }, iridescenceIOR: { value: 1.3 }, iridescenceThicknessMinimum: { value: 100 }, iridescenceThicknessMaximum: { value: 400 }, iridescenceThicknessMap: { value: null }, iridescenceThicknessMapTransform: { value: new Oe() }, sheen: { value: 0 }, sheenColor: { value: new Te(0) }, sheenColorMap: { value: null }, sheenColorMapTransform: { value: new Oe() }, sheenRoughness: { value: 1 }, sheenRoughnessMap: { value: null }, sheenRoughnessMapTransform: { value: new Oe() }, transmission: { value: 0 }, transmissionMap: { value: null }, transmissionMapTransform: { value: new Oe() }, transmissionSamplerSize: { value: new Ue() }, transmissionSamplerMap: { value: null }, thickness: { value: 0 }, thicknessMap: { value: null }, thicknessMapTransform: { value: new Oe() }, attenuationDistance: { value: 0 }, attenuationColor: { value: new Te(0) }, specularColor: { value: new Te(1, 1, 1) }, specularColorMap: { value: null }, specularColorMapTransform: { value: new Oe() }, specularIntensity: { value: 1 }, specularIntensityMap: { value: null }, specularIntensityMapTransform: { value: new Oe() }, anisotropyVector: { value: new Ue() }, anisotropyMap: { value: null }, anisotropyMapTransform: { value: new Oe() } }]), vertexShader: Ve.meshphysical_vert, fragmentShader: Ve.meshphysical_frag };
  var na = { r: 0, b: 0, g: 0 };
  var vi = new gt();
  var g1 = new Ee();
  function v1(s, e, t, n, i, r, a) {
    const o = new Te(0);
    let l = r === true ? 0 : 1, c, h, u = null, d = 0, f = null;
    function g(y) {
      let x = y.isScene === true ? y.background : null;
      return x && x.isTexture && (x = (y.backgroundBlurriness > 0 ? t : e).get(x)), x;
    }
    function v(y) {
      let x = false;
      const C = g(y);
      C === null ? p(o, l) : C && C.isColor && (p(C, 1), x = true);
      const A = s.xr.getEnvironmentBlendMode();
      A === "additive" ? n.buffers.color.setClear(0, 0, 0, 1, a) : A === "alpha-blend" && n.buffers.color.setClear(0, 0, 0, 0, a), (s.autoClear || x) && (n.buffers.depth.setTest(true), n.buffers.depth.setMask(true), n.buffers.color.setMask(true), s.clear(s.autoClearColor, s.autoClearDepth, s.autoClearStencil));
    }
    function m(y, x) {
      const C = g(x);
      C && (C.isCubeTexture || C.mapping === Ca) ? (h === void 0 && (h = new At(new Ii(1, 1, 1), new ui({ name: "BackgroundCubeMaterial", uniforms: xs(Rn.backgroundCube.uniforms), vertexShader: Rn.backgroundCube.vertexShader, fragmentShader: Rn.backgroundCube.fragmentShader, side: Qt, depthTest: false, depthWrite: false, fog: false, allowOverride: false })), h.geometry.deleteAttribute("normal"), h.geometry.deleteAttribute("uv"), h.onBeforeRender = function(A, R, D) {
        this.matrixWorld.copyPosition(D.matrixWorld);
      }, Object.defineProperty(h.material, "envMap", { get: function() {
        return this.uniforms.envMap.value;
      } }), i.update(h)), vi.copy(x.backgroundRotation), vi.x *= -1, vi.y *= -1, vi.z *= -1, C.isCubeTexture && C.isRenderTargetTexture === false && (vi.y *= -1, vi.z *= -1), h.material.uniforms.envMap.value = C, h.material.uniforms.flipEnvMap.value = C.isCubeTexture && C.isRenderTargetTexture === false ? -1 : 1, h.material.uniforms.backgroundBlurriness.value = x.backgroundBlurriness, h.material.uniforms.backgroundIntensity.value = x.backgroundIntensity, h.material.uniforms.backgroundRotation.value.setFromMatrix4(g1.makeRotationFromEuler(vi)), h.material.toneMapped = He.getTransfer(C.colorSpace) !== it, (u !== C || d !== C.version || f !== s.toneMapping) && (h.material.needsUpdate = true, u = C, d = C.version, f = s.toneMapping), h.layers.enableAll(), y.unshift(h, h.geometry, h.material, 0, 0, null)) : C && C.isTexture && (c === void 0 && (c = new At(new ys(2, 2), new ui({ name: "BackgroundMaterial", uniforms: xs(Rn.background.uniforms), vertexShader: Rn.background.vertexShader, fragmentShader: Rn.background.fragmentShader, side: ci, depthTest: false, depthWrite: false, fog: false, allowOverride: false })), c.geometry.deleteAttribute("normal"), Object.defineProperty(c.material, "map", { get: function() {
        return this.uniforms.t2D.value;
      } }), i.update(c)), c.material.uniforms.t2D.value = C, c.material.uniforms.backgroundIntensity.value = x.backgroundIntensity, c.material.toneMapped = He.getTransfer(C.colorSpace) !== it, C.matrixAutoUpdate === true && C.updateMatrix(), c.material.uniforms.uvTransform.value.copy(C.matrix), (u !== C || d !== C.version || f !== s.toneMapping) && (c.material.needsUpdate = true, u = C, d = C.version, f = s.toneMapping), c.layers.enableAll(), y.unshift(c, c.geometry, c.material, 0, 0, null));
    }
    function p(y, x) {
      y.getRGB(na, Eh(s)), n.buffers.color.setClear(na.r, na.g, na.b, x, a);
    }
    function w() {
      h !== void 0 && (h.geometry.dispose(), h.material.dispose(), h = void 0), c !== void 0 && (c.geometry.dispose(), c.material.dispose(), c = void 0);
    }
    return { getClearColor: function() {
      return o;
    }, setClearColor: function(y, x = 1) {
      o.set(y), l = x, p(o, l);
    }, getClearAlpha: function() {
      return l;
    }, setClearAlpha: function(y) {
      l = y, p(o, l);
    }, render: v, addToRenderList: m, dispose: w };
  }
  function x1(s, e) {
    const t = s.getParameter(s.MAX_VERTEX_ATTRIBS), n = {}, i = d(null);
    let r = i, a = false;
    function o(S, E, L, O, H) {
      let X = false;
      const W = u(O, L, E);
      r !== W && (r = W, c(r.object)), X = f(S, O, L, H), X && g(S, O, L, H), H !== null && e.update(H, s.ELEMENT_ARRAY_BUFFER), (X || a) && (a = false, x(S, E, L, O), H !== null && s.bindBuffer(s.ELEMENT_ARRAY_BUFFER, e.get(H).buffer));
    }
    function l() {
      return s.createVertexArray();
    }
    function c(S) {
      return s.bindVertexArray(S);
    }
    function h(S) {
      return s.deleteVertexArray(S);
    }
    function u(S, E, L) {
      const O = L.wireframe === true;
      let H = n[S.id];
      H === void 0 && (H = {}, n[S.id] = H);
      let X = H[E.id];
      X === void 0 && (X = {}, H[E.id] = X);
      let W = X[O];
      return W === void 0 && (W = d(l()), X[O] = W), W;
    }
    function d(S) {
      const E = [], L = [], O = [];
      for (let H = 0; H < t; H++)
        E[H] = 0, L[H] = 0, O[H] = 0;
      return { geometry: null, program: null, wireframe: false, newAttributes: E, enabledAttributes: L, attributeDivisors: O, object: S, attributes: {}, index: null };
    }
    function f(S, E, L, O) {
      const H = r.attributes, X = E.attributes;
      let W = 0;
      const $ = L.getAttributes();
      for (const G in $)
        if ($[G].location >= 0) {
          const ue = H[G];
          let be = X[G];
          if (be === void 0 && (G === "instanceMatrix" && S.instanceMatrix && (be = S.instanceMatrix), G === "instanceColor" && S.instanceColor && (be = S.instanceColor)), ue === void 0 || ue.attribute !== be || be && ue.data !== be.data)
            return true;
          W++;
        }
      return r.attributesNum !== W || r.index !== O;
    }
    function g(S, E, L, O) {
      const H = {}, X = E.attributes;
      let W = 0;
      const $ = L.getAttributes();
      for (const G in $)
        if ($[G].location >= 0) {
          let ue = X[G];
          ue === void 0 && (G === "instanceMatrix" && S.instanceMatrix && (ue = S.instanceMatrix), G === "instanceColor" && S.instanceColor && (ue = S.instanceColor));
          const be = {};
          be.attribute = ue, ue && ue.data && (be.data = ue.data), H[G] = be, W++;
        }
      r.attributes = H, r.attributesNum = W, r.index = O;
    }
    function v() {
      const S = r.newAttributes;
      for (let E = 0, L = S.length; E < L; E++)
        S[E] = 0;
    }
    function m(S) {
      p(S, 0);
    }
    function p(S, E) {
      const L = r.newAttributes, O = r.enabledAttributes, H = r.attributeDivisors;
      L[S] = 1, O[S] === 0 && (s.enableVertexAttribArray(S), O[S] = 1), H[S] !== E && (s.vertexAttribDivisor(S, E), H[S] = E);
    }
    function w() {
      const S = r.newAttributes, E = r.enabledAttributes;
      for (let L = 0, O = E.length; L < O; L++)
        E[L] !== S[L] && (s.disableVertexAttribArray(L), E[L] = 0);
    }
    function y(S, E, L, O, H, X, W) {
      W === true ? s.vertexAttribIPointer(S, E, L, H, X) : s.vertexAttribPointer(S, E, L, O, H, X);
    }
    function x(S, E, L, O) {
      v();
      const H = O.attributes, X = L.getAttributes(), W = E.defaultAttributeValues;
      for (const $ in X) {
        const G = X[$];
        if (G.location >= 0) {
          let ie = H[$];
          if (ie === void 0 && ($ === "instanceMatrix" && S.instanceMatrix && (ie = S.instanceMatrix), $ === "instanceColor" && S.instanceColor && (ie = S.instanceColor)), ie !== void 0) {
            const ue = ie.normalized, be = ie.itemSize, Be = e.get(ie);
            if (Be === void 0)
              continue;
            const $e = Be.buffer, st = Be.type, Ze = Be.bytesPerElement, Z = st === s.INT || st === s.UNSIGNED_INT || ie.gpuType === Nl;
            if (ie.isInterleavedBufferAttribute) {
              const K = ie.data, de = K.stride, Pe = ie.offset;
              if (K.isInstancedInterleavedBuffer) {
                for (let ye = 0; ye < G.locationSize; ye++)
                  p(G.location + ye, K.meshPerAttribute);
                S.isInstancedMesh !== true && O._maxInstanceCount === void 0 && (O._maxInstanceCount = K.meshPerAttribute * K.count);
              } else
                for (let ye = 0; ye < G.locationSize; ye++)
                  m(G.location + ye);
              s.bindBuffer(s.ARRAY_BUFFER, $e);
              for (let ye = 0; ye < G.locationSize; ye++)
                y(G.location + ye, be / G.locationSize, st, ue, de * Ze, (Pe + be / G.locationSize * ye) * Ze, Z);
            } else {
              if (ie.isInstancedBufferAttribute) {
                for (let K = 0; K < G.locationSize; K++)
                  p(G.location + K, ie.meshPerAttribute);
                S.isInstancedMesh !== true && O._maxInstanceCount === void 0 && (O._maxInstanceCount = ie.meshPerAttribute * ie.count);
              } else
                for (let K = 0; K < G.locationSize; K++)
                  m(G.location + K);
              s.bindBuffer(s.ARRAY_BUFFER, $e);
              for (let K = 0; K < G.locationSize; K++)
                y(G.location + K, be / G.locationSize, st, ue, be * Ze, be / G.locationSize * K * Ze, Z);
            }
          } else if (W !== void 0) {
            const ue = W[$];
            if (ue !== void 0)
              switch (ue.length) {
                case 2:
                  s.vertexAttrib2fv(G.location, ue);
                  break;
                case 3:
                  s.vertexAttrib3fv(G.location, ue);
                  break;
                case 4:
                  s.vertexAttrib4fv(G.location, ue);
                  break;
                default:
                  s.vertexAttrib1fv(G.location, ue);
              }
          }
        }
      }
      w();
    }
    function C() {
      D();
      for (const S in n) {
        const E = n[S];
        for (const L in E) {
          const O = E[L];
          for (const H in O)
            h(O[H].object), delete O[H];
          delete E[L];
        }
        delete n[S];
      }
    }
    function A(S) {
      if (n[S.id] === void 0)
        return;
      const E = n[S.id];
      for (const L in E) {
        const O = E[L];
        for (const H in O)
          h(O[H].object), delete O[H];
        delete E[L];
      }
      delete n[S.id];
    }
    function R(S) {
      for (const E in n) {
        const L = n[E];
        if (L[S.id] === void 0)
          continue;
        const O = L[S.id];
        for (const H in O)
          h(O[H].object), delete O[H];
        delete L[S.id];
      }
    }
    function D() {
      M(), a = true, r !== i && (r = i, c(r.object));
    }
    function M() {
      i.geometry = null, i.program = null, i.wireframe = false;
    }
    return { setup: o, reset: D, resetDefaultState: M, dispose: C, releaseStatesOfGeometry: A, releaseStatesOfProgram: R, initAttributes: v, enableAttribute: m, disableUnusedAttributes: w };
  }
  function _1(s, e, t) {
    let n;
    function i(c) {
      n = c;
    }
    function r(c, h) {
      s.drawArrays(n, c, h), t.update(h, n, 1);
    }
    function a(c, h, u) {
      u !== 0 && (s.drawArraysInstanced(n, c, h, u), t.update(h, n, u));
    }
    function o(c, h, u) {
      if (u === 0)
        return;
      e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n, c, 0, h, 0, u);
      let f = 0;
      for (let g = 0; g < u; g++)
        f += h[g];
      t.update(f, n, 1);
    }
    function l(c, h, u, d) {
      if (u === 0)
        return;
      const f = e.get("WEBGL_multi_draw");
      if (f === null)
        for (let g = 0; g < c.length; g++)
          a(c[g], h[g], d[g]);
      else {
        f.multiDrawArraysInstancedWEBGL(n, c, 0, h, 0, d, 0, u);
        let g = 0;
        for (let v = 0; v < u; v++)
          g += h[v] * d[v];
        t.update(g, n, 1);
      }
    }
    this.setMode = i, this.render = r, this.renderInstances = a, this.renderMultiDraw = o, this.renderMultiDrawInstances = l;
  }
  function y1(s, e, t, n) {
    let i;
    function r() {
      if (i !== void 0)
        return i;
      if (e.has("EXT_texture_filter_anisotropic") === true) {
        const R = e.get("EXT_texture_filter_anisotropic");
        i = s.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      } else
        i = 0;
      return i;
    }
    function a(R) {
      return !(R !== rn && n.convert(R) !== s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT));
    }
    function o(R) {
      const D = R === Ss && (e.has("EXT_color_buffer_half_float") || e.has("EXT_color_buffer_float"));
      return !(R !== Nn && n.convert(R) !== s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE) && R !== Dn && !D);
    }
    function l(R) {
      if (R === "highp") {
        if (s.getShaderPrecisionFormat(s.VERTEX_SHADER, s.HIGH_FLOAT).precision > 0 && s.getShaderPrecisionFormat(s.FRAGMENT_SHADER, s.HIGH_FLOAT).precision > 0)
          return "highp";
        R = "mediump";
      }
      return R === "mediump" && s.getShaderPrecisionFormat(s.VERTEX_SHADER, s.MEDIUM_FLOAT).precision > 0 && s.getShaderPrecisionFormat(s.FRAGMENT_SHADER, s.MEDIUM_FLOAT).precision > 0 ? "mediump" : "lowp";
    }
    let c = t.precision !== void 0 ? t.precision : "highp";
    const h = l(c);
    h !== c && (console.warn("THREE.WebGLRenderer:", c, "not supported, using", h, "instead."), c = h);
    const u = t.logarithmicDepthBuffer === true, d = t.reversedDepthBuffer === true && e.has("EXT_clip_control"), f = s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS), g = s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS), v = s.getParameter(s.MAX_TEXTURE_SIZE), m = s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE), p = s.getParameter(s.MAX_VERTEX_ATTRIBS), w = s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS), y = s.getParameter(s.MAX_VARYING_VECTORS), x = s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS), C = g > 0, A = s.getParameter(s.MAX_SAMPLES);
    return { isWebGL2: true, getMaxAnisotropy: r, getMaxPrecision: l, textureFormatReadable: a, textureTypeReadable: o, precision: c, logarithmicDepthBuffer: u, reversedDepthBuffer: d, maxTextures: f, maxVertexTextures: g, maxTextureSize: v, maxCubemapSize: m, maxAttributes: p, maxVertexUniforms: w, maxVaryings: y, maxFragmentUniforms: x, vertexTextures: C, maxSamples: A };
  }
  function M1(s) {
    const e = this;
    let t = null, n = 0, i = false, r = false;
    const a = new _i(), o = new Oe(), l = { value: null, needsUpdate: false };
    this.uniform = l, this.numPlanes = 0, this.numIntersection = 0, this.init = function(u, d) {
      const f = u.length !== 0 || d || n !== 0 || i;
      return i = d, n = u.length, f;
    }, this.beginShadows = function() {
      r = true, h(null);
    }, this.endShadows = function() {
      r = false;
    }, this.setGlobalState = function(u, d) {
      t = h(u, d, 0);
    }, this.setState = function(u, d, f) {
      const g = u.clippingPlanes, v = u.clipIntersection, m = u.clipShadows, p = s.get(u);
      if (!i || g === null || g.length === 0 || r && !m)
        r ? h(null) : c();
      else {
        const w = r ? 0 : n, y = w * 4;
        let x = p.clippingState || null;
        l.value = x, x = h(g, d, y, f);
        for (let C = 0; C !== y; ++C)
          x[C] = t[C];
        p.clippingState = x, this.numIntersection = v ? this.numPlanes : 0, this.numPlanes += w;
      }
    };
    function c() {
      l.value !== t && (l.value = t, l.needsUpdate = n > 0), e.numPlanes = n, e.numIntersection = 0;
    }
    function h(u, d, f, g) {
      const v = u !== null ? u.length : 0;
      let m = null;
      if (v !== 0) {
        if (m = l.value, g !== true || m === null) {
          const p = f + v * 4, w = d.matrixWorldInverse;
          o.getNormalMatrix(w), (m === null || m.length < p) && (m = new Float32Array(p));
          for (let y = 0, x = f; y !== v; ++y, x += 4)
            a.copy(u[y]).applyMatrix4(w, o), a.normal.toArray(m, x), m[x + 3] = a.constant;
        }
        l.value = m, l.needsUpdate = true;
      }
      return e.numPlanes = v, e.numIntersection = 0, m;
    }
  }
  function S1(s) {
    let e = /* @__PURE__ */ new WeakMap();
    function t(a, o) {
      return o === ma ? a.mapping = fs : o === Wo && (a.mapping = ps), a;
    }
    function n(a) {
      if (a && a.isTexture) {
        const o = a.mapping;
        if (o === ma || o === Wo)
          if (e.has(a)) {
            const l = e.get(a).texture;
            return t(l, a.mapping);
          } else {
            const l = a.image;
            if (l && l.height > 0) {
              const c = new wp(l.height);
              return c.fromEquirectangularTexture(s, a), e.set(a, c), a.addEventListener("dispose", i), t(c.texture, a.mapping);
            } else
              return null;
          }
      }
      return a;
    }
    function i(a) {
      const o = a.target;
      o.removeEventListener("dispose", i);
      const l = e.get(o);
      l !== void 0 && (e.delete(o), l.dispose());
    }
    function r() {
      e = /* @__PURE__ */ new WeakMap();
    }
    return { get: n, dispose: r };
  }
  var ss = 4;
  var pu = [0.125, 0.215, 0.35, 0.446, 0.526, 0.582];
  var bi = 20;
  var go = new Vh();
  var mu = new Te();
  var vo = null;
  var xo = 0;
  var _o = 0;
  var yo = false;
  var yi = (1 + Math.sqrt(5)) / 2;
  var Ki = 1 / yi;
  var gu = [new P(-yi, Ki, 0), new P(yi, Ki, 0), new P(-Ki, 0, yi), new P(Ki, 0, yi), new P(0, yi, -Ki), new P(0, yi, Ki), new P(-1, 1, -1), new P(1, 1, -1), new P(-1, 1, 1), new P(1, 1, 1)];
  var b1 = new P();
  var vu = class {
    constructor(e) {
      this._renderer = e, this._pingPongRenderTarget = null, this._lodMax = 0, this._cubeSize = 0, this._lodPlanes = [], this._sizeLods = [], this._sigmas = [], this._blurMaterial = null, this._cubemapMaterial = null, this._equirectMaterial = null, this._compileMaterial(this._blurMaterial);
    }
    fromScene(e, t = 0, n = 0.1, i = 100, r = {}) {
      const { size: a = 256, position: o = b1 } = r;
      vo = this._renderer.getRenderTarget(), xo = this._renderer.getActiveCubeFace(), _o = this._renderer.getActiveMipmapLevel(), yo = this._renderer.xr.enabled, this._renderer.xr.enabled = false, this._setSize(a);
      const l = this._allocateTargets();
      return l.depthBuffer = true, this._sceneToCubeUV(e, n, i, l, o), t > 0 && this._blur(l, 0, 0, t), this._applyPMREM(l), this._cleanup(l), l;
    }
    fromEquirectangular(e, t = null) {
      return this._fromTexture(e, t);
    }
    fromCubemap(e, t = null) {
      return this._fromTexture(e, t);
    }
    compileCubemapShader() {
      this._cubemapMaterial === null && (this._cubemapMaterial = yu(), this._compileMaterial(this._cubemapMaterial));
    }
    compileEquirectangularShader() {
      this._equirectMaterial === null && (this._equirectMaterial = _u(), this._compileMaterial(this._equirectMaterial));
    }
    dispose() {
      this._dispose(), this._cubemapMaterial !== null && this._cubemapMaterial.dispose(), this._equirectMaterial !== null && this._equirectMaterial.dispose();
    }
    _setSize(e) {
      this._lodMax = Math.floor(Math.log2(e)), this._cubeSize = Math.pow(2, this._lodMax);
    }
    _dispose() {
      this._blurMaterial !== null && this._blurMaterial.dispose(), this._pingPongRenderTarget !== null && this._pingPongRenderTarget.dispose();
      for (let e = 0; e < this._lodPlanes.length; e++)
        this._lodPlanes[e].dispose();
    }
    _cleanup(e) {
      this._renderer.setRenderTarget(vo, xo, _o), this._renderer.xr.enabled = yo, e.scissorTest = false, ia(e, 0, 0, e.width, e.height);
    }
    _fromTexture(e, t) {
      e.mapping === fs || e.mapping === ps ? this._setSize(e.image.length === 0 ? 16 : e.image[0].width || e.image[0].image.width) : this._setSize(e.image.width / 4), vo = this._renderer.getRenderTarget(), xo = this._renderer.getActiveCubeFace(), _o = this._renderer.getActiveMipmapLevel(), yo = this._renderer.xr.enabled, this._renderer.xr.enabled = false;
      const n = t || this._allocateTargets();
      return this._textureToCubeUV(e, n), this._applyPMREM(n), this._cleanup(n), n;
    }
    _allocateTargets() {
      const e = 3 * Math.max(this._cubeSize, 112), t = 4 * this._cubeSize, n = { magFilter: In, minFilter: In, generateMipmaps: false, type: Ss, format: rn, colorSpace: gs, depthBuffer: false }, i = xu(e, t, n);
      if (this._pingPongRenderTarget === null || this._pingPongRenderTarget.width !== e || this._pingPongRenderTarget.height !== t) {
        this._pingPongRenderTarget !== null && this._dispose(), this._pingPongRenderTarget = xu(e, t, n);
        const { _lodMax: r } = this;
        ({ sizeLods: this._sizeLods, lodPlanes: this._lodPlanes, sigmas: this._sigmas } = w1(r)), this._blurMaterial = E1(r, e, t);
      }
      return i;
    }
    _compileMaterial(e) {
      const t = new At(this._lodPlanes[0], e);
      this._renderer.compile(t, go);
    }
    _sceneToCubeUV(e, t, n, i, r) {
      const l = new Xt(90, 1, t, n), c = [1, -1, 1, 1, 1, 1], h = [1, 1, 1, -1, -1, -1], u = this._renderer, d = u.autoClear, f = u.toneMapping;
      u.getClearColor(mu), u.toneMapping = li, u.autoClear = false, u.state.buffers.depth.getReversed() && (u.setRenderTarget(i), u.clearDepth(), u.setRenderTarget(null));
      const v = new yn({ name: "PMREM.Background", side: Qt, depthWrite: false, depthTest: false }), m = new At(new Ii(), v);
      let p = false;
      const w = e.background;
      w ? w.isColor && (v.color.copy(w), e.background = null, p = true) : (v.color.copy(mu), p = true);
      for (let y = 0; y < 6; y++) {
        const x = y % 3;
        x === 0 ? (l.up.set(0, c[y], 0), l.position.set(r.x, r.y, r.z), l.lookAt(r.x + h[y], r.y, r.z)) : x === 1 ? (l.up.set(0, 0, c[y]), l.position.set(r.x, r.y, r.z), l.lookAt(r.x, r.y + h[y], r.z)) : (l.up.set(0, c[y], 0), l.position.set(r.x, r.y, r.z), l.lookAt(r.x, r.y, r.z + h[y]));
        const C = this._cubeSize;
        ia(i, x * C, y > 2 ? C : 0, C, C), u.setRenderTarget(i), p && u.render(m, l), u.render(e, l);
      }
      m.geometry.dispose(), m.material.dispose(), u.toneMapping = f, u.autoClear = d, e.background = w;
    }
    _textureToCubeUV(e, t) {
      const n = this._renderer, i = e.mapping === fs || e.mapping === ps;
      i ? (this._cubemapMaterial === null && (this._cubemapMaterial = yu()), this._cubemapMaterial.uniforms.flipEnvMap.value = e.isRenderTargetTexture === false ? -1 : 1) : this._equirectMaterial === null && (this._equirectMaterial = _u());
      const r = i ? this._cubemapMaterial : this._equirectMaterial, a = new At(this._lodPlanes[0], r), o = r.uniforms;
      o.envMap.value = e;
      const l = this._cubeSize;
      ia(t, 0, 0, 3 * l, 2 * l), n.setRenderTarget(t), n.render(a, go);
    }
    _applyPMREM(e) {
      const t = this._renderer, n = t.autoClear;
      t.autoClear = false;
      const i = this._lodPlanes.length;
      for (let r = 1; r < i; r++) {
        const a = Math.sqrt(this._sigmas[r] * this._sigmas[r] - this._sigmas[r - 1] * this._sigmas[r - 1]), o = gu[(i - r - 1) % gu.length];
        this._blur(e, r - 1, r, a, o);
      }
      t.autoClear = n;
    }
    _blur(e, t, n, i, r) {
      const a = this._pingPongRenderTarget;
      this._halfBlur(e, a, t, n, i, "latitudinal", r), this._halfBlur(a, e, n, n, i, "longitudinal", r);
    }
    _halfBlur(e, t, n, i, r, a, o) {
      const l = this._renderer, c = this._blurMaterial;
      a !== "latitudinal" && a !== "longitudinal" && console.error("blur direction must be either latitudinal or longitudinal!");
      const h = 3, u = new At(this._lodPlanes[i], c), d = c.uniforms, f = this._sizeLods[n] - 1, g = isFinite(r) ? Math.PI / (2 * f) : 2 * Math.PI / (2 * bi - 1), v = r / g, m = isFinite(r) ? 1 + Math.floor(h * v) : bi;
      m > bi && console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${bi}`);
      const p = [];
      let w = 0;
      for (let R = 0; R < bi; ++R) {
        const D = R / v, M = Math.exp(-D * D / 2);
        p.push(M), R === 0 ? w += M : R < m && (w += 2 * M);
      }
      for (let R = 0; R < p.length; R++)
        p[R] = p[R] / w;
      d.envMap.value = e.texture, d.samples.value = m, d.weights.value = p, d.latitudinal.value = a === "latitudinal", o && (d.poleAxis.value = o);
      const { _lodMax: y } = this;
      d.dTheta.value = g, d.mipInt.value = y - n;
      const x = this._sizeLods[i], C = 3 * x * (i > y - ss ? i - y + ss : 0), A = 4 * (this._cubeSize - x);
      ia(t, C, A, 3 * x, 2 * x), l.setRenderTarget(t), l.render(u, go);
    }
  };
  function w1(s) {
    const e = [], t = [], n = [];
    let i = s;
    const r = s - ss + 1 + pu.length;
    for (let a = 0; a < r; a++) {
      const o = Math.pow(2, i);
      t.push(o);
      let l = 1 / o;
      a > s - ss ? l = pu[a - s + ss - 1] : a === 0 && (l = 0), n.push(l);
      const c = 1 / (o - 2), h = -c, u = 1 + c, d = [h, h, u, h, u, u, h, h, u, u, h, u], f = 6, g = 6, v = 3, m = 2, p = 1, w = new Float32Array(v * g * f), y = new Float32Array(m * g * f), x = new Float32Array(p * g * f);
      for (let A = 0; A < f; A++) {
        const R = A % 3 * 2 / 3 - 1, D = A > 2 ? 0 : -1, M = [R, D, 0, R + 2 / 3, D, 0, R + 2 / 3, D + 1, 0, R, D, 0, R + 2 / 3, D + 1, 0, R, D + 1, 0];
        w.set(M, v * g * A), y.set(d, m * g * A);
        const S = [A, A, A, A, A, A];
        x.set(S, p * g * A);
      }
      const C = new Ft();
      C.setAttribute("position", new kt(w, v)), C.setAttribute("uv", new kt(y, m)), C.setAttribute("faceIndex", new kt(x, p)), e.push(C), i > ss && i--;
    }
    return { lodPlanes: e, sizeLods: t, sigmas: n };
  }
  function xu(s, e, t) {
    const n = new Ai(s, e, t);
    return n.texture.mapping = Ca, n.texture.name = "PMREM.cubeUv", n.scissorTest = true, n;
  }
  function ia(s, e, t, n, i) {
    s.viewport.set(e, t, n, i), s.scissor.set(e, t, n, i);
  }
  function E1(s, e, t) {
    const n = new Float32Array(bi), i = new P(0, 1, 0);
    return new ui({ name: "SphericalGaussianBlur", defines: { n: bi, CUBEUV_TEXEL_WIDTH: 1 / e, CUBEUV_TEXEL_HEIGHT: 1 / t, CUBEUV_MAX_MIP: `${s}.0` }, uniforms: { envMap: { value: null }, samples: { value: 1 }, weights: { value: n }, latitudinal: { value: false }, dTheta: { value: 0 }, mipInt: { value: 0 }, poleAxis: { value: i } }, vertexShader: sc(), fragmentShader: `

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`, blending: ai, depthTest: false, depthWrite: false });
  }
  function _u() {
    return new ui({ name: "EquirectangularToCubeUV", uniforms: { envMap: { value: null } }, vertexShader: sc(), fragmentShader: `

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`, blending: ai, depthTest: false, depthWrite: false });
  }
  function yu() {
    return new ui({ name: "CubemapToCubeUV", uniforms: { envMap: { value: null }, flipEnvMap: { value: -1 } }, vertexShader: sc(), fragmentShader: `

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`, blending: ai, depthTest: false, depthWrite: false });
  }
  function sc() {
    return `

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`;
  }
  function T1(s) {
    let e = /* @__PURE__ */ new WeakMap(), t = null;
    function n(o) {
      if (o && o.isTexture) {
        const l = o.mapping, c = l === ma || l === Wo, h = l === fs || l === ps;
        if (c || h) {
          let u = e.get(o);
          const d = u !== void 0 ? u.texture.pmremVersion : 0;
          if (o.isRenderTargetTexture && o.pmremVersion !== d)
            return t === null && (t = new vu(s)), u = c ? t.fromEquirectangular(o, u) : t.fromCubemap(o, u), u.texture.pmremVersion = o.pmremVersion, e.set(o, u), u.texture;
          if (u !== void 0)
            return u.texture;
          {
            const f = o.image;
            return c && f && f.height > 0 || h && f && i(f) ? (t === null && (t = new vu(s)), u = c ? t.fromEquirectangular(o) : t.fromCubemap(o), u.texture.pmremVersion = o.pmremVersion, e.set(o, u), o.addEventListener("dispose", r), u.texture) : null;
          }
        }
      }
      return o;
    }
    function i(o) {
      let l = 0;
      const c = 6;
      for (let h = 0; h < c; h++)
        o[h] !== void 0 && l++;
      return l === c;
    }
    function r(o) {
      const l = o.target;
      l.removeEventListener("dispose", r);
      const c = e.get(l);
      c !== void 0 && (e.delete(l), c.dispose());
    }
    function a() {
      e = /* @__PURE__ */ new WeakMap(), t !== null && (t.dispose(), t = null);
    }
    return { get: n, dispose: a };
  }
  function A1(s) {
    const e = {};
    function t(n) {
      if (e[n] !== void 0)
        return e[n];
      let i;
      switch (n) {
        case "WEBGL_depth_texture":
          i = s.getExtension("WEBGL_depth_texture") || s.getExtension("MOZ_WEBGL_depth_texture") || s.getExtension("WEBKIT_WEBGL_depth_texture");
          break;
        case "EXT_texture_filter_anisotropic":
          i = s.getExtension("EXT_texture_filter_anisotropic") || s.getExtension("MOZ_EXT_texture_filter_anisotropic") || s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
          break;
        case "WEBGL_compressed_texture_s3tc":
          i = s.getExtension("WEBGL_compressed_texture_s3tc") || s.getExtension("MOZ_WEBGL_compressed_texture_s3tc") || s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");
          break;
        case "WEBGL_compressed_texture_pvrtc":
          i = s.getExtension("WEBGL_compressed_texture_pvrtc") || s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");
          break;
        default:
          i = s.getExtension(n);
      }
      return e[n] = i, i;
    }
    return { has: function(n) {
      return t(n) !== null;
    }, init: function() {
      t("EXT_color_buffer_float"), t("WEBGL_clip_cull_distance"), t("OES_texture_float_linear"), t("EXT_color_buffer_half_float"), t("WEBGL_multisampled_render_to_texture"), t("WEBGL_render_shared_exponent");
    }, get: function(n) {
      const i = t(n);
      return i === null && rr("THREE.WebGLRenderer: " + n + " extension not supported."), i;
    } };
  }
  function C1(s, e, t, n) {
    const i = {}, r = /* @__PURE__ */ new WeakMap();
    function a(u) {
      const d = u.target;
      d.index !== null && e.remove(d.index);
      for (const g in d.attributes)
        e.remove(d.attributes[g]);
      d.removeEventListener("dispose", a), delete i[d.id];
      const f = r.get(d);
      f && (e.remove(f), r.delete(d)), n.releaseStatesOfGeometry(d), d.isInstancedBufferGeometry === true && delete d._maxInstanceCount, t.memory.geometries--;
    }
    function o(u, d) {
      return i[d.id] === true || (d.addEventListener("dispose", a), i[d.id] = true, t.memory.geometries++), d;
    }
    function l(u) {
      const d = u.attributes;
      for (const f in d)
        e.update(d[f], s.ARRAY_BUFFER);
    }
    function c(u) {
      const d = [], f = u.index, g = u.attributes.position;
      let v = 0;
      if (f !== null) {
        const w = f.array;
        v = f.version;
        for (let y = 0, x = w.length; y < x; y += 3) {
          const C = w[y + 0], A = w[y + 1], R = w[y + 2];
          d.push(C, A, A, R, R, C);
        }
      } else if (g !== void 0) {
        const w = g.array;
        v = g.version;
        for (let y = 0, x = w.length / 3 - 1; y < x; y += 3) {
          const C = y + 0, A = y + 1, R = y + 2;
          d.push(C, A, A, R, R, C);
        }
      } else
        return;
      const m = new (Mh(d) ? wh : Xl)(d, 1);
      m.version = v;
      const p = r.get(u);
      p && e.remove(p), r.set(u, m);
    }
    function h(u) {
      const d = r.get(u);
      if (d) {
        const f = u.index;
        f !== null && d.version < f.version && c(u);
      } else
        c(u);
      return r.get(u);
    }
    return { get: o, update: l, getWireframeAttribute: h };
  }
  function R1(s, e, t) {
    let n;
    function i(d) {
      n = d;
    }
    let r, a;
    function o(d) {
      r = d.type, a = d.bytesPerElement;
    }
    function l(d, f) {
      s.drawElements(n, f, r, d * a), t.update(f, n, 1);
    }
    function c(d, f, g) {
      g !== 0 && (s.drawElementsInstanced(n, f, r, d * a, g), t.update(f, n, g));
    }
    function h(d, f, g) {
      if (g === 0)
        return;
      e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n, f, 0, r, d, 0, g);
      let m = 0;
      for (let p = 0; p < g; p++)
        m += f[p];
      t.update(m, n, 1);
    }
    function u(d, f, g, v) {
      if (g === 0)
        return;
      const m = e.get("WEBGL_multi_draw");
      if (m === null)
        for (let p = 0; p < d.length; p++)
          c(d[p] / a, f[p], v[p]);
      else {
        m.multiDrawElementsInstancedWEBGL(n, f, 0, r, d, 0, v, 0, g);
        let p = 0;
        for (let w = 0; w < g; w++)
          p += f[w] * v[w];
        t.update(p, n, 1);
      }
    }
    this.setMode = i, this.setIndex = o, this.render = l, this.renderInstances = c, this.renderMultiDraw = h, this.renderMultiDrawInstances = u;
  }
  function P1(s) {
    const e = { geometries: 0, textures: 0 }, t = { frame: 0, calls: 0, triangles: 0, points: 0, lines: 0 };
    function n(r, a, o) {
      switch (t.calls++, a) {
        case s.TRIANGLES:
          t.triangles += o * (r / 3);
          break;
        case s.LINES:
          t.lines += o * (r / 2);
          break;
        case s.LINE_STRIP:
          t.lines += o * (r - 1);
          break;
        case s.LINE_LOOP:
          t.lines += o * r;
          break;
        case s.POINTS:
          t.points += o * r;
          break;
        default:
          console.error("THREE.WebGLInfo: Unknown draw mode:", a);
          break;
      }
    }
    function i() {
      t.calls = 0, t.triangles = 0, t.points = 0, t.lines = 0;
    }
    return { memory: e, render: t, programs: null, autoReset: true, reset: i, update: n };
  }
  function I1(s, e, t) {
    const n = /* @__PURE__ */ new WeakMap(), i = new Ye();
    function r(a, o, l) {
      const c = a.morphTargetInfluences, h = o.morphAttributes.position || o.morphAttributes.normal || o.morphAttributes.color, u = h !== void 0 ? h.length : 0;
      let d = n.get(o);
      if (d === void 0 || d.count !== u) {
        let S = function() {
          D.dispose(), n.delete(o), o.removeEventListener("dispose", S);
        };
        var f = S;
        d !== void 0 && d.texture.dispose();
        const g = o.morphAttributes.position !== void 0, v = o.morphAttributes.normal !== void 0, m = o.morphAttributes.color !== void 0, p = o.morphAttributes.position || [], w = o.morphAttributes.normal || [], y = o.morphAttributes.color || [];
        let x = 0;
        g === true && (x = 1), v === true && (x = 2), m === true && (x = 3);
        let C = o.attributes.position.count * x, A = 1;
        C > e.maxTextureSize && (A = Math.ceil(C / e.maxTextureSize), C = e.maxTextureSize);
        const R = new Float32Array(C * A * 4 * u), D = new Sh(R, C, A, u);
        D.type = Dn, D.needsUpdate = true;
        const M = x * 4;
        for (let E = 0; E < u; E++) {
          const L = p[E], O = w[E], H = y[E], X = C * A * 4 * E;
          for (let W = 0; W < L.count; W++) {
            const $ = W * M;
            g === true && (i.fromBufferAttribute(L, W), R[X + $ + 0] = i.x, R[X + $ + 1] = i.y, R[X + $ + 2] = i.z, R[X + $ + 3] = 0), v === true && (i.fromBufferAttribute(O, W), R[X + $ + 4] = i.x, R[X + $ + 5] = i.y, R[X + $ + 6] = i.z, R[X + $ + 7] = 0), m === true && (i.fromBufferAttribute(H, W), R[X + $ + 8] = i.x, R[X + $ + 9] = i.y, R[X + $ + 10] = i.z, R[X + $ + 11] = H.itemSize === 4 ? i.w : 1);
          }
        }
        d = { count: u, texture: D, size: new Ue(C, A) }, n.set(o, d), o.addEventListener("dispose", S);
      }
      if (a.isInstancedMesh === true && a.morphTexture !== null)
        l.getUniforms().setValue(s, "morphTexture", a.morphTexture, t);
      else {
        let g = 0;
        for (let m = 0; m < c.length; m++)
          g += c[m];
        const v = o.morphTargetsRelative ? 1 : 1 - g;
        l.getUniforms().setValue(s, "morphTargetBaseInfluence", v), l.getUniforms().setValue(s, "morphTargetInfluences", c);
      }
      l.getUniforms().setValue(s, "morphTargetsTexture", d.texture, t), l.getUniforms().setValue(s, "morphTargetsTextureSize", d.size);
    }
    return { update: r };
  }
  function D1(s, e, t, n) {
    let i = /* @__PURE__ */ new WeakMap();
    function r(l) {
      const c = n.render.frame, h = l.geometry, u = e.get(l, h);
      if (i.get(u) !== c && (e.update(u), i.set(u, c)), l.isInstancedMesh && (l.hasEventListener("dispose", o) === false && l.addEventListener("dispose", o), i.get(l) !== c && (t.update(l.instanceMatrix, s.ARRAY_BUFFER), l.instanceColor !== null && t.update(l.instanceColor, s.ARRAY_BUFFER), i.set(l, c))), l.isSkinnedMesh) {
        const d = l.skeleton;
        i.get(d) !== c && (d.update(), i.set(d, c));
      }
      return u;
    }
    function a() {
      i = /* @__PURE__ */ new WeakMap();
    }
    function o(l) {
      const c = l.target;
      c.removeEventListener("dispose", o), t.remove(c.instanceMatrix), c.instanceColor !== null && t.remove(c.instanceColor);
    }
    return { update: r, dispose: a };
  }
  var Wh = new Ut();
  var Mu = new Ph(1, 1);
  var Xh = new Sh();
  var qh = new op();
  var Yh = new Ah();
  var Su = [];
  var bu = [];
  var wu = new Float32Array(16);
  var Eu = new Float32Array(9);
  var Tu = new Float32Array(4);
  function As(s, e, t) {
    const n = s[0];
    if (n <= 0 || n > 0)
      return s;
    const i = e * t;
    let r = Su[i];
    if (r === void 0 && (r = new Float32Array(i), Su[i] = r), e !== 0) {
      n.toArray(r, 0);
      for (let a = 1, o = 0; a !== e; ++a)
        o += t, s[a].toArray(r, o);
    }
    return r;
  }
  function Rt(s, e) {
    if (s.length !== e.length)
      return false;
    for (let t = 0, n = s.length; t < n; t++)
      if (s[t] !== e[t])
        return false;
    return true;
  }
  function Pt(s, e) {
    for (let t = 0, n = e.length; t < n; t++)
      s[t] = e[t];
  }
  function Da(s, e) {
    let t = bu[e];
    t === void 0 && (t = new Int32Array(e), bu[e] = t);
    for (let n = 0; n !== e; ++n)
      t[n] = s.allocateTextureUnit();
    return t;
  }
  function L1(s, e) {
    const t = this.cache;
    t[0] !== e && (s.uniform1f(this.addr, e), t[0] = e);
  }
  function U1(s, e) {
    const t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y) && (s.uniform2f(this.addr, e.x, e.y), t[0] = e.x, t[1] = e.y);
    else {
      if (Rt(t, e))
        return;
      s.uniform2fv(this.addr, e), Pt(t, e);
    }
  }
  function F1(s, e) {
    const t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y || t[2] !== e.z) && (s.uniform3f(this.addr, e.x, e.y, e.z), t[0] = e.x, t[1] = e.y, t[2] = e.z);
    else if (e.r !== void 0)
      (t[0] !== e.r || t[1] !== e.g || t[2] !== e.b) && (s.uniform3f(this.addr, e.r, e.g, e.b), t[0] = e.r, t[1] = e.g, t[2] = e.b);
    else {
      if (Rt(t, e))
        return;
      s.uniform3fv(this.addr, e), Pt(t, e);
    }
  }
  function N1(s, e) {
    const t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y || t[2] !== e.z || t[3] !== e.w) && (s.uniform4f(this.addr, e.x, e.y, e.z, e.w), t[0] = e.x, t[1] = e.y, t[2] = e.z, t[3] = e.w);
    else {
      if (Rt(t, e))
        return;
      s.uniform4fv(this.addr, e), Pt(t, e);
    }
  }
  function O1(s, e) {
    const t = this.cache, n = e.elements;
    if (n === void 0) {
      if (Rt(t, e))
        return;
      s.uniformMatrix2fv(this.addr, false, e), Pt(t, e);
    } else {
      if (Rt(t, n))
        return;
      Tu.set(n), s.uniformMatrix2fv(this.addr, false, Tu), Pt(t, n);
    }
  }
  function B1(s, e) {
    const t = this.cache, n = e.elements;
    if (n === void 0) {
      if (Rt(t, e))
        return;
      s.uniformMatrix3fv(this.addr, false, e), Pt(t, e);
    } else {
      if (Rt(t, n))
        return;
      Eu.set(n), s.uniformMatrix3fv(this.addr, false, Eu), Pt(t, n);
    }
  }
  function z1(s, e) {
    const t = this.cache, n = e.elements;
    if (n === void 0) {
      if (Rt(t, e))
        return;
      s.uniformMatrix4fv(this.addr, false, e), Pt(t, e);
    } else {
      if (Rt(t, n))
        return;
      wu.set(n), s.uniformMatrix4fv(this.addr, false, wu), Pt(t, n);
    }
  }
  function k1(s, e) {
    const t = this.cache;
    t[0] !== e && (s.uniform1i(this.addr, e), t[0] = e);
  }
  function V1(s, e) {
    const t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y) && (s.uniform2i(this.addr, e.x, e.y), t[0] = e.x, t[1] = e.y);
    else {
      if (Rt(t, e))
        return;
      s.uniform2iv(this.addr, e), Pt(t, e);
    }
  }
  function H1(s, e) {
    const t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y || t[2] !== e.z) && (s.uniform3i(this.addr, e.x, e.y, e.z), t[0] = e.x, t[1] = e.y, t[2] = e.z);
    else {
      if (Rt(t, e))
        return;
      s.uniform3iv(this.addr, e), Pt(t, e);
    }
  }
  function G1(s, e) {
    const t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y || t[2] !== e.z || t[3] !== e.w) && (s.uniform4i(this.addr, e.x, e.y, e.z, e.w), t[0] = e.x, t[1] = e.y, t[2] = e.z, t[3] = e.w);
    else {
      if (Rt(t, e))
        return;
      s.uniform4iv(this.addr, e), Pt(t, e);
    }
  }
  function W1(s, e) {
    const t = this.cache;
    t[0] !== e && (s.uniform1ui(this.addr, e), t[0] = e);
  }
  function X1(s, e) {
    const t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y) && (s.uniform2ui(this.addr, e.x, e.y), t[0] = e.x, t[1] = e.y);
    else {
      if (Rt(t, e))
        return;
      s.uniform2uiv(this.addr, e), Pt(t, e);
    }
  }
  function q1(s, e) {
    const t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y || t[2] !== e.z) && (s.uniform3ui(this.addr, e.x, e.y, e.z), t[0] = e.x, t[1] = e.y, t[2] = e.z);
    else {
      if (Rt(t, e))
        return;
      s.uniform3uiv(this.addr, e), Pt(t, e);
    }
  }
  function Y1(s, e) {
    const t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y || t[2] !== e.z || t[3] !== e.w) && (s.uniform4ui(this.addr, e.x, e.y, e.z, e.w), t[0] = e.x, t[1] = e.y, t[2] = e.z, t[3] = e.w);
    else {
      if (Rt(t, e))
        return;
      s.uniform4uiv(this.addr, e), Pt(t, e);
    }
  }
  function Z1(s, e, t) {
    const n = this.cache, i = t.allocateTextureUnit();
    n[0] !== i && (s.uniform1i(this.addr, i), n[0] = i);
    let r;
    this.type === s.SAMPLER_2D_SHADOW ? (Mu.compareFunction = yh, r = Mu) : r = Wh, t.setTexture2D(e || r, i);
  }
  function j1(s, e, t) {
    const n = this.cache, i = t.allocateTextureUnit();
    n[0] !== i && (s.uniform1i(this.addr, i), n[0] = i), t.setTexture3D(e || qh, i);
  }
  function $1(s, e, t) {
    const n = this.cache, i = t.allocateTextureUnit();
    n[0] !== i && (s.uniform1i(this.addr, i), n[0] = i), t.setTextureCube(e || Yh, i);
  }
  function K1(s, e, t) {
    const n = this.cache, i = t.allocateTextureUnit();
    n[0] !== i && (s.uniform1i(this.addr, i), n[0] = i), t.setTexture2DArray(e || Xh, i);
  }
  function Q1(s) {
    switch (s) {
      case 5126:
        return L1;
      case 35664:
        return U1;
      case 35665:
        return F1;
      case 35666:
        return N1;
      case 35674:
        return O1;
      case 35675:
        return B1;
      case 35676:
        return z1;
      case 5124:
      case 35670:
        return k1;
      case 35667:
      case 35671:
        return V1;
      case 35668:
      case 35672:
        return H1;
      case 35669:
      case 35673:
        return G1;
      case 5125:
        return W1;
      case 36294:
        return X1;
      case 36295:
        return q1;
      case 36296:
        return Y1;
      case 35678:
      case 36198:
      case 36298:
      case 36306:
      case 35682:
        return Z1;
      case 35679:
      case 36299:
      case 36307:
        return j1;
      case 35680:
      case 36300:
      case 36308:
      case 36293:
        return $1;
      case 36289:
      case 36303:
      case 36311:
      case 36292:
        return K1;
    }
  }
  function J1(s, e) {
    s.uniform1fv(this.addr, e);
  }
  function ev(s, e) {
    const t = As(e, this.size, 2);
    s.uniform2fv(this.addr, t);
  }
  function tv(s, e) {
    const t = As(e, this.size, 3);
    s.uniform3fv(this.addr, t);
  }
  function nv(s, e) {
    const t = As(e, this.size, 4);
    s.uniform4fv(this.addr, t);
  }
  function iv(s, e) {
    const t = As(e, this.size, 4);
    s.uniformMatrix2fv(this.addr, false, t);
  }
  function sv(s, e) {
    const t = As(e, this.size, 9);
    s.uniformMatrix3fv(this.addr, false, t);
  }
  function rv(s, e) {
    const t = As(e, this.size, 16);
    s.uniformMatrix4fv(this.addr, false, t);
  }
  function av(s, e) {
    s.uniform1iv(this.addr, e);
  }
  function ov(s, e) {
    s.uniform2iv(this.addr, e);
  }
  function lv(s, e) {
    s.uniform3iv(this.addr, e);
  }
  function cv(s, e) {
    s.uniform4iv(this.addr, e);
  }
  function uv(s, e) {
    s.uniform1uiv(this.addr, e);
  }
  function hv(s, e) {
    s.uniform2uiv(this.addr, e);
  }
  function dv(s, e) {
    s.uniform3uiv(this.addr, e);
  }
  function fv(s, e) {
    s.uniform4uiv(this.addr, e);
  }
  function pv(s, e, t) {
    const n = this.cache, i = e.length, r = Da(t, i);
    Rt(n, r) || (s.uniform1iv(this.addr, r), Pt(n, r));
    for (let a = 0; a !== i; ++a)
      t.setTexture2D(e[a] || Wh, r[a]);
  }
  function mv(s, e, t) {
    const n = this.cache, i = e.length, r = Da(t, i);
    Rt(n, r) || (s.uniform1iv(this.addr, r), Pt(n, r));
    for (let a = 0; a !== i; ++a)
      t.setTexture3D(e[a] || qh, r[a]);
  }
  function gv(s, e, t) {
    const n = this.cache, i = e.length, r = Da(t, i);
    Rt(n, r) || (s.uniform1iv(this.addr, r), Pt(n, r));
    for (let a = 0; a !== i; ++a)
      t.setTextureCube(e[a] || Yh, r[a]);
  }
  function vv(s, e, t) {
    const n = this.cache, i = e.length, r = Da(t, i);
    Rt(n, r) || (s.uniform1iv(this.addr, r), Pt(n, r));
    for (let a = 0; a !== i; ++a)
      t.setTexture2DArray(e[a] || Xh, r[a]);
  }
  function xv(s) {
    switch (s) {
      case 5126:
        return J1;
      case 35664:
        return ev;
      case 35665:
        return tv;
      case 35666:
        return nv;
      case 35674:
        return iv;
      case 35675:
        return sv;
      case 35676:
        return rv;
      case 5124:
      case 35670:
        return av;
      case 35667:
      case 35671:
        return ov;
      case 35668:
      case 35672:
        return lv;
      case 35669:
      case 35673:
        return cv;
      case 5125:
        return uv;
      case 36294:
        return hv;
      case 36295:
        return dv;
      case 36296:
        return fv;
      case 35678:
      case 36198:
      case 36298:
      case 36306:
      case 35682:
        return pv;
      case 35679:
      case 36299:
      case 36307:
        return mv;
      case 35680:
      case 36300:
      case 36308:
      case 36293:
        return gv;
      case 36289:
      case 36303:
      case 36311:
      case 36292:
        return vv;
    }
  }
  var _v = class {
    constructor(e, t, n) {
      this.id = e, this.addr = n, this.cache = [], this.type = t.type, this.setValue = Q1(t.type);
    }
  };
  var yv = class {
    constructor(e, t, n) {
      this.id = e, this.addr = n, this.cache = [], this.type = t.type, this.size = t.size, this.setValue = xv(t.type);
    }
  };
  var Mv = class {
    constructor(e) {
      this.id = e, this.seq = [], this.map = {};
    }
    setValue(e, t, n) {
      const i = this.seq;
      for (let r = 0, a = i.length; r !== a; ++r) {
        const o = i[r];
        o.setValue(e, t[o.id], n);
      }
    }
  };
  var Mo = /(\w+)(\])?(\[|\.)?/g;
  function Au(s, e) {
    s.seq.push(e), s.map[e.id] = e;
  }
  function Sv(s, e, t) {
    const n = s.name, i = n.length;
    for (Mo.lastIndex = 0; ; ) {
      const r = Mo.exec(n), a = Mo.lastIndex;
      let o = r[1];
      const l = r[2] === "]", c = r[3];
      if (l && (o = o | 0), c === void 0 || c === "[" && a + 2 === i) {
        Au(t, c === void 0 ? new _v(o, s, e) : new yv(o, s, e));
        break;
      } else {
        let u = t.map[o];
        u === void 0 && (u = new Mv(o), Au(t, u)), t = u;
      }
    }
  }
  var da = class {
    constructor(e, t) {
      this.seq = [], this.map = {};
      const n = e.getProgramParameter(t, e.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; ++i) {
        const r = e.getActiveUniform(t, i), a = e.getUniformLocation(t, r.name);
        Sv(r, a, this);
      }
    }
    setValue(e, t, n, i) {
      const r = this.map[t];
      r !== void 0 && r.setValue(e, n, i);
    }
    setOptional(e, t, n) {
      const i = t[n];
      i !== void 0 && this.setValue(e, n, i);
    }
    static upload(e, t, n, i) {
      for (let r = 0, a = t.length; r !== a; ++r) {
        const o = t[r], l = n[o.id];
        l.needsUpdate !== false && o.setValue(e, l.value, i);
      }
    }
    static seqWithValue(e, t) {
      const n = [];
      for (let i = 0, r = e.length; i !== r; ++i) {
        const a = e[i];
        a.id in t && n.push(a);
      }
      return n;
    }
  };
  function Cu(s, e, t) {
    const n = s.createShader(e);
    return s.shaderSource(n, t), s.compileShader(n), n;
  }
  var bv = 37297;
  var wv = 0;
  function Ev(s, e) {
    const t = s.split(`
`), n = [], i = Math.max(e - 6, 0), r = Math.min(e + 6, t.length);
    for (let a = i; a < r; a++) {
      const o = a + 1;
      n.push(`${o === e ? ">" : " "} ${o}: ${t[a]}`);
    }
    return n.join(`
`);
  }
  var Ru = new Oe();
  function Tv(s) {
    He._getMatrix(Ru, He.workingColorSpace, s);
    const e = `mat3( ${Ru.elements.map((t) => t.toFixed(4))} )`;
    switch (He.getTransfer(s)) {
      case va:
        return [e, "LinearTransferOETF"];
      case it:
        return [e, "sRGBTransferOETF"];
      default:
        return console.warn("THREE.WebGLProgram: Unsupported color space: ", s), [e, "LinearTransferOETF"];
    }
  }
  function Pu(s, e, t) {
    const n = s.getShaderParameter(e, s.COMPILE_STATUS), r = (s.getShaderInfoLog(e) || "").trim();
    if (n && r === "")
      return "";
    const a = /ERROR: 0:(\d+)/.exec(r);
    if (a) {
      const o = parseInt(a[1]);
      return t.toUpperCase() + `

` + r + `

` + Ev(s.getShaderSource(e), o);
    } else
      return r;
  }
  function Av(s, e) {
    const t = Tv(e);
    return [`vec4 ${s}( vec4 value ) {`, `	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`, "}"].join(`
`);
  }
  function Cv(s, e) {
    let t;
    switch (e) {
      case xf:
        t = "Linear";
        break;
      case _f:
        t = "Reinhard";
        break;
      case yf:
        t = "Cineon";
        break;
      case Mf:
        t = "ACESFilmic";
        break;
      case bf:
        t = "AgX";
        break;
      case wf:
        t = "Neutral";
        break;
      case Sf:
        t = "Custom";
        break;
      default:
        console.warn("THREE.WebGLProgram: Unsupported toneMapping:", e), t = "Linear";
    }
    return "vec3 " + s + "( vec3 color ) { return " + t + "ToneMapping( color ); }";
  }
  var sa = new P();
  function Rv() {
    He.getLuminanceCoefficients(sa);
    const s = sa.x.toFixed(4), e = sa.y.toFixed(4), t = sa.z.toFixed(4);
    return ["float luminance( const in vec3 rgb ) {", `	const vec3 weights = vec3( ${s}, ${e}, ${t} );`, "	return dot( weights, rgb );", "}"].join(`
`);
  }
  function Pv(s) {
    return [s.extensionClipCullDistance ? "#extension GL_ANGLE_clip_cull_distance : require" : "", s.extensionMultiDraw ? "#extension GL_ANGLE_multi_draw : require" : ""].filter(Ws).join(`
`);
  }
  function Iv(s) {
    const e = [];
    for (const t in s) {
      const n = s[t];
      n !== false && e.push("#define " + t + " " + n);
    }
    return e.join(`
`);
  }
  function Dv(s, e) {
    const t = {}, n = s.getProgramParameter(e, s.ACTIVE_ATTRIBUTES);
    for (let i = 0; i < n; i++) {
      const r = s.getActiveAttrib(e, i), a = r.name;
      let o = 1;
      r.type === s.FLOAT_MAT2 && (o = 2), r.type === s.FLOAT_MAT3 && (o = 3), r.type === s.FLOAT_MAT4 && (o = 4), t[a] = { type: r.type, location: s.getAttribLocation(e, a), locationSize: o };
    }
    return t;
  }
  function Ws(s) {
    return s !== "";
  }
  function Iu(s, e) {
    const t = e.numSpotLightShadows + e.numSpotLightMaps - e.numSpotLightShadowsWithMaps;
    return s.replace(/NUM_DIR_LIGHTS/g, e.numDirLights).replace(/NUM_SPOT_LIGHTS/g, e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g, e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g, t).replace(/NUM_RECT_AREA_LIGHTS/g, e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g, e.numPointLights).replace(/NUM_HEMI_LIGHTS/g, e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g, e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g, e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g, e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g, e.numPointLightShadows);
  }
  function Du(s, e) {
    return s.replace(/NUM_CLIPPING_PLANES/g, e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g, e.numClippingPlanes - e.numClipIntersection);
  }
  var Lv = /^[ \t]*#include +<([\w\d./]+)>/gm;
  function Al(s) {
    return s.replace(Lv, Fv);
  }
  var Uv = /* @__PURE__ */ new Map();
  function Fv(s, e) {
    let t = Ve[e];
    if (t === void 0) {
      const n = Uv.get(e);
      if (n !== void 0)
        t = Ve[n], console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.', e, n);
      else
        throw new Error("Can not resolve #include <" + e + ">");
    }
    return Al(t);
  }
  var Nv = /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;
  function Lu(s) {
    return s.replace(Nv, Ov);
  }
  function Ov(s, e, t, n) {
    let i = "";
    for (let r = parseInt(e); r < parseInt(t); r++)
      i += n.replace(/\[\s*i\s*\]/g, "[ " + r + " ]").replace(/UNROLLED_LOOP_INDEX/g, r);
    return i;
  }
  function Uu(s) {
    let e = `precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;
    return s.precision === "highp" ? e += `
#define HIGH_PRECISION` : s.precision === "mediump" ? e += `
#define MEDIUM_PRECISION` : s.precision === "lowp" && (e += `
#define LOW_PRECISION`), e;
  }
  function Bv(s) {
    let e = "SHADOWMAP_TYPE_BASIC";
    return s.shadowMapType === uh ? e = "SHADOWMAP_TYPE_PCF" : s.shadowMapType === $d ? e = "SHADOWMAP_TYPE_PCF_SOFT" : s.shadowMapType === Xn && (e = "SHADOWMAP_TYPE_VSM"), e;
  }
  function zv(s) {
    let e = "ENVMAP_TYPE_CUBE";
    if (s.envMap)
      switch (s.envMapMode) {
        case fs:
        case ps:
          e = "ENVMAP_TYPE_CUBE";
          break;
        case Ca:
          e = "ENVMAP_TYPE_CUBE_UV";
          break;
      }
    return e;
  }
  function kv(s) {
    let e = "ENVMAP_MODE_REFLECTION";
    return s.envMap && s.envMapMode === ps && (e = "ENVMAP_MODE_REFRACTION"), e;
  }
  function Vv(s) {
    let e = "ENVMAP_BLENDING_NONE";
    if (s.envMap)
      switch (s.combine) {
        case Aa:
          e = "ENVMAP_BLENDING_MULTIPLY";
          break;
        case gf:
          e = "ENVMAP_BLENDING_MIX";
          break;
        case vf:
          e = "ENVMAP_BLENDING_ADD";
          break;
      }
    return e;
  }
  function Hv(s) {
    const e = s.envMapCubeUVHeight;
    if (e === null)
      return null;
    const t = Math.log2(e) - 2, n = 1 / e;
    return { texelWidth: 1 / (3 * Math.max(Math.pow(2, t), 112)), texelHeight: n, maxMip: t };
  }
  function Gv(s, e, t, n) {
    const i = s.getContext(), r = t.defines;
    let a = t.vertexShader, o = t.fragmentShader;
    const l = Bv(t), c = zv(t), h = kv(t), u = Vv(t), d = Hv(t), f = Pv(t), g = Iv(r), v = i.createProgram();
    let m, p, w = t.glslVersion ? "#version " + t.glslVersion + `
` : "";
    t.isRawShaderMaterial ? (m = ["#define SHADER_TYPE " + t.shaderType, "#define SHADER_NAME " + t.shaderName, g].filter(Ws).join(`
`), m.length > 0 && (m += `
`), p = ["#define SHADER_TYPE " + t.shaderType, "#define SHADER_NAME " + t.shaderName, g].filter(Ws).join(`
`), p.length > 0 && (p += `
`)) : (m = [Uu(t), "#define SHADER_TYPE " + t.shaderType, "#define SHADER_NAME " + t.shaderName, g, t.extensionClipCullDistance ? "#define USE_CLIP_DISTANCE" : "", t.batching ? "#define USE_BATCHING" : "", t.batchingColor ? "#define USE_BATCHING_COLOR" : "", t.instancing ? "#define USE_INSTANCING" : "", t.instancingColor ? "#define USE_INSTANCING_COLOR" : "", t.instancingMorph ? "#define USE_INSTANCING_MORPH" : "", t.useFog && t.fog ? "#define USE_FOG" : "", t.useFog && t.fogExp2 ? "#define FOG_EXP2" : "", t.map ? "#define USE_MAP" : "", t.envMap ? "#define USE_ENVMAP" : "", t.envMap ? "#define " + h : "", t.lightMap ? "#define USE_LIGHTMAP" : "", t.aoMap ? "#define USE_AOMAP" : "", t.bumpMap ? "#define USE_BUMPMAP" : "", t.normalMap ? "#define USE_NORMALMAP" : "", t.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "", t.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "", t.displacementMap ? "#define USE_DISPLACEMENTMAP" : "", t.emissiveMap ? "#define USE_EMISSIVEMAP" : "", t.anisotropy ? "#define USE_ANISOTROPY" : "", t.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "", t.clearcoatMap ? "#define USE_CLEARCOATMAP" : "", t.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "", t.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "", t.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "", t.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "", t.specularMap ? "#define USE_SPECULARMAP" : "", t.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "", t.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "", t.roughnessMap ? "#define USE_ROUGHNESSMAP" : "", t.metalnessMap ? "#define USE_METALNESSMAP" : "", t.alphaMap ? "#define USE_ALPHAMAP" : "", t.alphaHash ? "#define USE_ALPHAHASH" : "", t.transmission ? "#define USE_TRANSMISSION" : "", t.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "", t.thicknessMap ? "#define USE_THICKNESSMAP" : "", t.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "", t.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "", t.mapUv ? "#define MAP_UV " + t.mapUv : "", t.alphaMapUv ? "#define ALPHAMAP_UV " + t.alphaMapUv : "", t.lightMapUv ? "#define LIGHTMAP_UV " + t.lightMapUv : "", t.aoMapUv ? "#define AOMAP_UV " + t.aoMapUv : "", t.emissiveMapUv ? "#define EMISSIVEMAP_UV " + t.emissiveMapUv : "", t.bumpMapUv ? "#define BUMPMAP_UV " + t.bumpMapUv : "", t.normalMapUv ? "#define NORMALMAP_UV " + t.normalMapUv : "", t.displacementMapUv ? "#define DISPLACEMENTMAP_UV " + t.displacementMapUv : "", t.metalnessMapUv ? "#define METALNESSMAP_UV " + t.metalnessMapUv : "", t.roughnessMapUv ? "#define ROUGHNESSMAP_UV " + t.roughnessMapUv : "", t.anisotropyMapUv ? "#define ANISOTROPYMAP_UV " + t.anisotropyMapUv : "", t.clearcoatMapUv ? "#define CLEARCOATMAP_UV " + t.clearcoatMapUv : "", t.clearcoatNormalMapUv ? "#define CLEARCOAT_NORMALMAP_UV " + t.clearcoatNormalMapUv : "", t.clearcoatRoughnessMapUv ? "#define CLEARCOAT_ROUGHNESSMAP_UV " + t.clearcoatRoughnessMapUv : "", t.iridescenceMapUv ? "#define IRIDESCENCEMAP_UV " + t.iridescenceMapUv : "", t.iridescenceThicknessMapUv ? "#define IRIDESCENCE_THICKNESSMAP_UV " + t.iridescenceThicknessMapUv : "", t.sheenColorMapUv ? "#define SHEEN_COLORMAP_UV " + t.sheenColorMapUv : "", t.sheenRoughnessMapUv ? "#define SHEEN_ROUGHNESSMAP_UV " + t.sheenRoughnessMapUv : "", t.specularMapUv ? "#define SPECULARMAP_UV " + t.specularMapUv : "", t.specularColorMapUv ? "#define SPECULAR_COLORMAP_UV " + t.specularColorMapUv : "", t.specularIntensityMapUv ? "#define SPECULAR_INTENSITYMAP_UV " + t.specularIntensityMapUv : "", t.transmissionMapUv ? "#define TRANSMISSIONMAP_UV " + t.transmissionMapUv : "", t.thicknessMapUv ? "#define THICKNESSMAP_UV " + t.thicknessMapUv : "", t.vertexTangents && t.flatShading === false ? "#define USE_TANGENT" : "", t.vertexColors ? "#define USE_COLOR" : "", t.vertexAlphas ? "#define USE_COLOR_ALPHA" : "", t.vertexUv1s ? "#define USE_UV1" : "", t.vertexUv2s ? "#define USE_UV2" : "", t.vertexUv3s ? "#define USE_UV3" : "", t.pointsUvs ? "#define USE_POINTS_UV" : "", t.flatShading ? "#define FLAT_SHADED" : "", t.skinning ? "#define USE_SKINNING" : "", t.morphTargets ? "#define USE_MORPHTARGETS" : "", t.morphNormals && t.flatShading === false ? "#define USE_MORPHNORMALS" : "", t.morphColors ? "#define USE_MORPHCOLORS" : "", t.morphTargetsCount > 0 ? "#define MORPHTARGETS_TEXTURE_STRIDE " + t.morphTextureStride : "", t.morphTargetsCount > 0 ? "#define MORPHTARGETS_COUNT " + t.morphTargetsCount : "", t.doubleSided ? "#define DOUBLE_SIDED" : "", t.flipSided ? "#define FLIP_SIDED" : "", t.shadowMapEnabled ? "#define USE_SHADOWMAP" : "", t.shadowMapEnabled ? "#define " + l : "", t.sizeAttenuation ? "#define USE_SIZEATTENUATION" : "", t.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "", t.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "", t.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "", "uniform mat4 modelMatrix;", "uniform mat4 modelViewMatrix;", "uniform mat4 projectionMatrix;", "uniform mat4 viewMatrix;", "uniform mat3 normalMatrix;", "uniform vec3 cameraPosition;", "uniform bool isOrthographic;", "#ifdef USE_INSTANCING", "	attribute mat4 instanceMatrix;", "#endif", "#ifdef USE_INSTANCING_COLOR", "	attribute vec3 instanceColor;", "#endif", "#ifdef USE_INSTANCING_MORPH", "	uniform sampler2D morphTexture;", "#endif", "attribute vec3 position;", "attribute vec3 normal;", "attribute vec2 uv;", "#ifdef USE_UV1", "	attribute vec2 uv1;", "#endif", "#ifdef USE_UV2", "	attribute vec2 uv2;", "#endif", "#ifdef USE_UV3", "	attribute vec2 uv3;", "#endif", "#ifdef USE_TANGENT", "	attribute vec4 tangent;", "#endif", "#if defined( USE_COLOR_ALPHA )", "	attribute vec4 color;", "#elif defined( USE_COLOR )", "	attribute vec3 color;", "#endif", "#ifdef USE_SKINNING", "	attribute vec4 skinIndex;", "	attribute vec4 skinWeight;", "#endif", `
`].filter(Ws).join(`
`), p = [Uu(t), "#define SHADER_TYPE " + t.shaderType, "#define SHADER_NAME " + t.shaderName, g, t.useFog && t.fog ? "#define USE_FOG" : "", t.useFog && t.fogExp2 ? "#define FOG_EXP2" : "", t.alphaToCoverage ? "#define ALPHA_TO_COVERAGE" : "", t.map ? "#define USE_MAP" : "", t.matcap ? "#define USE_MATCAP" : "", t.envMap ? "#define USE_ENVMAP" : "", t.envMap ? "#define " + c : "", t.envMap ? "#define " + h : "", t.envMap ? "#define " + u : "", d ? "#define CUBEUV_TEXEL_WIDTH " + d.texelWidth : "", d ? "#define CUBEUV_TEXEL_HEIGHT " + d.texelHeight : "", d ? "#define CUBEUV_MAX_MIP " + d.maxMip + ".0" : "", t.lightMap ? "#define USE_LIGHTMAP" : "", t.aoMap ? "#define USE_AOMAP" : "", t.bumpMap ? "#define USE_BUMPMAP" : "", t.normalMap ? "#define USE_NORMALMAP" : "", t.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "", t.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "", t.emissiveMap ? "#define USE_EMISSIVEMAP" : "", t.anisotropy ? "#define USE_ANISOTROPY" : "", t.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "", t.clearcoat ? "#define USE_CLEARCOAT" : "", t.clearcoatMap ? "#define USE_CLEARCOATMAP" : "", t.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "", t.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "", t.dispersion ? "#define USE_DISPERSION" : "", t.iridescence ? "#define USE_IRIDESCENCE" : "", t.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "", t.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "", t.specularMap ? "#define USE_SPECULARMAP" : "", t.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "", t.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "", t.roughnessMap ? "#define USE_ROUGHNESSMAP" : "", t.metalnessMap ? "#define USE_METALNESSMAP" : "", t.alphaMap ? "#define USE_ALPHAMAP" : "", t.alphaTest ? "#define USE_ALPHATEST" : "", t.alphaHash ? "#define USE_ALPHAHASH" : "", t.sheen ? "#define USE_SHEEN" : "", t.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "", t.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "", t.transmission ? "#define USE_TRANSMISSION" : "", t.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "", t.thicknessMap ? "#define USE_THICKNESSMAP" : "", t.vertexTangents && t.flatShading === false ? "#define USE_TANGENT" : "", t.vertexColors || t.instancingColor || t.batchingColor ? "#define USE_COLOR" : "", t.vertexAlphas ? "#define USE_COLOR_ALPHA" : "", t.vertexUv1s ? "#define USE_UV1" : "", t.vertexUv2s ? "#define USE_UV2" : "", t.vertexUv3s ? "#define USE_UV3" : "", t.pointsUvs ? "#define USE_POINTS_UV" : "", t.gradientMap ? "#define USE_GRADIENTMAP" : "", t.flatShading ? "#define FLAT_SHADED" : "", t.doubleSided ? "#define DOUBLE_SIDED" : "", t.flipSided ? "#define FLIP_SIDED" : "", t.shadowMapEnabled ? "#define USE_SHADOWMAP" : "", t.shadowMapEnabled ? "#define " + l : "", t.premultipliedAlpha ? "#define PREMULTIPLIED_ALPHA" : "", t.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "", t.decodeVideoTexture ? "#define DECODE_VIDEO_TEXTURE" : "", t.decodeVideoTextureEmissive ? "#define DECODE_VIDEO_TEXTURE_EMISSIVE" : "", t.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "", t.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "", "uniform mat4 viewMatrix;", "uniform vec3 cameraPosition;", "uniform bool isOrthographic;", t.toneMapping !== li ? "#define TONE_MAPPING" : "", t.toneMapping !== li ? Ve.tonemapping_pars_fragment : "", t.toneMapping !== li ? Cv("toneMapping", t.toneMapping) : "", t.dithering ? "#define DITHERING" : "", t.opaque ? "#define OPAQUE" : "", Ve.colorspace_pars_fragment, Av("linearToOutputTexel", t.outputColorSpace), Rv(), t.useDepthPacking ? "#define DEPTH_PACKING " + t.depthPacking : "", `
`].filter(Ws).join(`
`)), a = Al(a), a = Iu(a, t), a = Du(a, t), o = Al(o), o = Iu(o, t), o = Du(o, t), a = Lu(a), o = Lu(o), t.isRawShaderMaterial !== true && (w = `#version 300 es
`, m = [f, "#define attribute in", "#define varying out", "#define texture2D texture"].join(`
`) + `
` + m, p = ["#define varying in", t.glslVersion === Tc ? "" : "layout(location = 0) out highp vec4 pc_fragColor;", t.glslVersion === Tc ? "" : "#define gl_FragColor pc_fragColor", "#define gl_FragDepthEXT gl_FragDepth", "#define texture2D texture", "#define textureCube texture", "#define texture2DProj textureProj", "#define texture2DLodEXT textureLod", "#define texture2DProjLodEXT textureProjLod", "#define textureCubeLodEXT textureLod", "#define texture2DGradEXT textureGrad", "#define texture2DProjGradEXT textureProjGrad", "#define textureCubeGradEXT textureGrad"].join(`
`) + `
` + p);
    const y = w + m + a, x = w + p + o, C = Cu(i, i.VERTEX_SHADER, y), A = Cu(i, i.FRAGMENT_SHADER, x);
    i.attachShader(v, C), i.attachShader(v, A), t.index0AttributeName !== void 0 ? i.bindAttribLocation(v, 0, t.index0AttributeName) : t.morphTargets === true && i.bindAttribLocation(v, 0, "position"), i.linkProgram(v);
    function R(E) {
      if (s.debug.checkShaderErrors) {
        const L = i.getProgramInfoLog(v) || "", O = i.getShaderInfoLog(C) || "", H = i.getShaderInfoLog(A) || "", X = L.trim(), W = O.trim(), $ = H.trim();
        let G = true, ie = true;
        if (i.getProgramParameter(v, i.LINK_STATUS) === false)
          if (G = false, typeof s.debug.onShaderError == "function")
            s.debug.onShaderError(i, v, C, A);
          else {
            const ue = Pu(i, C, "vertex"), be = Pu(i, A, "fragment");
            console.error("THREE.WebGLProgram: Shader Error " + i.getError() + " - VALIDATE_STATUS " + i.getProgramParameter(v, i.VALIDATE_STATUS) + `

Material Name: ` + E.name + `
Material Type: ` + E.type + `

Program Info Log: ` + X + `
` + ue + `
` + be);
          }
        else
          X !== "" ? console.warn("THREE.WebGLProgram: Program Info Log:", X) : (W === "" || $ === "") && (ie = false);
        ie && (E.diagnostics = { runnable: G, programLog: X, vertexShader: { log: W, prefix: m }, fragmentShader: { log: $, prefix: p } });
      }
      i.deleteShader(C), i.deleteShader(A), D = new da(i, v), M = Dv(i, v);
    }
    let D;
    this.getUniforms = function() {
      return D === void 0 && R(this), D;
    };
    let M;
    this.getAttributes = function() {
      return M === void 0 && R(this), M;
    };
    let S = t.rendererExtensionParallelShaderCompile === false;
    return this.isReady = function() {
      return S === false && (S = i.getProgramParameter(v, bv)), S;
    }, this.destroy = function() {
      n.releaseStatesOfProgram(this), i.deleteProgram(v), this.program = void 0;
    }, this.type = t.shaderType, this.name = t.shaderName, this.id = wv++, this.cacheKey = e, this.usedTimes = 1, this.program = v, this.vertexShader = C, this.fragmentShader = A, this;
  }
  var Wv = 0;
  var Xv = class {
    constructor() {
      this.shaderCache = /* @__PURE__ */ new Map(), this.materialCache = /* @__PURE__ */ new Map();
    }
    update(e) {
      const t = e.vertexShader, n = e.fragmentShader, i = this._getShaderStage(t), r = this._getShaderStage(n), a = this._getShaderCacheForMaterial(e);
      return a.has(i) === false && (a.add(i), i.usedTimes++), a.has(r) === false && (a.add(r), r.usedTimes++), this;
    }
    remove(e) {
      const t = this.materialCache.get(e);
      for (const n of t)
        n.usedTimes--, n.usedTimes === 0 && this.shaderCache.delete(n.code);
      return this.materialCache.delete(e), this;
    }
    getVertexShaderID(e) {
      return this._getShaderStage(e.vertexShader).id;
    }
    getFragmentShaderID(e) {
      return this._getShaderStage(e.fragmentShader).id;
    }
    dispose() {
      this.shaderCache.clear(), this.materialCache.clear();
    }
    _getShaderCacheForMaterial(e) {
      const t = this.materialCache;
      let n = t.get(e);
      return n === void 0 && (n = /* @__PURE__ */ new Set(), t.set(e, n)), n;
    }
    _getShaderStage(e) {
      const t = this.shaderCache;
      let n = t.get(e);
      return n === void 0 && (n = new qv(e), t.set(e, n)), n;
    }
  };
  var qv = class {
    constructor(e) {
      this.id = Wv++, this.code = e, this.usedTimes = 0;
    }
  };
  function Yv(s, e, t, n, i, r, a) {
    const o = new Wl(), l = new Xv(), c = /* @__PURE__ */ new Set(), h = [], u = i.logarithmicDepthBuffer, d = i.vertexTextures;
    let f = i.precision;
    const g = { MeshDepthMaterial: "depth", MeshDistanceMaterial: "distanceRGBA", MeshNormalMaterial: "normal", MeshBasicMaterial: "basic", MeshLambertMaterial: "lambert", MeshPhongMaterial: "phong", MeshToonMaterial: "toon", MeshStandardMaterial: "physical", MeshPhysicalMaterial: "physical", MeshMatcapMaterial: "matcap", LineBasicMaterial: "basic", LineDashedMaterial: "dashed", PointsMaterial: "points", ShadowMaterial: "shadow", SpriteMaterial: "sprite" };
    function v(M) {
      return c.add(M), M === 0 ? "uv" : `uv${M}`;
    }
    function m(M, S, E, L, O) {
      const H = L.fog, X = O.geometry, W = M.isMeshStandardMaterial ? L.environment : null, $ = (M.isMeshStandardMaterial ? t : e).get(M.envMap || W), G = $ && $.mapping === Ca ? $.image.height : null, ie = g[M.type];
      M.precision !== null && (f = i.getMaxPrecision(M.precision), f !== M.precision && console.warn("THREE.WebGLProgram.getParameters:", M.precision, "not supported, using", f, "instead."));
      const ue = X.morphAttributes.position || X.morphAttributes.normal || X.morphAttributes.color, be = ue !== void 0 ? ue.length : 0;
      let Be = 0;
      X.morphAttributes.position !== void 0 && (Be = 1), X.morphAttributes.normal !== void 0 && (Be = 2), X.morphAttributes.color !== void 0 && (Be = 3);
      let $e, st, Ze, Z;
      if (ie) {
        const et = Rn[ie];
        $e = et.vertexShader, st = et.fragmentShader;
      } else
        $e = M.vertexShader, st = M.fragmentShader, l.update(M), Ze = l.getVertexShaderID(M), Z = l.getFragmentShaderID(M);
      const K = s.getRenderTarget(), de = s.state.buffers.depth.getReversed(), Pe = O.isInstancedMesh === true, ye = O.isBatchedMesh === true, qe = !!M.map, Ct = !!M.matcap, I = !!$, ht = !!M.aoMap, Ne = !!M.lightMap, De = !!M.bumpMap, ge = !!M.normalMap, dt = !!M.displacementMap, ve = !!M.emissiveMap, ke = !!M.metalnessMap, It = !!M.roughnessMap, Mt = M.anisotropy > 0, T = M.clearcoat > 0, _ = M.dispersion > 0, B = M.iridescence > 0, Y = M.sheen > 0, Q = M.transmission > 0, q = Mt && !!M.anisotropyMap, we = T && !!M.clearcoatMap, se = T && !!M.clearcoatNormalMap, xe = T && !!M.clearcoatRoughnessMap, Me = B && !!M.iridescenceMap, te = B && !!M.iridescenceThicknessMap, ce = Y && !!M.sheenColorMap, Ie = Y && !!M.sheenRoughnessMap, Se = !!M.specularMap, oe = !!M.specularColorMap, ze = !!M.specularIntensityMap, U = Q && !!M.transmissionMap, ne = Q && !!M.thicknessMap, re = !!M.gradientMap, fe = !!M.alphaMap, J = M.alphaTest > 0, j = !!M.alphaHash, me = !!M.extensions;
      let Fe = li;
      M.toneMapped && (K === null || K.isXRRenderTarget === true) && (Fe = s.toneMapping);
      const lt = { shaderID: ie, shaderType: M.type, shaderName: M.name, vertexShader: $e, fragmentShader: st, defines: M.defines, customVertexShaderID: Ze, customFragmentShaderID: Z, isRawShaderMaterial: M.isRawShaderMaterial === true, glslVersion: M.glslVersion, precision: f, batching: ye, batchingColor: ye && O._colorsTexture !== null, instancing: Pe, instancingColor: Pe && O.instanceColor !== null, instancingMorph: Pe && O.morphTexture !== null, supportsVertexTextures: d, outputColorSpace: K === null ? s.outputColorSpace : K.isXRRenderTarget === true ? K.texture.colorSpace : gs, alphaToCoverage: !!M.alphaToCoverage, map: qe, matcap: Ct, envMap: I, envMapMode: I && $.mapping, envMapCubeUVHeight: G, aoMap: ht, lightMap: Ne, bumpMap: De, normalMap: ge, displacementMap: d && dt, emissiveMap: ve, normalMapObjectSpace: ge && M.normalMapType === Pf, normalMapTangentSpace: ge && M.normalMapType === Ra, metalnessMap: ke, roughnessMap: It, anisotropy: Mt, anisotropyMap: q, clearcoat: T, clearcoatMap: we, clearcoatNormalMap: se, clearcoatRoughnessMap: xe, dispersion: _, iridescence: B, iridescenceMap: Me, iridescenceThicknessMap: te, sheen: Y, sheenColorMap: ce, sheenRoughnessMap: Ie, specularMap: Se, specularColorMap: oe, specularIntensityMap: ze, transmission: Q, transmissionMap: U, thicknessMap: ne, gradientMap: re, opaque: M.transparent === false && M.blending === oi && M.alphaToCoverage === false, alphaMap: fe, alphaTest: J, alphaHash: j, combine: M.combine, mapUv: qe && v(M.map.channel), aoMapUv: ht && v(M.aoMap.channel), lightMapUv: Ne && v(M.lightMap.channel), bumpMapUv: De && v(M.bumpMap.channel), normalMapUv: ge && v(M.normalMap.channel), displacementMapUv: dt && v(M.displacementMap.channel), emissiveMapUv: ve && v(M.emissiveMap.channel), metalnessMapUv: ke && v(M.metalnessMap.channel), roughnessMapUv: It && v(M.roughnessMap.channel), anisotropyMapUv: q && v(M.anisotropyMap.channel), clearcoatMapUv: we && v(M.clearcoatMap.channel), clearcoatNormalMapUv: se && v(M.clearcoatNormalMap.channel), clearcoatRoughnessMapUv: xe && v(M.clearcoatRoughnessMap.channel), iridescenceMapUv: Me && v(M.iridescenceMap.channel), iridescenceThicknessMapUv: te && v(M.iridescenceThicknessMap.channel), sheenColorMapUv: ce && v(M.sheenColorMap.channel), sheenRoughnessMapUv: Ie && v(M.sheenRoughnessMap.channel), specularMapUv: Se && v(M.specularMap.channel), specularColorMapUv: oe && v(M.specularColorMap.channel), specularIntensityMapUv: ze && v(M.specularIntensityMap.channel), transmissionMapUv: U && v(M.transmissionMap.channel), thicknessMapUv: ne && v(M.thicknessMap.channel), alphaMapUv: fe && v(M.alphaMap.channel), vertexTangents: !!X.attributes.tangent && (ge || Mt), vertexColors: M.vertexColors, vertexAlphas: M.vertexColors === true && !!X.attributes.color && X.attributes.color.itemSize === 4, pointsUvs: O.isPoints === true && !!X.attributes.uv && (qe || fe), fog: !!H, useFog: M.fog === true, fogExp2: !!H && H.isFogExp2, flatShading: M.flatShading === true && M.wireframe === false, sizeAttenuation: M.sizeAttenuation === true, logarithmicDepthBuffer: u, reversedDepthBuffer: de, skinning: O.isSkinnedMesh === true, morphTargets: X.morphAttributes.position !== void 0, morphNormals: X.morphAttributes.normal !== void 0, morphColors: X.morphAttributes.color !== void 0, morphTargetsCount: be, morphTextureStride: Be, numDirLights: S.directional.length, numPointLights: S.point.length, numSpotLights: S.spot.length, numSpotLightMaps: S.spotLightMap.length, numRectAreaLights: S.rectArea.length, numHemiLights: S.hemi.length, numDirLightShadows: S.directionalShadowMap.length, numPointLightShadows: S.pointShadowMap.length, numSpotLightShadows: S.spotShadowMap.length, numSpotLightShadowsWithMaps: S.numSpotLightShadowsWithMaps, numLightProbes: S.numLightProbes, numClippingPlanes: a.numPlanes, numClipIntersection: a.numIntersection, dithering: M.dithering, shadowMapEnabled: s.shadowMap.enabled && E.length > 0, shadowMapType: s.shadowMap.type, toneMapping: Fe, decodeVideoTexture: qe && M.map.isVideoTexture === true && He.getTransfer(M.map.colorSpace) === it, decodeVideoTextureEmissive: ve && M.emissiveMap.isVideoTexture === true && He.getTransfer(M.emissiveMap.colorSpace) === it, premultipliedAlpha: M.premultipliedAlpha, doubleSided: M.side === Lt, flipSided: M.side === Qt, useDepthPacking: M.depthPacking >= 0, depthPacking: M.depthPacking || 0, index0AttributeName: M.index0AttributeName, extensionClipCullDistance: me && M.extensions.clipCullDistance === true && n.has("WEBGL_clip_cull_distance"), extensionMultiDraw: (me && M.extensions.multiDraw === true || ye) && n.has("WEBGL_multi_draw"), rendererExtensionParallelShaderCompile: n.has("KHR_parallel_shader_compile"), customProgramCacheKey: M.customProgramCacheKey() };
      return lt.vertexUv1s = c.has(1), lt.vertexUv2s = c.has(2), lt.vertexUv3s = c.has(3), c.clear(), lt;
    }
    function p(M) {
      const S = [];
      if (M.shaderID ? S.push(M.shaderID) : (S.push(M.customVertexShaderID), S.push(M.customFragmentShaderID)), M.defines !== void 0)
        for (const E in M.defines)
          S.push(E), S.push(M.defines[E]);
      return M.isRawShaderMaterial === false && (w(S, M), y(S, M), S.push(s.outputColorSpace)), S.push(M.customProgramCacheKey), S.join();
    }
    function w(M, S) {
      M.push(S.precision), M.push(S.outputColorSpace), M.push(S.envMapMode), M.push(S.envMapCubeUVHeight), M.push(S.mapUv), M.push(S.alphaMapUv), M.push(S.lightMapUv), M.push(S.aoMapUv), M.push(S.bumpMapUv), M.push(S.normalMapUv), M.push(S.displacementMapUv), M.push(S.emissiveMapUv), M.push(S.metalnessMapUv), M.push(S.roughnessMapUv), M.push(S.anisotropyMapUv), M.push(S.clearcoatMapUv), M.push(S.clearcoatNormalMapUv), M.push(S.clearcoatRoughnessMapUv), M.push(S.iridescenceMapUv), M.push(S.iridescenceThicknessMapUv), M.push(S.sheenColorMapUv), M.push(S.sheenRoughnessMapUv), M.push(S.specularMapUv), M.push(S.specularColorMapUv), M.push(S.specularIntensityMapUv), M.push(S.transmissionMapUv), M.push(S.thicknessMapUv), M.push(S.combine), M.push(S.fogExp2), M.push(S.sizeAttenuation), M.push(S.morphTargetsCount), M.push(S.morphAttributeCount), M.push(S.numDirLights), M.push(S.numPointLights), M.push(S.numSpotLights), M.push(S.numSpotLightMaps), M.push(S.numHemiLights), M.push(S.numRectAreaLights), M.push(S.numDirLightShadows), M.push(S.numPointLightShadows), M.push(S.numSpotLightShadows), M.push(S.numSpotLightShadowsWithMaps), M.push(S.numLightProbes), M.push(S.shadowMapType), M.push(S.toneMapping), M.push(S.numClippingPlanes), M.push(S.numClipIntersection), M.push(S.depthPacking);
    }
    function y(M, S) {
      o.disableAll(), S.supportsVertexTextures && o.enable(0), S.instancing && o.enable(1), S.instancingColor && o.enable(2), S.instancingMorph && o.enable(3), S.matcap && o.enable(4), S.envMap && o.enable(5), S.normalMapObjectSpace && o.enable(6), S.normalMapTangentSpace && o.enable(7), S.clearcoat && o.enable(8), S.iridescence && o.enable(9), S.alphaTest && o.enable(10), S.vertexColors && o.enable(11), S.vertexAlphas && o.enable(12), S.vertexUv1s && o.enable(13), S.vertexUv2s && o.enable(14), S.vertexUv3s && o.enable(15), S.vertexTangents && o.enable(16), S.anisotropy && o.enable(17), S.alphaHash && o.enable(18), S.batching && o.enable(19), S.dispersion && o.enable(20), S.batchingColor && o.enable(21), S.gradientMap && o.enable(22), M.push(o.mask), o.disableAll(), S.fog && o.enable(0), S.useFog && o.enable(1), S.flatShading && o.enable(2), S.logarithmicDepthBuffer && o.enable(3), S.reversedDepthBuffer && o.enable(4), S.skinning && o.enable(5), S.morphTargets && o.enable(6), S.morphNormals && o.enable(7), S.morphColors && o.enable(8), S.premultipliedAlpha && o.enable(9), S.shadowMapEnabled && o.enable(10), S.doubleSided && o.enable(11), S.flipSided && o.enable(12), S.useDepthPacking && o.enable(13), S.dithering && o.enable(14), S.transmission && o.enable(15), S.sheen && o.enable(16), S.opaque && o.enable(17), S.pointsUvs && o.enable(18), S.decodeVideoTexture && o.enable(19), S.decodeVideoTextureEmissive && o.enable(20), S.alphaToCoverage && o.enable(21), M.push(o.mask);
    }
    function x(M) {
      const S = g[M.type];
      let E;
      if (S) {
        const L = Rn[S];
        E = yp.clone(L.uniforms);
      } else
        E = M.uniforms;
      return E;
    }
    function C(M, S) {
      let E;
      for (let L = 0, O = h.length; L < O; L++) {
        const H = h[L];
        if (H.cacheKey === S) {
          E = H, ++E.usedTimes;
          break;
        }
      }
      return E === void 0 && (E = new Gv(s, S, M, r), h.push(E)), E;
    }
    function A(M) {
      if (--M.usedTimes === 0) {
        const S = h.indexOf(M);
        h[S] = h[h.length - 1], h.pop(), M.destroy();
      }
    }
    function R(M) {
      l.remove(M);
    }
    function D() {
      l.dispose();
    }
    return { getParameters: m, getProgramCacheKey: p, getUniforms: x, acquireProgram: C, releaseProgram: A, releaseShaderCache: R, programs: h, dispose: D };
  }
  function Zv() {
    let s = /* @__PURE__ */ new WeakMap();
    function e(a) {
      return s.has(a);
    }
    function t(a) {
      let o = s.get(a);
      return o === void 0 && (o = {}, s.set(a, o)), o;
    }
    function n(a) {
      s.delete(a);
    }
    function i(a, o, l) {
      s.get(a)[o] = l;
    }
    function r() {
      s = /* @__PURE__ */ new WeakMap();
    }
    return { has: e, get: t, remove: n, update: i, dispose: r };
  }
  function jv(s, e) {
    return s.groupOrder !== e.groupOrder ? s.groupOrder - e.groupOrder : s.renderOrder !== e.renderOrder ? s.renderOrder - e.renderOrder : s.material.id !== e.material.id ? s.material.id - e.material.id : s.z !== e.z ? s.z - e.z : s.id - e.id;
  }
  function Fu(s, e) {
    return s.groupOrder !== e.groupOrder ? s.groupOrder - e.groupOrder : s.renderOrder !== e.renderOrder ? s.renderOrder - e.renderOrder : s.z !== e.z ? e.z - s.z : s.id - e.id;
  }
  function Nu() {
    const s = [];
    let e = 0;
    const t = [], n = [], i = [];
    function r() {
      e = 0, t.length = 0, n.length = 0, i.length = 0;
    }
    function a(u, d, f, g, v, m) {
      let p = s[e];
      return p === void 0 ? (p = { id: u.id, object: u, geometry: d, material: f, groupOrder: g, renderOrder: u.renderOrder, z: v, group: m }, s[e] = p) : (p.id = u.id, p.object = u, p.geometry = d, p.material = f, p.groupOrder = g, p.renderOrder = u.renderOrder, p.z = v, p.group = m), e++, p;
    }
    function o(u, d, f, g, v, m) {
      const p = a(u, d, f, g, v, m);
      f.transmission > 0 ? n.push(p) : f.transparent === true ? i.push(p) : t.push(p);
    }
    function l(u, d, f, g, v, m) {
      const p = a(u, d, f, g, v, m);
      f.transmission > 0 ? n.unshift(p) : f.transparent === true ? i.unshift(p) : t.unshift(p);
    }
    function c(u, d) {
      t.length > 1 && t.sort(u || jv), n.length > 1 && n.sort(d || Fu), i.length > 1 && i.sort(d || Fu);
    }
    function h() {
      for (let u = e, d = s.length; u < d; u++) {
        const f = s[u];
        if (f.id === null)
          break;
        f.id = null, f.object = null, f.geometry = null, f.material = null, f.group = null;
      }
    }
    return { opaque: t, transmissive: n, transparent: i, init: r, push: o, unshift: l, finish: h, sort: c };
  }
  function $v() {
    let s = /* @__PURE__ */ new WeakMap();
    function e(n, i) {
      const r = s.get(n);
      let a;
      return r === void 0 ? (a = new Nu(), s.set(n, [a])) : i >= r.length ? (a = new Nu(), r.push(a)) : a = r[i], a;
    }
    function t() {
      s = /* @__PURE__ */ new WeakMap();
    }
    return { get: e, dispose: t };
  }
  function Kv() {
    const s = {};
    return { get: function(e) {
      if (s[e.id] !== void 0)
        return s[e.id];
      let t;
      switch (e.type) {
        case "DirectionalLight":
          t = { direction: new P(), color: new Te() };
          break;
        case "SpotLight":
          t = { position: new P(), direction: new P(), color: new Te(), distance: 0, coneCos: 0, penumbraCos: 0, decay: 0 };
          break;
        case "PointLight":
          t = { position: new P(), color: new Te(), distance: 0, decay: 0 };
          break;
        case "HemisphereLight":
          t = { direction: new P(), skyColor: new Te(), groundColor: new Te() };
          break;
        case "RectAreaLight":
          t = { color: new Te(), position: new P(), halfWidth: new P(), halfHeight: new P() };
          break;
      }
      return s[e.id] = t, t;
    } };
  }
  function Qv() {
    const s = {};
    return { get: function(e) {
      if (s[e.id] !== void 0)
        return s[e.id];
      let t;
      switch (e.type) {
        case "DirectionalLight":
          t = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new Ue() };
          break;
        case "SpotLight":
          t = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new Ue() };
          break;
        case "PointLight":
          t = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new Ue(), shadowCameraNear: 1, shadowCameraFar: 1e3 };
          break;
      }
      return s[e.id] = t, t;
    } };
  }
  var Jv = 0;
  function ex(s, e) {
    return (e.castShadow ? 2 : 0) - (s.castShadow ? 2 : 0) + (e.map ? 1 : 0) - (s.map ? 1 : 0);
  }
  function tx(s) {
    const e = new Kv(), t = Qv(), n = { version: 0, hash: { directionalLength: -1, pointLength: -1, spotLength: -1, rectAreaLength: -1, hemiLength: -1, numDirectionalShadows: -1, numPointShadows: -1, numSpotShadows: -1, numSpotMaps: -1, numLightProbes: -1 }, ambient: [0, 0, 0], probe: [], directional: [], directionalShadow: [], directionalShadowMap: [], directionalShadowMatrix: [], spot: [], spotLightMap: [], spotShadow: [], spotShadowMap: [], spotLightMatrix: [], rectArea: [], rectAreaLTC1: null, rectAreaLTC2: null, point: [], pointShadow: [], pointShadowMap: [], pointShadowMatrix: [], hemi: [], numSpotLightShadowsWithMaps: 0, numLightProbes: 0 };
    for (let c = 0; c < 9; c++)
      n.probe.push(new P());
    const i = new P(), r = new Ee(), a = new Ee();
    function o(c) {
      let h = 0, u = 0, d = 0;
      for (let M = 0; M < 9; M++)
        n.probe[M].set(0, 0, 0);
      let f = 0, g = 0, v = 0, m = 0, p = 0, w = 0, y = 0, x = 0, C = 0, A = 0, R = 0;
      c.sort(ex);
      for (let M = 0, S = c.length; M < S; M++) {
        const E = c[M], L = E.color, O = E.intensity, H = E.distance, X = E.shadow && E.shadow.map ? E.shadow.map.texture : null;
        if (E.isAmbientLight)
          h += L.r * O, u += L.g * O, d += L.b * O;
        else if (E.isLightProbe) {
          for (let W = 0; W < 9; W++)
            n.probe[W].addScaledVector(E.sh.coefficients[W], O);
          R++;
        } else if (E.isDirectionalLight) {
          const W = e.get(E);
          if (W.color.copy(E.color).multiplyScalar(E.intensity), E.castShadow) {
            const $ = E.shadow, G = t.get(E);
            G.shadowIntensity = $.intensity, G.shadowBias = $.bias, G.shadowNormalBias = $.normalBias, G.shadowRadius = $.radius, G.shadowMapSize = $.mapSize, n.directionalShadow[f] = G, n.directionalShadowMap[f] = X, n.directionalShadowMatrix[f] = E.shadow.matrix, w++;
          }
          n.directional[f] = W, f++;
        } else if (E.isSpotLight) {
          const W = e.get(E);
          W.position.setFromMatrixPosition(E.matrixWorld), W.color.copy(L).multiplyScalar(O), W.distance = H, W.coneCos = Math.cos(E.angle), W.penumbraCos = Math.cos(E.angle * (1 - E.penumbra)), W.decay = E.decay, n.spot[v] = W;
          const $ = E.shadow;
          if (E.map && (n.spotLightMap[C] = E.map, C++, $.updateMatrices(E), E.castShadow && A++), n.spotLightMatrix[v] = $.matrix, E.castShadow) {
            const G = t.get(E);
            G.shadowIntensity = $.intensity, G.shadowBias = $.bias, G.shadowNormalBias = $.normalBias, G.shadowRadius = $.radius, G.shadowMapSize = $.mapSize, n.spotShadow[v] = G, n.spotShadowMap[v] = X, x++;
          }
          v++;
        } else if (E.isRectAreaLight) {
          const W = e.get(E);
          W.color.copy(L).multiplyScalar(O), W.halfWidth.set(E.width * 0.5, 0, 0), W.halfHeight.set(0, E.height * 0.5, 0), n.rectArea[m] = W, m++;
        } else if (E.isPointLight) {
          const W = e.get(E);
          if (W.color.copy(E.color).multiplyScalar(E.intensity), W.distance = E.distance, W.decay = E.decay, E.castShadow) {
            const $ = E.shadow, G = t.get(E);
            G.shadowIntensity = $.intensity, G.shadowBias = $.bias, G.shadowNormalBias = $.normalBias, G.shadowRadius = $.radius, G.shadowMapSize = $.mapSize, G.shadowCameraNear = $.camera.near, G.shadowCameraFar = $.camera.far, n.pointShadow[g] = G, n.pointShadowMap[g] = X, n.pointShadowMatrix[g] = E.shadow.matrix, y++;
          }
          n.point[g] = W, g++;
        } else if (E.isHemisphereLight) {
          const W = e.get(E);
          W.skyColor.copy(E.color).multiplyScalar(O), W.groundColor.copy(E.groundColor).multiplyScalar(O), n.hemi[p] = W, p++;
        }
      }
      m > 0 && (s.has("OES_texture_float_linear") === true ? (n.rectAreaLTC1 = ae.LTC_FLOAT_1, n.rectAreaLTC2 = ae.LTC_FLOAT_2) : (n.rectAreaLTC1 = ae.LTC_HALF_1, n.rectAreaLTC2 = ae.LTC_HALF_2)), n.ambient[0] = h, n.ambient[1] = u, n.ambient[2] = d;
      const D = n.hash;
      (D.directionalLength !== f || D.pointLength !== g || D.spotLength !== v || D.rectAreaLength !== m || D.hemiLength !== p || D.numDirectionalShadows !== w || D.numPointShadows !== y || D.numSpotShadows !== x || D.numSpotMaps !== C || D.numLightProbes !== R) && (n.directional.length = f, n.spot.length = v, n.rectArea.length = m, n.point.length = g, n.hemi.length = p, n.directionalShadow.length = w, n.directionalShadowMap.length = w, n.pointShadow.length = y, n.pointShadowMap.length = y, n.spotShadow.length = x, n.spotShadowMap.length = x, n.directionalShadowMatrix.length = w, n.pointShadowMatrix.length = y, n.spotLightMatrix.length = x + C - A, n.spotLightMap.length = C, n.numSpotLightShadowsWithMaps = A, n.numLightProbes = R, D.directionalLength = f, D.pointLength = g, D.spotLength = v, D.rectAreaLength = m, D.hemiLength = p, D.numDirectionalShadows = w, D.numPointShadows = y, D.numSpotShadows = x, D.numSpotMaps = C, D.numLightProbes = R, n.version = Jv++);
    }
    function l(c, h) {
      let u = 0, d = 0, f = 0, g = 0, v = 0;
      const m = h.matrixWorldInverse;
      for (let p = 0, w = c.length; p < w; p++) {
        const y = c[p];
        if (y.isDirectionalLight) {
          const x = n.directional[u];
          x.direction.setFromMatrixPosition(y.matrixWorld), i.setFromMatrixPosition(y.target.matrixWorld), x.direction.sub(i), x.direction.transformDirection(m), u++;
        } else if (y.isSpotLight) {
          const x = n.spot[f];
          x.position.setFromMatrixPosition(y.matrixWorld), x.position.applyMatrix4(m), x.direction.setFromMatrixPosition(y.matrixWorld), i.setFromMatrixPosition(y.target.matrixWorld), x.direction.sub(i), x.direction.transformDirection(m), f++;
        } else if (y.isRectAreaLight) {
          const x = n.rectArea[g];
          x.position.setFromMatrixPosition(y.matrixWorld), x.position.applyMatrix4(m), a.identity(), r.copy(y.matrixWorld), r.premultiply(m), a.extractRotation(r), x.halfWidth.set(y.width * 0.5, 0, 0), x.halfHeight.set(0, y.height * 0.5, 0), x.halfWidth.applyMatrix4(a), x.halfHeight.applyMatrix4(a), g++;
        } else if (y.isPointLight) {
          const x = n.point[d];
          x.position.setFromMatrixPosition(y.matrixWorld), x.position.applyMatrix4(m), d++;
        } else if (y.isHemisphereLight) {
          const x = n.hemi[v];
          x.direction.setFromMatrixPosition(y.matrixWorld), x.direction.transformDirection(m), v++;
        }
      }
    }
    return { setup: o, setupView: l, state: n };
  }
  function Ou(s) {
    const e = new tx(s), t = [], n = [];
    function i(h) {
      c.camera = h, t.length = 0, n.length = 0;
    }
    function r(h) {
      t.push(h);
    }
    function a(h) {
      n.push(h);
    }
    function o() {
      e.setup(t);
    }
    function l(h) {
      e.setupView(t, h);
    }
    const c = { lightsArray: t, shadowsArray: n, camera: null, lights: e, transmissionRenderTarget: {} };
    return { init: i, state: c, setupLights: o, setupLightsView: l, pushLight: r, pushShadow: a };
  }
  function nx(s) {
    let e = /* @__PURE__ */ new WeakMap();
    function t(i, r = 0) {
      const a = e.get(i);
      let o;
      return a === void 0 ? (o = new Ou(s), e.set(i, [o])) : r >= a.length ? (o = new Ou(s), a.push(o)) : o = a[r], o;
    }
    function n() {
      e = /* @__PURE__ */ new WeakMap();
    }
    return { get: t, dispose: n };
  }
  var ix = `void main() {
	gl_Position = vec4( position, 1.0 );
}`;
  var sx = `uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;
  function rx(s, e, t) {
    let n = new Yl();
    const i = new Ue(), r = new Ue(), a = new Ye(), o = new nm({ depthPacking: Rf }), l = new im(), c = {}, h = t.maxTextureSize, u = { [ci]: Qt, [Qt]: ci, [Lt]: Lt }, d = new ui({ defines: { VSM_SAMPLES: 8 }, uniforms: { shadow_pass: { value: null }, resolution: { value: new Ue() }, radius: { value: 4 } }, vertexShader: ix, fragmentShader: sx }), f = d.clone();
    f.defines.HORIZONTAL_PASS = 1;
    const g = new Ft();
    g.setAttribute("position", new kt(new Float32Array([-1, -1, 0.5, 3, -1, 0.5, -1, 3, 0.5]), 3));
    const v = new At(g, d), m = this;
    this.enabled = false, this.autoUpdate = true, this.needsUpdate = false, this.type = uh;
    let p = this.type;
    this.render = function(A, R, D) {
      if (m.enabled === false || m.autoUpdate === false && m.needsUpdate === false || A.length === 0)
        return;
      const M = s.getRenderTarget(), S = s.getActiveCubeFace(), E = s.getActiveMipmapLevel(), L = s.state;
      L.setBlending(ai), L.buffers.depth.getReversed() === true ? L.buffers.color.setClear(0, 0, 0, 0) : L.buffers.color.setClear(1, 1, 1, 1), L.buffers.depth.setTest(true), L.setScissorTest(false);
      const O = p !== Xn && this.type === Xn, H = p === Xn && this.type !== Xn;
      for (let X = 0, W = A.length; X < W; X++) {
        const $ = A[X], G = $.shadow;
        if (G === void 0) {
          console.warn("THREE.WebGLShadowMap:", $, "has no shadow.");
          continue;
        }
        if (G.autoUpdate === false && G.needsUpdate === false)
          continue;
        i.copy(G.mapSize);
        const ie = G.getFrameExtents();
        if (i.multiply(ie), r.copy(G.mapSize), (i.x > h || i.y > h) && (i.x > h && (r.x = Math.floor(h / ie.x), i.x = r.x * ie.x, G.mapSize.x = r.x), i.y > h && (r.y = Math.floor(h / ie.y), i.y = r.y * ie.y, G.mapSize.y = r.y)), G.map === null || O === true || H === true) {
          const be = this.type !== Xn ? { minFilter: Yt, magFilter: Yt } : {};
          G.map !== null && G.map.dispose(), G.map = new Ai(i.x, i.y, be), G.map.texture.name = $.name + ".shadowMap", G.camera.updateProjectionMatrix();
        }
        s.setRenderTarget(G.map), s.clear();
        const ue = G.getViewportCount();
        for (let be = 0; be < ue; be++) {
          const Be = G.getViewport(be);
          a.set(r.x * Be.x, r.y * Be.y, r.x * Be.z, r.y * Be.w), L.viewport(a), G.updateMatrices($, be), n = G.getFrustum(), x(R, D, G.camera, $, this.type);
        }
        G.isPointLightShadow !== true && this.type === Xn && w(G, D), G.needsUpdate = false;
      }
      p = this.type, m.needsUpdate = false, s.setRenderTarget(M, S, E);
    };
    function w(A, R) {
      const D = e.update(v);
      d.defines.VSM_SAMPLES !== A.blurSamples && (d.defines.VSM_SAMPLES = A.blurSamples, f.defines.VSM_SAMPLES = A.blurSamples, d.needsUpdate = true, f.needsUpdate = true), A.mapPass === null && (A.mapPass = new Ai(i.x, i.y)), d.uniforms.shadow_pass.value = A.map.texture, d.uniforms.resolution.value = A.mapSize, d.uniforms.radius.value = A.radius, s.setRenderTarget(A.mapPass), s.clear(), s.renderBufferDirect(R, null, D, d, v, null), f.uniforms.shadow_pass.value = A.mapPass.texture, f.uniforms.resolution.value = A.mapSize, f.uniforms.radius.value = A.radius, s.setRenderTarget(A.map), s.clear(), s.renderBufferDirect(R, null, D, f, v, null);
    }
    function y(A, R, D, M) {
      let S = null;
      const E = D.isPointLight === true ? A.customDistanceMaterial : A.customDepthMaterial;
      if (E !== void 0)
        S = E;
      else if (S = D.isPointLight === true ? l : o, s.localClippingEnabled && R.clipShadows === true && Array.isArray(R.clippingPlanes) && R.clippingPlanes.length !== 0 || R.displacementMap && R.displacementScale !== 0 || R.alphaMap && R.alphaTest > 0 || R.map && R.alphaTest > 0 || R.alphaToCoverage === true) {
        const L = S.uuid, O = R.uuid;
        let H = c[L];
        H === void 0 && (H = {}, c[L] = H);
        let X = H[O];
        X === void 0 && (X = S.clone(), H[O] = X, R.addEventListener("dispose", C)), S = X;
      }
      if (S.visible = R.visible, S.wireframe = R.wireframe, M === Xn ? S.side = R.shadowSide !== null ? R.shadowSide : R.side : S.side = R.shadowSide !== null ? R.shadowSide : u[R.side], S.alphaMap = R.alphaMap, S.alphaTest = R.alphaToCoverage === true ? 0.5 : R.alphaTest, S.map = R.map, S.clipShadows = R.clipShadows, S.clippingPlanes = R.clippingPlanes, S.clipIntersection = R.clipIntersection, S.displacementMap = R.displacementMap, S.displacementScale = R.displacementScale, S.displacementBias = R.displacementBias, S.wireframeLinewidth = R.wireframeLinewidth, S.linewidth = R.linewidth, D.isPointLight === true && S.isMeshDistanceMaterial === true) {
        const L = s.properties.get(S);
        L.light = D;
      }
      return S;
    }
    function x(A, R, D, M, S) {
      if (A.visible === false)
        return;
      if (A.layers.test(R.layers) && (A.isMesh || A.isLine || A.isPoints) && (A.castShadow || A.receiveShadow && S === Xn) && (!A.frustumCulled || n.intersectsObject(A))) {
        A.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse, A.matrixWorld);
        const O = e.update(A), H = A.material;
        if (Array.isArray(H)) {
          const X = O.groups;
          for (let W = 0, $ = X.length; W < $; W++) {
            const G = X[W], ie = H[G.materialIndex];
            if (ie && ie.visible) {
              const ue = y(A, ie, M, S);
              A.onBeforeShadow(s, A, R, D, O, ue, G), s.renderBufferDirect(D, null, O, ue, A, G), A.onAfterShadow(s, A, R, D, O, ue, G);
            }
          }
        } else if (H.visible) {
          const X = y(A, H, M, S);
          A.onBeforeShadow(s, A, R, D, O, X, null), s.renderBufferDirect(D, null, O, X, A, null), A.onAfterShadow(s, A, R, D, O, X, null);
        }
      }
      const L = A.children;
      for (let O = 0, H = L.length; O < H; O++)
        x(L[O], R, D, M, S);
    }
    function C(A) {
      A.target.removeEventListener("dispose", C);
      for (const D in c) {
        const M = c[D], S = A.target.uuid;
        S in M && (M[S].dispose(), delete M[S]);
      }
    }
  }
  var ax = { [Oo]: Bo, [zo]: Ho, [ko]: Go, [ds]: Vo, [Bo]: Oo, [Ho]: zo, [Go]: ko, [Vo]: ds };
  function ox(s, e) {
    function t() {
      let U = false;
      const ne = new Ye();
      let re = null;
      const fe = new Ye(0, 0, 0, 0);
      return { setMask: function(J) {
        re !== J && !U && (s.colorMask(J, J, J, J), re = J);
      }, setLocked: function(J) {
        U = J;
      }, setClear: function(J, j, me, Fe, lt) {
        lt === true && (J *= Fe, j *= Fe, me *= Fe), ne.set(J, j, me, Fe), fe.equals(ne) === false && (s.clearColor(J, j, me, Fe), fe.copy(ne));
      }, reset: function() {
        U = false, re = null, fe.set(-1, 0, 0, 0);
      } };
    }
    function n() {
      let U = false, ne = false, re = null, fe = null, J = null;
      return { setReversed: function(j) {
        if (ne !== j) {
          const me = e.get("EXT_clip_control");
          j ? me.clipControlEXT(me.LOWER_LEFT_EXT, me.ZERO_TO_ONE_EXT) : me.clipControlEXT(me.LOWER_LEFT_EXT, me.NEGATIVE_ONE_TO_ONE_EXT), ne = j;
          const Fe = J;
          J = null, this.setClear(Fe);
        }
      }, getReversed: function() {
        return ne;
      }, setTest: function(j) {
        j ? K(s.DEPTH_TEST) : de(s.DEPTH_TEST);
      }, setMask: function(j) {
        re !== j && !U && (s.depthMask(j), re = j);
      }, setFunc: function(j) {
        if (ne && (j = ax[j]), fe !== j) {
          switch (j) {
            case Oo:
              s.depthFunc(s.NEVER);
              break;
            case Bo:
              s.depthFunc(s.ALWAYS);
              break;
            case zo:
              s.depthFunc(s.LESS);
              break;
            case ds:
              s.depthFunc(s.LEQUAL);
              break;
            case ko:
              s.depthFunc(s.EQUAL);
              break;
            case Vo:
              s.depthFunc(s.GEQUAL);
              break;
            case Ho:
              s.depthFunc(s.GREATER);
              break;
            case Go:
              s.depthFunc(s.NOTEQUAL);
              break;
            default:
              s.depthFunc(s.LEQUAL);
          }
          fe = j;
        }
      }, setLocked: function(j) {
        U = j;
      }, setClear: function(j) {
        J !== j && (ne && (j = 1 - j), s.clearDepth(j), J = j);
      }, reset: function() {
        U = false, re = null, fe = null, J = null, ne = false;
      } };
    }
    function i() {
      let U = false, ne = null, re = null, fe = null, J = null, j = null, me = null, Fe = null, lt = null;
      return { setTest: function(et) {
        U || (et ? K(s.STENCIL_TEST) : de(s.STENCIL_TEST));
      }, setMask: function(et) {
        ne !== et && !U && (s.stencilMask(et), ne = et);
      }, setFunc: function(et, On, En) {
        (re !== et || fe !== On || J !== En) && (s.stencilFunc(et, On, En), re = et, fe = On, J = En);
      }, setOp: function(et, On, En) {
        (j !== et || me !== On || Fe !== En) && (s.stencilOp(et, On, En), j = et, me = On, Fe = En);
      }, setLocked: function(et) {
        U = et;
      }, setClear: function(et) {
        lt !== et && (s.clearStencil(et), lt = et);
      }, reset: function() {
        U = false, ne = null, re = null, fe = null, J = null, j = null, me = null, Fe = null, lt = null;
      } };
    }
    const r = new t(), a = new n(), o = new i(), l = /* @__PURE__ */ new WeakMap(), c = /* @__PURE__ */ new WeakMap();
    let h = {}, u = {}, d = /* @__PURE__ */ new WeakMap(), f = [], g = null, v = false, m = null, p = null, w = null, y = null, x = null, C = null, A = null, R = new Te(0, 0, 0), D = 0, M = false, S = null, E = null, L = null, O = null, H = null;
    const X = s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);
    let W = false, $ = 0;
    const G = s.getParameter(s.VERSION);
    G.indexOf("WebGL") !== -1 ? ($ = parseFloat(/^WebGL (\d)/.exec(G)[1]), W = $ >= 1) : G.indexOf("OpenGL ES") !== -1 && ($ = parseFloat(/^OpenGL ES (\d)/.exec(G)[1]), W = $ >= 2);
    let ie = null, ue = {};
    const be = s.getParameter(s.SCISSOR_BOX), Be = s.getParameter(s.VIEWPORT), $e = new Ye().fromArray(be), st = new Ye().fromArray(Be);
    function Ze(U, ne, re, fe) {
      const J = new Uint8Array(4), j = s.createTexture();
      s.bindTexture(U, j), s.texParameteri(U, s.TEXTURE_MIN_FILTER, s.NEAREST), s.texParameteri(U, s.TEXTURE_MAG_FILTER, s.NEAREST);
      for (let me = 0; me < re; me++)
        U === s.TEXTURE_3D || U === s.TEXTURE_2D_ARRAY ? s.texImage3D(ne, 0, s.RGBA, 1, 1, fe, 0, s.RGBA, s.UNSIGNED_BYTE, J) : s.texImage2D(ne + me, 0, s.RGBA, 1, 1, 0, s.RGBA, s.UNSIGNED_BYTE, J);
      return j;
    }
    const Z = {};
    Z[s.TEXTURE_2D] = Ze(s.TEXTURE_2D, s.TEXTURE_2D, 1), Z[s.TEXTURE_CUBE_MAP] = Ze(s.TEXTURE_CUBE_MAP, s.TEXTURE_CUBE_MAP_POSITIVE_X, 6), Z[s.TEXTURE_2D_ARRAY] = Ze(s.TEXTURE_2D_ARRAY, s.TEXTURE_2D_ARRAY, 1, 1), Z[s.TEXTURE_3D] = Ze(s.TEXTURE_3D, s.TEXTURE_3D, 1, 1), r.setClear(0, 0, 0, 1), a.setClear(1), o.setClear(0), K(s.DEPTH_TEST), a.setFunc(ds), De(false), ge(xc), K(s.CULL_FACE), ht(ai);
    function K(U) {
      h[U] !== true && (s.enable(U), h[U] = true);
    }
    function de(U) {
      h[U] !== false && (s.disable(U), h[U] = false);
    }
    function Pe(U, ne) {
      return u[U] !== ne ? (s.bindFramebuffer(U, ne), u[U] = ne, U === s.DRAW_FRAMEBUFFER && (u[s.FRAMEBUFFER] = ne), U === s.FRAMEBUFFER && (u[s.DRAW_FRAMEBUFFER] = ne), true) : false;
    }
    function ye(U, ne) {
      let re = f, fe = false;
      if (U) {
        re = d.get(ne), re === void 0 && (re = [], d.set(ne, re));
        const J = U.textures;
        if (re.length !== J.length || re[0] !== s.COLOR_ATTACHMENT0) {
          for (let j = 0, me = J.length; j < me; j++)
            re[j] = s.COLOR_ATTACHMENT0 + j;
          re.length = J.length, fe = true;
        }
      } else
        re[0] !== s.BACK && (re[0] = s.BACK, fe = true);
      fe && s.drawBuffers(re);
    }
    function qe(U) {
      return g !== U ? (s.useProgram(U), g = U, true) : false;
    }
    const Ct = { [Mi]: s.FUNC_ADD, [Qd]: s.FUNC_SUBTRACT, [Jd]: s.FUNC_REVERSE_SUBTRACT };
    Ct[ef] = s.MIN, Ct[tf] = s.MAX;
    const I = { [nf]: s.ZERO, [sf]: s.ONE, [rf]: s.SRC_COLOR, [Fo]: s.SRC_ALPHA, [hf]: s.SRC_ALPHA_SATURATE, [cf]: s.DST_COLOR, [of]: s.DST_ALPHA, [af]: s.ONE_MINUS_SRC_COLOR, [No]: s.ONE_MINUS_SRC_ALPHA, [uf]: s.ONE_MINUS_DST_COLOR, [lf]: s.ONE_MINUS_DST_ALPHA, [df]: s.CONSTANT_COLOR, [ff]: s.ONE_MINUS_CONSTANT_COLOR, [pf]: s.CONSTANT_ALPHA, [mf]: s.ONE_MINUS_CONSTANT_ALPHA };
    function ht(U, ne, re, fe, J, j, me, Fe, lt, et) {
      if (U === ai) {
        v === true && (de(s.BLEND), v = false);
        return;
      }
      if (v === false && (K(s.BLEND), v = true), U !== Kd) {
        if (U !== m || et !== M) {
          if ((p !== Mi || x !== Mi) && (s.blendEquation(s.FUNC_ADD), p = Mi, x = Mi), et)
            switch (U) {
              case oi:
                s.blendFuncSeparate(s.ONE, s.ONE_MINUS_SRC_ALPHA, s.ONE, s.ONE_MINUS_SRC_ALPHA);
                break;
              case Uo:
                s.blendFunc(s.ONE, s.ONE);
                break;
              case _c:
                s.blendFuncSeparate(s.ZERO, s.ONE_MINUS_SRC_COLOR, s.ZERO, s.ONE);
                break;
              case yc:
                s.blendFuncSeparate(s.DST_COLOR, s.ONE_MINUS_SRC_ALPHA, s.ZERO, s.ONE);
                break;
              default:
                console.error("THREE.WebGLState: Invalid blending: ", U);
                break;
            }
          else
            switch (U) {
              case oi:
                s.blendFuncSeparate(s.SRC_ALPHA, s.ONE_MINUS_SRC_ALPHA, s.ONE, s.ONE_MINUS_SRC_ALPHA);
                break;
              case Uo:
                s.blendFuncSeparate(s.SRC_ALPHA, s.ONE, s.ONE, s.ONE);
                break;
              case _c:
                console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");
                break;
              case yc:
                console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");
                break;
              default:
                console.error("THREE.WebGLState: Invalid blending: ", U);
                break;
            }
          w = null, y = null, C = null, A = null, R.set(0, 0, 0), D = 0, m = U, M = et;
        }
        return;
      }
      J = J || ne, j = j || re, me = me || fe, (ne !== p || J !== x) && (s.blendEquationSeparate(Ct[ne], Ct[J]), p = ne, x = J), (re !== w || fe !== y || j !== C || me !== A) && (s.blendFuncSeparate(I[re], I[fe], I[j], I[me]), w = re, y = fe, C = j, A = me), (Fe.equals(R) === false || lt !== D) && (s.blendColor(Fe.r, Fe.g, Fe.b, lt), R.copy(Fe), D = lt), m = U, M = false;
    }
    function Ne(U, ne) {
      U.side === Lt ? de(s.CULL_FACE) : K(s.CULL_FACE);
      let re = U.side === Qt;
      ne && (re = !re), De(re), U.blending === oi && U.transparent === false ? ht(ai) : ht(U.blending, U.blendEquation, U.blendSrc, U.blendDst, U.blendEquationAlpha, U.blendSrcAlpha, U.blendDstAlpha, U.blendColor, U.blendAlpha, U.premultipliedAlpha), a.setFunc(U.depthFunc), a.setTest(U.depthTest), a.setMask(U.depthWrite), r.setMask(U.colorWrite);
      const fe = U.stencilWrite;
      o.setTest(fe), fe && (o.setMask(U.stencilWriteMask), o.setFunc(U.stencilFunc, U.stencilRef, U.stencilFuncMask), o.setOp(U.stencilFail, U.stencilZFail, U.stencilZPass)), ve(U.polygonOffset, U.polygonOffsetFactor, U.polygonOffsetUnits), U.alphaToCoverage === true ? K(s.SAMPLE_ALPHA_TO_COVERAGE) : de(s.SAMPLE_ALPHA_TO_COVERAGE);
    }
    function De(U) {
      S !== U && (U ? s.frontFace(s.CW) : s.frontFace(s.CCW), S = U);
    }
    function ge(U) {
      U !== Zd ? (K(s.CULL_FACE), U !== E && (U === xc ? s.cullFace(s.BACK) : U === jd ? s.cullFace(s.FRONT) : s.cullFace(s.FRONT_AND_BACK))) : de(s.CULL_FACE), E = U;
    }
    function dt(U) {
      U !== L && (W && s.lineWidth(U), L = U);
    }
    function ve(U, ne, re) {
      U ? (K(s.POLYGON_OFFSET_FILL), (O !== ne || H !== re) && (s.polygonOffset(ne, re), O = ne, H = re)) : de(s.POLYGON_OFFSET_FILL);
    }
    function ke(U) {
      U ? K(s.SCISSOR_TEST) : de(s.SCISSOR_TEST);
    }
    function It(U) {
      U === void 0 && (U = s.TEXTURE0 + X - 1), ie !== U && (s.activeTexture(U), ie = U);
    }
    function Mt(U, ne, re) {
      re === void 0 && (ie === null ? re = s.TEXTURE0 + X - 1 : re = ie);
      let fe = ue[re];
      fe === void 0 && (fe = { type: void 0, texture: void 0 }, ue[re] = fe), (fe.type !== U || fe.texture !== ne) && (ie !== re && (s.activeTexture(re), ie = re), s.bindTexture(U, ne || Z[U]), fe.type = U, fe.texture = ne);
    }
    function T() {
      const U = ue[ie];
      U !== void 0 && U.type !== void 0 && (s.bindTexture(U.type, null), U.type = void 0, U.texture = void 0);
    }
    function _() {
      try {
        s.compressedTexImage2D(...arguments);
      } catch (U) {
        console.error("THREE.WebGLState:", U);
      }
    }
    function B() {
      try {
        s.compressedTexImage3D(...arguments);
      } catch (U) {
        console.error("THREE.WebGLState:", U);
      }
    }
    function Y() {
      try {
        s.texSubImage2D(...arguments);
      } catch (U) {
        console.error("THREE.WebGLState:", U);
      }
    }
    function Q() {
      try {
        s.texSubImage3D(...arguments);
      } catch (U) {
        console.error("THREE.WebGLState:", U);
      }
    }
    function q() {
      try {
        s.compressedTexSubImage2D(...arguments);
      } catch (U) {
        console.error("THREE.WebGLState:", U);
      }
    }
    function we() {
      try {
        s.compressedTexSubImage3D(...arguments);
      } catch (U) {
        console.error("THREE.WebGLState:", U);
      }
    }
    function se() {
      try {
        s.texStorage2D(...arguments);
      } catch (U) {
        console.error("THREE.WebGLState:", U);
      }
    }
    function xe() {
      try {
        s.texStorage3D(...arguments);
      } catch (U) {
        console.error("THREE.WebGLState:", U);
      }
    }
    function Me() {
      try {
        s.texImage2D(...arguments);
      } catch (U) {
        console.error("THREE.WebGLState:", U);
      }
    }
    function te() {
      try {
        s.texImage3D(...arguments);
      } catch (U) {
        console.error("THREE.WebGLState:", U);
      }
    }
    function ce(U) {
      $e.equals(U) === false && (s.scissor(U.x, U.y, U.z, U.w), $e.copy(U));
    }
    function Ie(U) {
      st.equals(U) === false && (s.viewport(U.x, U.y, U.z, U.w), st.copy(U));
    }
    function Se(U, ne) {
      let re = c.get(ne);
      re === void 0 && (re = /* @__PURE__ */ new WeakMap(), c.set(ne, re));
      let fe = re.get(U);
      fe === void 0 && (fe = s.getUniformBlockIndex(ne, U.name), re.set(U, fe));
    }
    function oe(U, ne) {
      const fe = c.get(ne).get(U);
      l.get(ne) !== fe && (s.uniformBlockBinding(ne, fe, U.__bindingPointIndex), l.set(ne, fe));
    }
    function ze() {
      s.disable(s.BLEND), s.disable(s.CULL_FACE), s.disable(s.DEPTH_TEST), s.disable(s.POLYGON_OFFSET_FILL), s.disable(s.SCISSOR_TEST), s.disable(s.STENCIL_TEST), s.disable(s.SAMPLE_ALPHA_TO_COVERAGE), s.blendEquation(s.FUNC_ADD), s.blendFunc(s.ONE, s.ZERO), s.blendFuncSeparate(s.ONE, s.ZERO, s.ONE, s.ZERO), s.blendColor(0, 0, 0, 0), s.colorMask(true, true, true, true), s.clearColor(0, 0, 0, 0), s.depthMask(true), s.depthFunc(s.LESS), a.setReversed(false), s.clearDepth(1), s.stencilMask(4294967295), s.stencilFunc(s.ALWAYS, 0, 4294967295), s.stencilOp(s.KEEP, s.KEEP, s.KEEP), s.clearStencil(0), s.cullFace(s.BACK), s.frontFace(s.CCW), s.polygonOffset(0, 0), s.activeTexture(s.TEXTURE0), s.bindFramebuffer(s.FRAMEBUFFER, null), s.bindFramebuffer(s.DRAW_FRAMEBUFFER, null), s.bindFramebuffer(s.READ_FRAMEBUFFER, null), s.useProgram(null), s.lineWidth(1), s.scissor(0, 0, s.canvas.width, s.canvas.height), s.viewport(0, 0, s.canvas.width, s.canvas.height), h = {}, ie = null, ue = {}, u = {}, d = /* @__PURE__ */ new WeakMap(), f = [], g = null, v = false, m = null, p = null, w = null, y = null, x = null, C = null, A = null, R = new Te(0, 0, 0), D = 0, M = false, S = null, E = null, L = null, O = null, H = null, $e.set(0, 0, s.canvas.width, s.canvas.height), st.set(0, 0, s.canvas.width, s.canvas.height), r.reset(), a.reset(), o.reset();
    }
    return { buffers: { color: r, depth: a, stencil: o }, enable: K, disable: de, bindFramebuffer: Pe, drawBuffers: ye, useProgram: qe, setBlending: ht, setMaterial: Ne, setFlipSided: De, setCullFace: ge, setLineWidth: dt, setPolygonOffset: ve, setScissorTest: ke, activeTexture: It, bindTexture: Mt, unbindTexture: T, compressedTexImage2D: _, compressedTexImage3D: B, texImage2D: Me, texImage3D: te, updateUBOMapping: Se, uniformBlockBinding: oe, texStorage2D: se, texStorage3D: xe, texSubImage2D: Y, texSubImage3D: Q, compressedTexSubImage2D: q, compressedTexSubImage3D: we, scissor: ce, viewport: Ie, reset: ze };
  }
  function lx(s, e, t, n, i, r, a) {
    const o = e.has("WEBGL_multisampled_render_to_texture") ? e.get("WEBGL_multisampled_render_to_texture") : null, l = typeof navigator > "u" ? false : /OculusBrowser/g.test(navigator.userAgent), c = new Ue(), h = /* @__PURE__ */ new WeakMap();
    let u;
    const d = /* @__PURE__ */ new WeakMap();
    let f = false;
    try {
      f = typeof OffscreenCanvas < "u" && new OffscreenCanvas(1, 1).getContext("2d") !== null;
    } catch {
    }
    function g(T, _) {
      return f ? new OffscreenCanvas(T, _) : sr("canvas");
    }
    function v(T, _, B) {
      let Y = 1;
      const Q = Mt(T);
      if ((Q.width > B || Q.height > B) && (Y = B / Math.max(Q.width, Q.height)), Y < 1)
        if (typeof HTMLImageElement < "u" && T instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && T instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && T instanceof ImageBitmap || typeof VideoFrame < "u" && T instanceof VideoFrame) {
          const q = Math.floor(Y * Q.width), we = Math.floor(Y * Q.height);
          u === void 0 && (u = g(q, we));
          const se = _ ? g(q, we) : u;
          return se.width = q, se.height = we, se.getContext("2d").drawImage(T, 0, 0, q, we), console.warn("THREE.WebGLRenderer: Texture has been resized from (" + Q.width + "x" + Q.height + ") to (" + q + "x" + we + ")."), se;
        } else
          return "data" in T && console.warn("THREE.WebGLRenderer: Image in DataTexture is too big (" + Q.width + "x" + Q.height + ")."), T;
      return T;
    }
    function m(T) {
      return T.generateMipmaps;
    }
    function p(T) {
      s.generateMipmap(T);
    }
    function w(T) {
      return T.isWebGLCubeRenderTarget ? s.TEXTURE_CUBE_MAP : T.isWebGL3DRenderTarget ? s.TEXTURE_3D : T.isWebGLArrayRenderTarget || T.isCompressedArrayTexture ? s.TEXTURE_2D_ARRAY : s.TEXTURE_2D;
    }
    function y(T, _, B, Y, Q = false) {
      if (T !== null) {
        if (s[T] !== void 0)
          return s[T];
        console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '" + T + "'");
      }
      let q = _;
      if (_ === s.RED && (B === s.FLOAT && (q = s.R32F), B === s.HALF_FLOAT && (q = s.R16F), B === s.UNSIGNED_BYTE && (q = s.R8)), _ === s.RED_INTEGER && (B === s.UNSIGNED_BYTE && (q = s.R8UI), B === s.UNSIGNED_SHORT && (q = s.R16UI), B === s.UNSIGNED_INT && (q = s.R32UI), B === s.BYTE && (q = s.R8I), B === s.SHORT && (q = s.R16I), B === s.INT && (q = s.R32I)), _ === s.RG && (B === s.FLOAT && (q = s.RG32F), B === s.HALF_FLOAT && (q = s.RG16F), B === s.UNSIGNED_BYTE && (q = s.RG8)), _ === s.RG_INTEGER && (B === s.UNSIGNED_BYTE && (q = s.RG8UI), B === s.UNSIGNED_SHORT && (q = s.RG16UI), B === s.UNSIGNED_INT && (q = s.RG32UI), B === s.BYTE && (q = s.RG8I), B === s.SHORT && (q = s.RG16I), B === s.INT && (q = s.RG32I)), _ === s.RGB_INTEGER && (B === s.UNSIGNED_BYTE && (q = s.RGB8UI), B === s.UNSIGNED_SHORT && (q = s.RGB16UI), B === s.UNSIGNED_INT && (q = s.RGB32UI), B === s.BYTE && (q = s.RGB8I), B === s.SHORT && (q = s.RGB16I), B === s.INT && (q = s.RGB32I)), _ === s.RGBA_INTEGER && (B === s.UNSIGNED_BYTE && (q = s.RGBA8UI), B === s.UNSIGNED_SHORT && (q = s.RGBA16UI), B === s.UNSIGNED_INT && (q = s.RGBA32UI), B === s.BYTE && (q = s.RGBA8I), B === s.SHORT && (q = s.RGBA16I), B === s.INT && (q = s.RGBA32I)), _ === s.RGB && (B === s.UNSIGNED_INT_5_9_9_9_REV && (q = s.RGB9_E5), B === s.UNSIGNED_INT_10F_11F_11F_REV && (q = s.R11F_G11F_B10F)), _ === s.RGBA) {
        const we = Q ? va : He.getTransfer(Y);
        B === s.FLOAT && (q = s.RGBA32F), B === s.HALF_FLOAT && (q = s.RGBA16F), B === s.UNSIGNED_BYTE && (q = we === it ? s.SRGB8_ALPHA8 : s.RGBA8), B === s.UNSIGNED_SHORT_4_4_4_4 && (q = s.RGBA4), B === s.UNSIGNED_SHORT_5_5_5_1 && (q = s.RGB5_A1);
      }
      return (q === s.R16F || q === s.R32F || q === s.RG16F || q === s.RG32F || q === s.RGBA16F || q === s.RGBA32F) && e.get("EXT_color_buffer_float"), q;
    }
    function x(T, _) {
      let B;
      return T ? _ === null || _ === Ti || _ === tr ? B = s.DEPTH24_STENCIL8 : _ === Dn ? B = s.DEPTH32F_STENCIL8 : _ === er && (B = s.DEPTH24_STENCIL8, console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")) : _ === null || _ === Ti || _ === tr ? B = s.DEPTH_COMPONENT24 : _ === Dn ? B = s.DEPTH_COMPONENT32F : _ === er && (B = s.DEPTH_COMPONENT16), B;
    }
    function C(T, _) {
      return m(T) === true || T.isFramebufferTexture && T.minFilter !== Yt && T.minFilter !== In ? Math.log2(Math.max(_.width, _.height)) + 1 : T.mipmaps !== void 0 && T.mipmaps.length > 0 ? T.mipmaps.length : T.isCompressedTexture && Array.isArray(T.image) ? _.mipmaps.length : 1;
    }
    function A(T) {
      const _ = T.target;
      _.removeEventListener("dispose", A), D(_), _.isVideoTexture && h.delete(_);
    }
    function R(T) {
      const _ = T.target;
      _.removeEventListener("dispose", R), S(_);
    }
    function D(T) {
      const _ = n.get(T);
      if (_.__webglInit === void 0)
        return;
      const B = T.source, Y = d.get(B);
      if (Y) {
        const Q = Y[_.__cacheKey];
        Q.usedTimes--, Q.usedTimes === 0 && M(T), Object.keys(Y).length === 0 && d.delete(B);
      }
      n.remove(T);
    }
    function M(T) {
      const _ = n.get(T);
      s.deleteTexture(_.__webglTexture);
      const B = T.source, Y = d.get(B);
      delete Y[_.__cacheKey], a.memory.textures--;
    }
    function S(T) {
      const _ = n.get(T);
      if (T.depthTexture && (T.depthTexture.dispose(), n.remove(T.depthTexture)), T.isWebGLCubeRenderTarget)
        for (let Y = 0; Y < 6; Y++) {
          if (Array.isArray(_.__webglFramebuffer[Y]))
            for (let Q = 0; Q < _.__webglFramebuffer[Y].length; Q++)
              s.deleteFramebuffer(_.__webglFramebuffer[Y][Q]);
          else
            s.deleteFramebuffer(_.__webglFramebuffer[Y]);
          _.__webglDepthbuffer && s.deleteRenderbuffer(_.__webglDepthbuffer[Y]);
        }
      else {
        if (Array.isArray(_.__webglFramebuffer))
          for (let Y = 0; Y < _.__webglFramebuffer.length; Y++)
            s.deleteFramebuffer(_.__webglFramebuffer[Y]);
        else
          s.deleteFramebuffer(_.__webglFramebuffer);
        if (_.__webglDepthbuffer && s.deleteRenderbuffer(_.__webglDepthbuffer), _.__webglMultisampledFramebuffer && s.deleteFramebuffer(_.__webglMultisampledFramebuffer), _.__webglColorRenderbuffer)
          for (let Y = 0; Y < _.__webglColorRenderbuffer.length; Y++)
            _.__webglColorRenderbuffer[Y] && s.deleteRenderbuffer(_.__webglColorRenderbuffer[Y]);
        _.__webglDepthRenderbuffer && s.deleteRenderbuffer(_.__webglDepthRenderbuffer);
      }
      const B = T.textures;
      for (let Y = 0, Q = B.length; Y < Q; Y++) {
        const q = n.get(B[Y]);
        q.__webglTexture && (s.deleteTexture(q.__webglTexture), a.memory.textures--), n.remove(B[Y]);
      }
      n.remove(T);
    }
    let E = 0;
    function L() {
      E = 0;
    }
    function O() {
      const T = E;
      return T >= i.maxTextures && console.warn("THREE.WebGLTextures: Trying to use " + T + " texture units while this GPU supports only " + i.maxTextures), E += 1, T;
    }
    function H(T) {
      const _ = [];
      return _.push(T.wrapS), _.push(T.wrapT), _.push(T.wrapR || 0), _.push(T.magFilter), _.push(T.minFilter), _.push(T.anisotropy), _.push(T.internalFormat), _.push(T.format), _.push(T.type), _.push(T.generateMipmaps), _.push(T.premultiplyAlpha), _.push(T.flipY), _.push(T.unpackAlignment), _.push(T.colorSpace), _.join();
    }
    function X(T, _) {
      const B = n.get(T);
      if (T.isVideoTexture && ke(T), T.isRenderTargetTexture === false && T.isExternalTexture !== true && T.version > 0 && B.__version !== T.version) {
        const Y = T.image;
        if (Y === null)
          console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");
        else if (Y.complete === false)
          console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");
        else {
          Z(B, T, _);
          return;
        }
      } else
        T.isExternalTexture && (B.__webglTexture = T.sourceTexture ? T.sourceTexture : null);
      t.bindTexture(s.TEXTURE_2D, B.__webglTexture, s.TEXTURE0 + _);
    }
    function W(T, _) {
      const B = n.get(T);
      if (T.isRenderTargetTexture === false && T.version > 0 && B.__version !== T.version) {
        Z(B, T, _);
        return;
      }
      t.bindTexture(s.TEXTURE_2D_ARRAY, B.__webglTexture, s.TEXTURE0 + _);
    }
    function $(T, _) {
      const B = n.get(T);
      if (T.isRenderTargetTexture === false && T.version > 0 && B.__version !== T.version) {
        Z(B, T, _);
        return;
      }
      t.bindTexture(s.TEXTURE_3D, B.__webglTexture, s.TEXTURE0 + _);
    }
    function G(T, _) {
      const B = n.get(T);
      if (T.version > 0 && B.__version !== T.version) {
        K(B, T, _);
        return;
      }
      t.bindTexture(s.TEXTURE_CUBE_MAP, B.__webglTexture, s.TEXTURE0 + _);
    }
    const ie = { [ms]: s.REPEAT, [qt]: s.CLAMP_TO_EDGE, [Xo]: s.MIRRORED_REPEAT }, ue = { [Yt]: s.NEAREST, [Tf]: s.NEAREST_MIPMAP_NEAREST, [wr]: s.NEAREST_MIPMAP_LINEAR, [In]: s.LINEAR, [Fa]: s.LINEAR_MIPMAP_NEAREST, [wi]: s.LINEAR_MIPMAP_LINEAR }, be = { [If]: s.NEVER, [Of]: s.ALWAYS, [Df]: s.LESS, [yh]: s.LEQUAL, [Lf]: s.EQUAL, [Nf]: s.GEQUAL, [Uf]: s.GREATER, [Ff]: s.NOTEQUAL };
    function Be(T, _) {
      if (_.type === Dn && e.has("OES_texture_float_linear") === false && (_.magFilter === In || _.magFilter === Fa || _.magFilter === wr || _.magFilter === wi || _.minFilter === In || _.minFilter === Fa || _.minFilter === wr || _.minFilter === wi) && console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."), s.texParameteri(T, s.TEXTURE_WRAP_S, ie[_.wrapS]), s.texParameteri(T, s.TEXTURE_WRAP_T, ie[_.wrapT]), (T === s.TEXTURE_3D || T === s.TEXTURE_2D_ARRAY) && s.texParameteri(T, s.TEXTURE_WRAP_R, ie[_.wrapR]), s.texParameteri(T, s.TEXTURE_MAG_FILTER, ue[_.magFilter]), s.texParameteri(T, s.TEXTURE_MIN_FILTER, ue[_.minFilter]), _.compareFunction && (s.texParameteri(T, s.TEXTURE_COMPARE_MODE, s.COMPARE_REF_TO_TEXTURE), s.texParameteri(T, s.TEXTURE_COMPARE_FUNC, be[_.compareFunction])), e.has("EXT_texture_filter_anisotropic") === true) {
        if (_.magFilter === Yt || _.minFilter !== wr && _.minFilter !== wi || _.type === Dn && e.has("OES_texture_float_linear") === false)
          return;
        if (_.anisotropy > 1 || n.get(_).__currentAnisotropy) {
          const B = e.get("EXT_texture_filter_anisotropic");
          s.texParameterf(T, B.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(_.anisotropy, i.getMaxAnisotropy())), n.get(_).__currentAnisotropy = _.anisotropy;
        }
      }
    }
    function $e(T, _) {
      let B = false;
      T.__webglInit === void 0 && (T.__webglInit = true, _.addEventListener("dispose", A));
      const Y = _.source;
      let Q = d.get(Y);
      Q === void 0 && (Q = {}, d.set(Y, Q));
      const q = H(_);
      if (q !== T.__cacheKey) {
        Q[q] === void 0 && (Q[q] = { texture: s.createTexture(), usedTimes: 0 }, a.memory.textures++, B = true), Q[q].usedTimes++;
        const we = Q[T.__cacheKey];
        we !== void 0 && (Q[T.__cacheKey].usedTimes--, we.usedTimes === 0 && M(_)), T.__cacheKey = q, T.__webglTexture = Q[q].texture;
      }
      return B;
    }
    function st(T, _, B) {
      return Math.floor(Math.floor(T / B) / _);
    }
    function Ze(T, _, B, Y) {
      const q = T.updateRanges;
      if (q.length === 0)
        t.texSubImage2D(s.TEXTURE_2D, 0, 0, 0, _.width, _.height, B, Y, _.data);
      else {
        q.sort((te, ce) => te.start - ce.start);
        let we = 0;
        for (let te = 1; te < q.length; te++) {
          const ce = q[we], Ie = q[te], Se = ce.start + ce.count, oe = st(Ie.start, _.width, 4), ze = st(ce.start, _.width, 4);
          Ie.start <= Se + 1 && oe === ze && st(Ie.start + Ie.count - 1, _.width, 4) === oe ? ce.count = Math.max(ce.count, Ie.start + Ie.count - ce.start) : (++we, q[we] = Ie);
        }
        q.length = we + 1;
        const se = s.getParameter(s.UNPACK_ROW_LENGTH), xe = s.getParameter(s.UNPACK_SKIP_PIXELS), Me = s.getParameter(s.UNPACK_SKIP_ROWS);
        s.pixelStorei(s.UNPACK_ROW_LENGTH, _.width);
        for (let te = 0, ce = q.length; te < ce; te++) {
          const Ie = q[te], Se = Math.floor(Ie.start / 4), oe = Math.ceil(Ie.count / 4), ze = Se % _.width, U = Math.floor(Se / _.width), ne = oe, re = 1;
          s.pixelStorei(s.UNPACK_SKIP_PIXELS, ze), s.pixelStorei(s.UNPACK_SKIP_ROWS, U), t.texSubImage2D(s.TEXTURE_2D, 0, ze, U, ne, re, B, Y, _.data);
        }
        T.clearUpdateRanges(), s.pixelStorei(s.UNPACK_ROW_LENGTH, se), s.pixelStorei(s.UNPACK_SKIP_PIXELS, xe), s.pixelStorei(s.UNPACK_SKIP_ROWS, Me);
      }
    }
    function Z(T, _, B) {
      let Y = s.TEXTURE_2D;
      (_.isDataArrayTexture || _.isCompressedArrayTexture) && (Y = s.TEXTURE_2D_ARRAY), _.isData3DTexture && (Y = s.TEXTURE_3D);
      const Q = $e(T, _), q = _.source;
      t.bindTexture(Y, T.__webglTexture, s.TEXTURE0 + B);
      const we = n.get(q);
      if (q.version !== we.__version || Q === true) {
        t.activeTexture(s.TEXTURE0 + B);
        const se = He.getPrimaries(He.workingColorSpace), xe = _.colorSpace === ri ? null : He.getPrimaries(_.colorSpace), Me = _.colorSpace === ri || se === xe ? s.NONE : s.BROWSER_DEFAULT_WEBGL;
        s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL, _.flipY), s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL, _.premultiplyAlpha), s.pixelStorei(s.UNPACK_ALIGNMENT, _.unpackAlignment), s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL, Me);
        let te = v(_.image, false, i.maxTextureSize);
        te = It(_, te);
        const ce = r.convert(_.format, _.colorSpace), Ie = r.convert(_.type);
        let Se = y(_.internalFormat, ce, Ie, _.colorSpace, _.isVideoTexture);
        Be(Y, _);
        let oe;
        const ze = _.mipmaps, U = _.isVideoTexture !== true, ne = we.__version === void 0 || Q === true, re = q.dataReady, fe = C(_, te);
        if (_.isDepthTexture)
          Se = x(_.format === ir, _.type), ne && (U ? t.texStorage2D(s.TEXTURE_2D, 1, Se, te.width, te.height) : t.texImage2D(s.TEXTURE_2D, 0, Se, te.width, te.height, 0, ce, Ie, null));
        else if (_.isDataTexture)
          if (ze.length > 0) {
            U && ne && t.texStorage2D(s.TEXTURE_2D, fe, Se, ze[0].width, ze[0].height);
            for (let J = 0, j = ze.length; J < j; J++)
              oe = ze[J], U ? re && t.texSubImage2D(s.TEXTURE_2D, J, 0, 0, oe.width, oe.height, ce, Ie, oe.data) : t.texImage2D(s.TEXTURE_2D, J, Se, oe.width, oe.height, 0, ce, Ie, oe.data);
            _.generateMipmaps = false;
          } else
            U ? (ne && t.texStorage2D(s.TEXTURE_2D, fe, Se, te.width, te.height), re && Ze(_, te, ce, Ie)) : t.texImage2D(s.TEXTURE_2D, 0, Se, te.width, te.height, 0, ce, Ie, te.data);
        else if (_.isCompressedTexture)
          if (_.isCompressedArrayTexture) {
            U && ne && t.texStorage3D(s.TEXTURE_2D_ARRAY, fe, Se, ze[0].width, ze[0].height, te.depth);
            for (let J = 0, j = ze.length; J < j; J++)
              if (oe = ze[J], _.format !== rn)
                if (ce !== null)
                  if (U) {
                    if (re)
                      if (_.layerUpdates.size > 0) {
                        const me = fu(oe.width, oe.height, _.format, _.type);
                        for (const Fe of _.layerUpdates) {
                          const lt = oe.data.subarray(Fe * me / oe.data.BYTES_PER_ELEMENT, (Fe + 1) * me / oe.data.BYTES_PER_ELEMENT);
                          t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY, J, 0, 0, Fe, oe.width, oe.height, 1, ce, lt);
                        }
                        _.clearLayerUpdates();
                      } else
                        t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY, J, 0, 0, 0, oe.width, oe.height, te.depth, ce, oe.data);
                  } else
                    t.compressedTexImage3D(s.TEXTURE_2D_ARRAY, J, Se, oe.width, oe.height, te.depth, 0, oe.data, 0, 0);
                else
                  console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");
              else
                U ? re && t.texSubImage3D(s.TEXTURE_2D_ARRAY, J, 0, 0, 0, oe.width, oe.height, te.depth, ce, Ie, oe.data) : t.texImage3D(s.TEXTURE_2D_ARRAY, J, Se, oe.width, oe.height, te.depth, 0, ce, Ie, oe.data);
          } else {
            U && ne && t.texStorage2D(s.TEXTURE_2D, fe, Se, ze[0].width, ze[0].height);
            for (let J = 0, j = ze.length; J < j; J++)
              oe = ze[J], _.format !== rn ? ce !== null ? U ? re && t.compressedTexSubImage2D(s.TEXTURE_2D, J, 0, 0, oe.width, oe.height, ce, oe.data) : t.compressedTexImage2D(s.TEXTURE_2D, J, Se, oe.width, oe.height, 0, oe.data) : console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()") : U ? re && t.texSubImage2D(s.TEXTURE_2D, J, 0, 0, oe.width, oe.height, ce, Ie, oe.data) : t.texImage2D(s.TEXTURE_2D, J, Se, oe.width, oe.height, 0, ce, Ie, oe.data);
          }
        else if (_.isDataArrayTexture)
          if (U) {
            if (ne && t.texStorage3D(s.TEXTURE_2D_ARRAY, fe, Se, te.width, te.height, te.depth), re)
              if (_.layerUpdates.size > 0) {
                const J = fu(te.width, te.height, _.format, _.type);
                for (const j of _.layerUpdates) {
                  const me = te.data.subarray(j * J / te.data.BYTES_PER_ELEMENT, (j + 1) * J / te.data.BYTES_PER_ELEMENT);
                  t.texSubImage3D(s.TEXTURE_2D_ARRAY, 0, 0, 0, j, te.width, te.height, 1, ce, Ie, me);
                }
                _.clearLayerUpdates();
              } else
                t.texSubImage3D(s.TEXTURE_2D_ARRAY, 0, 0, 0, 0, te.width, te.height, te.depth, ce, Ie, te.data);
          } else
            t.texImage3D(s.TEXTURE_2D_ARRAY, 0, Se, te.width, te.height, te.depth, 0, ce, Ie, te.data);
        else if (_.isData3DTexture)
          U ? (ne && t.texStorage3D(s.TEXTURE_3D, fe, Se, te.width, te.height, te.depth), re && t.texSubImage3D(s.TEXTURE_3D, 0, 0, 0, 0, te.width, te.height, te.depth, ce, Ie, te.data)) : t.texImage3D(s.TEXTURE_3D, 0, Se, te.width, te.height, te.depth, 0, ce, Ie, te.data);
        else if (_.isFramebufferTexture) {
          if (ne)
            if (U)
              t.texStorage2D(s.TEXTURE_2D, fe, Se, te.width, te.height);
            else {
              let J = te.width, j = te.height;
              for (let me = 0; me < fe; me++)
                t.texImage2D(s.TEXTURE_2D, me, Se, J, j, 0, ce, Ie, null), J >>= 1, j >>= 1;
            }
        } else if (ze.length > 0) {
          if (U && ne) {
            const J = Mt(ze[0]);
            t.texStorage2D(s.TEXTURE_2D, fe, Se, J.width, J.height);
          }
          for (let J = 0, j = ze.length; J < j; J++)
            oe = ze[J], U ? re && t.texSubImage2D(s.TEXTURE_2D, J, 0, 0, ce, Ie, oe) : t.texImage2D(s.TEXTURE_2D, J, Se, ce, Ie, oe);
          _.generateMipmaps = false;
        } else if (U) {
          if (ne) {
            const J = Mt(te);
            t.texStorage2D(s.TEXTURE_2D, fe, Se, J.width, J.height);
          }
          re && t.texSubImage2D(s.TEXTURE_2D, 0, 0, 0, ce, Ie, te);
        } else
          t.texImage2D(s.TEXTURE_2D, 0, Se, ce, Ie, te);
        m(_) && p(Y), we.__version = q.version, _.onUpdate && _.onUpdate(_);
      }
      T.__version = _.version;
    }
    function K(T, _, B) {
      if (_.image.length !== 6)
        return;
      const Y = $e(T, _), Q = _.source;
      t.bindTexture(s.TEXTURE_CUBE_MAP, T.__webglTexture, s.TEXTURE0 + B);
      const q = n.get(Q);
      if (Q.version !== q.__version || Y === true) {
        t.activeTexture(s.TEXTURE0 + B);
        const we = He.getPrimaries(He.workingColorSpace), se = _.colorSpace === ri ? null : He.getPrimaries(_.colorSpace), xe = _.colorSpace === ri || we === se ? s.NONE : s.BROWSER_DEFAULT_WEBGL;
        s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL, _.flipY), s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL, _.premultiplyAlpha), s.pixelStorei(s.UNPACK_ALIGNMENT, _.unpackAlignment), s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL, xe);
        const Me = _.isCompressedTexture || _.image[0].isCompressedTexture, te = _.image[0] && _.image[0].isDataTexture, ce = [];
        for (let j = 0; j < 6; j++)
          !Me && !te ? ce[j] = v(_.image[j], true, i.maxCubemapSize) : ce[j] = te ? _.image[j].image : _.image[j], ce[j] = It(_, ce[j]);
        const Ie = ce[0], Se = r.convert(_.format, _.colorSpace), oe = r.convert(_.type), ze = y(_.internalFormat, Se, oe, _.colorSpace), U = _.isVideoTexture !== true, ne = q.__version === void 0 || Y === true, re = Q.dataReady;
        let fe = C(_, Ie);
        Be(s.TEXTURE_CUBE_MAP, _);
        let J;
        if (Me) {
          U && ne && t.texStorage2D(s.TEXTURE_CUBE_MAP, fe, ze, Ie.width, Ie.height);
          for (let j = 0; j < 6; j++) {
            J = ce[j].mipmaps;
            for (let me = 0; me < J.length; me++) {
              const Fe = J[me];
              _.format !== rn ? Se !== null ? U ? re && t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X + j, me, 0, 0, Fe.width, Fe.height, Se, Fe.data) : t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X + j, me, ze, Fe.width, Fe.height, 0, Fe.data) : console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()") : U ? re && t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X + j, me, 0, 0, Fe.width, Fe.height, Se, oe, Fe.data) : t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X + j, me, ze, Fe.width, Fe.height, 0, Se, oe, Fe.data);
            }
          }
        } else {
          if (J = _.mipmaps, U && ne) {
            J.length > 0 && fe++;
            const j = Mt(ce[0]);
            t.texStorage2D(s.TEXTURE_CUBE_MAP, fe, ze, j.width, j.height);
          }
          for (let j = 0; j < 6; j++)
            if (te) {
              U ? re && t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X + j, 0, 0, 0, ce[j].width, ce[j].height, Se, oe, ce[j].data) : t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X + j, 0, ze, ce[j].width, ce[j].height, 0, Se, oe, ce[j].data);
              for (let me = 0; me < J.length; me++) {
                const lt = J[me].image[j].image;
                U ? re && t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X + j, me + 1, 0, 0, lt.width, lt.height, Se, oe, lt.data) : t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X + j, me + 1, ze, lt.width, lt.height, 0, Se, oe, lt.data);
              }
            } else {
              U ? re && t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X + j, 0, 0, 0, Se, oe, ce[j]) : t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X + j, 0, ze, Se, oe, ce[j]);
              for (let me = 0; me < J.length; me++) {
                const Fe = J[me];
                U ? re && t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X + j, me + 1, 0, 0, Se, oe, Fe.image[j]) : t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X + j, me + 1, ze, Se, oe, Fe.image[j]);
              }
            }
        }
        m(_) && p(s.TEXTURE_CUBE_MAP), q.__version = Q.version, _.onUpdate && _.onUpdate(_);
      }
      T.__version = _.version;
    }
    function de(T, _, B, Y, Q, q) {
      const we = r.convert(B.format, B.colorSpace), se = r.convert(B.type), xe = y(B.internalFormat, we, se, B.colorSpace), Me = n.get(_), te = n.get(B);
      if (te.__renderTarget = _, !Me.__hasExternalTextures) {
        const ce = Math.max(1, _.width >> q), Ie = Math.max(1, _.height >> q);
        Q === s.TEXTURE_3D || Q === s.TEXTURE_2D_ARRAY ? t.texImage3D(Q, q, xe, ce, Ie, _.depth, 0, we, se, null) : t.texImage2D(Q, q, xe, ce, Ie, 0, we, se, null);
      }
      t.bindFramebuffer(s.FRAMEBUFFER, T), ve(_) ? o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER, Y, Q, te.__webglTexture, 0, dt(_)) : (Q === s.TEXTURE_2D || Q >= s.TEXTURE_CUBE_MAP_POSITIVE_X && Q <= s.TEXTURE_CUBE_MAP_NEGATIVE_Z) && s.framebufferTexture2D(s.FRAMEBUFFER, Y, Q, te.__webglTexture, q), t.bindFramebuffer(s.FRAMEBUFFER, null);
    }
    function Pe(T, _, B) {
      if (s.bindRenderbuffer(s.RENDERBUFFER, T), _.depthBuffer) {
        const Y = _.depthTexture, Q = Y && Y.isDepthTexture ? Y.type : null, q = x(_.stencilBuffer, Q), we = _.stencilBuffer ? s.DEPTH_STENCIL_ATTACHMENT : s.DEPTH_ATTACHMENT, se = dt(_);
        ve(_) ? o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER, se, q, _.width, _.height) : B ? s.renderbufferStorageMultisample(s.RENDERBUFFER, se, q, _.width, _.height) : s.renderbufferStorage(s.RENDERBUFFER, q, _.width, _.height), s.framebufferRenderbuffer(s.FRAMEBUFFER, we, s.RENDERBUFFER, T);
      } else {
        const Y = _.textures;
        for (let Q = 0; Q < Y.length; Q++) {
          const q = Y[Q], we = r.convert(q.format, q.colorSpace), se = r.convert(q.type), xe = y(q.internalFormat, we, se, q.colorSpace), Me = dt(_);
          B && ve(_) === false ? s.renderbufferStorageMultisample(s.RENDERBUFFER, Me, xe, _.width, _.height) : ve(_) ? o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER, Me, xe, _.width, _.height) : s.renderbufferStorage(s.RENDERBUFFER, xe, _.width, _.height);
        }
      }
      s.bindRenderbuffer(s.RENDERBUFFER, null);
    }
    function ye(T, _) {
      if (_ && _.isWebGLCubeRenderTarget)
        throw new Error("Depth Texture with cube render targets is not supported");
      if (t.bindFramebuffer(s.FRAMEBUFFER, T), !(_.depthTexture && _.depthTexture.isDepthTexture))
        throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");
      const Y = n.get(_.depthTexture);
      Y.__renderTarget = _, (!Y.__webglTexture || _.depthTexture.image.width !== _.width || _.depthTexture.image.height !== _.height) && (_.depthTexture.image.width = _.width, _.depthTexture.image.height = _.height, _.depthTexture.needsUpdate = true), X(_.depthTexture, 0);
      const Q = Y.__webglTexture, q = dt(_);
      if (_.depthTexture.format === nr)
        ve(_) ? o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER, s.DEPTH_ATTACHMENT, s.TEXTURE_2D, Q, 0, q) : s.framebufferTexture2D(s.FRAMEBUFFER, s.DEPTH_ATTACHMENT, s.TEXTURE_2D, Q, 0);
      else if (_.depthTexture.format === ir)
        ve(_) ? o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER, s.DEPTH_STENCIL_ATTACHMENT, s.TEXTURE_2D, Q, 0, q) : s.framebufferTexture2D(s.FRAMEBUFFER, s.DEPTH_STENCIL_ATTACHMENT, s.TEXTURE_2D, Q, 0);
      else
        throw new Error("Unknown depthTexture format");
    }
    function qe(T) {
      const _ = n.get(T), B = T.isWebGLCubeRenderTarget === true;
      if (_.__boundDepthTexture !== T.depthTexture) {
        const Y = T.depthTexture;
        if (_.__depthDisposeCallback && _.__depthDisposeCallback(), Y) {
          const Q = () => {
            delete _.__boundDepthTexture, delete _.__depthDisposeCallback, Y.removeEventListener("dispose", Q);
          };
          Y.addEventListener("dispose", Q), _.__depthDisposeCallback = Q;
        }
        _.__boundDepthTexture = Y;
      }
      if (T.depthTexture && !_.__autoAllocateDepthBuffer) {
        if (B)
          throw new Error("target.depthTexture not supported in Cube render targets");
        const Y = T.texture.mipmaps;
        Y && Y.length > 0 ? ye(_.__webglFramebuffer[0], T) : ye(_.__webglFramebuffer, T);
      } else if (B) {
        _.__webglDepthbuffer = [];
        for (let Y = 0; Y < 6; Y++)
          if (t.bindFramebuffer(s.FRAMEBUFFER, _.__webglFramebuffer[Y]), _.__webglDepthbuffer[Y] === void 0)
            _.__webglDepthbuffer[Y] = s.createRenderbuffer(), Pe(_.__webglDepthbuffer[Y], T, false);
          else {
            const Q = T.stencilBuffer ? s.DEPTH_STENCIL_ATTACHMENT : s.DEPTH_ATTACHMENT, q = _.__webglDepthbuffer[Y];
            s.bindRenderbuffer(s.RENDERBUFFER, q), s.framebufferRenderbuffer(s.FRAMEBUFFER, Q, s.RENDERBUFFER, q);
          }
      } else {
        const Y = T.texture.mipmaps;
        if (Y && Y.length > 0 ? t.bindFramebuffer(s.FRAMEBUFFER, _.__webglFramebuffer[0]) : t.bindFramebuffer(s.FRAMEBUFFER, _.__webglFramebuffer), _.__webglDepthbuffer === void 0)
          _.__webglDepthbuffer = s.createRenderbuffer(), Pe(_.__webglDepthbuffer, T, false);
        else {
          const Q = T.stencilBuffer ? s.DEPTH_STENCIL_ATTACHMENT : s.DEPTH_ATTACHMENT, q = _.__webglDepthbuffer;
          s.bindRenderbuffer(s.RENDERBUFFER, q), s.framebufferRenderbuffer(s.FRAMEBUFFER, Q, s.RENDERBUFFER, q);
        }
      }
      t.bindFramebuffer(s.FRAMEBUFFER, null);
    }
    function Ct(T, _, B) {
      const Y = n.get(T);
      _ !== void 0 && de(Y.__webglFramebuffer, T, T.texture, s.COLOR_ATTACHMENT0, s.TEXTURE_2D, 0), B !== void 0 && qe(T);
    }
    function I(T) {
      const _ = T.texture, B = n.get(T), Y = n.get(_);
      T.addEventListener("dispose", R);
      const Q = T.textures, q = T.isWebGLCubeRenderTarget === true, we = Q.length > 1;
      if (we || (Y.__webglTexture === void 0 && (Y.__webglTexture = s.createTexture()), Y.__version = _.version, a.memory.textures++), q) {
        B.__webglFramebuffer = [];
        for (let se = 0; se < 6; se++)
          if (_.mipmaps && _.mipmaps.length > 0) {
            B.__webglFramebuffer[se] = [];
            for (let xe = 0; xe < _.mipmaps.length; xe++)
              B.__webglFramebuffer[se][xe] = s.createFramebuffer();
          } else
            B.__webglFramebuffer[se] = s.createFramebuffer();
      } else {
        if (_.mipmaps && _.mipmaps.length > 0) {
          B.__webglFramebuffer = [];
          for (let se = 0; se < _.mipmaps.length; se++)
            B.__webglFramebuffer[se] = s.createFramebuffer();
        } else
          B.__webglFramebuffer = s.createFramebuffer();
        if (we)
          for (let se = 0, xe = Q.length; se < xe; se++) {
            const Me = n.get(Q[se]);
            Me.__webglTexture === void 0 && (Me.__webglTexture = s.createTexture(), a.memory.textures++);
          }
        if (T.samples > 0 && ve(T) === false) {
          B.__webglMultisampledFramebuffer = s.createFramebuffer(), B.__webglColorRenderbuffer = [], t.bindFramebuffer(s.FRAMEBUFFER, B.__webglMultisampledFramebuffer);
          for (let se = 0; se < Q.length; se++) {
            const xe = Q[se];
            B.__webglColorRenderbuffer[se] = s.createRenderbuffer(), s.bindRenderbuffer(s.RENDERBUFFER, B.__webglColorRenderbuffer[se]);
            const Me = r.convert(xe.format, xe.colorSpace), te = r.convert(xe.type), ce = y(xe.internalFormat, Me, te, xe.colorSpace, T.isXRRenderTarget === true), Ie = dt(T);
            s.renderbufferStorageMultisample(s.RENDERBUFFER, Ie, ce, T.width, T.height), s.framebufferRenderbuffer(s.FRAMEBUFFER, s.COLOR_ATTACHMENT0 + se, s.RENDERBUFFER, B.__webglColorRenderbuffer[se]);
          }
          s.bindRenderbuffer(s.RENDERBUFFER, null), T.depthBuffer && (B.__webglDepthRenderbuffer = s.createRenderbuffer(), Pe(B.__webglDepthRenderbuffer, T, true)), t.bindFramebuffer(s.FRAMEBUFFER, null);
        }
      }
      if (q) {
        t.bindTexture(s.TEXTURE_CUBE_MAP, Y.__webglTexture), Be(s.TEXTURE_CUBE_MAP, _);
        for (let se = 0; se < 6; se++)
          if (_.mipmaps && _.mipmaps.length > 0)
            for (let xe = 0; xe < _.mipmaps.length; xe++)
              de(B.__webglFramebuffer[se][xe], T, _, s.COLOR_ATTACHMENT0, s.TEXTURE_CUBE_MAP_POSITIVE_X + se, xe);
          else
            de(B.__webglFramebuffer[se], T, _, s.COLOR_ATTACHMENT0, s.TEXTURE_CUBE_MAP_POSITIVE_X + se, 0);
        m(_) && p(s.TEXTURE_CUBE_MAP), t.unbindTexture();
      } else if (we) {
        for (let se = 0, xe = Q.length; se < xe; se++) {
          const Me = Q[se], te = n.get(Me);
          let ce = s.TEXTURE_2D;
          (T.isWebGL3DRenderTarget || T.isWebGLArrayRenderTarget) && (ce = T.isWebGL3DRenderTarget ? s.TEXTURE_3D : s.TEXTURE_2D_ARRAY), t.bindTexture(ce, te.__webglTexture), Be(ce, Me), de(B.__webglFramebuffer, T, Me, s.COLOR_ATTACHMENT0 + se, ce, 0), m(Me) && p(ce);
        }
        t.unbindTexture();
      } else {
        let se = s.TEXTURE_2D;
        if ((T.isWebGL3DRenderTarget || T.isWebGLArrayRenderTarget) && (se = T.isWebGL3DRenderTarget ? s.TEXTURE_3D : s.TEXTURE_2D_ARRAY), t.bindTexture(se, Y.__webglTexture), Be(se, _), _.mipmaps && _.mipmaps.length > 0)
          for (let xe = 0; xe < _.mipmaps.length; xe++)
            de(B.__webglFramebuffer[xe], T, _, s.COLOR_ATTACHMENT0, se, xe);
        else
          de(B.__webglFramebuffer, T, _, s.COLOR_ATTACHMENT0, se, 0);
        m(_) && p(se), t.unbindTexture();
      }
      T.depthBuffer && qe(T);
    }
    function ht(T) {
      const _ = T.textures;
      for (let B = 0, Y = _.length; B < Y; B++) {
        const Q = _[B];
        if (m(Q)) {
          const q = w(T), we = n.get(Q).__webglTexture;
          t.bindTexture(q, we), p(q), t.unbindTexture();
        }
      }
    }
    const Ne = [], De = [];
    function ge(T) {
      if (T.samples > 0) {
        if (ve(T) === false) {
          const _ = T.textures, B = T.width, Y = T.height;
          let Q = s.COLOR_BUFFER_BIT;
          const q = T.stencilBuffer ? s.DEPTH_STENCIL_ATTACHMENT : s.DEPTH_ATTACHMENT, we = n.get(T), se = _.length > 1;
          if (se)
            for (let Me = 0; Me < _.length; Me++)
              t.bindFramebuffer(s.FRAMEBUFFER, we.__webglMultisampledFramebuffer), s.framebufferRenderbuffer(s.FRAMEBUFFER, s.COLOR_ATTACHMENT0 + Me, s.RENDERBUFFER, null), t.bindFramebuffer(s.FRAMEBUFFER, we.__webglFramebuffer), s.framebufferTexture2D(s.DRAW_FRAMEBUFFER, s.COLOR_ATTACHMENT0 + Me, s.TEXTURE_2D, null, 0);
          t.bindFramebuffer(s.READ_FRAMEBUFFER, we.__webglMultisampledFramebuffer);
          const xe = T.texture.mipmaps;
          xe && xe.length > 0 ? t.bindFramebuffer(s.DRAW_FRAMEBUFFER, we.__webglFramebuffer[0]) : t.bindFramebuffer(s.DRAW_FRAMEBUFFER, we.__webglFramebuffer);
          for (let Me = 0; Me < _.length; Me++) {
            if (T.resolveDepthBuffer && (T.depthBuffer && (Q |= s.DEPTH_BUFFER_BIT), T.stencilBuffer && T.resolveStencilBuffer && (Q |= s.STENCIL_BUFFER_BIT)), se) {
              s.framebufferRenderbuffer(s.READ_FRAMEBUFFER, s.COLOR_ATTACHMENT0, s.RENDERBUFFER, we.__webglColorRenderbuffer[Me]);
              const te = n.get(_[Me]).__webglTexture;
              s.framebufferTexture2D(s.DRAW_FRAMEBUFFER, s.COLOR_ATTACHMENT0, s.TEXTURE_2D, te, 0);
            }
            s.blitFramebuffer(0, 0, B, Y, 0, 0, B, Y, Q, s.NEAREST), l === true && (Ne.length = 0, De.length = 0, Ne.push(s.COLOR_ATTACHMENT0 + Me), T.depthBuffer && T.resolveDepthBuffer === false && (Ne.push(q), De.push(q), s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER, De)), s.invalidateFramebuffer(s.READ_FRAMEBUFFER, Ne));
          }
          if (t.bindFramebuffer(s.READ_FRAMEBUFFER, null), t.bindFramebuffer(s.DRAW_FRAMEBUFFER, null), se)
            for (let Me = 0; Me < _.length; Me++) {
              t.bindFramebuffer(s.FRAMEBUFFER, we.__webglMultisampledFramebuffer), s.framebufferRenderbuffer(s.FRAMEBUFFER, s.COLOR_ATTACHMENT0 + Me, s.RENDERBUFFER, we.__webglColorRenderbuffer[Me]);
              const te = n.get(_[Me]).__webglTexture;
              t.bindFramebuffer(s.FRAMEBUFFER, we.__webglFramebuffer), s.framebufferTexture2D(s.DRAW_FRAMEBUFFER, s.COLOR_ATTACHMENT0 + Me, s.TEXTURE_2D, te, 0);
            }
          t.bindFramebuffer(s.DRAW_FRAMEBUFFER, we.__webglMultisampledFramebuffer);
        } else if (T.depthBuffer && T.resolveDepthBuffer === false && l) {
          const _ = T.stencilBuffer ? s.DEPTH_STENCIL_ATTACHMENT : s.DEPTH_ATTACHMENT;
          s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER, [_]);
        }
      }
    }
    function dt(T) {
      return Math.min(i.maxSamples, T.samples);
    }
    function ve(T) {
      const _ = n.get(T);
      return T.samples > 0 && e.has("WEBGL_multisampled_render_to_texture") === true && _.__useRenderToTexture !== false;
    }
    function ke(T) {
      const _ = a.render.frame;
      h.get(T) !== _ && (h.set(T, _), T.update());
    }
    function It(T, _) {
      const B = T.colorSpace, Y = T.format, Q = T.type;
      return T.isCompressedTexture === true || T.isVideoTexture === true || B !== gs && B !== ri && (He.getTransfer(B) === it ? (Y !== rn || Q !== Nn) && console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.") : console.error("THREE.WebGLTextures: Unsupported texture color space:", B)), _;
    }
    function Mt(T) {
      return typeof HTMLImageElement < "u" && T instanceof HTMLImageElement ? (c.width = T.naturalWidth || T.width, c.height = T.naturalHeight || T.height) : typeof VideoFrame < "u" && T instanceof VideoFrame ? (c.width = T.displayWidth, c.height = T.displayHeight) : (c.width = T.width, c.height = T.height), c;
    }
    this.allocateTextureUnit = O, this.resetTextureUnits = L, this.setTexture2D = X, this.setTexture2DArray = W, this.setTexture3D = $, this.setTextureCube = G, this.rebindTextures = Ct, this.setupRenderTarget = I, this.updateRenderTargetMipmap = ht, this.updateMultisampleRenderTarget = ge, this.setupDepthRenderbuffer = qe, this.setupFrameBufferTexture = de, this.useMultisampledRTT = ve;
  }
  function cx(s, e) {
    function t(n, i = ri) {
      let r;
      const a = He.getTransfer(i);
      if (n === Nn)
        return s.UNSIGNED_BYTE;
      if (n === Ol)
        return s.UNSIGNED_SHORT_4_4_4_4;
      if (n === Bl)
        return s.UNSIGNED_SHORT_5_5_5_1;
      if (n === ph)
        return s.UNSIGNED_INT_5_9_9_9_REV;
      if (n === mh)
        return s.UNSIGNED_INT_10F_11F_11F_REV;
      if (n === dh)
        return s.BYTE;
      if (n === fh)
        return s.SHORT;
      if (n === er)
        return s.UNSIGNED_SHORT;
      if (n === Nl)
        return s.INT;
      if (n === Ti)
        return s.UNSIGNED_INT;
      if (n === Dn)
        return s.FLOAT;
      if (n === Ss)
        return s.HALF_FLOAT;
      if (n === gh)
        return s.ALPHA;
      if (n === vh)
        return s.RGB;
      if (n === rn)
        return s.RGBA;
      if (n === nr)
        return s.DEPTH_COMPONENT;
      if (n === ir)
        return s.DEPTH_STENCIL;
      if (n === xh)
        return s.RED;
      if (n === zl)
        return s.RED_INTEGER;
      if (n === _h)
        return s.RG;
      if (n === kl)
        return s.RG_INTEGER;
      if (n === Vl)
        return s.RGBA_INTEGER;
      if (n === la || n === ca || n === ua || n === ha)
        if (a === it)
          if (r = e.get("WEBGL_compressed_texture_s3tc_srgb"), r !== null) {
            if (n === la)
              return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;
            if (n === ca)
              return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;
            if (n === ua)
              return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;
            if (n === ha)
              return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT;
          } else
            return null;
        else if (r = e.get("WEBGL_compressed_texture_s3tc"), r !== null) {
          if (n === la)
            return r.COMPRESSED_RGB_S3TC_DXT1_EXT;
          if (n === ca)
            return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;
          if (n === ua)
            return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;
          if (n === ha)
            return r.COMPRESSED_RGBA_S3TC_DXT5_EXT;
        } else
          return null;
      if (n === qo || n === Yo || n === Zo || n === jo)
        if (r = e.get("WEBGL_compressed_texture_pvrtc"), r !== null) {
          if (n === qo)
            return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;
          if (n === Yo)
            return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;
          if (n === Zo)
            return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;
          if (n === jo)
            return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG;
        } else
          return null;
      if (n === $o || n === Ko || n === Qo)
        if (r = e.get("WEBGL_compressed_texture_etc"), r !== null) {
          if (n === $o || n === Ko)
            return a === it ? r.COMPRESSED_SRGB8_ETC2 : r.COMPRESSED_RGB8_ETC2;
          if (n === Qo)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC : r.COMPRESSED_RGBA8_ETC2_EAC;
        } else
          return null;
      if (n === Jo || n === el || n === tl || n === nl || n === il || n === sl || n === rl || n === al || n === ol || n === ll || n === cl || n === ul || n === hl || n === dl)
        if (r = e.get("WEBGL_compressed_texture_astc"), r !== null) {
          if (n === Jo)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR : r.COMPRESSED_RGBA_ASTC_4x4_KHR;
          if (n === el)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR : r.COMPRESSED_RGBA_ASTC_5x4_KHR;
          if (n === tl)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR : r.COMPRESSED_RGBA_ASTC_5x5_KHR;
          if (n === nl)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR : r.COMPRESSED_RGBA_ASTC_6x5_KHR;
          if (n === il)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR : r.COMPRESSED_RGBA_ASTC_6x6_KHR;
          if (n === sl)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR : r.COMPRESSED_RGBA_ASTC_8x5_KHR;
          if (n === rl)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR : r.COMPRESSED_RGBA_ASTC_8x6_KHR;
          if (n === al)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR : r.COMPRESSED_RGBA_ASTC_8x8_KHR;
          if (n === ol)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR : r.COMPRESSED_RGBA_ASTC_10x5_KHR;
          if (n === ll)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR : r.COMPRESSED_RGBA_ASTC_10x6_KHR;
          if (n === cl)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR : r.COMPRESSED_RGBA_ASTC_10x8_KHR;
          if (n === ul)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR : r.COMPRESSED_RGBA_ASTC_10x10_KHR;
          if (n === hl)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR : r.COMPRESSED_RGBA_ASTC_12x10_KHR;
          if (n === dl)
            return a === it ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR : r.COMPRESSED_RGBA_ASTC_12x12_KHR;
        } else
          return null;
      if (n === fl || n === pl || n === ml)
        if (r = e.get("EXT_texture_compression_bptc"), r !== null) {
          if (n === fl)
            return a === it ? r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : r.COMPRESSED_RGBA_BPTC_UNORM_EXT;
          if (n === pl)
            return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;
          if (n === ml)
            return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT;
        } else
          return null;
      if (n === gl || n === vl || n === xl || n === _l)
        if (r = e.get("EXT_texture_compression_rgtc"), r !== null) {
          if (n === gl)
            return r.COMPRESSED_RED_RGTC1_EXT;
          if (n === vl)
            return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;
          if (n === xl)
            return r.COMPRESSED_RED_GREEN_RGTC2_EXT;
          if (n === _l)
            return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT;
        } else
          return null;
      return n === tr ? s.UNSIGNED_INT_24_8 : s[n] !== void 0 ? s[n] : null;
    }
    return { convert: t };
  }
  var ux = `
void main() {

	gl_Position = vec4( position, 1.0 );

}`;
  var hx = `
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;
  var dx = class {
    constructor() {
      this.texture = null, this.mesh = null, this.depthNear = 0, this.depthFar = 0;
    }
    init(e, t) {
      if (this.texture === null) {
        const n = new Ih(e.texture);
        (e.depthNear !== t.depthNear || e.depthFar !== t.depthFar) && (this.depthNear = e.depthNear, this.depthFar = e.depthFar), this.texture = n;
      }
    }
    getMesh(e) {
      if (this.texture !== null && this.mesh === null) {
        const t = e.cameras[0].viewport, n = new ui({ vertexShader: ux, fragmentShader: hx, uniforms: { depthColor: { value: this.texture }, depthWidth: { value: t.z }, depthHeight: { value: t.w } } });
        this.mesh = new At(new ys(20, 20), n);
      }
      return this.mesh;
    }
    reset() {
      this.texture = null, this.mesh = null;
    }
    getDepthTexture() {
      return this.texture;
    }
  };
  var fx = class extends bs {
    constructor(e, t) {
      super();
      const n = this;
      let i = null, r = 1, a = null, o = "local-floor", l = 1, c = null, h = null, u = null, d = null, f = null, g = null;
      const v = typeof XRWebGLBinding < "u", m = new dx(), p = {}, w = t.getContextAttributes();
      let y = null, x = null;
      const C = [], A = [], R = new Ue();
      let D = null;
      const M = new Xt();
      M.viewport = new Ye();
      const S = new Xt();
      S.viewport = new Ye();
      const E = [M, S], L = new wm();
      let O = null, H = null;
      this.cameraAutoUpdate = true, this.enabled = false, this.isPresenting = false, this.getController = function(Z) {
        let K = C[Z];
        return K === void 0 && (K = new io(), C[Z] = K), K.getTargetRaySpace();
      }, this.getControllerGrip = function(Z) {
        let K = C[Z];
        return K === void 0 && (K = new io(), C[Z] = K), K.getGripSpace();
      }, this.getHand = function(Z) {
        let K = C[Z];
        return K === void 0 && (K = new io(), C[Z] = K), K.getHandSpace();
      };
      function X(Z) {
        const K = A.indexOf(Z.inputSource);
        if (K === -1)
          return;
        const de = C[K];
        de !== void 0 && (de.update(Z.inputSource, Z.frame, c || a), de.dispatchEvent({ type: Z.type, data: Z.inputSource }));
      }
      function W() {
        i.removeEventListener("select", X), i.removeEventListener("selectstart", X), i.removeEventListener("selectend", X), i.removeEventListener("squeeze", X), i.removeEventListener("squeezestart", X), i.removeEventListener("squeezeend", X), i.removeEventListener("end", W), i.removeEventListener("inputsourceschange", $);
        for (let Z = 0; Z < C.length; Z++) {
          const K = A[Z];
          K !== null && (A[Z] = null, C[Z].disconnect(K));
        }
        O = null, H = null, m.reset();
        for (const Z in p)
          delete p[Z];
        e.setRenderTarget(y), f = null, d = null, u = null, i = null, x = null, Ze.stop(), n.isPresenting = false, e.setPixelRatio(D), e.setSize(R.width, R.height, false), n.dispatchEvent({ type: "sessionend" });
      }
      this.setFramebufferScaleFactor = function(Z) {
        r = Z, n.isPresenting === true && console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.");
      }, this.setReferenceSpaceType = function(Z) {
        o = Z, n.isPresenting === true && console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.");
      }, this.getReferenceSpace = function() {
        return c || a;
      }, this.setReferenceSpace = function(Z) {
        c = Z;
      }, this.getBaseLayer = function() {
        return d !== null ? d : f;
      }, this.getBinding = function() {
        return u === null && v && (u = new XRWebGLBinding(i, t)), u;
      }, this.getFrame = function() {
        return g;
      }, this.getSession = function() {
        return i;
      }, this.setSession = async function(Z) {
        if (i = Z, i !== null) {
          if (y = e.getRenderTarget(), i.addEventListener("select", X), i.addEventListener("selectstart", X), i.addEventListener("selectend", X), i.addEventListener("squeeze", X), i.addEventListener("squeezestart", X), i.addEventListener("squeezeend", X), i.addEventListener("end", W), i.addEventListener("inputsourceschange", $), w.xrCompatible !== true && await t.makeXRCompatible(), D = e.getPixelRatio(), e.getSize(R), v && "createProjectionLayer" in XRWebGLBinding.prototype) {
            let de = null, Pe = null, ye = null;
            w.depth && (ye = w.stencil ? t.DEPTH24_STENCIL8 : t.DEPTH_COMPONENT24, de = w.stencil ? ir : nr, Pe = w.stencil ? tr : Ti);
            const qe = { colorFormat: t.RGBA8, depthFormat: ye, scaleFactor: r };
            u = this.getBinding(), d = u.createProjectionLayer(qe), i.updateRenderState({ layers: [d] }), e.setPixelRatio(1), e.setSize(d.textureWidth, d.textureHeight, false), x = new Ai(d.textureWidth, d.textureHeight, { format: rn, type: Nn, depthTexture: new Ph(d.textureWidth, d.textureHeight, Pe, void 0, void 0, void 0, void 0, void 0, void 0, de), stencilBuffer: w.stencil, colorSpace: e.outputColorSpace, samples: w.antialias ? 4 : 0, resolveDepthBuffer: d.ignoreDepthValues === false, resolveStencilBuffer: d.ignoreDepthValues === false });
          } else {
            const de = { antialias: w.antialias, alpha: true, depth: w.depth, stencil: w.stencil, framebufferScaleFactor: r };
            f = new XRWebGLLayer(i, t, de), i.updateRenderState({ baseLayer: f }), e.setPixelRatio(1), e.setSize(f.framebufferWidth, f.framebufferHeight, false), x = new Ai(f.framebufferWidth, f.framebufferHeight, { format: rn, type: Nn, colorSpace: e.outputColorSpace, stencilBuffer: w.stencil, resolveDepthBuffer: f.ignoreDepthValues === false, resolveStencilBuffer: f.ignoreDepthValues === false });
          }
          x.isXRRenderTarget = true, this.setFoveation(l), c = null, a = await i.requestReferenceSpace(o), Ze.setContext(i), Ze.start(), n.isPresenting = true, n.dispatchEvent({ type: "sessionstart" });
        }
      }, this.getEnvironmentBlendMode = function() {
        if (i !== null)
          return i.environmentBlendMode;
      }, this.getDepthTexture = function() {
        return m.getDepthTexture();
      };
      function $(Z) {
        for (let K = 0; K < Z.removed.length; K++) {
          const de = Z.removed[K], Pe = A.indexOf(de);
          Pe >= 0 && (A[Pe] = null, C[Pe].disconnect(de));
        }
        for (let K = 0; K < Z.added.length; K++) {
          const de = Z.added[K];
          let Pe = A.indexOf(de);
          if (Pe === -1) {
            for (let qe = 0; qe < C.length; qe++)
              if (qe >= A.length) {
                A.push(de), Pe = qe;
                break;
              } else if (A[qe] === null) {
                A[qe] = de, Pe = qe;
                break;
              }
            if (Pe === -1)
              break;
          }
          const ye = C[Pe];
          ye && ye.connect(de);
        }
      }
      const G = new P(), ie = new P();
      function ue(Z, K, de) {
        G.setFromMatrixPosition(K.matrixWorld), ie.setFromMatrixPosition(de.matrixWorld);
        const Pe = G.distanceTo(ie), ye = K.projectionMatrix.elements, qe = de.projectionMatrix.elements, Ct = ye[14] / (ye[10] - 1), I = ye[14] / (ye[10] + 1), ht = (ye[9] + 1) / ye[5], Ne = (ye[9] - 1) / ye[5], De = (ye[8] - 1) / ye[0], ge = (qe[8] + 1) / qe[0], dt = Ct * De, ve = Ct * ge, ke = Pe / (-De + ge), It = ke * -De;
        if (K.matrixWorld.decompose(Z.position, Z.quaternion, Z.scale), Z.translateX(It), Z.translateZ(ke), Z.matrixWorld.compose(Z.position, Z.quaternion, Z.scale), Z.matrixWorldInverse.copy(Z.matrixWorld).invert(), ye[10] === -1)
          Z.projectionMatrix.copy(K.projectionMatrix), Z.projectionMatrixInverse.copy(K.projectionMatrixInverse);
        else {
          const Mt = Ct + ke, T = I + ke, _ = dt - It, B = ve + (Pe - It), Y = ht * I / T * Mt, Q = Ne * I / T * Mt;
          Z.projectionMatrix.makePerspective(_, B, Y, Q, Mt, T), Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert();
        }
      }
      function be(Z, K) {
        K === null ? Z.matrixWorld.copy(Z.matrix) : Z.matrixWorld.multiplyMatrices(K.matrixWorld, Z.matrix), Z.matrixWorldInverse.copy(Z.matrixWorld).invert();
      }
      this.updateCamera = function(Z) {
        if (i === null)
          return;
        let K = Z.near, de = Z.far;
        m.texture !== null && (m.depthNear > 0 && (K = m.depthNear), m.depthFar > 0 && (de = m.depthFar)), L.near = S.near = M.near = K, L.far = S.far = M.far = de, (O !== L.near || H !== L.far) && (i.updateRenderState({ depthNear: L.near, depthFar: L.far }), O = L.near, H = L.far), L.layers.mask = Z.layers.mask | 6, M.layers.mask = L.layers.mask & 3, S.layers.mask = L.layers.mask & 5;
        const Pe = Z.parent, ye = L.cameras;
        be(L, Pe);
        for (let qe = 0; qe < ye.length; qe++)
          be(ye[qe], Pe);
        ye.length === 2 ? ue(L, M, S) : L.projectionMatrix.copy(M.projectionMatrix), Be(Z, L, Pe);
      };
      function Be(Z, K, de) {
        de === null ? Z.matrix.copy(K.matrixWorld) : (Z.matrix.copy(de.matrixWorld), Z.matrix.invert(), Z.matrix.multiply(K.matrixWorld)), Z.matrix.decompose(Z.position, Z.quaternion, Z.scale), Z.updateMatrixWorld(true), Z.projectionMatrix.copy(K.projectionMatrix), Z.projectionMatrixInverse.copy(K.projectionMatrixInverse), Z.isPerspectiveCamera && (Z.fov = vs * 2 * Math.atan(1 / Z.projectionMatrix.elements[5]), Z.zoom = 1);
      }
      this.getCamera = function() {
        return L;
      }, this.getFoveation = function() {
        if (!(d === null && f === null))
          return l;
      }, this.setFoveation = function(Z) {
        l = Z, d !== null && (d.fixedFoveation = Z), f !== null && f.fixedFoveation !== void 0 && (f.fixedFoveation = Z);
      }, this.hasDepthSensing = function() {
        return m.texture !== null;
      }, this.getDepthSensingMesh = function() {
        return m.getMesh(L);
      }, this.getCameraTexture = function(Z) {
        return p[Z];
      };
      let $e = null;
      function st(Z, K) {
        if (h = K.getViewerPose(c || a), g = K, h !== null) {
          const de = h.views;
          f !== null && (e.setRenderTargetFramebuffer(x, f.framebuffer), e.setRenderTarget(x));
          let Pe = false;
          de.length !== L.cameras.length && (L.cameras.length = 0, Pe = true);
          for (let I = 0; I < de.length; I++) {
            const ht = de[I];
            let Ne = null;
            if (f !== null)
              Ne = f.getViewport(ht);
            else {
              const ge = u.getViewSubImage(d, ht);
              Ne = ge.viewport, I === 0 && (e.setRenderTargetTextures(x, ge.colorTexture, ge.depthStencilTexture), e.setRenderTarget(x));
            }
            let De = E[I];
            De === void 0 && (De = new Xt(), De.layers.enable(I), De.viewport = new Ye(), E[I] = De), De.matrix.fromArray(ht.transform.matrix), De.matrix.decompose(De.position, De.quaternion, De.scale), De.projectionMatrix.fromArray(ht.projectionMatrix), De.projectionMatrixInverse.copy(De.projectionMatrix).invert(), De.viewport.set(Ne.x, Ne.y, Ne.width, Ne.height), I === 0 && (L.matrix.copy(De.matrix), L.matrix.decompose(L.position, L.quaternion, L.scale)), Pe === true && L.cameras.push(De);
          }
          const ye = i.enabledFeatures;
          if (ye && ye.includes("depth-sensing") && i.depthUsage == "gpu-optimized" && v) {
            u = n.getBinding();
            const I = u.getDepthInformation(de[0]);
            I && I.isValid && I.texture && m.init(I, i.renderState);
          }
          if (ye && ye.includes("camera-access") && v) {
            e.state.unbindTexture(), u = n.getBinding();
            for (let I = 0; I < de.length; I++) {
              const ht = de[I].camera;
              if (ht) {
                let Ne = p[ht];
                Ne || (Ne = new Ih(), p[ht] = Ne);
                const De = u.getCameraImage(ht);
                Ne.sourceTexture = De;
              }
            }
          }
        }
        for (let de = 0; de < C.length; de++) {
          const Pe = A[de], ye = C[de];
          Pe !== null && ye !== void 0 && ye.update(Pe, K, c || a);
        }
        $e && $e(Z, K), K.detectedPlanes && n.dispatchEvent({ type: "planesdetected", data: K }), g = null;
      }
      const Ze = new Gh();
      Ze.setAnimationLoop(st), this.setAnimationLoop = function(Z) {
        $e = Z;
      }, this.dispose = function() {
      };
    }
  };
  var xi = new gt();
  var px = new Ee();
  function mx(s, e) {
    function t(m, p) {
      m.matrixAutoUpdate === true && m.updateMatrix(), p.value.copy(m.matrix);
    }
    function n(m, p) {
      p.color.getRGB(m.fogColor.value, Eh(s)), p.isFog ? (m.fogNear.value = p.near, m.fogFar.value = p.far) : p.isFogExp2 && (m.fogDensity.value = p.density);
    }
    function i(m, p, w, y, x) {
      p.isMeshBasicMaterial || p.isMeshLambertMaterial ? r(m, p) : p.isMeshToonMaterial ? (r(m, p), u(m, p)) : p.isMeshPhongMaterial ? (r(m, p), h(m, p)) : p.isMeshStandardMaterial ? (r(m, p), d(m, p), p.isMeshPhysicalMaterial && f(m, p, x)) : p.isMeshMatcapMaterial ? (r(m, p), g(m, p)) : p.isMeshDepthMaterial ? r(m, p) : p.isMeshDistanceMaterial ? (r(m, p), v(m, p)) : p.isMeshNormalMaterial ? r(m, p) : p.isLineBasicMaterial ? (a(m, p), p.isLineDashedMaterial && o(m, p)) : p.isPointsMaterial ? l(m, p, w, y) : p.isSpriteMaterial ? c(m, p) : p.isShadowMaterial ? (m.color.value.copy(p.color), m.opacity.value = p.opacity) : p.isShaderMaterial && (p.uniformsNeedUpdate = false);
    }
    function r(m, p) {
      m.opacity.value = p.opacity, p.color && m.diffuse.value.copy(p.color), p.emissive && m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity), p.map && (m.map.value = p.map, t(p.map, m.mapTransform)), p.alphaMap && (m.alphaMap.value = p.alphaMap, t(p.alphaMap, m.alphaMapTransform)), p.bumpMap && (m.bumpMap.value = p.bumpMap, t(p.bumpMap, m.bumpMapTransform), m.bumpScale.value = p.bumpScale, p.side === Qt && (m.bumpScale.value *= -1)), p.normalMap && (m.normalMap.value = p.normalMap, t(p.normalMap, m.normalMapTransform), m.normalScale.value.copy(p.normalScale), p.side === Qt && m.normalScale.value.negate()), p.displacementMap && (m.displacementMap.value = p.displacementMap, t(p.displacementMap, m.displacementMapTransform), m.displacementScale.value = p.displacementScale, m.displacementBias.value = p.displacementBias), p.emissiveMap && (m.emissiveMap.value = p.emissiveMap, t(p.emissiveMap, m.emissiveMapTransform)), p.specularMap && (m.specularMap.value = p.specularMap, t(p.specularMap, m.specularMapTransform)), p.alphaTest > 0 && (m.alphaTest.value = p.alphaTest);
      const w = e.get(p), y = w.envMap, x = w.envMapRotation;
      y && (m.envMap.value = y, xi.copy(x), xi.x *= -1, xi.y *= -1, xi.z *= -1, y.isCubeTexture && y.isRenderTargetTexture === false && (xi.y *= -1, xi.z *= -1), m.envMapRotation.value.setFromMatrix4(px.makeRotationFromEuler(xi)), m.flipEnvMap.value = y.isCubeTexture && y.isRenderTargetTexture === false ? -1 : 1, m.reflectivity.value = p.reflectivity, m.ior.value = p.ior, m.refractionRatio.value = p.refractionRatio), p.lightMap && (m.lightMap.value = p.lightMap, m.lightMapIntensity.value = p.lightMapIntensity, t(p.lightMap, m.lightMapTransform)), p.aoMap && (m.aoMap.value = p.aoMap, m.aoMapIntensity.value = p.aoMapIntensity, t(p.aoMap, m.aoMapTransform));
    }
    function a(m, p) {
      m.diffuse.value.copy(p.color), m.opacity.value = p.opacity, p.map && (m.map.value = p.map, t(p.map, m.mapTransform));
    }
    function o(m, p) {
      m.dashSize.value = p.dashSize, m.totalSize.value = p.dashSize + p.gapSize, m.scale.value = p.scale;
    }
    function l(m, p, w, y) {
      m.diffuse.value.copy(p.color), m.opacity.value = p.opacity, m.size.value = p.size * w, m.scale.value = y * 0.5, p.map && (m.map.value = p.map, t(p.map, m.uvTransform)), p.alphaMap && (m.alphaMap.value = p.alphaMap, t(p.alphaMap, m.alphaMapTransform)), p.alphaTest > 0 && (m.alphaTest.value = p.alphaTest);
    }
    function c(m, p) {
      m.diffuse.value.copy(p.color), m.opacity.value = p.opacity, m.rotation.value = p.rotation, p.map && (m.map.value = p.map, t(p.map, m.mapTransform)), p.alphaMap && (m.alphaMap.value = p.alphaMap, t(p.alphaMap, m.alphaMapTransform)), p.alphaTest > 0 && (m.alphaTest.value = p.alphaTest);
    }
    function h(m, p) {
      m.specular.value.copy(p.specular), m.shininess.value = Math.max(p.shininess, 1e-4);
    }
    function u(m, p) {
      p.gradientMap && (m.gradientMap.value = p.gradientMap);
    }
    function d(m, p) {
      m.metalness.value = p.metalness, p.metalnessMap && (m.metalnessMap.value = p.metalnessMap, t(p.metalnessMap, m.metalnessMapTransform)), m.roughness.value = p.roughness, p.roughnessMap && (m.roughnessMap.value = p.roughnessMap, t(p.roughnessMap, m.roughnessMapTransform)), p.envMap && (m.envMapIntensity.value = p.envMapIntensity);
    }
    function f(m, p, w) {
      m.ior.value = p.ior, p.sheen > 0 && (m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen), m.sheenRoughness.value = p.sheenRoughness, p.sheenColorMap && (m.sheenColorMap.value = p.sheenColorMap, t(p.sheenColorMap, m.sheenColorMapTransform)), p.sheenRoughnessMap && (m.sheenRoughnessMap.value = p.sheenRoughnessMap, t(p.sheenRoughnessMap, m.sheenRoughnessMapTransform))), p.clearcoat > 0 && (m.clearcoat.value = p.clearcoat, m.clearcoatRoughness.value = p.clearcoatRoughness, p.clearcoatMap && (m.clearcoatMap.value = p.clearcoatMap, t(p.clearcoatMap, m.clearcoatMapTransform)), p.clearcoatRoughnessMap && (m.clearcoatRoughnessMap.value = p.clearcoatRoughnessMap, t(p.clearcoatRoughnessMap, m.clearcoatRoughnessMapTransform)), p.clearcoatNormalMap && (m.clearcoatNormalMap.value = p.clearcoatNormalMap, t(p.clearcoatNormalMap, m.clearcoatNormalMapTransform), m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale), p.side === Qt && m.clearcoatNormalScale.value.negate())), p.dispersion > 0 && (m.dispersion.value = p.dispersion), p.iridescence > 0 && (m.iridescence.value = p.iridescence, m.iridescenceIOR.value = p.iridescenceIOR, m.iridescenceThicknessMinimum.value = p.iridescenceThicknessRange[0], m.iridescenceThicknessMaximum.value = p.iridescenceThicknessRange[1], p.iridescenceMap && (m.iridescenceMap.value = p.iridescenceMap, t(p.iridescenceMap, m.iridescenceMapTransform)), p.iridescenceThicknessMap && (m.iridescenceThicknessMap.value = p.iridescenceThicknessMap, t(p.iridescenceThicknessMap, m.iridescenceThicknessMapTransform))), p.transmission > 0 && (m.transmission.value = p.transmission, m.transmissionSamplerMap.value = w.texture, m.transmissionSamplerSize.value.set(w.width, w.height), p.transmissionMap && (m.transmissionMap.value = p.transmissionMap, t(p.transmissionMap, m.transmissionMapTransform)), m.thickness.value = p.thickness, p.thicknessMap && (m.thicknessMap.value = p.thicknessMap, t(p.thicknessMap, m.thicknessMapTransform)), m.attenuationDistance.value = p.attenuationDistance, m.attenuationColor.value.copy(p.attenuationColor)), p.anisotropy > 0 && (m.anisotropyVector.value.set(p.anisotropy * Math.cos(p.anisotropyRotation), p.anisotropy * Math.sin(p.anisotropyRotation)), p.anisotropyMap && (m.anisotropyMap.value = p.anisotropyMap, t(p.anisotropyMap, m.anisotropyMapTransform))), m.specularIntensity.value = p.specularIntensity, m.specularColor.value.copy(p.specularColor), p.specularColorMap && (m.specularColorMap.value = p.specularColorMap, t(p.specularColorMap, m.specularColorMapTransform)), p.specularIntensityMap && (m.specularIntensityMap.value = p.specularIntensityMap, t(p.specularIntensityMap, m.specularIntensityMapTransform));
    }
    function g(m, p) {
      p.matcap && (m.matcap.value = p.matcap);
    }
    function v(m, p) {
      const w = e.get(p).light;
      m.referencePosition.value.setFromMatrixPosition(w.matrixWorld), m.nearDistance.value = w.shadow.camera.near, m.farDistance.value = w.shadow.camera.far;
    }
    return { refreshFogUniforms: n, refreshMaterialUniforms: i };
  }
  function gx(s, e, t, n) {
    let i = {}, r = {}, a = [];
    const o = s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);
    function l(w, y) {
      const x = y.program;
      n.uniformBlockBinding(w, x);
    }
    function c(w, y) {
      let x = i[w.id];
      x === void 0 && (g(w), x = h(w), i[w.id] = x, w.addEventListener("dispose", m));
      const C = y.program;
      n.updateUBOMapping(w, C);
      const A = e.render.frame;
      r[w.id] !== A && (d(w), r[w.id] = A);
    }
    function h(w) {
      const y = u();
      w.__bindingPointIndex = y;
      const x = s.createBuffer(), C = w.__size, A = w.usage;
      return s.bindBuffer(s.UNIFORM_BUFFER, x), s.bufferData(s.UNIFORM_BUFFER, C, A), s.bindBuffer(s.UNIFORM_BUFFER, null), s.bindBufferBase(s.UNIFORM_BUFFER, y, x), x;
    }
    function u() {
      for (let w = 0; w < o; w++)
        if (a.indexOf(w) === -1)
          return a.push(w), w;
      return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."), 0;
    }
    function d(w) {
      const y = i[w.id], x = w.uniforms, C = w.__cache;
      s.bindBuffer(s.UNIFORM_BUFFER, y);
      for (let A = 0, R = x.length; A < R; A++) {
        const D = Array.isArray(x[A]) ? x[A] : [x[A]];
        for (let M = 0, S = D.length; M < S; M++) {
          const E = D[M];
          if (f(E, A, M, C) === true) {
            const L = E.__offset, O = Array.isArray(E.value) ? E.value : [E.value];
            let H = 0;
            for (let X = 0; X < O.length; X++) {
              const W = O[X], $ = v(W);
              typeof W == "number" || typeof W == "boolean" ? (E.__data[0] = W, s.bufferSubData(s.UNIFORM_BUFFER, L + H, E.__data)) : W.isMatrix3 ? (E.__data[0] = W.elements[0], E.__data[1] = W.elements[1], E.__data[2] = W.elements[2], E.__data[3] = 0, E.__data[4] = W.elements[3], E.__data[5] = W.elements[4], E.__data[6] = W.elements[5], E.__data[7] = 0, E.__data[8] = W.elements[6], E.__data[9] = W.elements[7], E.__data[10] = W.elements[8], E.__data[11] = 0) : (W.toArray(E.__data, H), H += $.storage / Float32Array.BYTES_PER_ELEMENT);
            }
            s.bufferSubData(s.UNIFORM_BUFFER, L, E.__data);
          }
        }
      }
      s.bindBuffer(s.UNIFORM_BUFFER, null);
    }
    function f(w, y, x, C) {
      const A = w.value, R = y + "_" + x;
      if (C[R] === void 0)
        return typeof A == "number" || typeof A == "boolean" ? C[R] = A : C[R] = A.clone(), true;
      {
        const D = C[R];
        if (typeof A == "number" || typeof A == "boolean") {
          if (D !== A)
            return C[R] = A, true;
        } else if (D.equals(A) === false)
          return D.copy(A), true;
      }
      return false;
    }
    function g(w) {
      const y = w.uniforms;
      let x = 0;
      const C = 16;
      for (let R = 0, D = y.length; R < D; R++) {
        const M = Array.isArray(y[R]) ? y[R] : [y[R]];
        for (let S = 0, E = M.length; S < E; S++) {
          const L = M[S], O = Array.isArray(L.value) ? L.value : [L.value];
          for (let H = 0, X = O.length; H < X; H++) {
            const W = O[H], $ = v(W), G = x % C, ie = G % $.boundary, ue = G + ie;
            x += ie, ue !== 0 && C - ue < $.storage && (x += C - ue), L.__data = new Float32Array($.storage / Float32Array.BYTES_PER_ELEMENT), L.__offset = x, x += $.storage;
          }
        }
      }
      const A = x % C;
      return A > 0 && (x += C - A), w.__size = x, w.__cache = {}, this;
    }
    function v(w) {
      const y = { boundary: 0, storage: 0 };
      return typeof w == "number" || typeof w == "boolean" ? (y.boundary = 4, y.storage = 4) : w.isVector2 ? (y.boundary = 8, y.storage = 8) : w.isVector3 || w.isColor ? (y.boundary = 16, y.storage = 12) : w.isVector4 ? (y.boundary = 16, y.storage = 16) : w.isMatrix3 ? (y.boundary = 48, y.storage = 48) : w.isMatrix4 ? (y.boundary = 64, y.storage = 64) : w.isTexture ? console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.") : console.warn("THREE.WebGLRenderer: Unsupported uniform value type.", w), y;
    }
    function m(w) {
      const y = w.target;
      y.removeEventListener("dispose", m);
      const x = a.indexOf(y.__bindingPointIndex);
      a.splice(x, 1), s.deleteBuffer(i[y.id]), delete i[y.id], delete r[y.id];
    }
    function p() {
      for (const w in i)
        s.deleteBuffer(i[w]);
      a = [], i = {}, r = {};
    }
    return { bind: l, update: c, dispose: p };
  }
  var vx = class {
    constructor(e = {}) {
      const { canvas: t = ep(), context: n = null, depth: i = true, stencil: r = false, alpha: a = false, antialias: o = false, premultipliedAlpha: l = true, preserveDrawingBuffer: c = false, powerPreference: h = "default", failIfMajorPerformanceCaveat: u = false, reversedDepthBuffer: d = false } = e;
      this.isWebGLRenderer = true;
      let f;
      if (n !== null) {
        if (typeof WebGLRenderingContext < "u" && n instanceof WebGLRenderingContext)
          throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");
        f = n.getContextAttributes().alpha;
      } else
        f = a;
      const g = new Uint32Array(4), v = new Int32Array(4);
      let m = null, p = null;
      const w = [], y = [];
      this.domElement = t, this.debug = { checkShaderErrors: true, onShaderError: null }, this.autoClear = true, this.autoClearColor = true, this.autoClearDepth = true, this.autoClearStencil = true, this.sortObjects = true, this.clippingPlanes = [], this.localClippingEnabled = false, this.toneMapping = li, this.toneMappingExposure = 1, this.transmissionResolutionScale = 1;
      const x = this;
      let C = false;
      this._outputColorSpace = Je;
      let A = 0, R = 0, D = null, M = -1, S = null;
      const E = new Ye(), L = new Ye();
      let O = null;
      const H = new Te(0);
      let X = 0, W = t.width, $ = t.height, G = 1, ie = null, ue = null;
      const be = new Ye(0, 0, W, $), Be = new Ye(0, 0, W, $);
      let $e = false;
      const st = new Yl();
      let Ze = false, Z = false;
      const K = new Ee(), de = new P(), Pe = new Ye(), ye = { background: null, fog: null, environment: null, overrideMaterial: null, isScene: true };
      let qe = false;
      function Ct() {
        return D === null ? G : 1;
      }
      let I = n;
      function ht(b, F) {
        return t.getContext(b, F);
      }
      try {
        const b = { alpha: true, depth: i, stencil: r, antialias: o, premultipliedAlpha: l, preserveDrawingBuffer: c, powerPreference: h, failIfMajorPerformanceCaveat: u };
        if ("setAttribute" in t && t.setAttribute("data-engine", `three.js r${Fl}`), t.addEventListener("webglcontextlost", re, false), t.addEventListener("webglcontextrestored", fe, false), t.addEventListener("webglcontextcreationerror", J, false), I === null) {
          const F = "webgl2";
          if (I = ht(F, b), I === null)
            throw ht(F) ? new Error("Error creating WebGL context with your selected attributes.") : new Error("Error creating WebGL context.");
        }
      } catch (b) {
        throw console.error("THREE.WebGLRenderer: " + b.message), b;
      }
      let Ne, De, ge, dt, ve, ke, It, Mt, T, _, B, Y, Q, q, we, se, xe, Me, te, ce, Ie, Se, oe, ze;
      function U() {
        Ne = new A1(I), Ne.init(), Se = new cx(I, Ne), De = new y1(I, Ne, e, Se), ge = new ox(I, Ne), De.reversedDepthBuffer && d && ge.buffers.depth.setReversed(true), dt = new P1(I), ve = new Zv(), ke = new lx(I, Ne, ge, ve, De, Se, dt), It = new S1(x), Mt = new T1(x), T = new Nm(I), oe = new x1(I, T), _ = new C1(I, T, dt, oe), B = new D1(I, _, T, dt), te = new I1(I, De, ke), se = new M1(ve), Y = new Yv(x, It, Mt, Ne, De, oe, se), Q = new mx(x, ve), q = new $v(), we = new nx(Ne), Me = new v1(x, It, Mt, ge, B, f, l), xe = new rx(x, B, De), ze = new gx(I, dt, De, ge), ce = new _1(I, Ne, dt), Ie = new R1(I, Ne, dt), dt.programs = Y.programs, x.capabilities = De, x.extensions = Ne, x.properties = ve, x.renderLists = q, x.shadowMap = xe, x.state = ge, x.info = dt;
      }
      U();
      const ne = new fx(x, I);
      this.xr = ne, this.getContext = function() {
        return I;
      }, this.getContextAttributes = function() {
        return I.getContextAttributes();
      }, this.forceContextLoss = function() {
        const b = Ne.get("WEBGL_lose_context");
        b && b.loseContext();
      }, this.forceContextRestore = function() {
        const b = Ne.get("WEBGL_lose_context");
        b && b.restoreContext();
      }, this.getPixelRatio = function() {
        return G;
      }, this.setPixelRatio = function(b) {
        b !== void 0 && (G = b, this.setSize(W, $, false));
      }, this.getSize = function(b) {
        return b.set(W, $);
      }, this.setSize = function(b, F, z = true) {
        if (ne.isPresenting) {
          console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");
          return;
        }
        W = b, $ = F, t.width = Math.floor(b * G), t.height = Math.floor(F * G), z === true && (t.style.width = b + "px", t.style.height = F + "px"), this.setViewport(0, 0, b, F);
      }, this.getDrawingBufferSize = function(b) {
        return b.set(W * G, $ * G).floor();
      }, this.setDrawingBufferSize = function(b, F, z) {
        W = b, $ = F, G = z, t.width = Math.floor(b * z), t.height = Math.floor(F * z), this.setViewport(0, 0, b, F);
      }, this.getCurrentViewport = function(b) {
        return b.copy(E);
      }, this.getViewport = function(b) {
        return b.copy(be);
      }, this.setViewport = function(b, F, z, k) {
        b.isVector4 ? be.set(b.x, b.y, b.z, b.w) : be.set(b, F, z, k), ge.viewport(E.copy(be).multiplyScalar(G).round());
      }, this.getScissor = function(b) {
        return b.copy(Be);
      }, this.setScissor = function(b, F, z, k) {
        b.isVector4 ? Be.set(b.x, b.y, b.z, b.w) : Be.set(b, F, z, k), ge.scissor(L.copy(Be).multiplyScalar(G).round());
      }, this.getScissorTest = function() {
        return $e;
      }, this.setScissorTest = function(b) {
        ge.setScissorTest($e = b);
      }, this.setOpaqueSort = function(b) {
        ie = b;
      }, this.setTransparentSort = function(b) {
        ue = b;
      }, this.getClearColor = function(b) {
        return b.copy(Me.getClearColor());
      }, this.setClearColor = function() {
        Me.setClearColor(...arguments);
      }, this.getClearAlpha = function() {
        return Me.getClearAlpha();
      }, this.setClearAlpha = function() {
        Me.setClearAlpha(...arguments);
      }, this.clear = function(b = true, F = true, z = true) {
        let k = 0;
        if (b) {
          let N = false;
          if (D !== null) {
            const ee = D.texture.format;
            N = ee === Vl || ee === kl || ee === zl;
          }
          if (N) {
            const ee = D.texture.type, le = ee === Nn || ee === Ti || ee === er || ee === tr || ee === Ol || ee === Bl, pe = Me.getClearColor(), he = Me.getClearAlpha(), Re = pe.r, Le = pe.g, Ae = pe.b;
            le ? (g[0] = Re, g[1] = Le, g[2] = Ae, g[3] = he, I.clearBufferuiv(I.COLOR, 0, g)) : (v[0] = Re, v[1] = Le, v[2] = Ae, v[3] = he, I.clearBufferiv(I.COLOR, 0, v));
          } else
            k |= I.COLOR_BUFFER_BIT;
        }
        F && (k |= I.DEPTH_BUFFER_BIT), z && (k |= I.STENCIL_BUFFER_BIT, this.state.buffers.stencil.setMask(4294967295)), I.clear(k);
      }, this.clearColor = function() {
        this.clear(true, false, false);
      }, this.clearDepth = function() {
        this.clear(false, true, false);
      }, this.clearStencil = function() {
        this.clear(false, false, true);
      }, this.dispose = function() {
        t.removeEventListener("webglcontextlost", re, false), t.removeEventListener("webglcontextrestored", fe, false), t.removeEventListener("webglcontextcreationerror", J, false), Me.dispose(), q.dispose(), we.dispose(), ve.dispose(), It.dispose(), Mt.dispose(), B.dispose(), oe.dispose(), ze.dispose(), Y.dispose(), ne.dispose(), ne.removeEventListener("sessionstart", En), ne.removeEventListener("sessionend", rc), hi.stop();
      };
      function re(b) {
        b.preventDefault(), console.log("THREE.WebGLRenderer: Context Lost."), C = true;
      }
      function fe() {
        console.log("THREE.WebGLRenderer: Context Restored."), C = false;
        const b = dt.autoReset, F = xe.enabled, z = xe.autoUpdate, k = xe.needsUpdate, N = xe.type;
        U(), dt.autoReset = b, xe.enabled = F, xe.autoUpdate = z, xe.needsUpdate = k, xe.type = N;
      }
      function J(b) {
        console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ", b.statusMessage);
      }
      function j(b) {
        const F = b.target;
        F.removeEventListener("dispose", j), me(F);
      }
      function me(b) {
        Fe(b), ve.remove(b);
      }
      function Fe(b) {
        const F = ve.get(b).programs;
        F !== void 0 && (F.forEach(function(z) {
          Y.releaseProgram(z);
        }), b.isShaderMaterial && Y.releaseShaderCache(b));
      }
      this.renderBufferDirect = function(b, F, z, k, N, ee) {
        F === null && (F = ye);
        const le = N.isMesh && N.matrixWorld.determinant() < 0, pe = fd(b, F, z, k, N);
        ge.setMaterial(k, le);
        let he = z.index, Re = 1;
        if (k.wireframe === true) {
          if (he = _.getWireframeAttribute(z), he === void 0)
            return;
          Re = 2;
        }
        const Le = z.drawRange, Ae = z.attributes.position;
        let je = Le.start * Re, nt = (Le.start + Le.count) * Re;
        ee !== null && (je = Math.max(je, ee.start * Re), nt = Math.min(nt, (ee.start + ee.count) * Re)), he !== null ? (je = Math.max(je, 0), nt = Math.min(nt, he.count)) : Ae != null && (je = Math.max(je, 0), nt = Math.min(nt, Ae.count));
        const xt = nt - je;
        if (xt < 0 || xt === 1 / 0)
          return;
        oe.setup(N, k, pe, z, he);
        let ct, rt = ce;
        if (he !== null && (ct = T.get(he), rt = Ie, rt.setIndex(ct)), N.isMesh)
          k.wireframe === true ? (ge.setLineWidth(k.wireframeLinewidth * Ct()), rt.setMode(I.LINES)) : rt.setMode(I.TRIANGLES);
        else if (N.isLine) {
          let Ce = k.linewidth;
          Ce === void 0 && (Ce = 1), ge.setLineWidth(Ce * Ct()), N.isLineSegments ? rt.setMode(I.LINES) : N.isLineLoop ? rt.setMode(I.LINE_LOOP) : rt.setMode(I.LINE_STRIP);
        } else
          N.isPoints ? rt.setMode(I.POINTS) : N.isSprite && rt.setMode(I.TRIANGLES);
        if (N.isBatchedMesh)
          if (N._multiDrawInstances !== null)
            rr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."), rt.renderMultiDrawInstances(N._multiDrawStarts, N._multiDrawCounts, N._multiDrawCount, N._multiDrawInstances);
          else if (Ne.get("WEBGL_multi_draw"))
            rt.renderMultiDraw(N._multiDrawStarts, N._multiDrawCounts, N._multiDrawCount);
          else {
            const Ce = N._multiDrawStarts, ft = N._multiDrawCounts, Ke = N._multiDrawCount, Jt = he ? T.get(he).bytesPerElement : 1, Di = ve.get(k).currentProgram.getUniforms();
            for (let en = 0; en < Ke; en++)
              Di.setValue(I, "_gl_DrawID", en), rt.render(Ce[en] / Jt, ft[en]);
          }
        else if (N.isInstancedMesh)
          rt.renderInstances(je, xt, N.count);
        else if (z.isInstancedBufferGeometry) {
          const Ce = z._maxInstanceCount !== void 0 ? z._maxInstanceCount : 1 / 0, ft = Math.min(z.instanceCount, Ce);
          rt.renderInstances(je, xt, ft);
        } else
          rt.render(je, xt);
      };
      function lt(b, F, z) {
        b.transparent === true && b.side === Lt && b.forceSinglePass === false ? (b.side = Qt, b.needsUpdate = true, xr(b, F, z), b.side = ci, b.needsUpdate = true, xr(b, F, z), b.side = Lt) : xr(b, F, z);
      }
      this.compile = function(b, F, z = null) {
        z === null && (z = b), p = we.get(z), p.init(F), y.push(p), z.traverseVisible(function(N) {
          N.isLight && N.layers.test(F.layers) && (p.pushLight(N), N.castShadow && p.pushShadow(N));
        }), b !== z && b.traverseVisible(function(N) {
          N.isLight && N.layers.test(F.layers) && (p.pushLight(N), N.castShadow && p.pushShadow(N));
        }), p.setupLights();
        const k = /* @__PURE__ */ new Set();
        return b.traverse(function(N) {
          if (!(N.isMesh || N.isPoints || N.isLine || N.isSprite))
            return;
          const ee = N.material;
          if (ee)
            if (Array.isArray(ee))
              for (let le = 0; le < ee.length; le++) {
                const pe = ee[le];
                lt(pe, z, N), k.add(pe);
              }
            else
              lt(ee, z, N), k.add(ee);
        }), p = y.pop(), k;
      }, this.compileAsync = function(b, F, z = null) {
        const k = this.compile(b, F, z);
        return new Promise((N) => {
          function ee() {
            if (k.forEach(function(le) {
              ve.get(le).currentProgram.isReady() && k.delete(le);
            }), k.size === 0) {
              N(b);
              return;
            }
            setTimeout(ee, 10);
          }
          Ne.get("KHR_parallel_shader_compile") !== null ? ee() : setTimeout(ee, 10);
        });
      };
      let et = null;
      function On(b) {
        et && et(b);
      }
      function En() {
        hi.stop();
      }
      function rc() {
        hi.start();
      }
      const hi = new Gh();
      hi.setAnimationLoop(On), typeof self < "u" && hi.setContext(self), this.setAnimationLoop = function(b) {
        et = b, ne.setAnimationLoop(b), b === null ? hi.stop() : hi.start();
      }, ne.addEventListener("sessionstart", En), ne.addEventListener("sessionend", rc), this.render = function(b, F) {
        if (F !== void 0 && F.isCamera !== true) {
          console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");
          return;
        }
        if (C === true)
          return;
        if (b.matrixWorldAutoUpdate === true && b.updateMatrixWorld(), F.parent === null && F.matrixWorldAutoUpdate === true && F.updateMatrixWorld(), ne.enabled === true && ne.isPresenting === true && (ne.cameraAutoUpdate === true && ne.updateCamera(F), F = ne.getCamera()), b.isScene === true && b.onBeforeRender(x, b, F, D), p = we.get(b, y.length), p.init(F), y.push(p), K.multiplyMatrices(F.projectionMatrix, F.matrixWorldInverse), st.setFromProjectionMatrix(K, Ln, F.reversedDepth), Z = this.localClippingEnabled, Ze = se.init(this.clippingPlanes, Z), m = q.get(b, w.length), m.init(), w.push(m), ne.enabled === true && ne.isPresenting === true) {
          const ee = x.xr.getDepthSensingMesh();
          ee !== null && La(ee, F, -1 / 0, x.sortObjects);
        }
        La(b, F, 0, x.sortObjects), m.finish(), x.sortObjects === true && m.sort(ie, ue), qe = ne.enabled === false || ne.isPresenting === false || ne.hasDepthSensing() === false, qe && Me.addToRenderList(m, b), this.info.render.frame++, Ze === true && se.beginShadows();
        const z = p.state.shadowsArray;
        xe.render(z, b, F), Ze === true && se.endShadows(), this.info.autoReset === true && this.info.reset();
        const k = m.opaque, N = m.transmissive;
        if (p.setupLights(), F.isArrayCamera) {
          const ee = F.cameras;
          if (N.length > 0)
            for (let le = 0, pe = ee.length; le < pe; le++) {
              const he = ee[le];
              oc(k, N, b, he);
            }
          qe && Me.render(b);
          for (let le = 0, pe = ee.length; le < pe; le++) {
            const he = ee[le];
            ac(m, b, he, he.viewport);
          }
        } else
          N.length > 0 && oc(k, N, b, F), qe && Me.render(b), ac(m, b, F);
        D !== null && R === 0 && (ke.updateMultisampleRenderTarget(D), ke.updateRenderTargetMipmap(D)), b.isScene === true && b.onAfterRender(x, b, F), oe.resetDefaultState(), M = -1, S = null, y.pop(), y.length > 0 ? (p = y[y.length - 1], Ze === true && se.setGlobalState(x.clippingPlanes, p.state.camera)) : p = null, w.pop(), w.length > 0 ? m = w[w.length - 1] : m = null;
      };
      function La(b, F, z, k) {
        if (b.visible === false)
          return;
        if (b.layers.test(F.layers)) {
          if (b.isGroup)
            z = b.renderOrder;
          else if (b.isLOD)
            b.autoUpdate === true && b.update(F);
          else if (b.isLight)
            p.pushLight(b), b.castShadow && p.pushShadow(b);
          else if (b.isSprite) {
            if (!b.frustumCulled || st.intersectsSprite(b)) {
              k && Pe.setFromMatrixPosition(b.matrixWorld).applyMatrix4(K);
              const le = B.update(b), pe = b.material;
              pe.visible && m.push(b, le, pe, z, Pe.z, null);
            }
          } else if ((b.isMesh || b.isLine || b.isPoints) && (!b.frustumCulled || st.intersectsObject(b))) {
            const le = B.update(b), pe = b.material;
            if (k && (b.boundingSphere !== void 0 ? (b.boundingSphere === null && b.computeBoundingSphere(), Pe.copy(b.boundingSphere.center)) : (le.boundingSphere === null && le.computeBoundingSphere(), Pe.copy(le.boundingSphere.center)), Pe.applyMatrix4(b.matrixWorld).applyMatrix4(K)), Array.isArray(pe)) {
              const he = le.groups;
              for (let Re = 0, Le = he.length; Re < Le; Re++) {
                const Ae = he[Re], je = pe[Ae.materialIndex];
                je && je.visible && m.push(b, le, je, z, Pe.z, Ae);
              }
            } else
              pe.visible && m.push(b, le, pe, z, Pe.z, null);
          }
        }
        const ee = b.children;
        for (let le = 0, pe = ee.length; le < pe; le++)
          La(ee[le], F, z, k);
      }
      function ac(b, F, z, k) {
        const N = b.opaque, ee = b.transmissive, le = b.transparent;
        p.setupLightsView(z), Ze === true && se.setGlobalState(x.clippingPlanes, z), k && ge.viewport(E.copy(k)), N.length > 0 && vr(N, F, z), ee.length > 0 && vr(ee, F, z), le.length > 0 && vr(le, F, z), ge.buffers.depth.setTest(true), ge.buffers.depth.setMask(true), ge.buffers.color.setMask(true), ge.setPolygonOffset(false);
      }
      function oc(b, F, z, k) {
        if ((z.isScene === true ? z.overrideMaterial : null) !== null)
          return;
        p.state.transmissionRenderTarget[k.id] === void 0 && (p.state.transmissionRenderTarget[k.id] = new Ai(1, 1, { generateMipmaps: true, type: Ne.has("EXT_color_buffer_half_float") || Ne.has("EXT_color_buffer_float") ? Ss : Nn, minFilter: wi, samples: 4, stencilBuffer: r, resolveDepthBuffer: false, resolveStencilBuffer: false, colorSpace: He.workingColorSpace }));
        const ee = p.state.transmissionRenderTarget[k.id], le = k.viewport || E;
        ee.setSize(le.z * x.transmissionResolutionScale, le.w * x.transmissionResolutionScale);
        const pe = x.getRenderTarget(), he = x.getActiveCubeFace(), Re = x.getActiveMipmapLevel();
        x.setRenderTarget(ee), x.getClearColor(H), X = x.getClearAlpha(), X < 1 && x.setClearColor(16777215, 0.5), x.clear(), qe && Me.render(z);
        const Le = x.toneMapping;
        x.toneMapping = li;
        const Ae = k.viewport;
        if (k.viewport !== void 0 && (k.viewport = void 0), p.setupLightsView(k), Ze === true && se.setGlobalState(x.clippingPlanes, k), vr(b, z, k), ke.updateMultisampleRenderTarget(ee), ke.updateRenderTargetMipmap(ee), Ne.has("WEBGL_multisampled_render_to_texture") === false) {
          let je = false;
          for (let nt = 0, xt = F.length; nt < xt; nt++) {
            const ct = F[nt], rt = ct.object, Ce = ct.geometry, ft = ct.material, Ke = ct.group;
            if (ft.side === Lt && rt.layers.test(k.layers)) {
              const Jt = ft.side;
              ft.side = Qt, ft.needsUpdate = true, lc(rt, z, k, Ce, ft, Ke), ft.side = Jt, ft.needsUpdate = true, je = true;
            }
          }
          je === true && (ke.updateMultisampleRenderTarget(ee), ke.updateRenderTargetMipmap(ee));
        }
        x.setRenderTarget(pe, he, Re), x.setClearColor(H, X), Ae !== void 0 && (k.viewport = Ae), x.toneMapping = Le;
      }
      function vr(b, F, z) {
        const k = F.isScene === true ? F.overrideMaterial : null;
        for (let N = 0, ee = b.length; N < ee; N++) {
          const le = b[N], pe = le.object, he = le.geometry, Re = le.group;
          let Le = le.material;
          Le.allowOverride === true && k !== null && (Le = k), pe.layers.test(z.layers) && lc(pe, F, z, he, Le, Re);
        }
      }
      function lc(b, F, z, k, N, ee) {
        b.onBeforeRender(x, F, z, k, N, ee), b.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse, b.matrixWorld), b.normalMatrix.getNormalMatrix(b.modelViewMatrix), N.onBeforeRender(x, F, z, k, b, ee), N.transparent === true && N.side === Lt && N.forceSinglePass === false ? (N.side = Qt, N.needsUpdate = true, x.renderBufferDirect(z, F, k, N, b, ee), N.side = ci, N.needsUpdate = true, x.renderBufferDirect(z, F, k, N, b, ee), N.side = Lt) : x.renderBufferDirect(z, F, k, N, b, ee), b.onAfterRender(x, F, z, k, N, ee);
      }
      function xr(b, F, z) {
        F.isScene !== true && (F = ye);
        const k = ve.get(b), N = p.state.lights, ee = p.state.shadowsArray, le = N.state.version, pe = Y.getParameters(b, N.state, ee, F, z), he = Y.getProgramCacheKey(pe);
        let Re = k.programs;
        k.environment = b.isMeshStandardMaterial ? F.environment : null, k.fog = F.fog, k.envMap = (b.isMeshStandardMaterial ? Mt : It).get(b.envMap || k.environment), k.envMapRotation = k.environment !== null && b.envMap === null ? F.environmentRotation : b.envMapRotation, Re === void 0 && (b.addEventListener("dispose", j), Re = /* @__PURE__ */ new Map(), k.programs = Re);
        let Le = Re.get(he);
        if (Le !== void 0) {
          if (k.currentProgram === Le && k.lightsStateVersion === le)
            return uc(b, pe), Le;
        } else
          pe.uniforms = Y.getUniforms(b), b.onBeforeCompile(pe, x), Le = Y.acquireProgram(pe, he), Re.set(he, Le), k.uniforms = pe.uniforms;
        const Ae = k.uniforms;
        return (!b.isShaderMaterial && !b.isRawShaderMaterial || b.clipping === true) && (Ae.clippingPlanes = se.uniform), uc(b, pe), k.needsLights = md(b), k.lightsStateVersion = le, k.needsLights && (Ae.ambientLightColor.value = N.state.ambient, Ae.lightProbe.value = N.state.probe, Ae.directionalLights.value = N.state.directional, Ae.directionalLightShadows.value = N.state.directionalShadow, Ae.spotLights.value = N.state.spot, Ae.spotLightShadows.value = N.state.spotShadow, Ae.rectAreaLights.value = N.state.rectArea, Ae.ltc_1.value = N.state.rectAreaLTC1, Ae.ltc_2.value = N.state.rectAreaLTC2, Ae.pointLights.value = N.state.point, Ae.pointLightShadows.value = N.state.pointShadow, Ae.hemisphereLights.value = N.state.hemi, Ae.directionalShadowMap.value = N.state.directionalShadowMap, Ae.directionalShadowMatrix.value = N.state.directionalShadowMatrix, Ae.spotShadowMap.value = N.state.spotShadowMap, Ae.spotLightMatrix.value = N.state.spotLightMatrix, Ae.spotLightMap.value = N.state.spotLightMap, Ae.pointShadowMap.value = N.state.pointShadowMap, Ae.pointShadowMatrix.value = N.state.pointShadowMatrix), k.currentProgram = Le, k.uniformsList = null, Le;
      }
      function cc(b) {
        if (b.uniformsList === null) {
          const F = b.currentProgram.getUniforms();
          b.uniformsList = da.seqWithValue(F.seq, b.uniforms);
        }
        return b.uniformsList;
      }
      function uc(b, F) {
        const z = ve.get(b);
        z.outputColorSpace = F.outputColorSpace, z.batching = F.batching, z.batchingColor = F.batchingColor, z.instancing = F.instancing, z.instancingColor = F.instancingColor, z.instancingMorph = F.instancingMorph, z.skinning = F.skinning, z.morphTargets = F.morphTargets, z.morphNormals = F.morphNormals, z.morphColors = F.morphColors, z.morphTargetsCount = F.morphTargetsCount, z.numClippingPlanes = F.numClippingPlanes, z.numIntersection = F.numClipIntersection, z.vertexAlphas = F.vertexAlphas, z.vertexTangents = F.vertexTangents, z.toneMapping = F.toneMapping;
      }
      function fd(b, F, z, k, N) {
        F.isScene !== true && (F = ye), ke.resetTextureUnits();
        const ee = F.fog, le = k.isMeshStandardMaterial ? F.environment : null, pe = D === null ? x.outputColorSpace : D.isXRRenderTarget === true ? D.texture.colorSpace : gs, he = (k.isMeshStandardMaterial ? Mt : It).get(k.envMap || le), Re = k.vertexColors === true && !!z.attributes.color && z.attributes.color.itemSize === 4, Le = !!z.attributes.tangent && (!!k.normalMap || k.anisotropy > 0), Ae = !!z.morphAttributes.position, je = !!z.morphAttributes.normal, nt = !!z.morphAttributes.color;
        let xt = li;
        k.toneMapped && (D === null || D.isXRRenderTarget === true) && (xt = x.toneMapping);
        const ct = z.morphAttributes.position || z.morphAttributes.normal || z.morphAttributes.color, rt = ct !== void 0 ? ct.length : 0, Ce = ve.get(k), ft = p.state.lights;
        if (Ze === true && (Z === true || b !== S)) {
          const Vt = b === S && k.id === M;
          se.setState(k, b, Vt);
        }
        let Ke = false;
        k.version === Ce.__version ? (Ce.needsLights && Ce.lightsStateVersion !== ft.state.version || Ce.outputColorSpace !== pe || N.isBatchedMesh && Ce.batching === false || !N.isBatchedMesh && Ce.batching === true || N.isBatchedMesh && Ce.batchingColor === true && N.colorTexture === null || N.isBatchedMesh && Ce.batchingColor === false && N.colorTexture !== null || N.isInstancedMesh && Ce.instancing === false || !N.isInstancedMesh && Ce.instancing === true || N.isSkinnedMesh && Ce.skinning === false || !N.isSkinnedMesh && Ce.skinning === true || N.isInstancedMesh && Ce.instancingColor === true && N.instanceColor === null || N.isInstancedMesh && Ce.instancingColor === false && N.instanceColor !== null || N.isInstancedMesh && Ce.instancingMorph === true && N.morphTexture === null || N.isInstancedMesh && Ce.instancingMorph === false && N.morphTexture !== null || Ce.envMap !== he || k.fog === true && Ce.fog !== ee || Ce.numClippingPlanes !== void 0 && (Ce.numClippingPlanes !== se.numPlanes || Ce.numIntersection !== se.numIntersection) || Ce.vertexAlphas !== Re || Ce.vertexTangents !== Le || Ce.morphTargets !== Ae || Ce.morphNormals !== je || Ce.morphColors !== nt || Ce.toneMapping !== xt || Ce.morphTargetsCount !== rt) && (Ke = true) : (Ke = true, Ce.__version = k.version);
        let Jt = Ce.currentProgram;
        Ke === true && (Jt = xr(k, F, N));
        let Di = false, en = false, Cs = false;
        const pt = Jt.getUniforms(), an = Ce.uniforms;
        if (ge.useProgram(Jt.program) && (Di = true, en = true, Cs = true), k.id !== M && (M = k.id, en = true), Di || S !== b) {
          ge.buffers.depth.getReversed() && b.reversedDepth !== true && (b._reversedDepth = true, b.updateProjectionMatrix()), pt.setValue(I, "projectionMatrix", b.projectionMatrix), pt.setValue(I, "viewMatrix", b.matrixWorldInverse);
          const Zt = pt.map.cameraPosition;
          Zt !== void 0 && Zt.setValue(I, de.setFromMatrixPosition(b.matrixWorld)), De.logarithmicDepthBuffer && pt.setValue(I, "logDepthBufFC", 2 / (Math.log(b.far + 1) / Math.LN2)), (k.isMeshPhongMaterial || k.isMeshToonMaterial || k.isMeshLambertMaterial || k.isMeshBasicMaterial || k.isMeshStandardMaterial || k.isShaderMaterial) && pt.setValue(I, "isOrthographic", b.isOrthographicCamera === true), S !== b && (S = b, en = true, Cs = true);
        }
        if (N.isSkinnedMesh) {
          pt.setOptional(I, N, "bindMatrix"), pt.setOptional(I, N, "bindMatrixInverse");
          const Vt = N.skeleton;
          Vt && (Vt.boneTexture === null && Vt.computeBoneTexture(), pt.setValue(I, "boneTexture", Vt.boneTexture, ke));
        }
        N.isBatchedMesh && (pt.setOptional(I, N, "batchingTexture"), pt.setValue(I, "batchingTexture", N._matricesTexture, ke), pt.setOptional(I, N, "batchingIdTexture"), pt.setValue(I, "batchingIdTexture", N._indirectTexture, ke), pt.setOptional(I, N, "batchingColorTexture"), N._colorsTexture !== null && pt.setValue(I, "batchingColorTexture", N._colorsTexture, ke));
        const on = z.morphAttributes;
        if ((on.position !== void 0 || on.normal !== void 0 || on.color !== void 0) && te.update(N, z, Jt), (en || Ce.receiveShadow !== N.receiveShadow) && (Ce.receiveShadow = N.receiveShadow, pt.setValue(I, "receiveShadow", N.receiveShadow)), k.isMeshGouraudMaterial && k.envMap !== null && (an.envMap.value = he, an.flipEnvMap.value = he.isCubeTexture && he.isRenderTargetTexture === false ? -1 : 1), k.isMeshStandardMaterial && k.envMap === null && F.environment !== null && (an.envMapIntensity.value = F.environmentIntensity), en && (pt.setValue(I, "toneMappingExposure", x.toneMappingExposure), Ce.needsLights && pd(an, Cs), ee && k.fog === true && Q.refreshFogUniforms(an, ee), Q.refreshMaterialUniforms(an, k, G, $, p.state.transmissionRenderTarget[b.id]), da.upload(I, cc(Ce), an, ke)), k.isShaderMaterial && k.uniformsNeedUpdate === true && (da.upload(I, cc(Ce), an, ke), k.uniformsNeedUpdate = false), k.isSpriteMaterial && pt.setValue(I, "center", N.center), pt.setValue(I, "modelViewMatrix", N.modelViewMatrix), pt.setValue(I, "normalMatrix", N.normalMatrix), pt.setValue(I, "modelMatrix", N.matrixWorld), k.isShaderMaterial || k.isRawShaderMaterial) {
          const Vt = k.uniformsGroups;
          for (let Zt = 0, Ua = Vt.length; Zt < Ua; Zt++) {
            const di = Vt[Zt];
            ze.update(di, Jt), ze.bind(di, Jt);
          }
        }
        return Jt;
      }
      function pd(b, F) {
        b.ambientLightColor.needsUpdate = F, b.lightProbe.needsUpdate = F, b.directionalLights.needsUpdate = F, b.directionalLightShadows.needsUpdate = F, b.pointLights.needsUpdate = F, b.pointLightShadows.needsUpdate = F, b.spotLights.needsUpdate = F, b.spotLightShadows.needsUpdate = F, b.rectAreaLights.needsUpdate = F, b.hemisphereLights.needsUpdate = F;
      }
      function md(b) {
        return b.isMeshLambertMaterial || b.isMeshToonMaterial || b.isMeshPhongMaterial || b.isMeshStandardMaterial || b.isShadowMaterial || b.isShaderMaterial && b.lights === true;
      }
      this.getActiveCubeFace = function() {
        return A;
      }, this.getActiveMipmapLevel = function() {
        return R;
      }, this.getRenderTarget = function() {
        return D;
      }, this.setRenderTargetTextures = function(b, F, z) {
        const k = ve.get(b);
        k.__autoAllocateDepthBuffer = b.resolveDepthBuffer === false, k.__autoAllocateDepthBuffer === false && (k.__useRenderToTexture = false), ve.get(b.texture).__webglTexture = F, ve.get(b.depthTexture).__webglTexture = k.__autoAllocateDepthBuffer ? void 0 : z, k.__hasExternalTextures = true;
      }, this.setRenderTargetFramebuffer = function(b, F) {
        const z = ve.get(b);
        z.__webglFramebuffer = F, z.__useDefaultFramebuffer = F === void 0;
      };
      const gd = I.createFramebuffer();
      this.setRenderTarget = function(b, F = 0, z = 0) {
        D = b, A = F, R = z;
        let k = true, N = null, ee = false, le = false;
        if (b) {
          const he = ve.get(b);
          if (he.__useDefaultFramebuffer !== void 0)
            ge.bindFramebuffer(I.FRAMEBUFFER, null), k = false;
          else if (he.__webglFramebuffer === void 0)
            ke.setupRenderTarget(b);
          else if (he.__hasExternalTextures)
            ke.rebindTextures(b, ve.get(b.texture).__webglTexture, ve.get(b.depthTexture).__webglTexture);
          else if (b.depthBuffer) {
            const Ae = b.depthTexture;
            if (he.__boundDepthTexture !== Ae) {
              if (Ae !== null && ve.has(Ae) && (b.width !== Ae.image.width || b.height !== Ae.image.height))
                throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");
              ke.setupDepthRenderbuffer(b);
            }
          }
          const Re = b.texture;
          (Re.isData3DTexture || Re.isDataArrayTexture || Re.isCompressedArrayTexture) && (le = true);
          const Le = ve.get(b).__webglFramebuffer;
          b.isWebGLCubeRenderTarget ? (Array.isArray(Le[F]) ? N = Le[F][z] : N = Le[F], ee = true) : b.samples > 0 && ke.useMultisampledRTT(b) === false ? N = ve.get(b).__webglMultisampledFramebuffer : Array.isArray(Le) ? N = Le[z] : N = Le, E.copy(b.viewport), L.copy(b.scissor), O = b.scissorTest;
        } else
          E.copy(be).multiplyScalar(G).floor(), L.copy(Be).multiplyScalar(G).floor(), O = $e;
        if (z !== 0 && (N = gd), ge.bindFramebuffer(I.FRAMEBUFFER, N) && k && ge.drawBuffers(b, N), ge.viewport(E), ge.scissor(L), ge.setScissorTest(O), ee) {
          const he = ve.get(b.texture);
          I.framebufferTexture2D(I.FRAMEBUFFER, I.COLOR_ATTACHMENT0, I.TEXTURE_CUBE_MAP_POSITIVE_X + F, he.__webglTexture, z);
        } else if (le) {
          const he = F;
          for (let Re = 0; Re < b.textures.length; Re++) {
            const Le = ve.get(b.textures[Re]);
            I.framebufferTextureLayer(I.FRAMEBUFFER, I.COLOR_ATTACHMENT0 + Re, Le.__webglTexture, z, he);
          }
        } else if (b !== null && z !== 0) {
          const he = ve.get(b.texture);
          I.framebufferTexture2D(I.FRAMEBUFFER, I.COLOR_ATTACHMENT0, I.TEXTURE_2D, he.__webglTexture, z);
        }
        M = -1;
      }, this.readRenderTargetPixels = function(b, F, z, k, N, ee, le, pe = 0) {
        if (!(b && b.isWebGLRenderTarget)) {
          console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
          return;
        }
        let he = ve.get(b).__webglFramebuffer;
        if (b.isWebGLCubeRenderTarget && le !== void 0 && (he = he[le]), he) {
          ge.bindFramebuffer(I.FRAMEBUFFER, he);
          try {
            const Re = b.textures[pe], Le = Re.format, Ae = Re.type;
            if (!De.textureFormatReadable(Le)) {
              console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");
              return;
            }
            if (!De.textureTypeReadable(Ae)) {
              console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");
              return;
            }
            F >= 0 && F <= b.width - k && z >= 0 && z <= b.height - N && (b.textures.length > 1 && I.readBuffer(I.COLOR_ATTACHMENT0 + pe), I.readPixels(F, z, k, N, Se.convert(Le), Se.convert(Ae), ee));
          } finally {
            const Re = D !== null ? ve.get(D).__webglFramebuffer : null;
            ge.bindFramebuffer(I.FRAMEBUFFER, Re);
          }
        }
      }, this.readRenderTargetPixelsAsync = async function(b, F, z, k, N, ee, le, pe = 0) {
        if (!(b && b.isWebGLRenderTarget))
          throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
        let he = ve.get(b).__webglFramebuffer;
        if (b.isWebGLCubeRenderTarget && le !== void 0 && (he = he[le]), he)
          if (F >= 0 && F <= b.width - k && z >= 0 && z <= b.height - N) {
            ge.bindFramebuffer(I.FRAMEBUFFER, he);
            const Re = b.textures[pe], Le = Re.format, Ae = Re.type;
            if (!De.textureFormatReadable(Le))
              throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");
            if (!De.textureTypeReadable(Ae))
              throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");
            const je = I.createBuffer();
            I.bindBuffer(I.PIXEL_PACK_BUFFER, je), I.bufferData(I.PIXEL_PACK_BUFFER, ee.byteLength, I.STREAM_READ), b.textures.length > 1 && I.readBuffer(I.COLOR_ATTACHMENT0 + pe), I.readPixels(F, z, k, N, Se.convert(Le), Se.convert(Ae), 0);
            const nt = D !== null ? ve.get(D).__webglFramebuffer : null;
            ge.bindFramebuffer(I.FRAMEBUFFER, nt);
            const xt = I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE, 0);
            return I.flush(), await tp(I, xt, 4), I.bindBuffer(I.PIXEL_PACK_BUFFER, je), I.getBufferSubData(I.PIXEL_PACK_BUFFER, 0, ee), I.deleteBuffer(je), I.deleteSync(xt), ee;
          } else
            throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.");
      }, this.copyFramebufferToTexture = function(b, F = null, z = 0) {
        const k = Math.pow(2, -z), N = Math.floor(b.image.width * k), ee = Math.floor(b.image.height * k), le = F !== null ? F.x : 0, pe = F !== null ? F.y : 0;
        ke.setTexture2D(b, 0), I.copyTexSubImage2D(I.TEXTURE_2D, z, 0, 0, le, pe, N, ee), ge.unbindTexture();
      };
      const vd = I.createFramebuffer(), xd = I.createFramebuffer();
      this.copyTextureToTexture = function(b, F, z = null, k = null, N = 0, ee = null) {
        ee === null && (N !== 0 ? (rr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."), ee = N, N = 0) : ee = 0);
        let le, pe, he, Re, Le, Ae, je, nt, xt;
        const ct = b.isCompressedTexture ? b.mipmaps[ee] : b.image;
        if (z !== null)
          le = z.max.x - z.min.x, pe = z.max.y - z.min.y, he = z.isBox3 ? z.max.z - z.min.z : 1, Re = z.min.x, Le = z.min.y, Ae = z.isBox3 ? z.min.z : 0;
        else {
          const on = Math.pow(2, -N);
          le = Math.floor(ct.width * on), pe = Math.floor(ct.height * on), b.isDataArrayTexture ? he = ct.depth : b.isData3DTexture ? he = Math.floor(ct.depth * on) : he = 1, Re = 0, Le = 0, Ae = 0;
        }
        k !== null ? (je = k.x, nt = k.y, xt = k.z) : (je = 0, nt = 0, xt = 0);
        const rt = Se.convert(F.format), Ce = Se.convert(F.type);
        let ft;
        F.isData3DTexture ? (ke.setTexture3D(F, 0), ft = I.TEXTURE_3D) : F.isDataArrayTexture || F.isCompressedArrayTexture ? (ke.setTexture2DArray(F, 0), ft = I.TEXTURE_2D_ARRAY) : (ke.setTexture2D(F, 0), ft = I.TEXTURE_2D), I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL, F.flipY), I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL, F.premultiplyAlpha), I.pixelStorei(I.UNPACK_ALIGNMENT, F.unpackAlignment);
        const Ke = I.getParameter(I.UNPACK_ROW_LENGTH), Jt = I.getParameter(I.UNPACK_IMAGE_HEIGHT), Di = I.getParameter(I.UNPACK_SKIP_PIXELS), en = I.getParameter(I.UNPACK_SKIP_ROWS), Cs = I.getParameter(I.UNPACK_SKIP_IMAGES);
        I.pixelStorei(I.UNPACK_ROW_LENGTH, ct.width), I.pixelStorei(I.UNPACK_IMAGE_HEIGHT, ct.height), I.pixelStorei(I.UNPACK_SKIP_PIXELS, Re), I.pixelStorei(I.UNPACK_SKIP_ROWS, Le), I.pixelStorei(I.UNPACK_SKIP_IMAGES, Ae);
        const pt = b.isDataArrayTexture || b.isData3DTexture, an = F.isDataArrayTexture || F.isData3DTexture;
        if (b.isDepthTexture) {
          const on = ve.get(b), Vt = ve.get(F), Zt = ve.get(on.__renderTarget), Ua = ve.get(Vt.__renderTarget);
          ge.bindFramebuffer(I.READ_FRAMEBUFFER, Zt.__webglFramebuffer), ge.bindFramebuffer(I.DRAW_FRAMEBUFFER, Ua.__webglFramebuffer);
          for (let di = 0; di < he; di++)
            pt && (I.framebufferTextureLayer(I.READ_FRAMEBUFFER, I.COLOR_ATTACHMENT0, ve.get(b).__webglTexture, N, Ae + di), I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER, I.COLOR_ATTACHMENT0, ve.get(F).__webglTexture, ee, xt + di)), I.blitFramebuffer(Re, Le, le, pe, je, nt, le, pe, I.DEPTH_BUFFER_BIT, I.NEAREST);
          ge.bindFramebuffer(I.READ_FRAMEBUFFER, null), ge.bindFramebuffer(I.DRAW_FRAMEBUFFER, null);
        } else if (N !== 0 || b.isRenderTargetTexture || ve.has(b)) {
          const on = ve.get(b), Vt = ve.get(F);
          ge.bindFramebuffer(I.READ_FRAMEBUFFER, vd), ge.bindFramebuffer(I.DRAW_FRAMEBUFFER, xd);
          for (let Zt = 0; Zt < he; Zt++)
            pt ? I.framebufferTextureLayer(I.READ_FRAMEBUFFER, I.COLOR_ATTACHMENT0, on.__webglTexture, N, Ae + Zt) : I.framebufferTexture2D(I.READ_FRAMEBUFFER, I.COLOR_ATTACHMENT0, I.TEXTURE_2D, on.__webglTexture, N), an ? I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER, I.COLOR_ATTACHMENT0, Vt.__webglTexture, ee, xt + Zt) : I.framebufferTexture2D(I.DRAW_FRAMEBUFFER, I.COLOR_ATTACHMENT0, I.TEXTURE_2D, Vt.__webglTexture, ee), N !== 0 ? I.blitFramebuffer(Re, Le, le, pe, je, nt, le, pe, I.COLOR_BUFFER_BIT, I.NEAREST) : an ? I.copyTexSubImage3D(ft, ee, je, nt, xt + Zt, Re, Le, le, pe) : I.copyTexSubImage2D(ft, ee, je, nt, Re, Le, le, pe);
          ge.bindFramebuffer(I.READ_FRAMEBUFFER, null), ge.bindFramebuffer(I.DRAW_FRAMEBUFFER, null);
        } else
          an ? b.isDataTexture || b.isData3DTexture ? I.texSubImage3D(ft, ee, je, nt, xt, le, pe, he, rt, Ce, ct.data) : F.isCompressedArrayTexture ? I.compressedTexSubImage3D(ft, ee, je, nt, xt, le, pe, he, rt, ct.data) : I.texSubImage3D(ft, ee, je, nt, xt, le, pe, he, rt, Ce, ct) : b.isDataTexture ? I.texSubImage2D(I.TEXTURE_2D, ee, je, nt, le, pe, rt, Ce, ct.data) : b.isCompressedTexture ? I.compressedTexSubImage2D(I.TEXTURE_2D, ee, je, nt, ct.width, ct.height, rt, ct.data) : I.texSubImage2D(I.TEXTURE_2D, ee, je, nt, le, pe, rt, Ce, ct);
        I.pixelStorei(I.UNPACK_ROW_LENGTH, Ke), I.pixelStorei(I.UNPACK_IMAGE_HEIGHT, Jt), I.pixelStorei(I.UNPACK_SKIP_PIXELS, Di), I.pixelStorei(I.UNPACK_SKIP_ROWS, en), I.pixelStorei(I.UNPACK_SKIP_IMAGES, Cs), ee === 0 && F.generateMipmaps && I.generateMipmap(ft), ge.unbindTexture();
      }, this.initRenderTarget = function(b) {
        ve.get(b).__webglFramebuffer === void 0 && ke.setupRenderTarget(b);
      }, this.initTexture = function(b) {
        b.isCubeTexture ? ke.setTextureCube(b, 0) : b.isData3DTexture ? ke.setTexture3D(b, 0) : b.isDataArrayTexture || b.isCompressedArrayTexture ? ke.setTexture2DArray(b, 0) : ke.setTexture2D(b, 0), ge.unbindTexture();
      }, this.resetState = function() {
        A = 0, R = 0, D = null, ge.reset(), oe.reset();
      }, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
    }
    get coordinateSystem() {
      return Ln;
    }
    get outputColorSpace() {
      return this._outputColorSpace;
    }
    set outputColorSpace(e) {
      this._outputColorSpace = e;
      const t = this.getContext();
      t.drawingBufferColorSpace = He._getDrawingBufferColorSpace(e), t.unpackColorSpace = He._getUnpackColorSpace();
    }
  };
  var hn = Uint8Array;
  var rs = Uint16Array;
  var xx = Int32Array;
  var Zh = new hn([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0, 0, 0, 0]);
  var jh = new hn([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 0, 0]);
  var _x = new hn([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
  var $h = function(s, e) {
    for (var t = new rs(31), n = 0; n < 31; ++n)
      t[n] = e += 1 << s[n - 1];
    for (var i = new xx(t[30]), n = 1; n < 30; ++n)
      for (var r = t[n]; r < t[n + 1]; ++r)
        i[r] = r - t[n] << 5 | n;
    return { b: t, r: i };
  };
  var Kh = $h(Zh, 2);
  var Qh = Kh.b;
  var yx = Kh.r;
  Qh[28] = 258, yx[258] = 28;
  var Mx = $h(jh, 0);
  var Sx = Mx.b;
  var Cl = new rs(32768);
  for (ut = 0; ut < 32768; ++ut) {
    ii = (ut & 43690) >> 1 | (ut & 21845) << 1;
    ii = (ii & 52428) >> 2 | (ii & 13107) << 2, ii = (ii & 61680) >> 4 | (ii & 3855) << 4, Cl[ut] = ((ii & 65280) >> 8 | (ii & 255) << 8) >> 1;
  }
  var ii;
  var ut;
  var $s = (function(s, e, t) {
    for (var n = s.length, i = 0, r = new rs(e); i < n; ++i)
      s[i] && ++r[s[i] - 1];
    var a = new rs(e);
    for (i = 1; i < e; ++i)
      a[i] = a[i - 1] + r[i - 1] << 1;
    var o;
    if (t) {
      o = new rs(1 << e);
      var l = 15 - e;
      for (i = 0; i < n; ++i)
        if (s[i])
          for (var c = i << 4 | s[i], h = e - s[i], u = a[s[i] - 1]++ << h, d = u | (1 << h) - 1; u <= d; ++u)
            o[Cl[u] >> l] = c;
    } else
      for (o = new rs(n), i = 0; i < n; ++i)
        s[i] && (o[i] = Cl[a[s[i] - 1]++] >> 15 - s[i]);
    return o;
  });
  var gr = new hn(288);
  for (ut = 0; ut < 144; ++ut)
    gr[ut] = 8;
  var ut;
  for (ut = 144; ut < 256; ++ut)
    gr[ut] = 9;
  var ut;
  for (ut = 256; ut < 280; ++ut)
    gr[ut] = 7;
  var ut;
  for (ut = 280; ut < 288; ++ut)
    gr[ut] = 8;
  var ut;
  var Jh = new hn(32);
  for (ut = 0; ut < 32; ++ut)
    Jh[ut] = 5;
  var ut;
  var bx = $s(gr, 9, 1);
  var wx = $s(Jh, 5, 1);
  var So = function(s) {
    for (var e = s[0], t = 1; t < s.length; ++t)
      s[t] > e && (e = s[t]);
    return e;
  };
  var xn = function(s, e, t) {
    var n = e / 8 | 0;
    return (s[n] | s[n + 1] << 8) >> (e & 7) & t;
  };
  var bo = function(s, e) {
    var t = e / 8 | 0;
    return (s[t] | s[t + 1] << 8 | s[t + 2] << 16) >> (e & 7);
  };
  var Ex = function(s) {
    return (s + 7) / 8 | 0;
  };
  var Tx = function(s, e, t) {
    return (t == null || t > s.length) && (t = s.length), new hn(s.subarray(e, t));
  };
  var Ax = ["unexpected EOF", "invalid block type", "invalid length/literal", "invalid distance", "stream finished", "no stream handler", , "no callback", "invalid UTF-8 data", "extra field too long", "date not in range 1980-2099", "filename too long", "stream finishing", "invalid zip data"];
  var _n = function(s, e, t) {
    var n = new Error(e || Ax[s]);
    if (n.code = s, Error.captureStackTrace && Error.captureStackTrace(n, _n), !t)
      throw n;
    return n;
  };
  var Cx = function(s, e, t, n) {
    var i = s.length, r = 0;
    if (!i || e.f && !e.l)
      return t || new hn(0);
    var a = !t, o = a || e.i != 2, l = e.i;
    a && (t = new hn(i * 3));
    var c = function(qe) {
      var Ct = t.length;
      if (qe > Ct) {
        var I = new hn(Math.max(Ct * 2, qe));
        I.set(t), t = I;
      }
    }, h = e.f || 0, u = e.p || 0, d = e.b || 0, f = e.l, g = e.d, v = e.m, m = e.n, p = i * 8;
    do {
      if (!f) {
        h = xn(s, u, 1);
        var w = xn(s, u + 1, 3);
        if (u += 3, w)
          if (w == 1)
            f = bx, g = wx, v = 9, m = 5;
          else if (w == 2) {
            var A = xn(s, u, 31) + 257, R = xn(s, u + 10, 15) + 4, D = A + xn(s, u + 5, 31) + 1;
            u += 14;
            for (var M = new hn(D), S = new hn(19), E = 0; E < R; ++E)
              S[_x[E]] = xn(s, u + E * 3, 7);
            u += R * 3;
            for (var L = So(S), O = (1 << L) - 1, H = $s(S, L, 1), E = 0; E < D; ) {
              var X = H[xn(s, u, O)];
              u += X & 15;
              var y = X >> 4;
              if (y < 16)
                M[E++] = y;
              else {
                var W = 0, $ = 0;
                for (y == 16 ? ($ = 3 + xn(s, u, 3), u += 2, W = M[E - 1]) : y == 17 ? ($ = 3 + xn(s, u, 7), u += 3) : y == 18 && ($ = 11 + xn(s, u, 127), u += 7); $--; )
                  M[E++] = W;
              }
            }
            var G = M.subarray(0, A), ie = M.subarray(A);
            v = So(G), m = So(ie), f = $s(G, v, 1), g = $s(ie, m, 1);
          } else
            _n(1);
        else {
          var y = Ex(u) + 4, x = s[y - 4] | s[y - 3] << 8, C = y + x;
          if (C > i) {
            l && _n(0);
            break;
          }
          o && c(d + x), t.set(s.subarray(y, C), d), e.b = d += x, e.p = u = C * 8, e.f = h;
          continue;
        }
        if (u > p) {
          l && _n(0);
          break;
        }
      }
      o && c(d + 131072);
      for (var ue = (1 << v) - 1, be = (1 << m) - 1, Be = u; ; Be = u) {
        var W = f[bo(s, u) & ue], $e = W >> 4;
        if (u += W & 15, u > p) {
          l && _n(0);
          break;
        }
        if (W || _n(2), $e < 256)
          t[d++] = $e;
        else if ($e == 256) {
          Be = u, f = null;
          break;
        } else {
          var st = $e - 254;
          if ($e > 264) {
            var E = $e - 257, Ze = Zh[E];
            st = xn(s, u, (1 << Ze) - 1) + Qh[E], u += Ze;
          }
          var Z = g[bo(s, u) & be], K = Z >> 4;
          Z || _n(3), u += Z & 15;
          var ie = Sx[K];
          if (K > 3) {
            var Ze = jh[K];
            ie += bo(s, u) & (1 << Ze) - 1, u += Ze;
          }
          if (u > p) {
            l && _n(0);
            break;
          }
          o && c(d + 131072);
          var de = d + st;
          if (d < ie) {
            var Pe = r - ie, ye = Math.min(ie, de);
            for (Pe + d < 0 && _n(3); d < ye; ++d)
              t[d] = n[Pe + d];
          }
          for (; d < de; ++d)
            t[d] = t[d - ie];
        }
      }
      e.l = f, e.p = Be, e.b = d, e.f = h, f && (h = 1, e.m = v, e.d = g, e.n = m);
    } while (!h);
    return d != t.length && a ? Tx(t, 0, d) : t.subarray(0, d);
  };
  var Rx = new hn(0);
  var Px = function(s, e) {
    return ((s[0] & 15) != 8 || s[0] >> 4 > 7 || (s[0] << 8 | s[1]) % 31) && _n(6, "invalid zlib data"), (s[1] >> 5 & 1) == 1 && _n(6, "invalid zlib data: " + (s[1] & 32 ? "need" : "unexpected") + " dictionary"), (s[1] >> 3 & 4) + 2;
  };
  function Ix(s, e) {
    return Cx(s.subarray(Px(s), -4), { i: 2 }, e, e);
  }
  var Dx = typeof TextDecoder < "u" && new TextDecoder();
  var Lx = 0;
  try {
    Dx.decode(Rx, { stream: true }), Lx = 1;
  } catch {
  }
  function ed(s, e, t) {
    const n = t.length - s - 1;
    if (e >= t[n])
      return n - 1;
    if (e <= t[s])
      return s;
    let i = s, r = n, a = Math.floor((i + r) / 2);
    for (; e < t[a] || e >= t[a + 1]; )
      e < t[a] ? r = a : i = a, a = Math.floor((i + r) / 2);
    return a;
  }
  function Ux(s, e, t, n) {
    const i = [], r = [], a = [];
    i[0] = 1;
    for (let o = 1; o <= t; ++o) {
      r[o] = e - n[s + 1 - o], a[o] = n[s + o] - e;
      let l = 0;
      for (let c = 0; c < o; ++c) {
        const h = a[c + 1], u = r[o - c], d = i[c] / (h + u);
        i[c] = l + h * d, l = u * d;
      }
      i[o] = l;
    }
    return i;
  }
  function Fx(s, e, t, n) {
    const i = ed(s, n, e), r = Ux(i, n, s, e), a = new Ye(0, 0, 0, 0);
    for (let o = 0; o <= s; ++o) {
      const l = t[i - s + o], c = r[o], h = l.w * c;
      a.x += l.x * h, a.y += l.y * h, a.z += l.z * h, a.w += l.w * c;
    }
    return a;
  }
  function Nx(s, e, t, n, i) {
    const r = [];
    for (let u = 0; u <= t; ++u)
      r[u] = 0;
    const a = [];
    for (let u = 0; u <= n; ++u)
      a[u] = r.slice(0);
    const o = [];
    for (let u = 0; u <= t; ++u)
      o[u] = r.slice(0);
    o[0][0] = 1;
    const l = r.slice(0), c = r.slice(0);
    for (let u = 1; u <= t; ++u) {
      l[u] = e - i[s + 1 - u], c[u] = i[s + u] - e;
      let d = 0;
      for (let f = 0; f < u; ++f) {
        const g = c[f + 1], v = l[u - f];
        o[u][f] = g + v;
        const m = o[f][u - 1] / o[u][f];
        o[f][u] = d + g * m, d = v * m;
      }
      o[u][u] = d;
    }
    for (let u = 0; u <= t; ++u)
      a[0][u] = o[u][t];
    for (let u = 0; u <= t; ++u) {
      let d = 0, f = 1;
      const g = [];
      for (let v = 0; v <= t; ++v)
        g[v] = r.slice(0);
      g[0][0] = 1;
      for (let v = 1; v <= n; ++v) {
        let m = 0;
        const p = u - v, w = t - v;
        u >= v && (g[f][0] = g[d][0] / o[w + 1][p], m = g[f][0] * o[p][w]);
        const y = p >= -1 ? 1 : -p, x = u - 1 <= w ? v - 1 : t - u;
        for (let A = y; A <= x; ++A)
          g[f][A] = (g[d][A] - g[d][A - 1]) / o[w + 1][p + A], m += g[f][A] * o[p + A][w];
        u <= w && (g[f][v] = -g[d][v - 1] / o[w + 1][u], m += g[f][v] * o[u][w]), a[v][u] = m;
        const C = d;
        d = f, f = C;
      }
    }
    let h = t;
    for (let u = 1; u <= n; ++u) {
      for (let d = 0; d <= t; ++d)
        a[u][d] *= h;
      h *= t - u;
    }
    return a;
  }
  function Ox(s, e, t, n, i) {
    const r = i < s ? i : s, a = [], o = ed(s, n, e), l = Nx(o, n, s, r, e), c = [];
    for (let h = 0; h < t.length; ++h) {
      const u = t[h].clone(), d = u.w;
      u.x *= d, u.y *= d, u.z *= d, c[h] = u;
    }
    for (let h = 0; h <= r; ++h) {
      const u = c[o - s].clone().multiplyScalar(l[h][0]);
      for (let d = 1; d <= s; ++d)
        u.add(c[o - s + d].clone().multiplyScalar(l[h][d]));
      a[h] = u;
    }
    for (let h = r + 1; h <= i + 1; ++h)
      a[h] = new Ye(0, 0, 0);
    return a;
  }
  function Bx(s, e) {
    let t = 1;
    for (let i = 2; i <= s; ++i)
      t *= i;
    let n = 1;
    for (let i = 2; i <= e; ++i)
      n *= i;
    for (let i = 2; i <= s - e; ++i)
      n *= i;
    return t / n;
  }
  function zx(s) {
    const e = s.length, t = [], n = [];
    for (let r = 0; r < e; ++r) {
      const a = s[r];
      t[r] = new P(a.x, a.y, a.z), n[r] = a.w;
    }
    const i = [];
    for (let r = 0; r < e; ++r) {
      const a = t[r].clone();
      for (let o = 1; o <= r; ++o)
        a.sub(i[r - o].clone().multiplyScalar(Bx(r, o) * n[o]));
      i[r] = a.divideScalar(n[0]);
    }
    return i;
  }
  function kx(s, e, t, n, i) {
    const r = Ox(s, e, t, n, i);
    return zx(r);
  }
  var Vx = class extends Ql {
    constructor(e, t, n, i, r) {
      super();
      const a = t ? t.length - 1 : 0, o = n ? n.length : 0;
      this.degree = e, this.knots = t, this.controlPoints = [], this.startKnot = i || 0, this.endKnot = r || a;
      for (let l = 0; l < o; ++l) {
        const c = n[l];
        this.controlPoints[l] = new Ye(c.x, c.y, c.z, c.w);
      }
    }
    getPoint(e, t = new P()) {
      const n = t, i = this.knots[this.startKnot] + e * (this.knots[this.endKnot] - this.knots[this.startKnot]), r = Fx(this.degree, this.knots, this.controlPoints, i);
      return r.w !== 1 && r.divideScalar(r.w), n.set(r.x, r.y, r.z);
    }
    getTangent(e, t = new P()) {
      const n = t, i = this.knots[0] + e * (this.knots[this.knots.length - 1] - this.knots[0]), r = kx(this.degree, this.knots, this.controlPoints, i, 1);
      return n.copy(r[1]).normalize(), n;
    }
    toJSON() {
      const e = super.toJSON();
      return e.degree = this.degree, e.knots = [...this.knots], e.controlPoints = this.controlPoints.map((t) => t.toArray()), e.startKnot = this.startKnot, e.endKnot = this.endKnot, e;
    }
    fromJSON(e) {
      return super.fromJSON(e), this.degree = e.degree, this.knots = [...e.knots], this.controlPoints = e.controlPoints.map((t) => new Ye(t[0], t[1], t[2], t[3])), this.startKnot = e.startKnot, this.endKnot = e.endKnot, this;
    }
  };
  var We;
  var St;
  var Wt;
  var Hx = class extends Ri {
    constructor(e) {
      super(e);
    }
    load(e, t, n, i) {
      const r = this, a = r.path === "" ? bm.extractUrlBase(e) : r.path, o = new mm(this.manager);
      o.setPath(r.path), o.setResponseType("arraybuffer"), o.setRequestHeader(r.requestHeader), o.setWithCredentials(r.withCredentials), o.load(e, function(l) {
        try {
          t(r.parse(l, a));
        } catch (c) {
          i ? i(c) : console.error(c), r.manager.itemError(e);
        }
      }, n, i);
    }
    parse(e, t) {
      if (Zx(e))
        We = new Yx().parse(e);
      else {
        const i = id(e);
        if (!jx(i))
          throw new Error("THREE.FBXLoader: Unknown format.");
        if (zu(i) < 7e3)
          throw new Error("THREE.FBXLoader: FBX version not supported, FileVersion: " + zu(i));
        We = new qx().parse(i);
      }
      const n = new kh(this.manager).setPath(this.resourcePath || t).setCrossOrigin(this.crossOrigin);
      return new Gx(n, this.manager).parse(We);
    }
  };
  var Gx = class {
    constructor(e, t) {
      this.textureLoader = e, this.manager = t;
    }
    parse() {
      St = this.parseConnections();
      const e = this.parseImages(), t = this.parseTextures(e), n = this.parseMaterials(t), i = this.parseDeformers(), r = new Wx().parse(i);
      return this.parseScene(i, r, n), Wt;
    }
    parseConnections() {
      const e = /* @__PURE__ */ new Map();
      return "Connections" in We && We.Connections.connections.forEach(function(n) {
        const i = n[0], r = n[1], a = n[2];
        e.has(i) || e.set(i, { parents: [], children: [] });
        const o = { ID: r, relationship: a };
        e.get(i).parents.push(o), e.has(r) || e.set(r, { parents: [], children: [] });
        const l = { ID: i, relationship: a };
        e.get(r).children.push(l);
      }), e;
    }
    parseImages() {
      const e = {}, t = {};
      if ("Video" in We.Objects) {
        const n = We.Objects.Video;
        for (const i in n) {
          const r = n[i], a = parseInt(i);
          if (e[a] = r.RelativeFilename || r.Filename, "Content" in r) {
            const o = r.Content instanceof ArrayBuffer && r.Content.byteLength > 0, l = typeof r.Content == "string" && r.Content !== "";
            if (o || l) {
              const c = this.parseImage(n[i]);
              t[r.RelativeFilename || r.Filename] = c;
            }
          }
        }
      }
      for (const n in e) {
        const i = e[n];
        t[i] !== void 0 ? e[n] = t[i] : e[n] = e[n].split("\\").pop();
      }
      return e;
    }
    parseImage(e) {
      const t = e.Content, n = e.RelativeFilename || e.Filename, i = n.slice(n.lastIndexOf(".") + 1).toLowerCase();
      let r;
      switch (i) {
        case "bmp":
          r = "image/bmp";
          break;
        case "jpg":
        case "jpeg":
          r = "image/jpeg";
          break;
        case "png":
          r = "image/png";
          break;
        case "tif":
          r = "image/tiff";
          break;
        case "tga":
          this.manager.getHandler(".tga") === null && console.warn("FBXLoader: TGA loader not found, skipping ", n), r = "image/tga";
          break;
        case "webp":
          r = "image/webp";
          break;
        default:
          console.warn('FBXLoader: Image type "' + i + '" is not supported.');
          return;
      }
      if (typeof t == "string")
        return "data:" + r + ";base64," + t;
      {
        const a = new Uint8Array(t);
        return window.URL.createObjectURL(new Blob([a], { type: r }));
      }
    }
    parseTextures(e) {
      const t = /* @__PURE__ */ new Map();
      if ("Texture" in We.Objects) {
        const n = We.Objects.Texture;
        for (const i in n) {
          const r = this.parseTexture(n[i], e);
          t.set(parseInt(i), r);
        }
      }
      return t;
    }
    parseTexture(e, t) {
      const n = this.loadTexture(e, t);
      n.ID = e.id, n.name = e.attrName;
      const i = e.WrapModeU, r = e.WrapModeV, a = i !== void 0 ? i.value : 0, o = r !== void 0 ? r.value : 0;
      if (n.wrapS = a === 0 ? ms : qt, n.wrapT = o === 0 ? ms : qt, "Scaling" in e) {
        const l = e.Scaling.value;
        n.repeat.x = l[0], n.repeat.y = l[1];
      }
      if ("Translation" in e) {
        const l = e.Translation.value;
        n.offset.x = l[0], n.offset.y = l[1];
      }
      return n;
    }
    loadTexture(e, t) {
      const n = e.FileName.split(".").pop().toLowerCase();
      let i = this.manager.getHandler(`.${n}`);
      i === null && (i = this.textureLoader);
      const r = i.path;
      r || i.setPath(this.textureLoader.path);
      const a = St.get(e.id).children;
      let o;
      if (a !== void 0 && a.length > 0 && t[a[0].ID] !== void 0 && (o = t[a[0].ID], (o.indexOf("blob:") === 0 || o.indexOf("data:") === 0) && i.setPath(void 0)), o === void 0)
        return console.warn("FBXLoader: Undefined filename, creating placeholder texture."), new Ut();
      if (/(?:Idle_girl01_pink|Idle_boy02_blue|Car_P2|img_v3_0212c_69706fc5-c18e-4959-86cf-3f9625ee0fdg)\.png$/.test(o)) return new Ut();
      const l = i.load(o);
      return i.setPath(r), l;
    }
    parseMaterials(e) {
      const t = /* @__PURE__ */ new Map();
      if ("Material" in We.Objects) {
        const n = We.Objects.Material;
        for (const i in n) {
          const r = this.parseMaterial(n[i], e);
          r !== null && t.set(parseInt(i), r);
        }
      }
      return t;
    }
    parseMaterial(e, t) {
      const n = e.id, i = e.attrName;
      let r = e.ShadingModel;
      if (typeof r == "object" && (r = r.value), !St.has(n))
        return null;
      const a = this.parseParameters(e, t, n);
      let o;
      switch (r.toLowerCase()) {
        case "phong":
          o = new ea();
          break;
        case "lambert":
          o = new tm();
          break;
        default:
          console.warn('THREE.FBXLoader: unknown material type "%s". Defaulting to MeshPhongMaterial.', r), o = new ea();
          break;
      }
      return o.setValues(a), o.name = i, o;
    }
    parseParameters(e, t, n) {
      const i = {};
      e.BumpFactor && (i.bumpScale = e.BumpFactor.value), e.Diffuse ? i.color = He.colorSpaceToWorking(new Te().fromArray(e.Diffuse.value), Je) : e.DiffuseColor && (e.DiffuseColor.type === "Color" || e.DiffuseColor.type === "ColorRGB") && (i.color = He.colorSpaceToWorking(new Te().fromArray(e.DiffuseColor.value), Je)), e.DisplacementFactor && (i.displacementScale = e.DisplacementFactor.value), e.Emissive ? i.emissive = He.colorSpaceToWorking(new Te().fromArray(e.Emissive.value), Je) : e.EmissiveColor && (e.EmissiveColor.type === "Color" || e.EmissiveColor.type === "ColorRGB") && (i.emissive = He.colorSpaceToWorking(new Te().fromArray(e.EmissiveColor.value), Je)), e.EmissiveFactor && (i.emissiveIntensity = parseFloat(e.EmissiveFactor.value)), i.opacity = 1 - (e.TransparencyFactor ? parseFloat(e.TransparencyFactor.value) : 0), (i.opacity === 1 || i.opacity === 0) && (i.opacity = e.Opacity ? parseFloat(e.Opacity.value) : null, i.opacity === null && (i.opacity = 1 - (e.TransparentColor ? parseFloat(e.TransparentColor.value[0]) : 0))), i.opacity < 1 && (i.transparent = true), e.ReflectionFactor && (i.reflectivity = e.ReflectionFactor.value), e.Shininess && (i.shininess = e.Shininess.value), e.Specular ? i.specular = He.colorSpaceToWorking(new Te().fromArray(e.Specular.value), Je) : e.SpecularColor && e.SpecularColor.type === "Color" && (i.specular = He.colorSpaceToWorking(new Te().fromArray(e.SpecularColor.value), Je));
      const r = this;
      return St.get(n).children.forEach(function(a) {
        const o = a.relationship;
        switch (o) {
          case "Bump":
            i.bumpMap = r.getTexture(t, a.ID);
            break;
          case "Maya|TEX_ao_map":
            i.aoMap = r.getTexture(t, a.ID);
            break;
          case "DiffuseColor":
          case "Maya|TEX_color_map":
            i.map = r.getTexture(t, a.ID), i.map !== void 0 && (i.map.colorSpace = Je);
            break;
          case "DisplacementColor":
            i.displacementMap = r.getTexture(t, a.ID);
            break;
          case "EmissiveColor":
            i.emissiveMap = r.getTexture(t, a.ID), i.emissiveMap !== void 0 && (i.emissiveMap.colorSpace = Je);
            break;
          case "NormalMap":
          case "Maya|TEX_normal_map":
            i.normalMap = r.getTexture(t, a.ID);
            break;
          case "ReflectionColor":
            i.envMap = r.getTexture(t, a.ID), i.envMap !== void 0 && (i.envMap.mapping = ma, i.envMap.colorSpace = Je);
            break;
          case "SpecularColor":
            i.specularMap = r.getTexture(t, a.ID), i.specularMap !== void 0 && (i.specularMap.colorSpace = Je);
            break;
          case "TransparentColor":
          case "TransparencyFactor":
            i.alphaMap = r.getTexture(t, a.ID), i.transparent = true;
            break;
          default:
            console.warn("THREE.FBXLoader: %s map is not supported in three.js, skipping texture.", o);
            break;
        }
      }), i;
    }
    getTexture(e, t) {
      return "LayeredTexture" in We.Objects && t in We.Objects.LayeredTexture && (console.warn("THREE.FBXLoader: layered textures are not supported in three.js. Discarding all but first layer."), t = St.get(t).children[0].ID), e.get(t);
    }
    parseDeformers() {
      const e = {}, t = {};
      if ("Deformer" in We.Objects) {
        const n = We.Objects.Deformer;
        for (const i in n) {
          const r = n[i], a = St.get(parseInt(i));
          if (r.attrType === "Skin") {
            const o = this.parseSkeleton(a, n);
            o.ID = i, a.parents.length > 1 && console.warn("THREE.FBXLoader: skeleton attached to more than one geometry is not supported."), o.geometryID = a.parents[0].ID, e[i] = o;
          } else if (r.attrType === "BlendShape") {
            const o = { id: i };
            o.rawTargets = this.parseMorphTargets(a, n), o.id = i, a.parents.length > 1 && console.warn("THREE.FBXLoader: morph target attached to more than one geometry is not supported."), t[i] = o;
          }
        }
      }
      return { skeletons: e, morphTargets: t };
    }
    parseSkeleton(e, t) {
      const n = [];
      return e.children.forEach(function(i) {
        const r = t[i.ID];
        if (r.attrType !== "Cluster")
          return;
        const a = { ID: i.ID, indices: [], weights: [], transformLink: new Ee().fromArray(r.TransformLink.a) };
        "Indexes" in r && (a.indices = r.Indexes.a, a.weights = r.Weights.a), n.push(a);
      }), { rawBones: n, bones: [] };
    }
    parseMorphTargets(e, t) {
      const n = [];
      for (let i = 0; i < e.children.length; i++) {
        const r = e.children[i], a = t[r.ID], o = { name: a.attrName, initialWeight: a.DeformPercent, id: a.id, fullWeights: a.FullWeights.a };
        if (a.attrType !== "BlendShapeChannel")
          return;
        o.geoID = St.get(parseInt(r.ID)).children.filter(function(l) {
          return l.relationship === void 0;
        })[0].ID, n.push(o);
      }
      return n;
    }
    parseScene(e, t, n) {
      Wt = new zt();
      const i = this.parseModels(e.skeletons, t, n), r = We.Objects.Model, a = this;
      i.forEach(function(l) {
        const c = r[l.ID];
        a.setLookAtProperties(l, c), St.get(l.ID).parents.forEach(function(u) {
          const d = i.get(u.ID);
          d !== void 0 && d.add(l);
        }), l.parent === null && Wt.add(l);
      }), this.bindSkeleton(e.skeletons, t, i), this.addGlobalSceneSettings(), Wt.traverse(function(l) {
        if (l.userData.transformData) {
          l.parent && (l.userData.transformData.parentMatrix = l.parent.matrix, l.userData.transformData.parentMatrixWorld = l.parent.matrixWorld);
          const c = nd(l.userData.transformData);
          l.applyMatrix4(c), l.updateWorldMatrix();
        }
      });
      const o = new Xx().parse();
      Wt.children.length === 1 && Wt.children[0].isGroup && (Wt.children[0].animations = o, Wt = Wt.children[0]), Wt.animations = o;
    }
    parseModels(e, t, n) {
      const i = /* @__PURE__ */ new Map(), r = We.Objects.Model;
      for (const a in r) {
        const o = parseInt(a), l = r[a], c = St.get(o);
        let h = this.buildSkeleton(c, e, o, l.attrName);
        if (!h) {
          switch (l.attrType) {
            case "Camera":
              h = this.createCamera(c);
              break;
            case "Light":
              h = this.createLight(c);
              break;
            case "Mesh":
              h = this.createMesh(c, t, n);
              break;
            case "NurbsCurve":
              h = this.createCurve(c, t);
              break;
            case "LimbNode":
            case "Root":
              h = new bl();
              break;
            default:
              h = new zt();
              break;
          }
          h.name = l.attrName ? Qe.sanitizeNodeName(l.attrName) : "", h.userData.originalName = l.attrName, h.ID = o;
        }
        this.getTransformData(h, l), i.set(o, h);
      }
      return i;
    }
    buildSkeleton(e, t, n, i) {
      let r = null;
      return e.parents.forEach(function(a) {
        for (const o in t) {
          const l = t[o];
          l.rawBones.forEach(function(c, h) {
            if (c.ID === a.ID) {
              const u = r;
              r = new bl(), r.matrixWorld.copy(c.transformLink), r.name = i ? Qe.sanitizeNodeName(i) : "", r.userData.originalName = i, r.ID = n, l.bones[h] = r, u !== null && r.add(u);
            }
          });
        }
      }), r;
    }
    createCamera(e) {
      let t, n;
      if (e.children.forEach(function(i) {
        const r = We.Objects.NodeAttribute[i.ID];
        r !== void 0 && (n = r);
      }), n === void 0)
        t = new ot();
      else {
        let i = 0;
        n.CameraProjectionType !== void 0 && n.CameraProjectionType.value === 1 && (i = 1);
        let r = 1;
        n.NearPlane !== void 0 && (r = n.NearPlane.value / 1e3);
        let a = 1e3;
        n.FarPlane !== void 0 && (a = n.FarPlane.value / 1e3);
        let o = window.innerWidth, l = window.innerHeight;
        n.AspectWidth !== void 0 && n.AspectHeight !== void 0 && (o = n.AspectWidth.value, l = n.AspectHeight.value);
        const c = o / l;
        let h = 45;
        n.FieldOfView !== void 0 && (h = n.FieldOfView.value);
        const u = n.FocalLength ? n.FocalLength.value : null;
        switch (i) {
          case 0:
            t = new Xt(h, c, r, a), u !== null && t.setFocalLength(u);
            break;
          case 1:
            console.warn("THREE.FBXLoader: Orthographic cameras not supported yet."), t = new ot();
            break;
          default:
            console.warn("THREE.FBXLoader: Unknown camera type " + i + "."), t = new ot();
            break;
        }
      }
      return t;
    }
    createLight(e) {
      let t, n;
      if (e.children.forEach(function(i) {
        const r = We.Objects.NodeAttribute[i.ID];
        r !== void 0 && (n = r);
      }), n === void 0)
        t = new ot();
      else {
        let i;
        n.LightType === void 0 ? i = 0 : i = n.LightType.value;
        let r = 16777215;
        n.Color !== void 0 && (r = He.colorSpaceToWorking(new Te().fromArray(n.Color.value), Je));
        let a = n.Intensity === void 0 ? 1 : n.Intensity.value / 100;
        n.CastLightOnObject !== void 0 && n.CastLightOnObject.value === 0 && (a = 0);
        let o = 0;
        n.FarAttenuationEnd !== void 0 && (n.EnableFarAttenuation !== void 0 && n.EnableFarAttenuation.value === 0 ? o = 0 : o = n.FarAttenuationEnd.value);
        const l = 1;
        switch (i) {
          case 0:
            t = new uu(r, a, o, l);
            break;
          case 1:
            t = new Hh(r, a);
            break;
          case 2:
            let c = Math.PI / 3;
            n.InnerAngle !== void 0 && (c = _e.degToRad(n.InnerAngle.value));
            let h = 0;
            n.OuterAngle !== void 0 && (h = _e.degToRad(n.OuterAngle.value), h = Math.max(h, 1)), t = new _m(r, a, o, c, h, l);
            break;
          default:
            console.warn("THREE.FBXLoader: Unknown light type " + n.LightType.value + ", defaulting to a PointLight."), t = new uu(r, a);
            break;
        }
        n.CastShadows !== void 0 && n.CastShadows.value === 1 && (t.castShadow = true);
      }
      return t;
    }
    createMesh(e, t, n) {
      let i, r = null, a = null;
      const o = [];
      if (e.children.forEach(function(l) {
        t.has(l.ID) && (r = t.get(l.ID)), n.has(l.ID) && o.push(n.get(l.ID));
      }), o.length > 1 ? a = o : o.length > 0 ? a = o[0] : (a = new ea({ name: Ri.DEFAULT_MATERIAL_NAME, color: 13421772 }), o.push(a)), "color" in r.attributes && o.forEach(function(l) {
        l.vertexColors = true;
      }), r.groups.length > 0) {
        let l = false;
        for (let c = 0, h = r.groups.length; c < h; c++) {
          const u = r.groups[c];
          (u.materialIndex < 0 || u.materialIndex >= o.length) && (u.materialIndex = o.length, l = true);
        }
        if (l) {
          const c = new ea();
          o.push(c);
        }
      }
      return r.FBX_Deformer ? (i = new Rp(r, a), i.normalizeSkinWeights()) : i = new At(r, a), i;
    }
    createCurve(e, t) {
      const n = e.children.reduce(function(r, a) {
        return t.has(a.ID) && (r = t.get(a.ID)), r;
      }, null), i = new ar({ name: Ri.DEFAULT_MATERIAL_NAME, color: 3342591, linewidth: 1 });
      return new Zl(n, i);
    }
    getTransformData(e, t) {
      const n = {};
      "InheritType" in t && (n.inheritType = parseInt(t.InheritType.value)), "RotationOrder" in t ? n.eulerOrder = dr(t.RotationOrder.value) : n.eulerOrder = dr(0), "Lcl_Translation" in t && (n.translation = t.Lcl_Translation.value), "PreRotation" in t && (n.preRotation = t.PreRotation.value), "Lcl_Rotation" in t && (n.rotation = t.Lcl_Rotation.value), "PostRotation" in t && (n.postRotation = t.PostRotation.value), "Lcl_Scaling" in t && (n.scale = t.Lcl_Scaling.value), "ScalingOffset" in t && (n.scalingOffset = t.ScalingOffset.value), "ScalingPivot" in t && (n.scalingPivot = t.ScalingPivot.value), "RotationOffset" in t && (n.rotationOffset = t.RotationOffset.value), "RotationPivot" in t && (n.rotationPivot = t.RotationPivot.value), e.userData.transformData = n;
    }
    setLookAtProperties(e, t) {
      "LookAtProperty" in t && St.get(e.ID).children.forEach(function(i) {
        if (i.relationship === "LookAtProperty") {
          const r = We.Objects.Model[i.ID];
          if ("Lcl_Translation" in r) {
            const a = r.Lcl_Translation.value;
            e.target !== void 0 ? (e.target.position.fromArray(a), Wt.add(e.target)) : e.lookAt(new P().fromArray(a));
          }
        }
      });
    }
    bindSkeleton(e, t, n) {
      const i = this.parsePoseNodes();
      for (const r in e) {
        const a = e[r];
        St.get(parseInt(a.ID)).parents.forEach(function(l) {
          if (t.has(l.ID)) {
            const c = l.ID;
            St.get(c).parents.forEach(function(u) {
              n.has(u.ID) && n.get(u.ID).bind(new ql(a.bones), i[u.ID]);
            });
          }
        });
      }
    }
    parsePoseNodes() {
      const e = {};
      if ("Pose" in We.Objects) {
        const t = We.Objects.Pose;
        for (const n in t)
          if (t[n].attrType === "BindPose" && t[n].NbPoseNodes > 0) {
            const i = t[n].PoseNode;
            Array.isArray(i) ? i.forEach(function(r) {
              e[r.Node] = new Ee().fromArray(r.Matrix.a);
            }) : e[i.Node] = new Ee().fromArray(i.Matrix.a);
          }
      }
      return e;
    }
    addGlobalSceneSettings() {
      if ("GlobalSettings" in We) {
        if ("AmbientColor" in We.GlobalSettings) {
          const e = We.GlobalSettings.AmbientColor.value, t = e[0], n = e[1], i = e[2];
          if (t !== 0 || n !== 0 || i !== 0) {
            const r = new Te().setRGB(t, n, i, Je);
            Wt.add(new Sm(r, 1));
          }
        }
        "UnitScaleFactor" in We.GlobalSettings && (Wt.userData.unitScaleFactor = We.GlobalSettings.UnitScaleFactor.value);
      }
    }
  };
  var Wx = class {
    constructor() {
      this.negativeMaterialIndices = false;
    }
    parse(e) {
      const t = /* @__PURE__ */ new Map();
      if ("Geometry" in We.Objects) {
        const n = We.Objects.Geometry;
        for (const i in n) {
          const r = St.get(parseInt(i)), a = this.parseGeometry(r, n[i], e);
          t.set(parseInt(i), a);
        }
      }
      return this.negativeMaterialIndices === true && console.warn("THREE.FBXLoader: The FBX file contains invalid (negative) material indices. The asset might not render as expected."), t;
    }
    parseGeometry(e, t, n) {
      switch (t.attrType) {
        case "Mesh":
          return this.parseMeshGeometry(e, t, n);
        case "NurbsCurve":
          return this.parseNurbsGeometry(t);
      }
    }
    parseMeshGeometry(e, t, n) {
      const i = n.skeletons, r = [], a = e.parents.map(function(u) {
        return We.Objects.Model[u.ID];
      });
      if (a.length === 0)
        return;
      const o = e.children.reduce(function(u, d) {
        return i[d.ID] !== void 0 && (u = i[d.ID]), u;
      }, null);
      e.children.forEach(function(u) {
        n.morphTargets[u.ID] !== void 0 && r.push(n.morphTargets[u.ID]);
      });
      const l = a[0], c = {};
      "RotationOrder" in l && (c.eulerOrder = dr(l.RotationOrder.value)), "InheritType" in l && (c.inheritType = parseInt(l.InheritType.value)), "GeometricTranslation" in l && (c.translation = l.GeometricTranslation.value), "GeometricRotation" in l && (c.rotation = l.GeometricRotation.value), "GeometricScaling" in l && (c.scale = l.GeometricScaling.value);
      const h = nd(c);
      return this.genGeometry(t, o, r, h);
    }
    genGeometry(e, t, n, i) {
      const r = new Ft();
      e.attrName && (r.name = e.attrName);
      const a = this.parseGeoNode(e, t), o = this.genBuffers(a), l = new yt(o.vertex, 3);
      if (l.applyMatrix4(i), r.setAttribute("position", l), o.colors.length > 0 && r.setAttribute("color", new yt(o.colors, 3)), t && (r.setAttribute("skinIndex", new Xl(o.weightsIndices, 4)), r.setAttribute("skinWeight", new yt(o.vertexWeights, 4)), r.FBX_Deformer = t), o.normal.length > 0) {
        const c = new Oe().getNormalMatrix(i), h = new yt(o.normal, 3);
        h.applyNormalMatrix(c), r.setAttribute("normal", h);
      }
      if (o.uvs.forEach(function(c, h) {
        const u = h === 0 ? "uv" : `uv${h}`;
        r.setAttribute(u, new yt(o.uvs[h], 2));
      }), a.material && a.material.mappingType !== "AllSame") {
        let c = o.materialIndex[0], h = 0;
        if (o.materialIndex.forEach(function(u, d) {
          u !== c && (r.addGroup(h, d - h, c), c = u, h = d);
        }), r.groups.length > 0) {
          const u = r.groups[r.groups.length - 1], d = u.start + u.count;
          d !== o.materialIndex.length && r.addGroup(d, o.materialIndex.length - d, c);
        }
        r.groups.length === 0 && r.addGroup(0, o.materialIndex.length, o.materialIndex[0]);
      }
      return this.addMorphTargets(r, e, n, i), r;
    }
    parseGeoNode(e, t) {
      const n = {};
      if (n.vertexPositions = e.Vertices !== void 0 ? e.Vertices.a : [], n.vertexIndices = e.PolygonVertexIndex !== void 0 ? e.PolygonVertexIndex.a : [], e.LayerElementColor && e.LayerElementColor[0].Colors && (n.color = this.parseVertexColors(e.LayerElementColor[0])), e.LayerElementMaterial && (n.material = this.parseMaterialIndices(e.LayerElementMaterial[0])), e.LayerElementNormal && (n.normal = this.parseNormals(e.LayerElementNormal[0])), e.LayerElementUV) {
        n.uv = [];
        let i = 0;
        for (; e.LayerElementUV[i]; )
          e.LayerElementUV[i].UV && n.uv.push(this.parseUVs(e.LayerElementUV[i])), i++;
      }
      return n.weightTable = {}, t !== null && (n.skeleton = t, t.rawBones.forEach(function(i, r) {
        i.indices.forEach(function(a, o) {
          n.weightTable[a] === void 0 && (n.weightTable[a] = []), n.weightTable[a].push({ id: r, weight: i.weights[o] });
        });
      })), n;
    }
    genBuffers(e) {
      const t = { vertex: [], normal: [], colors: [], uvs: [], materialIndex: [], vertexWeights: [], weightsIndices: [] };
      let n = 0, i = 0, r = false, a = [], o = [], l = [], c = [], h = [], u = [];
      const d = this;
      return e.vertexIndices.forEach(function(f, g) {
        let v, m = false;
        f < 0 && (f = f ^ -1, m = true);
        let p = [], w = [];
        if (a.push(f * 3, f * 3 + 1, f * 3 + 2), e.color) {
          const y = ra(g, n, f, e.color);
          l.push(y[0], y[1], y[2]);
        }
        if (e.skeleton) {
          if (e.weightTable[f] !== void 0 && e.weightTable[f].forEach(function(y) {
            w.push(y.weight), p.push(y.id);
          }), w.length > 4) {
            r || (console.warn("THREE.FBXLoader: Vertex has more than 4 skinning weights assigned to vertex. Deleting additional weights."), r = true);
            const y = [0, 0, 0, 0], x = [0, 0, 0, 0];
            w.forEach(function(C, A) {
              let R = C, D = p[A];
              x.forEach(function(M, S, E) {
                if (R > M) {
                  E[S] = R, R = M;
                  const L = y[S];
                  y[S] = D, D = L;
                }
              });
            }), p = y, w = x;
          }
          for (; w.length < 4; )
            w.push(0), p.push(0);
          for (let y = 0; y < 4; ++y)
            h.push(w[y]), u.push(p[y]);
        }
        if (e.normal) {
          const y = ra(g, n, f, e.normal);
          o.push(y[0], y[1], y[2]);
        }
        e.material && e.material.mappingType !== "AllSame" && (v = ra(g, n, f, e.material)[0], v < 0 && (d.negativeMaterialIndices = true, v = 0)), e.uv && e.uv.forEach(function(y, x) {
          const C = ra(g, n, f, y);
          c[x] === void 0 && (c[x] = []), c[x].push(C[0]), c[x].push(C[1]);
        }), i++, m && (d.genFace(t, e, a, v, o, l, c, h, u, i), n++, i = 0, a = [], o = [], l = [], c = [], h = [], u = []);
      }), t;
    }
    getNormalNewell(e) {
      const t = new P(0, 0, 0);
      for (let n = 0; n < e.length; n++) {
        const i = e[n], r = e[(n + 1) % e.length];
        t.x += (i.y - r.y) * (i.z + r.z), t.y += (i.z - r.z) * (i.x + r.x), t.z += (i.x - r.x) * (i.y + r.y);
      }
      return t.normalize(), t;
    }
    getNormalTangentAndBitangent(e) {
      const t = this.getNormalNewell(e), i = (Math.abs(t.z) > 0.5 ? new P(0, 1, 0) : new P(0, 0, 1)).cross(t).normalize(), r = t.clone().cross(i).normalize();
      return { normal: t, tangent: i, bitangent: r };
    }
    flattenVertex(e, t, n) {
      return new Ue(e.dot(t), e.dot(n));
    }
    genFace(e, t, n, i, r, a, o, l, c, h) {
      let u;
      if (h > 3) {
        const d = [], f = t.baseVertexPositions || t.vertexPositions;
        for (let p = 0; p < n.length; p += 3)
          d.push(new P(f[n[p]], f[n[p + 1]], f[n[p + 2]]));
        const { tangent: g, bitangent: v } = this.getNormalTangentAndBitangent(d), m = [];
        for (const p of d)
          m.push(this.flattenVertex(p, g, v));
        u = ec.triangulateShape(m, []);
      } else
        u = [[0, 1, 2]];
      for (const [d, f, g] of u)
        e.vertex.push(t.vertexPositions[n[d * 3]]), e.vertex.push(t.vertexPositions[n[d * 3 + 1]]), e.vertex.push(t.vertexPositions[n[d * 3 + 2]]), e.vertex.push(t.vertexPositions[n[f * 3]]), e.vertex.push(t.vertexPositions[n[f * 3 + 1]]), e.vertex.push(t.vertexPositions[n[f * 3 + 2]]), e.vertex.push(t.vertexPositions[n[g * 3]]), e.vertex.push(t.vertexPositions[n[g * 3 + 1]]), e.vertex.push(t.vertexPositions[n[g * 3 + 2]]), t.skeleton && (e.vertexWeights.push(l[d * 4]), e.vertexWeights.push(l[d * 4 + 1]), e.vertexWeights.push(l[d * 4 + 2]), e.vertexWeights.push(l[d * 4 + 3]), e.vertexWeights.push(l[f * 4]), e.vertexWeights.push(l[f * 4 + 1]), e.vertexWeights.push(l[f * 4 + 2]), e.vertexWeights.push(l[f * 4 + 3]), e.vertexWeights.push(l[g * 4]), e.vertexWeights.push(l[g * 4 + 1]), e.vertexWeights.push(l[g * 4 + 2]), e.vertexWeights.push(l[g * 4 + 3]), e.weightsIndices.push(c[d * 4]), e.weightsIndices.push(c[d * 4 + 1]), e.weightsIndices.push(c[d * 4 + 2]), e.weightsIndices.push(c[d * 4 + 3]), e.weightsIndices.push(c[f * 4]), e.weightsIndices.push(c[f * 4 + 1]), e.weightsIndices.push(c[f * 4 + 2]), e.weightsIndices.push(c[f * 4 + 3]), e.weightsIndices.push(c[g * 4]), e.weightsIndices.push(c[g * 4 + 1]), e.weightsIndices.push(c[g * 4 + 2]), e.weightsIndices.push(c[g * 4 + 3])), t.color && (e.colors.push(a[d * 3]), e.colors.push(a[d * 3 + 1]), e.colors.push(a[d * 3 + 2]), e.colors.push(a[f * 3]), e.colors.push(a[f * 3 + 1]), e.colors.push(a[f * 3 + 2]), e.colors.push(a[g * 3]), e.colors.push(a[g * 3 + 1]), e.colors.push(a[g * 3 + 2])), t.material && t.material.mappingType !== "AllSame" && (e.materialIndex.push(i), e.materialIndex.push(i), e.materialIndex.push(i)), t.normal && (e.normal.push(r[d * 3]), e.normal.push(r[d * 3 + 1]), e.normal.push(r[d * 3 + 2]), e.normal.push(r[f * 3]), e.normal.push(r[f * 3 + 1]), e.normal.push(r[f * 3 + 2]), e.normal.push(r[g * 3]), e.normal.push(r[g * 3 + 1]), e.normal.push(r[g * 3 + 2])), t.uv && t.uv.forEach(function(v, m) {
          e.uvs[m] === void 0 && (e.uvs[m] = []), e.uvs[m].push(o[m][d * 2]), e.uvs[m].push(o[m][d * 2 + 1]), e.uvs[m].push(o[m][f * 2]), e.uvs[m].push(o[m][f * 2 + 1]), e.uvs[m].push(o[m][g * 2]), e.uvs[m].push(o[m][g * 2 + 1]);
        });
    }
    addMorphTargets(e, t, n, i) {
      if (n.length === 0)
        return;
      e.morphTargetsRelative = true, e.morphAttributes.position = [];
      const r = this;
      n.forEach(function(a) {
        a.rawTargets.forEach(function(o) {
          const l = We.Objects.Geometry[o.geoID];
          l !== void 0 && r.genMorphGeometry(e, t, l, i, o.name);
        });
      });
    }
    genMorphGeometry(e, t, n, i, r) {
      const a = t.Vertices !== void 0 ? t.Vertices.a : [], o = t.PolygonVertexIndex !== void 0 ? t.PolygonVertexIndex.a : [], l = n.Vertices !== void 0 ? n.Vertices.a : [], c = n.Indexes !== void 0 ? n.Indexes.a : [], h = e.attributes.position.count * 3, u = new Float32Array(h);
      for (let v = 0; v < c.length; v++) {
        const m = c[v] * 3;
        u[m] = l[v * 3], u[m + 1] = l[v * 3 + 1], u[m + 2] = l[v * 3 + 2];
      }
      const d = { vertexIndices: o, vertexPositions: u, baseVertexPositions: a }, f = this.genBuffers(d), g = new yt(f.vertex, 3);
      g.name = r || n.attrName, g.applyMatrix4(i), e.morphAttributes.position.push(g);
    }
    parseNormals(e) {
      const t = e.MappingInformationType, n = e.ReferenceInformationType, i = e.Normals.a;
      let r = [];
      return n === "IndexToDirect" && ("NormalIndex" in e ? r = e.NormalIndex.a : "NormalsIndex" in e && (r = e.NormalsIndex.a)), { dataSize: 3, buffer: i, indices: r, mappingType: t, referenceType: n };
    }
    parseUVs(e) {
      const t = e.MappingInformationType, n = e.ReferenceInformationType, i = e.UV.a;
      let r = [];
      return n === "IndexToDirect" && (r = e.UVIndex.a), { dataSize: 2, buffer: i, indices: r, mappingType: t, referenceType: n };
    }
    parseVertexColors(e) {
      const t = e.MappingInformationType, n = e.ReferenceInformationType, i = e.Colors.a;
      let r = [];
      n === "IndexToDirect" && (r = e.ColorIndex.a);
      for (let a = 0, o = new Te(); a < i.length; a += 4)
        o.fromArray(i, a), He.colorSpaceToWorking(o, Je), o.toArray(i, a);
      return { dataSize: 4, buffer: i, indices: r, mappingType: t, referenceType: n };
    }
    parseMaterialIndices(e) {
      const t = e.MappingInformationType, n = e.ReferenceInformationType;
      if (t === "NoMappingInformation")
        return { dataSize: 1, buffer: [0], indices: [0], mappingType: "AllSame", referenceType: n };
      const i = e.Materials.a, r = [];
      for (let a = 0; a < i.length; ++a)
        r.push(a);
      return { dataSize: 1, buffer: i, indices: r, mappingType: t, referenceType: n };
    }
    parseNurbsGeometry(e) {
      const t = parseInt(e.Order);
      if (isNaN(t))
        return console.error("THREE.FBXLoader: Invalid Order %s given for geometry ID: %s", e.Order, e.id), new Ft();
      const n = t - 1, i = e.KnotVector.a, r = [], a = e.Points.a;
      for (let u = 0, d = a.length; u < d; u += 4)
        r.push(new Ye().fromArray(a, u));
      let o, l;
      if (e.Form === "Closed")
        r.push(r[0]);
      else if (e.Form === "Periodic") {
        o = n, l = i.length - 1 - o;
        for (let u = 0; u < n; ++u)
          r.push(r[u]);
      }
      const h = new Vx(n, i, r, o, l).getPoints(r.length * 12);
      return new Ft().setFromPoints(h);
    }
  };
  var Xx = class {
    parse() {
      const e = [], t = this.parseClips();
      if (t !== void 0)
        for (const n in t) {
          const i = t[n], r = this.addClip(i);
          e.push(r);
        }
      return e;
    }
    parseClips() {
      if (We.Objects.AnimationCurve === void 0)
        return;
      const e = this.parseAnimationCurveNodes();
      this.parseAnimationCurves(e);
      const t = this.parseAnimationLayers(e);
      return this.parseAnimStacks(t);
    }
    parseAnimationCurveNodes() {
      const e = We.Objects.AnimationCurveNode, t = /* @__PURE__ */ new Map();
      for (const n in e) {
        const i = e[n];
        if (i.attrName.match(/S|R|T|DeformPercent/) !== null) {
          const r = { id: i.id, attr: i.attrName, curves: {} };
          t.set(r.id, r);
        }
      }
      return t;
    }
    parseAnimationCurves(e) {
      const t = We.Objects.AnimationCurve;
      for (const n in t) {
        const i = { id: t[n].id, times: t[n].KeyTime.a.map($x), values: t[n].KeyValueFloat.a }, r = St.get(i.id);
        if (r !== void 0) {
          const a = r.parents[0].ID, o = r.parents[0].relationship;
          o.match(/X/) ? e.get(a).curves.x = i : o.match(/Y/) ? e.get(a).curves.y = i : o.match(/Z/) ? e.get(a).curves.z = i : o.match(/DeformPercent/) && e.has(a) && (e.get(a).curves.morph = i);
        }
      }
    }
    parseAnimationLayers(e) {
      const t = We.Objects.AnimationLayer, n = /* @__PURE__ */ new Map();
      for (const i in t) {
        const r = [], a = St.get(parseInt(i));
        a !== void 0 && (a.children.forEach(function(l, c) {
          if (e.has(l.ID)) {
            const h = e.get(l.ID);
            if (h.curves.x !== void 0 || h.curves.y !== void 0 || h.curves.z !== void 0) {
              if (r[c] === void 0) {
                const u = St.get(l.ID).parents.filter(function(d) {
                  return d.relationship !== void 0;
                })[0].ID;
                if (u !== void 0) {
                  const d = We.Objects.Model[u.toString()];
                  if (d === void 0) {
                    console.warn("THREE.FBXLoader: Encountered a unused curve.", l);
                    return;
                  }
                  const f = { modelName: d.attrName ? Qe.sanitizeNodeName(d.attrName) : "", ID: d.id, initialPosition: [0, 0, 0], initialRotation: [0, 0, 0], initialScale: [1, 1, 1] };
                  Wt.traverse(function(g) {
                    g.ID === d.id && (f.transform = g.matrix, g.userData.transformData && (f.eulerOrder = g.userData.transformData.eulerOrder));
                  }), f.transform || (f.transform = new Ee()), "PreRotation" in d && (f.preRotation = d.PreRotation.value), "PostRotation" in d && (f.postRotation = d.PostRotation.value), r[c] = f;
                }
              }
              r[c] && (r[c][h.attr] = h);
            } else if (h.curves.morph !== void 0) {
              if (r[c] === void 0) {
                const u = St.get(l.ID).parents.filter(function(p) {
                  return p.relationship !== void 0;
                })[0].ID, d = St.get(u).parents[0].ID, f = St.get(d).parents[0].ID, g = St.get(f).parents[0].ID, v = We.Objects.Model[g], m = { modelName: v.attrName ? Qe.sanitizeNodeName(v.attrName) : "", morphName: We.Objects.Deformer[u].attrName };
                r[c] = m;
              }
              r[c][h.attr] = h;
            }
          }
        }), n.set(parseInt(i), r));
      }
      return n;
    }
    parseAnimStacks(e) {
      const t = We.Objects.AnimationStack, n = {};
      for (const i in t) {
        const r = St.get(parseInt(i)).children;
        r.length > 1 && console.warn("THREE.FBXLoader: Encountered an animation stack with multiple layers, this is currently not supported. Ignoring subsequent layers.");
        const a = e.get(r[0].ID);
        n[i] = { name: t[i].attrName, layer: a };
      }
      return n;
    }
    addClip(e) {
      let t = [];
      const n = this;
      return e.layer.forEach(function(i) {
        t = t.concat(n.generateTracks(i));
      }), new um(e.name, -1, t);
    }
    generateTracks(e) {
      const t = [];
      let n = new P(), i = new P();
      if (e.transform && e.transform.decompose(n, new Tt(), i), n = n.toArray(), i = i.toArray(), e.T !== void 0 && Object.keys(e.T.curves).length > 0) {
        const r = this.generateVectorTrack(e.modelName, e.T.curves, n, "position");
        r !== void 0 && t.push(r);
      }
      if (e.R !== void 0 && Object.keys(e.R.curves).length > 0) {
        const r = this.generateRotationTrack(e.modelName, e.R.curves, e.preRotation, e.postRotation, e.eulerOrder);
        r !== void 0 && t.push(r);
      }
      if (e.S !== void 0 && Object.keys(e.S.curves).length > 0) {
        const r = this.generateVectorTrack(e.modelName, e.S.curves, i, "scale");
        r !== void 0 && t.push(r);
      }
      if (e.DeformPercent !== void 0) {
        const r = this.generateMorphTrack(e);
        r !== void 0 && t.push(r);
      }
      return t;
    }
    generateVectorTrack(e, t, n, i) {
      const r = this.getTimesForAllAxes(t), a = this.getKeyframeTrackValues(r, t, n);
      return new hr(e + "." + i, r, a);
    }
    generateRotationTrack(e, t, n, i, r) {
      let a, o;
      if (t.x !== void 0 && t.y !== void 0 && t.z !== void 0) {
        const d = this.interpolateRotations(t.x, t.y, t.z, r);
        a = d[0], o = d[1];
      }
      const l = dr(0);
      n !== void 0 && (n = n.map(_e.degToRad), n.push(l), n = new gt().fromArray(n), n = new Tt().setFromEuler(n)), i !== void 0 && (i = i.map(_e.degToRad), i.push(l), i = new gt().fromArray(i), i = new Tt().setFromEuler(i).invert());
      const c = new Tt(), h = new gt(), u = [];
      if (!o || !a)
        return new Ms(e + ".quaternion", [0], [0]);
      for (let d = 0; d < o.length; d += 3)
        h.set(o[d], o[d + 1], o[d + 2], r), c.setFromEuler(h), n !== void 0 && c.premultiply(n), i !== void 0 && c.multiply(i), d > 2 && new Tt().fromArray(u, (d - 3) / 3 * 4).dot(c) < 0 && c.set(-c.x, -c.y, -c.z, -c.w), c.toArray(u, d / 3 * 4);
      return new Ms(e + ".quaternion", a, u);
    }
    generateMorphTrack(e) {
      const t = e.DeformPercent.curves.morph, n = t.values.map(function(r) {
        return r / 100;
      }), i = Wt.getObjectByName(e.modelName).morphTargetDictionary[e.morphName];
      return new ur(e.modelName + ".morphTargetInfluences[" + i + "]", t.times, n);
    }
    getTimesForAllAxes(e) {
      let t = [];
      if (e.x !== void 0 && (t = t.concat(e.x.times)), e.y !== void 0 && (t = t.concat(e.y.times)), e.z !== void 0 && (t = t.concat(e.z.times)), t = t.sort(function(n, i) {
        return n - i;
      }), t.length > 1) {
        let n = 1, i = t[0];
        for (let r = 1; r < t.length; r++) {
          const a = t[r];
          a !== i && (t[n] = a, i = a, n++);
        }
        t = t.slice(0, n);
      }
      return t;
    }
    getKeyframeTrackValues(e, t, n) {
      const i = n, r = [];
      let a = -1, o = -1, l = -1;
      return e.forEach(function(c) {
        if (t.x && (a = t.x.times.indexOf(c)), t.y && (o = t.y.times.indexOf(c)), t.z && (l = t.z.times.indexOf(c)), a !== -1) {
          const h = t.x.values[a];
          r.push(h), i[0] = h;
        } else
          r.push(i[0]);
        if (o !== -1) {
          const h = t.y.values[o];
          r.push(h), i[1] = h;
        } else
          r.push(i[1]);
        if (l !== -1) {
          const h = t.z.values[l];
          r.push(h), i[2] = h;
        } else
          r.push(i[2]);
      }), r;
    }
    interpolateRotations(e, t, n, i) {
      const r = [], a = [];
      r.push(e.times[0]), a.push(_e.degToRad(e.values[0])), a.push(_e.degToRad(t.values[0])), a.push(_e.degToRad(n.values[0]));
      for (let o = 1; o < e.values.length; o++) {
        const l = [e.values[o - 1], t.values[o - 1], n.values[o - 1]];
        if (isNaN(l[0]) || isNaN(l[1]) || isNaN(l[2]))
          continue;
        const c = l.map(_e.degToRad), h = [e.values[o], t.values[o], n.values[o]];
        if (isNaN(h[0]) || isNaN(h[1]) || isNaN(h[2]))
          continue;
        const u = h.map(_e.degToRad), d = [h[0] - l[0], h[1] - l[1], h[2] - l[2]], f = [Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2])];
        if (f[0] >= 180 || f[1] >= 180 || f[2] >= 180) {
          const v = Math.max(...f) / 180, m = new gt(...c, i), p = new gt(...u, i), w = new Tt().setFromEuler(m), y = new Tt().setFromEuler(p);
          w.dot(y) && y.set(-y.x, -y.y, -y.z, -y.w);
          const x = e.times[o - 1], C = e.times[o] - x, A = new Tt(), R = new gt();
          for (let D = 0; D < 1; D += 1 / v)
            A.copy(w.clone().slerp(y.clone(), D)), r.push(x + D * C), R.setFromQuaternion(A, i), a.push(R.x), a.push(R.y), a.push(R.z);
        } else
          r.push(e.times[o]), a.push(_e.degToRad(e.values[o])), a.push(_e.degToRad(t.values[o])), a.push(_e.degToRad(n.values[o]));
      }
      return [r, a];
    }
  };
  var qx = class {
    getPrevNode() {
      return this.nodeStack[this.currentIndent - 2];
    }
    getCurrentNode() {
      return this.nodeStack[this.currentIndent - 1];
    }
    getCurrentProp() {
      return this.currentProp;
    }
    pushStack(e) {
      this.nodeStack.push(e), this.currentIndent += 1;
    }
    popStack() {
      this.nodeStack.pop(), this.currentIndent -= 1;
    }
    setCurrentProp(e, t) {
      this.currentProp = e, this.currentPropName = t;
    }
    parse(e) {
      this.currentIndent = 0, this.allNodes = new td(), this.nodeStack = [], this.currentProp = [], this.currentPropName = "";
      const t = this, n = e.split(/[\r\n]+/);
      return n.forEach(function(i, r) {
        const a = i.match(/^[\s\t]*;/), o = i.match(/^[\s\t]*$/);
        if (a || o)
          return;
        const l = i.match("^\\t{" + t.currentIndent + "}(\\w+):(.*){", ""), c = i.match("^\\t{" + t.currentIndent + "}(\\w+):[\\s\\t\\r\\n](.*)"), h = i.match("^\\t{" + (t.currentIndent - 1) + "}}");
        l ? t.parseNodeBegin(i, l) : c ? t.parseNodeProperty(i, c, n[++r]) : h ? t.popStack() : i.match(/^[^\s\t}]/) && t.parseNodePropertyContinued(i);
      }), this.allNodes;
    }
    parseNodeBegin(e, t) {
      const n = t[1].trim().replace(/^"/, "").replace(/"$/, ""), i = t[2].split(",").map(function(l) {
        return l.trim().replace(/^"/, "").replace(/"$/, "");
      }), r = { name: n }, a = this.parseNodeAttr(i), o = this.getCurrentNode();
      this.currentIndent === 0 ? this.allNodes.add(n, r) : n in o ? (n === "PoseNode" ? o.PoseNode.push(r) : o[n].id !== void 0 && (o[n] = {}, o[n][o[n].id] = o[n]), a.id !== "" && (o[n][a.id] = r)) : typeof a.id == "number" ? (o[n] = {}, o[n][a.id] = r) : n !== "Properties70" && (n === "PoseNode" ? o[n] = [r] : o[n] = r), typeof a.id == "number" && (r.id = a.id), a.name !== "" && (r.attrName = a.name), a.type !== "" && (r.attrType = a.type), this.pushStack(r);
    }
    parseNodeAttr(e) {
      let t = e[0];
      e[0] !== "" && (t = parseInt(e[0]), isNaN(t) && (t = e[0]));
      let n = "", i = "";
      return e.length > 1 && (n = e[1].replace(/^(\w+)::/, ""), i = e[2]), { id: t, name: n, type: i };
    }
    parseNodeProperty(e, t, n) {
      let i = t[1].replace(/^"/, "").replace(/"$/, "").trim(), r = t[2].replace(/^"/, "").replace(/"$/, "").trim();
      i === "Content" && r === "," && (r = n.replace(/"/g, "").replace(/,$/, "").trim());
      const a = this.getCurrentNode();
      if (a.name === "Properties70") {
        this.parseNodeSpecialProperty(e, i, r);
        return;
      }
      if (i === "C") {
        const l = r.split(",").slice(1), c = parseInt(l[0]), h = parseInt(l[1]);
        let u = r.split(",").slice(3);
        u = u.map(function(d) {
          return d.trim().replace(/^"/, "");
        }), i = "connections", r = [c, h], Qx(r, u), a[i] === void 0 && (a[i] = []);
      }
      i === "Node" && (a.id = r), i in a && Array.isArray(a[i]) ? a[i].push(r) : i !== "a" ? a[i] = r : a.a = r, this.setCurrentProp(a, i), i === "a" && r.slice(-1) !== "," && (a.a = Eo(r));
    }
    parseNodePropertyContinued(e) {
      const t = this.getCurrentNode();
      t.a += e, e.slice(-1) !== "," && (t.a = Eo(t.a));
    }
    parseNodeSpecialProperty(e, t, n) {
      const i = n.split('",').map(function(h) {
        return h.trim().replace(/^\"/, "").replace(/\s/, "_");
      }), r = i[0], a = i[1], o = i[2], l = i[3];
      let c = i[4];
      switch (a) {
        case "int":
        case "enum":
        case "bool":
        case "ULongLong":
        case "double":
        case "Number":
        case "FieldOfView":
          c = parseFloat(c);
          break;
        case "Color":
        case "ColorRGB":
        case "Vector3D":
        case "Lcl_Translation":
        case "Lcl_Rotation":
        case "Lcl_Scaling":
          c = Eo(c);
          break;
      }
      this.getPrevNode()[r] = { type: a, type2: o, flag: l, value: c }, this.setCurrentProp(this.getPrevNode(), r);
    }
  };
  var Yx = class {
    parse(e) {
      const t = new Bu(e);
      t.skip(23);
      const n = t.getUint32();
      if (n < 6400)
        throw new Error("THREE.FBXLoader: FBX version not supported, FileVersion: " + n);
      const i = new td();
      for (; !this.endOfContent(t); ) {
        const r = this.parseNode(t, n);
        r !== null && i.add(r.name, r);
      }
      return i;
    }
    endOfContent(e) {
      return e.size() % 16 === 0 ? (e.getOffset() + 160 + 16 & -16) >= e.size() : e.getOffset() + 160 + 16 >= e.size();
    }
    parseNode(e, t) {
      const n = {}, i = t >= 7500 ? e.getUint64() : e.getUint32(), r = t >= 7500 ? e.getUint64() : e.getUint32();
      t >= 7500 ? e.getUint64() : e.getUint32();
      const a = e.getUint8(), o = e.getString(a);
      if (i === 0)
        return null;
      const l = [];
      for (let d = 0; d < r; d++)
        l.push(this.parseProperty(e));
      const c = l.length > 0 ? l[0] : "", h = l.length > 1 ? l[1] : "", u = l.length > 2 ? l[2] : "";
      for (n.singleProperty = r === 1 && e.getOffset() === i; i > e.getOffset(); ) {
        const d = this.parseNode(e, t);
        d !== null && this.parseSubNode(o, n, d);
      }
      return n.propertyList = l, typeof c == "number" && (n.id = c), h !== "" && (n.attrName = h), u !== "" && (n.attrType = u), o !== "" && (n.name = o), n;
    }
    parseSubNode(e, t, n) {
      if (n.singleProperty === true) {
        const i = n.propertyList[0];
        Array.isArray(i) ? (t[n.name] = n, n.a = i) : t[n.name] = i;
      } else if (e === "Connections" && n.name === "C") {
        const i = [];
        n.propertyList.forEach(function(r, a) {
          a !== 0 && i.push(r);
        }), t.connections === void 0 && (t.connections = []), t.connections.push(i);
      } else if (n.name === "Properties70")
        Object.keys(n).forEach(function(r) {
          t[r] = n[r];
        });
      else if (e === "Properties70" && n.name === "P") {
        let i = n.propertyList[0], r = n.propertyList[1];
        const a = n.propertyList[2], o = n.propertyList[3];
        let l;
        i.indexOf("Lcl ") === 0 && (i = i.replace("Lcl ", "Lcl_")), r.indexOf("Lcl ") === 0 && (r = r.replace("Lcl ", "Lcl_")), r === "Color" || r === "ColorRGB" || r === "Vector" || r === "Vector3D" || r.indexOf("Lcl_") === 0 ? l = [n.propertyList[4], n.propertyList[5], n.propertyList[6]] : l = n.propertyList[4], t[i] = { type: r, type2: a, flag: o, value: l };
      } else
        t[n.name] === void 0 ? typeof n.id == "number" ? (t[n.name] = {}, t[n.name][n.id] = n) : t[n.name] = n : n.name === "PoseNode" ? (Array.isArray(t[n.name]) || (t[n.name] = [t[n.name]]), t[n.name].push(n)) : t[n.name][n.id] === void 0 && (t[n.name][n.id] = n);
    }
    parseProperty(e) {
      const t = e.getString(1);
      let n;
      switch (t) {
        case "C":
          return e.getBoolean();
        case "D":
          return e.getFloat64();
        case "F":
          return e.getFloat32();
        case "I":
          return e.getInt32();
        case "L":
          return e.getInt64();
        case "R":
          return n = e.getUint32(), e.getArrayBuffer(n);
        case "S":
          return n = e.getUint32(), e.getString(n);
        case "Y":
          return e.getInt16();
        case "b":
        case "c":
        case "d":
        case "f":
        case "i":
        case "l":
          const i = e.getUint32(), r = e.getUint32(), a = e.getUint32();
          if (r === 0)
            switch (t) {
              case "b":
              case "c":
                return e.getBooleanArray(i);
              case "d":
                return e.getFloat64Array(i);
              case "f":
                return e.getFloat32Array(i);
              case "i":
                return e.getInt32Array(i);
              case "l":
                return e.getInt64Array(i);
            }
          const o = Ix(new Uint8Array(e.getArrayBuffer(a))), l = new Bu(o.buffer);
          switch (t) {
            case "b":
            case "c":
              return l.getBooleanArray(i);
            case "d":
              return l.getFloat64Array(i);
            case "f":
              return l.getFloat32Array(i);
            case "i":
              return l.getInt32Array(i);
            case "l":
              return l.getInt64Array(i);
          }
          break;
        default:
          throw new Error("THREE.FBXLoader: Unknown property type " + t);
      }
    }
  };
  var Bu = class {
    constructor(e, t) {
      this.dv = new DataView(e), this.offset = 0, this.littleEndian = t !== void 0 ? t : true, this._textDecoder = new TextDecoder();
    }
    getOffset() {
      return this.offset;
    }
    size() {
      return this.dv.buffer.byteLength;
    }
    skip(e) {
      this.offset += e;
    }
    getBoolean() {
      return (this.getUint8() & 1) === 1;
    }
    getBooleanArray(e) {
      const t = [];
      for (let n = 0; n < e; n++)
        t.push(this.getBoolean());
      return t;
    }
    getUint8() {
      const e = this.dv.getUint8(this.offset);
      return this.offset += 1, e;
    }
    getInt16() {
      const e = this.dv.getInt16(this.offset, this.littleEndian);
      return this.offset += 2, e;
    }
    getInt32() {
      const e = this.dv.getInt32(this.offset, this.littleEndian);
      return this.offset += 4, e;
    }
    getInt32Array(e) {
      const t = [];
      for (let n = 0; n < e; n++)
        t.push(this.getInt32());
      return t;
    }
    getUint32() {
      const e = this.dv.getUint32(this.offset, this.littleEndian);
      return this.offset += 4, e;
    }
    getInt64() {
      let e, t;
      return this.littleEndian ? (e = this.getUint32(), t = this.getUint32()) : (t = this.getUint32(), e = this.getUint32()), t & 2147483648 ? (t = ~t & 4294967295, e = ~e & 4294967295, e === 4294967295 && (t = t + 1 & 4294967295), e = e + 1 & 4294967295, -(t * 4294967296 + e)) : t * 4294967296 + e;
    }
    getInt64Array(e) {
      const t = [];
      for (let n = 0; n < e; n++)
        t.push(this.getInt64());
      return t;
    }
    getUint64() {
      let e, t;
      return this.littleEndian ? (e = this.getUint32(), t = this.getUint32()) : (t = this.getUint32(), e = this.getUint32()), t * 4294967296 + e;
    }
    getFloat32() {
      const e = this.dv.getFloat32(this.offset, this.littleEndian);
      return this.offset += 4, e;
    }
    getFloat32Array(e) {
      const t = [];
      for (let n = 0; n < e; n++)
        t.push(this.getFloat32());
      return t;
    }
    getFloat64() {
      const e = this.dv.getFloat64(this.offset, this.littleEndian);
      return this.offset += 8, e;
    }
    getFloat64Array(e) {
      const t = [];
      for (let n = 0; n < e; n++)
        t.push(this.getFloat64());
      return t;
    }
    getArrayBuffer(e) {
      const t = this.dv.buffer.slice(this.offset, this.offset + e);
      return this.offset += e, t;
    }
    getString(e) {
      const t = this.offset;
      let n = new Uint8Array(this.dv.buffer, t, e);
      this.skip(e);
      const i = n.indexOf(0);
      return i >= 0 && (n = new Uint8Array(this.dv.buffer, t, i)), this._textDecoder.decode(n);
    }
  };
  var td = class {
    add(e, t) {
      this[e] = t;
    }
  };
  function Zx(s) {
    const e = "Kaydara FBX Binary  \0";
    return s.byteLength >= e.length && e === id(s, 0, e.length);
  }
  function jx(s) {
    const e = ["K", "a", "y", "d", "a", "r", "a", "\\", "F", "B", "X", "\\", "B", "i", "n", "a", "r", "y", "\\", "\\"];
    let t = 0;
    function n(i) {
      const r = s[i - 1];
      return s = s.slice(t + i), t++, r;
    }
    for (let i = 0; i < e.length; ++i)
      if (n(1) === e[i])
        return false;
    return true;
  }
  function zu(s) {
    const e = /FBXVersion: (\d+)/, t = s.match(e);
    if (t)
      return parseInt(t[1]);
    throw new Error("THREE.FBXLoader: Cannot find the version number for the file given.");
  }
  function $x(s) {
    return s / 46186158e3;
  }
  var Kx = [];
  function ra(s, e, t, n) {
    let i;
    switch (n.mappingType) {
      case "ByPolygonVertex":
        i = s;
        break;
      case "ByPolygon":
        i = e;
        break;
      case "ByVertice":
        i = t;
        break;
      case "AllSame":
        i = n.indices[0];
        break;
      default:
        console.warn("THREE.FBXLoader: unknown attribute mapping type " + n.mappingType);
    }
    n.referenceType === "IndexToDirect" && (i = n.indices[i]);
    const r = i * n.dataSize, a = r + n.dataSize;
    return Jx(Kx, n.buffer, r, a);
  }
  var wo = new gt();
  var Qi = new P();
  function nd(s) {
    const e = new Ee(), t = new Ee(), n = new Ee(), i = new Ee(), r = new Ee(), a = new Ee(), o = new Ee(), l = new Ee(), c = new Ee(), h = new Ee(), u = new Ee(), d = new Ee(), f = s.inheritType ? s.inheritType : 0;
    s.translation && e.setPosition(Qi.fromArray(s.translation));
    const g = dr(0);
    if (s.preRotation) {
      const E = s.preRotation.map(_e.degToRad);
      E.push(g), t.makeRotationFromEuler(wo.fromArray(E));
    }
    if (s.rotation) {
      const E = s.rotation.map(_e.degToRad);
      E.push(s.eulerOrder || g), n.makeRotationFromEuler(wo.fromArray(E));
    }
    if (s.postRotation) {
      const E = s.postRotation.map(_e.degToRad);
      E.push(g), i.makeRotationFromEuler(wo.fromArray(E)), i.invert();
    }
    s.scale && r.scale(Qi.fromArray(s.scale)), s.scalingOffset && o.setPosition(Qi.fromArray(s.scalingOffset)), s.scalingPivot && a.setPosition(Qi.fromArray(s.scalingPivot)), s.rotationOffset && l.setPosition(Qi.fromArray(s.rotationOffset)), s.rotationPivot && c.setPosition(Qi.fromArray(s.rotationPivot)), s.parentMatrixWorld && (u.copy(s.parentMatrix), h.copy(s.parentMatrixWorld));
    const v = t.clone().multiply(n).multiply(i), m = new Ee();
    m.extractRotation(h);
    const p = new Ee();
    p.copyPosition(h);
    const w = p.clone().invert().multiply(h), y = m.clone().invert().multiply(w), x = r, C = new Ee();
    if (f === 0)
      C.copy(m).multiply(v).multiply(y).multiply(x);
    else if (f === 1)
      C.copy(m).multiply(y).multiply(v).multiply(x);
    else {
      const L = new Ee().scale(new P().setFromMatrixScale(u)).clone().invert(), O = y.clone().multiply(L);
      C.copy(m).multiply(v).multiply(O).multiply(x);
    }
    const A = c.clone().invert(), R = a.clone().invert();
    let D = e.clone().multiply(l).multiply(c).multiply(t).multiply(n).multiply(i).multiply(A).multiply(o).multiply(a).multiply(r).multiply(R);
    const M = new Ee().copyPosition(D), S = h.clone().multiply(M);
    return d.copyPosition(S), D = d.clone().multiply(C), D.premultiply(h.invert()), D;
  }
  function dr(s) {
    s = s || 0;
    const e = ["ZYX", "YZX", "XZY", "ZXY", "YXZ", "XYZ"];
    return s === 6 ? (console.warn("THREE.FBXLoader: unsupported Euler Order: Spherical XYZ. Animations and rotations may be incorrect."), e[0]) : e[s];
  }
  function Eo(s) {
    return s.split(",").map(function(t) {
      return parseFloat(t);
    });
  }
  function id(s, e, t) {
    return e === void 0 && (e = 0), t === void 0 && (t = s.byteLength), new TextDecoder().decode(new Uint8Array(s, e, t));
  }
  function Qx(s, e) {
    for (let t = 0, n = s.length, i = e.length; t < i; t++, n++)
      s[n] = e[t];
  }
  function Jx(s, e, t, n) {
    for (let i = t, r = 0; i < n; i++, r++)
      s[r] = e[i];
    return s;
  }

  // projects/bus-fever/src/theme/ClayBusTheme.ts
  var busClayColors = [7510979, 9418891, 13603248, 11310269, 14251624, 14794595, 13999458, 7585219, 10977638, 7182722, 7175592];
  function applyClayPaint(material, colorIndex, afterCompile) {
    const hex = busClayColors[colorIndex] ?? busClayColors[0];
    material.roughness = 0.88;
    material.metalness = 0;
    material.color?.setHex(16777215);
    material.emissive?.setHex(hex);
    material.emissiveIntensity = 0.08;
    const existing = material.userData.clayPaint;
    if (existing && typeof existing.value?.setHex === "function") {
      existing.value.setHex(hex);
      return;
    }
    const uniform = { value: new Te(hex) };
    material.userData.clayPaint = uniform;
    const previous = material.onBeforeCompile.bind(material), key = material.customProgramCacheKey.bind(material);
    material.onBeforeCompile = (shader, renderer) => {
      previous(shader, renderer);
      shader.uniforms.clayPaint = uniform;
      shader.fragmentShader = "uniform vec3 clayPaint;\n" + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
   float clayMax=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
   float clayMin=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
   float clayMask=smoothstep(.12,.32,(clayMax-clayMin)/max(.001,clayMax));
   vec3 claySurface=clayPaint*clamp(clayMax*.8+.25,.25,1.12);
   diffuseColor.rgb=mix(diffuseColor.rgb,claySurface,clayMask);`);
      afterCompile?.();
    };
    material.customProgramCacheKey = () => key() + ":clay-bus-v1";
    material.roughness = 0.88;
    material.metalness = 0;
    material.color?.setHex(16777215);
    material.emissive?.setHex(hex);
    material.emissiveIntensity = 0.08;
  }
  function refreshClayPaint(material, colorIndex) {
    if (material.userData.clayPaint)
      applyClayPaint(material, colorIndex);
  }

  // projects/bus-fever/src/content/PassengerContent.ts
  function object(value, label) {
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw Error(label + " must be an object.");
    return value;
  }
  function number(value, label, minimum = -Infinity) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < minimum)
      throw Error(label + " must be finite and at least " + minimum + ".");
    return value;
  }
  function integer(value, label, minimum = 0) {
    const result = number(value, label, minimum);
    if (!Number.isInteger(result))
      throw Error(label + " must be an integer.");
    return result;
  }
  function colors(value, label) {
    if (!Array.isArray(value))
      throw Error(label + " must be an array.");
    value.forEach((color) => integer(color, label + " color"));
  }
  function validatePassengerLevel(value) {
    const level = object(value, "Level");
    if (typeof level.id !== "string" && typeof level.id !== "number")
      throw Error("Level needs a stable id.");
    for (const key of ["conveyorCapacity", "queueCapacity", "spotCount"])
      integer(level[key], key, 1);
    for (const key of ["conveyorSpeed", "longPressMultiplier"])
      number(level[key], key, 1e-3);
    number(level.boardingDepartureDelay, "boardingDepartureDelay", 0);
    for (const key of ["exitStart", "exitEnd"])
      if (number(level[key], key, 0) > 1)
        throw Error(key + " must be at most one.");
    if (!Array.isArray(level.entryPercents) || !level.entryPercents.length)
      throw Error("At least one belt entry is required.");
    for (const entry of level.entryPercents)
      if (number(entry, "Belt entry", 0) >= 1)
        throw Error("Belt entry must be below one.");
    colors(level.passengerSequence, "passengerSequence");
    if (level.passengerQueues !== void 0) {
      if (!Array.isArray(level.passengerQueues) || !level.passengerQueues.length)
        throw Error("Passenger queues must be nonempty.");
      level.passengerQueues.forEach((queue, index) => colors(queue, "queue " + index));
      if (level.passengerQueues.length !== level.entryPercents.length)
        throw Error("Every queue needs a matching belt entry.");
    }
    if (!Array.isArray(level.vehicles) || !level.vehicles.length)
      throw Error("At least one vehicle is required.");
    const ids = /* @__PURE__ */ new Set();
    for (const entry of level.vehicles) {
      const vehicle = object(entry, "Vehicle"), id3 = integer(vehicle.id, "Vehicle id");
      if (ids.has(id3))
        throw Error("Duplicate vehicle id.");
      ids.add(id3);
      integer(vehicle.seats, "Vehicle seats", 1);
      integer(vehicle.colorIndex, "Vehicle color");
      for (const key of ["x", "z", "yaw"])
        number(vehicle[key], "Vehicle " + key);
    }
    const motion = object(level.vehicleMotion, "vehicleMotion");
    number(motion.spotYaw, "spotYaw");
    if (level.beltRules !== void 0) {
      const rules = object(level.beltRules, "beltRules"), capacity = integer(rules.capacity, "Authored belt capacity", 1);
      if (capacity > 38)
        throw Error("Choose at most 38 belt groups.");
      const queues = level.passengerQueues ?? [level.passengerSequence];
      const total = queues.reduce((sum, queue) => sum + queue.length, 0);
      if (capacity > total)
        throw Error("Belt groups cannot exceed the number of passenger groups.");
    }
    if (motion.spotApproachOffsetZ !== void 0)
      number(motion.spotApproachOffsetZ, "spotApproachOffsetZ");
    if (level.conveyorPathLength !== void 0)
      number(level.conveyorPathLength, "conveyorPathLength", 1e-4);
    if (level.passengerQueue !== void 0) {
      const queue = object(level.passengerQueue, "passengerQueue");
      if (queue.spacing !== void 0)
        number(queue.spacing, "Queue spacing", 1e-3);
    }
    if (level.passengerEntryMotion !== void 0) {
      const entry = object(level.passengerEntryMotion, "passengerEntryMotion");
      for (const key of ["passengerSpeed", "initialFillCatchUpDuration"])
        if (entry[key] !== void 0)
          number(entry[key], key, 0);
    }
    return structuredClone(value);
  }
  function validatePassengerContent(value) {
    const content = object(value, "Content");
    if (content.version !== 1 || !Array.isArray(content.levels) || !content.levels.length)
      throw Error("Unsupported or empty passenger content.");
    const levels = content.levels.map(validatePassengerLevel), ids = /* @__PURE__ */ new Set();
    for (const level of levels) {
      if (ids.has(level.id))
        throw Error("Duplicate level id.");
      ids.add(level.id);
    }
    if (typeof content.selected !== "string" && typeof content.selected !== "number" || !ids.has(content.selected))
      throw Error("Selected level is missing.");
    return { version: 1, selected: content.selected, levels };
  }
  async function loadPassengerContent(url = "./content/levels.json", fetcher = fetch) {
    const response = await fetcher(url);
    if (!response.ok)
      throw Error("Passenger content failed to load: " + response.status);
    const content = validatePassengerContent(await response.json());
    return content.levels.find((level) => level.id === content.selected);
  }

  // projects/bus-fever/src/content/PassengerRepository.ts
  var BUS_DESIGNS_KEY = "new01.bus.designs.v1";
  var PassengerRepository = class {
    storage;
    constructor(storage) {
      this.storage = storage;
    }
    read() {
      const text = this.storage.getItem(BUS_DESIGNS_KEY);
      if (!text)
        return { version: 1, selected: null, designs: [] };
      const value = JSON.parse(text);
      if (value.version !== 1 || !Array.isArray(value.designs) || value.selected !== null && typeof value.selected !== "string")
        throw Error("Saved bus designs are invalid.");
      const designs = value.designs.map(validatePassengerLevel), ids = /* @__PURE__ */ new Set();
      for (const level of designs) {
        if (typeof level.id !== "string" || !level.id.startsWith("custom-bus-") || ids.has(level.id))
          throw Error("Saved design id is invalid.");
        ids.add(level.id);
      }
      if (value.selected && !ids.has(value.selected))
        throw Error("Selected bus design is missing.");
      return { version: 1, selected: value.selected ?? null, designs };
    }
    saveAndSelect(level) {
      const valid = validatePassengerLevel(level);
      if (typeof valid.id !== "string" || !valid.id.startsWith("custom-bus-"))
        throw Error("Only custom designs may be saved.");
      const document2 = this.read(), index = document2.designs.findIndex((item) => item.id === valid.id);
      if (index < 0)
        document2.designs.push(valid);
      else
        document2.designs[index] = valid;
      document2.selected = valid.id;
      this.storage.setItem(BUS_DESIGNS_KEY, JSON.stringify(document2));
    }
    select(id3) {
      const document2 = this.read();
      if (id3 && !document2.designs.some((level) => level.id === id3))
        throw Error("Saved board does not exist.");
      document2.selected = id3;
      this.storage.setItem(BUS_DESIGNS_KEY, JSON.stringify(document2));
    }
    remove(id3) {
      const document2 = this.read();
      document2.designs = document2.designs.filter((level) => level.id !== id3);
      if (document2.selected === id3)
        document2.selected = null;
      this.storage.setItem(BUS_DESIGNS_KEY, JSON.stringify(document2));
    }
    selected() {
      const document2 = this.read();
      return document2.designs.find((level) => level.id === document2.selected) ?? null;
    }
  };
  async function loadPassengerProject() {
    const builtIn = await loadPassengerContent();
    return new PassengerRepository(localStorage).selected() ?? builtIn;
  }

  // projects/bus-fever/src/model/PassengerQueueGame.ts
  var clamp01 = (value) => Math.max(0, Math.min(1, value));
  var wrap = (value) => (value % 1 + 1) % 1;
  var PassengerQueueGame = class {
    level;
    geometry;
    tuning;
    listeners = /* @__PURE__ */ new Set();
    resetVersion = 0;
    time = 0;
    status = "playing";
    speedMultiplier = 1;
    boardingEventId = 0;
    boardingEvents = [];
    nextPassengerId = 1;
    initialFillActive = true;
    initialFilledSlotIndices = /* @__PURE__ */ new Set();
    failureConditionStartedAt = null;
    conveyorPathLength = 1;
    conveyorCapacity;
    queueCapacities;
    entryPercents;
    exitStart;
    exitEnd;
    queueSpacing = 0.4;
    queueAvailableLengths = [];
    queues = [];
    sourceQueues = [];
    vehicles = [];
    spots = [];
    slots = [];
    collisionContext;
    lastEvent = { type: "reset" };
    constructor(level, geometry, tuning) {
      this.level = level;
      this.geometry = geometry;
      this.tuning = tuning;
      this.reset();
    }
    sequences() {
      return this.level.passengerQueues ?? [this.level.passengerSequence];
    }
    emptySlots() {
      return Array.from({ length: this.conveyorCapacity }, (_, index) => ({ index, progress: wrap(index / this.conveyorCapacity), previousProgress: wrap(index / this.conveyorCapacity), colorIndex: null, entryIndex: null, entryMotion: null }));
    }
    reset() {
      this.resetVersion++;
      this.time = 0;
      this.status = "playing";
      this.speedMultiplier = 1;
      this.boardingEventId = 0;
      this.boardingEvents = [];
      this.nextPassengerId = 1;
      this.initialFillActive = true;
      this.initialFilledSlotIndices = /* @__PURE__ */ new Set();
      this.failureConditionStartedAt = null;
      this.conveyorPathLength = Math.max(1e-4, this.level.conveyorPathLength ?? 1);
      const sequences = this.sequences();
      this.conveyorCapacity = Math.max(1, Math.floor(this.conveyorCapacity ?? this.level.conveyorCapacity));
      this.queueCapacities = sequences.map((_, index) => Math.max(0, Math.floor(this.queueCapacities?.[index] ?? this.level.queueCapacity)));
      this.entryPercents = [...this.entryPercents ?? this.level.entryPercents];
      this.exitStart = this.exitStart ?? this.level.exitStart;
      this.exitEnd = this.exitEnd ?? this.level.exitEnd;
      this.queueSpacing = this.level.passengerQueue?.spacing ?? 0.4;
      this.queueAvailableLengths = sequences.map((_, index) => Math.max(0, (this.queueCapacities[index] - 1) * this.queueSpacing));
      this.queues = sequences.map((colors2, index) => this.createQueueItems(colors2.slice(0, this.queueCapacities[index]), index));
      this.sourceQueues = sequences.map((colors2, index) => colors2.slice(this.queueCapacities[index]));
      this.vehicles = this.level.vehicles.map((vehicle) => ({ ...vehicle, state: "parked", spotIndex: null, boardedGroups: 0, motion: 0, motionData: null, collision: null, hit: null }));
      this.spots = Array.from({ length: this.tuning().parkingSpots.count ?? this.level.spotCount }, (_, index) => ({ index, vehicleId: null }));
      this.slots = this.emptySlots();
      this.collisionContext = this.geometry.collision(this.level);
      this.lastEvent = { type: "reset" };
      this.emit();
    }
    initializeQueues(counts = [], spacing = this.queueSpacing, lengths = [], pathLength = this.conveyorPathLength, configuration = {}) {
      if (this.time > 0 || this.slots.some((slot) => slot.colorIndex !== null) || this.vehicles.some((vehicle) => vehicle.boardedGroups > 0))
        throw Error("Reset the board before reinitializing its passenger queues.");
      const sequences = this.sequences(), capacity = Math.max(1, Math.floor(this.level.beltRules?.capacity ?? configuration.capacity ?? this.conveyorCapacity)), changed = capacity !== this.conveyorCapacity;
      this.conveyorCapacity = capacity;
      this.entryPercents = [...configuration.entryPercents ?? this.entryPercents];
      this.exitStart = configuration.exitStart ?? this.exitStart;
      this.exitEnd = configuration.exitEnd ?? this.exitEnd;
      this.queueSpacing = Math.max(0.01, spacing ?? this.level.passengerQueue?.spacing ?? 0.4);
      this.conveyorPathLength = Math.max(1e-4, pathLength ?? this.conveyorPathLength ?? 1);
      this.queueAvailableLengths = sequences.map((_, index) => Math.max(0, lengths[index] ?? (this.level.queueCapacity - 1) * this.queueSpacing));
      this.queueCapacities = sequences.map((_, index) => {
        const limit = configuration.queueCapacities?.[index] ?? this.level.queueCapacity;
        return Math.max(0, Math.min(Math.floor(limit), Math.floor(counts[index] ?? limit)));
      });
      this.queues = sequences.map((colors2, index) => this.createQueueItems(colors2.slice(0, Math.max(0, Math.min(this.queueCapacities[index], Math.floor(counts[index] ?? this.queueCapacities[index])))), index));
      this.sourceQueues = sequences.map((colors2, index) => colors2.slice(this.queues[index]?.length ?? 0));
      if (changed || configuration.resetSlots) {
        this.initialFillActive = true;
        this.initialFilledSlotIndices.clear();
        this.slots = this.emptySlots();
      }
      this.failureConditionStartedAt = null;
      this.lastEvent = { type: "queues-initialized" };
      this.emit();
    }
    subscribe(listener) {
      this.listeners.add(listener);
      listener(this.snapshot());
      return () => this.listeners.delete(listener);
    }
    emit() {
      const state = this.snapshot();
      for (const listener of this.listeners)
        listener(state);
    }
    snapshot() {
      return {
        time: this.time,
        resetVersion: this.resetVersion,
        status: this.status,
        speedMultiplier: this.speedMultiplier,
        initialFillActive: this.initialFillActive,
        sourceRemaining: this.sourceQueues.reduce((sum, queue) => sum + queue.length, 0),
        queues: this.queues.map((queue) => queue.map((passenger) => passenger.colorIndex)),
        queueItems: this.queues.map((queue) => queue.map((passenger) => ({ ...passenger }))),
        queueRemaining: this.queues.map((queue) => queue.length),
        vehicles: this.vehicles.map((vehicle) => ({ ...vehicle, motionData: vehicle.motionData ? { ...vehicle.motionData } : null, collision: vehicle.collision ? { ...vehicle.collision } : null, hit: vehicle.hit ? { ...vehicle.hit } : null })),
        spots: this.spots.map((spot) => ({ ...spot })),
        slots: this.slots.map((slot) => ({ ...slot, entryMotion: slot.entryMotion ? { ...slot.entryMotion } : null })),
        boardingEvents: this.boardingEvents.map((event) => ({ ...event })),
        lastEvent: { ...this.lastEvent },
        remainingGroups: this.getRemainingGroups(),
        remainingByColor: this.getRemainingByColor()
      };
    }
    setSpeedMultiplier(requested) {
      const multiplier = requested >= this.level.longPressMultiplier ? this.level.longPressMultiplier : 1;
      if (multiplier !== this.speedMultiplier) {
        this.speedMultiplier = multiplier;
        this.lastEvent = { type: "speed", multiplier };
        this.emit();
      }
    }
    getVehicle(id3) {
      return this.vehicles.find((vehicle) => vehicle.id === id3);
    }
    canMoveToStation(vehicle) {
      return !!vehicle && vehicle.state === "parked";
    }
    isVehicleBlocking(vehicle) {
      return !!vehicle && (vehicle.state === "parked" || vehicle.state === "colliding");
    }
    getBlockers(id3) {
      return this.canMoveToStation(this.getVehicle(id3)) ? this.collisionContext.getCollisionCandidates(this, id3).map((candidate) => candidate.type === "vehicle" ? candidate.id : `container:${candidate.id}:${candidate.role}`) : [];
    }
    clickVehicle(id3) {
      if (this.status !== "playing")
        return { ok: false, reason: "finished" };
      const vehicle = this.getVehicle(id3);
      if (!this.canMoveToStation(vehicle))
        return { ok: false, reason: "unavailable" };
      const spot = this.spots.find((candidate) => candidate.vehicleId === null);
      if (!spot) {
        this.lastEvent = { type: "spots-full", vehicleId: id3 };
        this.checkEndState();
        this.emit();
        return { ok: false, reason: "spots-full" };
      }
      if (!this.collisionContext.canVehicleDriveOut(this, id3)) {
        const candidates = this.collisionContext.getCollisionCandidates(this, id3), blockers = candidates.map((candidate) => candidate.type === "vehicle" ? candidate.id : `container:${candidate.id}:${candidate.role}`), contact = this.geometry.contact(this.level, vehicle, candidates);
        if (!contact) {
          this.lastEvent = { type: "blocked", vehicleId: id3, blockers, targetId: null };
          this.emit();
          return { ok: false, reason: "blocked", blockers };
        }
        const target = contact.candidate.vehicle ?? null;
        vehicle.state = "colliding";
        vehicle.motion = 0;
        vehicle.collision = { ...this.geometry.collisionTiming(contact.distance), targetType: contact.candidate.type, targetId: target?.id ?? null, targetContainerId: contact.candidate.type === "container" ? contact.candidate.id : null, targetContainerRole: contact.candidate.role ?? null, contactPosition: { ...contact.position }, elapsed: 0, offset: 0, contactTriggered: false, hitDirection: target ? this.geometry.hitDirection(vehicle, target) : null };
        this.lastEvent = { type: "blocked", vehicleId: id3, blockers, targetId: target?.id ?? null, targetContainerId: contact.candidate.type === "container" ? contact.candidate.id : null };
        this.emit();
        return { ok: false, reason: "blocked", blockers };
      }
      spot.vehicleId = id3;
      vehicle.state = "moving-to-spot";
      vehicle.spotIndex = spot.index;
      vehicle.motion = 0;
      vehicle.motionData = this.geometry.arrival(vehicle, this.getSpotPosition(spot.index));
      this.lastEvent = { type: "vehicle-dispatched", vehicleId: id3, spotIndex: spot.index };
      this.emit();
      return { ok: true, spotIndex: spot.index };
    }
    update(delta) {
      if (this.status !== "playing")
        return;
      const elapsed = Math.max(0, Math.min(delta, 0.1));
      this.time += elapsed;
      let changed = false;
      for (const vehicle of this.vehicles)
        if (vehicle.hit && this.time - vehicle.hit.startedAt >= 0.5)
          vehicle.hit = null;
      for (const vehicle of this.vehicles) {
        if (vehicle.state === "moving-to-spot") {
          const motion = vehicle.motionData;
          vehicle.motion = clamp01(vehicle.motion + elapsed / motion.duration);
          if (vehicle.motion >= 1) {
            vehicle.state = "at-spot";
            vehicle.motion = 0;
            vehicle.motionData = null;
            this.lastEvent = { type: "vehicle-arrived", vehicleId: vehicle.id, spotIndex: vehicle.spotIndex };
            changed = true;
          }
        } else if (vehicle.state === "colliding") {
          const collision = vehicle.collision;
          collision.elapsed += elapsed;
          const pauseAt = collision.forwardDuration, returnAt = pauseAt + collision.delay, endAt = returnAt + collision.backwardDuration;
          if (collision.elapsed < pauseAt)
            collision.offset = collision.distance * this.geometry.curve(collision.forwardCurve, clamp01(collision.elapsed / collision.forwardDuration));
          else if (collision.elapsed < returnAt)
            collision.offset = collision.distance;
          else
            collision.offset = collision.distance * (1 - this.geometry.curve(collision.backwardCurve, clamp01((collision.elapsed - returnAt) / collision.backwardDuration)));
          vehicle.motion = collision.distance > 0 ? collision.offset / collision.distance : 0;
          if (!collision.contactTriggered && collision.elapsed >= pauseAt) {
            collision.contactTriggered = true;
            const target = this.getVehicle(collision.targetId);
            if (target)
              target.hit = { startedAt: this.time, ...collision.hitDirection };
            this.lastEvent = { type: "vehicle-collision-contact", vehicleId: vehicle.id, targetId: collision.targetId, targetContainerId: collision.targetContainerId };
            changed = true;
          }
          if (collision.elapsed >= endAt) {
            vehicle.state = "parked";
            vehicle.motion = 0;
            vehicle.collision = null;
            this.lastEvent = { type: "vehicle-collision-finished", vehicleId: vehicle.id };
            changed = true;
          }
        } else if (vehicle.state === "boarding-final") {
          const delay = this.tuning().vehicleDeparturePath?.fullLoadDelay ?? this.level.boardingDepartureDelay;
          vehicle.motion = delay <= 0 ? 1 : clamp01(vehicle.motion + elapsed / delay);
          if (vehicle.motion >= 1) {
            const spot = this.spots[vehicle.spotIndex];
            if (spot?.vehicleId === vehicle.id)
              spot.vehicleId = null;
            vehicle.state = "departing";
            vehicle.motion = 0;
            vehicle.motionData = this.geometry.departure(this.getSpotPosition(vehicle.spotIndex));
            this.lastEvent = { type: "vehicle-full", vehicleId: vehicle.id };
            changed = true;
          }
        } else if (vehicle.state === "departing") {
          const motion = vehicle.motionData;
          vehicle.motion = clamp01(vehicle.motion + elapsed / (motion.backwardDuration + motion.forwardDuration));
          if (vehicle.motion >= 1) {
            vehicle.state = "done";
            vehicle.motion = 0;
            vehicle.motionData = null;
            this.lastEvent = { type: "vehicle-finished", vehicleId: vehicle.id };
            changed = true;
          }
        }
      }
      this.updateQueues(elapsed);
      const entrySpeed = this.level.passengerEntryMotion?.passengerSpeed ?? this.level.conveyorSpeed, speed = this.initialFillActive ? entrySpeed : this.level.conveyorSpeed, advance = elapsed * speed / this.conveyorPathLength * this.speedMultiplier;
      let rewind = 0, waiting = null, stopProgress = 0;
      for (const slot of this.slots) {
        slot.previousProgress = slot.progress;
        slot.progress = wrap(slot.progress + advance);
        if (slot.colorIndex !== null)
          continue;
        const entry = this.getFirstPassedEntry(slot.previousProgress, slot.progress);
        if (!entry)
          continue;
        const passenger = this.dequeuePassenger(entry.index, true);
        if (passenger === null) {
          if (this.initialFillActive) {
            const stop = wrap(entry.percent - 1e-4), overshoot = wrap(slot.progress - stop);
            if (overshoot > rewind) {
              rewind = overshoot;
              waiting = slot;
              stopProgress = stop;
            }
          }
          continue;
        }
        slot.colorIndex = passenger.colorIndex;
        slot.entryIndex = entry.index;
        slot.entryMotion = this.createEntryMotion(entry.index, passenger);
        if (this.initialFillActive)
          this.initialFilledSlotIndices.add(slot.index);
        this.lastEvent = { type: "group-entered-belt", colorIndex: passenger.colorIndex, entryIndex: entry.index };
        changed = true;
      }
      if (this.initialFillActive && rewind > 0) {
        for (const slot of this.slots) {
          slot.progress = wrap(slot.progress - rewind);
          slot.previousProgress = wrap(slot.previousProgress - rewind);
        }
        if (waiting)
          waiting.progress = stopProgress;
      }
      if (this.initialFillActive && this.initialFilledSlotIndices.size >= this.conveyorCapacity && !this.hasEnteringSlots())
        this.initialFillActive = false;
      for (const slot of this.slots) {
        if (slot.colorIndex === null || !this.inExitRange(slot.progress))
          continue;
        const vehicle = this.findBoardableVehicle(slot.colorIndex);
        if (!vehicle)
          continue;
        const color = slot.colorIndex;
        this.boardingEvents.push({ id: ++this.boardingEventId, vehicleId: vehicle.id, spotIndex: vehicle.spotIndex, colorIndex: color, slotIndex: slot.index, progress: slot.progress, startedAt: this.time });
        if (this.boardingEvents.length > 24)
          this.boardingEvents.shift();
        slot.colorIndex = null;
        slot.entryIndex = null;
        slot.entryMotion = null;
        vehicle.boardedGroups++;
        this.lastEvent = { type: "group-boarded", vehicleId: vehicle.id, colorIndex: color, boardedGroups: vehicle.boardedGroups };
        changed = true;
        if (vehicle.boardedGroups >= vehicle.seats) {
          vehicle.state = "boarding-final";
          vehicle.motion = 0;
          this.lastEvent = { type: "vehicle-boarding-final", vehicleId: vehicle.id };
        }
      }
      const previous = this.status;
      this.checkEndState();
      if (changed || this.status !== previous)
        this.emit();
    }
    crossedPoint(previous, current, point2) {
      return previous <= current ? point2 > previous && point2 <= current : point2 > previous || point2 <= current;
    }
    getFirstPassedEntry(previous, current) {
      let first = null;
      this.entryPercents.forEach((percent, index) => {
        if (!this.crossedPoint(previous, current, percent))
          return;
        const distance = wrap(percent - previous);
        if (!first || distance < first.distance)
          first = { index, percent, distance };
      });
      return first;
    }
    hasEnteringSlots() {
      const duration = Math.max(0.1, this.level.passengerEntryMotion?.initialFillCatchUpDuration ?? 0.2);
      return this.slots.some((slot) => slot.entryMotion !== null && this.time - slot.entryMotion.startedAt < duration);
    }
    getSpotPosition(index) {
      const tuning = this.tuning(), spots = tuning.parkingSpots, yaw = tuning.facing.parkingSpotYawDegrees ?? this.level.vehicleMotion.spotYaw;
      const boardYaw = yaw - (tuning.vehicleArea.rotationDegrees || 0), distance = tuning.vehicleDeparturePath?.backDistance ?? this.level.vehicleMotion.spotApproachOffsetZ;
      const visual = { x: spots.startX + spots.spacing * index, z: spots.z }, angle = yaw * Math.PI / 180, direction = this.level.vehicleMotion.spotApproachDirection === "screen-down" ? { x: 0, z: 1 } : { x: -Math.sin(angle), z: -Math.cos(angle) };
      const approach = distance == null ? null : { x: visual.x + direction.x * distance, z: visual.z + direction.z * distance }, board = this.geometry.worldToBoard(visual), boardApproach = approach ? this.geometry.worldToBoard(approach) : null;
      return { x: board.x, z: board.z, yaw: tuning.vehicleArea.mirrorZ ? 180 - boardYaw : boardYaw, visualX: visual.x, visualZ: visual.z, visualYaw: yaw, approachX: boardApproach?.x ?? null, approachZ: boardApproach?.z ?? null, visualApproachX: approach?.x ?? null, visualApproachZ: approach?.z ?? null };
    }
    dequeuePassenger(index, details = false) {
      const queue = this.queues[index];
      if (!queue?.length || queue[0].distanceFromHead > 0.02)
        return null;
      const passenger = queue.shift(), source = this.sourceQueues[index];
      if (source?.length) {
        const tail = queue.at(-1)?.distanceFromHead, distance = tail !== void 0 && Number.isFinite(tail) ? tail + this.queueSpacing : this.queueAvailableLengths[index] ?? 0;
        queue.push({ id: this.nextPassengerId++, colorIndex: source.shift(), createdAt: this.time, distanceFromHead: Math.max(0, Math.min(this.queueAvailableLengths[index] ?? distance, distance)) });
      }
      return details ? { ...passenger } : passenger.colorIndex;
    }
    createQueueItems(colors2, index) {
      const length = this.queueAvailableLengths?.[index] ?? Math.max(0, ((this.queueCapacities?.[index] ?? this.level.queueCapacity) - 1) * (this.queueSpacing ?? 0.4));
      return colors2.map((color, offset) => ({ id: this.nextPassengerId++, colorIndex: color, createdAt: this.time, distanceFromHead: Math.min(offset * (this.queueSpacing ?? 0.4), length) }));
    }
    updateQueues(elapsed) {
      const distance = Math.max(0.01, this.level.passengerEntryMotion?.passengerSpeed ?? this.level.conveyorSpeed) * Math.max(0, elapsed) * this.speedMultiplier;
      this.queues.forEach((queue, index) => {
        const length = this.queueAvailableLengths[index] ?? Infinity;
        queue.forEach((passenger, offset) => {
          const target = Math.min(offset * this.queueSpacing, length);
          if (passenger.distanceFromHead > target)
            passenger.distanceFromHead = Math.max(target, passenger.distanceFromHead - distance);
          else if (passenger.distanceFromHead < target)
            passenger.distanceFromHead = Math.min(target, passenger.distanceFromHead + distance);
        });
      });
    }
    createEntryMotion(index, passenger = null) {
      return { entryIndex: index, passengerId: passenger?.id ?? null, fromQueueDistance: passenger?.distanceFromHead ?? 0, fromQueueProgress: 0, startedAt: this.time, initialFill: this.initialFillActive };
    }
    inExitRange(progress) {
      return this.exitStart <= this.exitEnd ? progress >= this.exitStart && progress <= this.exitEnd : progress >= this.exitStart || progress <= this.exitEnd;
    }
    findBoardableVehicle(color) {
      for (const spot of this.spots) {
        if (spot.vehicleId === null)
          continue;
        const vehicle = this.getVehicle(spot.vehicleId);
        if (vehicle?.state === "at-spot" && vehicle.colorIndex === color && vehicle.boardedGroups < vehicle.seats)
          return vehicle;
      }
      return null;
    }
    hasBoardablePassenger() {
      return this.slots.some((slot) => slot.colorIndex !== null && this.findBoardableVehicle(slot.colorIndex) !== null);
    }
    getFailureDelaySeconds() {
      const delay = Number(this.tuning().gameOver?.failureDelaySeconds);
      return Number.isFinite(delay) ? Math.max(0, delay) : 2;
    }
    areParkingSpotsFullAndSettled() {
      return this.spots.every((spot) => spot.vehicleId !== null && this.getVehicle(spot.vehicleId)?.state === "at-spot");
    }
    checkEndState() {
      if (this.vehicles.every((vehicle) => vehicle.state === "done") && this.getRemainingGroups() === 0) {
        this.status = "won";
        this.lastEvent = { type: "win" };
        return;
      }
      if (!(this.areParkingSpotsFullAndSettled() && this.slots.every((slot) => slot.colorIndex !== null) && !this.hasBoardablePassenger())) {
        this.failureConditionStartedAt = null;
        return;
      }
      if (this.failureConditionStartedAt === null)
        this.failureConditionStartedAt = this.time;
      if (this.time - this.failureConditionStartedAt >= this.getFailureDelaySeconds()) {
        this.status = "lost";
        this.lastEvent = { type: "lose", reason: "exceed-parking-spot" };
      }
    }
    getRemainingGroups() {
      return this.sourceQueues.reduce((sum, queue) => sum + queue.length, 0) + this.queues.reduce((sum, queue) => sum + queue.length, 0) + this.slots.filter((slot) => slot.colorIndex !== null).length;
    }
    getRemainingByColor() {
      const counts = { 0: 0, 4: 0, 5: 0 };
      for (const queue of [...this.sourceQueues, ...this.queues])
        for (const passenger of queue) {
          const color = typeof passenger === "number" ? passenger : passenger.colorIndex;
          counts[color] = (counts[color] ?? 0) + 1;
        }
      for (const slot of this.slots)
        if (slot.colorIndex !== null)
          counts[slot.colorIndex] = (counts[slot.colorIndex] ?? 0) + 1;
      return counts;
    }
  };

  // projects/bus-fever/src/gameplay.ts
  (function installDataUrlFetchCompat() {
    if (typeof globalThis.fetch !== "function" || typeof globalThis.Response !== "function")
      return;
    var originalFetch = globalThis.fetch.bind(globalThis);
    function getRequestUrl(input) {
      if (typeof input === "string")
        return input;
      if (input && typeof input.url === "string")
        return input.url;
      try {
        return String(input);
      } catch (error) {
        return "";
      }
    }
    function decodeDataUrl(url) {
      var commaIndex = url.indexOf(",");
      if (commaIndex < 0)
        return null;
      var metadata = url.slice(5, commaIndex);
      var body = url.slice(commaIndex + 1);
      var parts = metadata.split(";");
      var contentType = parts[0] || "text/plain;charset=US-ASCII";
      var isBase64 = parts.some(function(part) {
        return part.toLowerCase() === "base64";
      });
      var binary = isBase64 ? atob(body) : decodeURIComponent(body);
      var bytes = new Uint8Array(binary.length);
      for (var index = 0; index < binary.length; index += 1)
        bytes[index] = binary.charCodeAt(index) & 255;
      return new Response(bytes, {
        status: 200,
        statusText: "OK",
        headers: { "Content-Type": contentType }
      });
    }
    globalThis.fetch = function dataUrlFetchCompat(input, init) {
      var url = getRequestUrl(input);
      if (url.slice(0, 5).toLowerCase() === "data:") {
        var response = decodeDataUrl(url);
        if (response)
          return Promise.resolve(response);
      }
      return originalFetch(input, init);
    };
  })();
  (function() {
    const e = document.createElement("link").relList;
    if (e && e.supports && e.supports("modulepreload"))
      return;
    for (const i of document.querySelectorAll('link[rel="modulepreload"]'))
      n(i);
    new MutationObserver((i) => {
      for (const r of i)
        if (r.type === "childList")
          for (const a of r.addedNodes)
            a.tagName === "LINK" && a.rel === "modulepreload" && n(a);
    }).observe(document, { childList: true, subtree: true });
    function t(i) {
      const r = {};
      return i.integrity && (r.integrity = i.integrity), i.referrerPolicy && (r.referrerPolicy = i.referrerPolicy), i.crossOrigin === "use-credentials" ? r.credentials = "include" : i.crossOrigin === "anonymous" ? r.credentials = "omit" : r.credentials = "same-origin", r;
    }
    function n(i) {
      if (i.ep)
        return;
      i.ep = true;
      const r = t(i);
      fetch(i.href, r);
    }
  })();
  var ih = Object.freeze({ 0: { name: "Blue", hex: 25064, css: "#0061e8" }, 1: { name: "Green", hex: 1146916, css: "#118024" }, 2: { name: "Pink", hex: 15939759, css: "#f338af" }, 3: { name: "Purple", hex: 9905613, css: "#9725cd" }, 4: { name: "Red", hex: 11603729, css: "#b10f11" }, 5: { name: "Yellow", hex: 13008896, css: "#c68000" }, 6: { name: "Orange", hex: 12731136, css: "#c24300" }, 7: { name: "LightBlue", hex: 84051, css: "#014853" }, 8: { name: "Brown", hex: 5516310, css: "#542c16" }, 9: { name: "DarkGreen", hex: 2125139, css: "#206d53" }, 10: { name: "DarkBlue", hex: 1384606, css: "#15209e" } });
  var hc = Object.freeze({ 0: { background: 5285887, outline: "#263767" }, 1: { background: 5623651, outline: "#11601b" }, 2: { background: 16745725, outline: "#ae276c" }, 3: { background: 13196031, outline: "#5a3681" }, 4: { background: 16013402, outline: "#7c2120" }, 5: { background: 16763411, outline: "#713908" }, 6: { background: 16749097, outline: "#963a0f" }, 7: { background: 5106422, outline: "#1f6d5c" }, 8: { background: 11822417, outline: "#702a09" }, 9: { background: 3517587, outline: "#226355" }, 10: { background: 4081151, outline: "#161b6f" } });
  var Ge;
  var V = { level: { selected: "level7" }, preview: { enabled: 1, width: 1080, height: 2160 }, camera: { elevationDegrees: 61, fovDegrees: 2.2, targetX: 0, targetY: 0, targetZ: 1.85, fitWidth: 14.5, fitHeight: 15.9, padding: 0.35 }, sourceCrop: { enabled: 1, width: 1080, height: 2160, offsetX: 0, offsetY: 211 }, cta: { enabled: 1, x: 540, y: 1868, worldX: 0, worldY: 3.17, worldZ: 7.44, height: 137, stretchX: 3.18, fontSize: 63, fontHeight: 16, strokeColor: 1665799, strokeWidth: 4.4, pulseScale: 1.05, pulseSpeed: 0.21, appearSpeed: 1.45, bottom: 46 }, installGate: { successfulOperationThreshold: 20 }, gameOver: { failureDelaySeconds: 2, maskOpacity: 0.6, titleFont: "rounded", titleFontSize: 96, titlePopSpeed: 1.12, titleFadeSpeed: 1.45, logoX: 533, logoY: 974, logoWidth: 645, logoHeight: 587, logoRadius: 30, logoAppearSpeed: 1.45 }, facing: { passengerYawDegrees: 180, passengerModelYawDegrees: -90, passengerShadowYawDegrees: 90, vehicleYawOffsetDegrees: 0, parkingSpotYawDegrees: 16, arrowYawDegrees: 180 }, path: { scaleX: 2, scaleZ: 2, centerZ: 15.28, offsetX: 0, offsetZ: -2.2, groundY: 0.025 }, conveyorLayout: { selected: "dualQueue3" }, conveyorLayouts: { dualQueue2: { art: { x: 0, y: -0.045, z: -4.15, width: 13.55, depth: 7.95, opacity: 1 }, curve: { offsetX: 0, offsetZ: 0.6, scaleX: 0.75, scaleZ: 0.8 }, queueCurves: [{ offsetX: 0.6, offsetZ: 0.9, scaleX: 0.8, scaleZ: 0.8 }, { offsetX: -0.5, offsetZ: 0.9, scaleX: 0.7, scaleZ: 0.7 }] }, dualQueue3: { art: { x: 0, y: -0.045, z: -4.15, width: 13.55, depth: 7.95, opacity: 1 }, curve: { offsetX: 0, offsetZ: 0.85, scaleX: 0.75, scaleZ: 0.8 }, queueCurves: [{ offsetX: 0.6, offsetZ: 0.95, scaleX: 0.8, scaleZ: 0.8 }, { offsetX: -0.6, offsetZ: 1, scaleX: 0.7, scaleZ: 0.7 }] }, dualQueue5: { art: { x: 0, y: -0.045, z: -4.15, width: 13.55, depth: 7.95, opacity: 1 }, curve: { offsetX: 0, offsetZ: 0.85, scaleX: 0.75, scaleZ: 0.8 }, queueCurves: [{ offsetX: 0.6, offsetZ: 0.95, scaleX: 0.8, scaleZ: 0.8 }, { offsetX: -0.6, offsetZ: 1, scaleX: 0.7, scaleZ: 0.7 }] }, dualQueue10: { art: { x: 0, y: -0.045, z: -4.15, width: 13.55, depth: 7.95, opacity: 1 }, curve: { offsetX: 0, offsetZ: 0.6, scaleX: 0.75, scaleZ: 0.8 }, queueCurves: [{ offsetX: 0.6, offsetZ: 0.9, scaleX: 0.8, scaleZ: 0.8 }, { offsetX: -0.5, offsetZ: 0.9, scaleX: 0.7, scaleZ: 0.7 }] } }, conveyorCurve: { offsetX: 0, offsetZ: 0.6, scaleX: 0.75, scaleZ: 0.8 }, queueCurves: [{ offsetX: 0.6, offsetZ: 0.9, scaleX: 0.8, scaleZ: 0.8 }, { offsetX: -0.5, offsetZ: 0.85, scaleX: 0.7, scaleZ: 0.7 }], background: { offsetX: 0, offsetY: 0.11, distanceOffset: 7, width: 14.1, height: 22.708, sourceWidth: 2100, sourceHeight: 3382, opacity: 1 }, lighting: { hemisphere: { skyColor: 16777215, groundColor: 7832207, intensity: 2.25 }, directional: { enabled: 1, color: 16777215, intensity: 1.9, position: { x: -3.75, y: 11.7, z: -16.4 }, eulerDegrees: { x: 101.5, y: -9.5, z: -99 }, shadowType: 2, shadowStrength: 0.46 }, realtimeShadows: { enabled: 0, mapSize: 1024, cameraSize: 18, cameraNear: 0.1, cameraFar: 40, shadowLightDistance: 21, bias: -44e-4, normalBias: 0.057, radius: 3.7, shadowColor: 0, receiverEnabled: 1, receiverX: -3.9, receiverY: -0.1, receiverZ: -1.05, receiverWidth: 40, receiverDepth: 50, receiverOpacity: 0.66, receiverDepthTest: 1, receiverDebugEnabled: 0, receiverDebugColor: 3528703, receiverDebugOpacity: 0.24, debugCasterEnabled: 0, debugCasterX: -2.45, debugCasterY: 0.6, debugCasterZ: 1.6, debugCasterSize: 0.6, debugCasterHeight: 1.2, vehiclesCast: 0, passengersCast: 0, parkingSpotsReceive: 1 } }, conveyorArt: { x: 0, y: -0.045, z: -4.15, width: 13.55, depth: 7.95, opacity: 1 }, parkingSpots: { count: 6, startX: -2.3, spacing: 0.95, y: 0.035, z: 0.55, modelWidth: 0.78, modelDepth: 1.46, scaleX: 0.7, scaleZ: 0.65 }, seatCountBoard: { x: -0.17, z: 1.37, width: 0.52, depth: 0.59, textScale: 1.47 }, vehiclePath: { enabled: 0, showBlocked: 1, y: 0.145, color: 2160383, opacity: 0.88, lineWidth: 3, turnRadius: 0.5, turnInController: 0.1, turnOutController: 0.25, parkingBounds: { minX: -2.26, maxX: 2.25, minZ: -3.02, maxZ: 2.12 } }, vehicleDeparturePath: { enabled: 0, y: -1, color: 16762967, opacity: 0.88, lineWidth: 3, fullLoadDelay: 1, backDistance: 0.5, exitTurnOffsetX: -0.5, exitTargetX: 4.2, exitTargetZOffset: 0, backwardSpeed: 2.5, forwardSpeed: 10, turnRadius: 0.5, turnInController: 0.25, turnOutController: 0.25 }, vehicleArea: { unityToWorldScale: 2, positionUnitScale: 0.84, sourceRootX: 0, sourceRootZ: -2.92, positionPivotX: 0, positionPivotZ: -0.45, sourceCube: { centerX: 0, centerZ: -0.5, width: 4, depth: 4.36 }, offsetX: 0, offsetZ: 0, y: 0.035, mirrorZ: true, rotationDegrees: 0, pivotX: 0, pivotZ: 0, modelDepthBySeats: { 4: 1.05, 6: 1.23, 10: 1.48 }, modelScale: 0.7 }, vehicleBoardingPulse: { scale: 1.09, speed: 11 }, vehicleGuideHand: { enabled: 1, vehicleId: 89, offsetX: 0.25, offsetY: 0.38, offsetZ: 0.46, approachOffsetX: 0.62, approachOffsetZ: -0.11, size: 2.52, width: 0.47, height: 0.5, nearScale: 1, farScale: 1.14, speed: 0.55, opacity: 1 }, firstClickGuide: { enabled: 1, vehicleId: 89, durationSeconds: 3, maskOpacity: 0.8, holePadding: 15, holeScaleX: 0.62, holeScaleY: 0.62 }, passengers: { modelHeight: 0.48, modelScale: 1.12, heightAbovePath: 0.035, groupSpacing: 0.19, shadowScale: 0.168, aboardInterval: 0.05, aboardSpeed: 3.8, boardingTargetOffsetX: 0, boardingTargetOffsetY: 0, boardingTargetOffsetZ: 0 }, passengerMaterial: { mode: "unityTexture", baseColorStrength: 1.1, emissionStrength: 0.6, brightness: 0.99, roughness: 0.83, metalness: 0, solidColors: [35056, 3783936, 13911468, 8858341, 13109513, 14333963, 12541986, 1619180, 6958895, 4868682, 9141423], colors: [{ emissionColor: 3581695, baseColor: 14413311 }, { emissionColor: 12049816, baseColor: 16777215 }, { emissionColor: 14782156, baseColor: 14079702 }, { emissionColor: 10027263, baseColor: 15589631 }, { emissionColor: 11764868, baseColor: 14062997 }, { emissionColor: 11246988, baseColor: 16777215 }, { emissionColor: 10973810, baseColor: 16448250 }, { emissionColor: 5111807, baseColor: 16777215 }, { emissionColor: 10832458, baseColor: 16777215 }, { emissionColor: 4868682, baseColor: 16777215 }, { emissionColor: 9450129, baseColor: 16777215 }] }, passengerShadows: { conveyor: { offsetX: -0.05, offsetZ: 0, scaleX: 1, scaleZ: 1 }, leftQueue: { offsetX: 0.01, offsetZ: -0.03, scaleX: 1, scaleZ: 1 }, rightQueue: { offsetX: -0.01, offsetZ: 0, scaleX: 1, scaleZ: 1 } }, vehicleShadows: { y: 4e-3, opacity: 0.72, scaleX: 1, scaleZ: 1, depthBySeats: { 4: 1.05, 6: 1.23, 10: 2.05 }, scaleBySeats: { 4: { x: 1, z: 1 }, 6: { x: 1, z: 1 }, 10: { x: 0.8, z: 0.8 } } }, vehicleArrow: { offsetX: 0, offsetY: 0.04, offsetZ: 0, outlineColor: 3619397, outlineScale: 1.05, outlineDepthTest: 0 }, effects: { ribbon: { moveRange: 1.1, speedStart: 0.74, speedMidTime: 0.38, speedMid: 0.85, speedEnd: 0.27 }, ribbonSmoke: { moveRange: 0.9, speedStart: 1, speedMidTime: 0.27, speedMid: 0.59, speedEnd: 0.72 }, hit: { sizeScale: 2, particleHit2SizeScale: 1, particleHit1SizeScale: 1, particleHitSizeScale: 1 } }, shadows: { y: 6e-3, opacity: 0.55 } };
  var Bt = 1e-6;
  var $t = Object.freeze({ turnRadius: 0.5, turnInController: 0.25, turnOutController: 0.25, parkingBounds: { minX: -2.1, maxX: 2.1, minZ: -2.7075, maxZ: 1.9675 }, stationScaleBySeats: { 4: 1.15, 6: 1.1, 10: 1.1 }, moveOut: { speedBackward: 2.5, speedForward: 10 }, hitDuration: 0.5 });
  var mt = (s, e, t, n, i = 0, r = 1 / 3, a = 1 / 3) => ({ time: s, value: e, inSlope: t, outSlope: n, weightedMode: i, inWeight: r, outWeight: a });
  var Un = Object.freeze({ smoothScale: [mt(0, 0, 0, 0), mt(1, 1, 0, 0)], station2: [mt(0, 0, 1.3032428, 1.3032428, 2, 0, 0.15392782), mt(0.28186098, 0.27368808, 0.6049988, 0.6049988, 3, 0.30336973, 0.19986926), mt(1, 1, 0.9271869, 0.9271869, 1, 0.48973098, 0)], station5: [mt(0, 0, 1.6697798, 1.6697798, 2, 0, 0.1383159), mt(0.24481952, 0.25914273, 0.60722464, 0.60722464, 3, 0.26059097, 0.29096454), mt(1, 1, 0.93280613, 0.93280613, 1, 0.49376464, 0)], station12: [mt(0, 0, 1.4418416, 1.4418416, 2, 0, 0.17878926), mt(0.21307343, 0.199367, 0.6521476, 0.6521476, 3, 0.36744636, 0.24110806), mt(1, 1, 0.9472908, 0.9472908, 1, 0.45410168, 0)], outBackward: [mt(0, 0, 0.016594088, 0.016594088, 2, 0, 0.097354494), mt(1, 1, 0.0027068628, 0.0027068628, 1, 0.59682536, 0)], outForward: [mt(0, 0, 0, 0), mt(1, 1, 2, 2)], collideShort: [mt(0, 0, 2, 2), mt(1, 1, 0, 0)], collideLong: [mt(0, 0, 2.7093616, 2.7093616, 2, 0, 0.3332819), mt(0.6995948, 0.945431, 0.47799712, 0.47799712, 3, 0.17109992, 0.380026), mt(1, 1, 0.021502407, 0.021502407, 1, 0.09625319, 0)], collideBackward: [mt(0, 0, 0, 0, 2, 0, 0.35026455), mt(1, 1, 0, 0, 1, 0.4994709, 0)] });
  function Yn(s, e) {
    if (e <= s[0].time)
      return s[0].value;
    const t = s[s.length - 1];
    if (e >= t.time)
      return t.value;
    let n = s[0], i = s[1];
    for (let w = 1; w < s.length && (i = s[w], !(e <= i.time)); w += 1)
      n = i;
    const r = i.time - n.time, a = n.weightedMode & 2 ? n.outWeight : 1 / 3, o = i.weightedMode & 1 ? i.inWeight : 1 / 3, l = n.time, c = n.time + r * a, h = i.time - r * o, u = i.time, d = n.value, f = n.value + n.outSlope * r * a, g = i.value - i.inSlope * r * o, v = i.value;
    let m = 0, p = 1;
    for (let w = 0; w < 18; w += 1) {
      const y = (m + p) * 0.5;
      pa(l, c, h, u, y) < e ? m = y : p = y;
    }
    return pa(d, f, g, v, (m + p) * 0.5);
  }
  function pa(s, e, t, n, i) {
    const r = 1 - i;
    return r * r * r * s + 3 * r * r * i * e + 3 * r * i * i * t + i * i * i * n;
  }
  var at = (s, e) => ({ x: s, z: e });
  var un = (s, e) => at(s.x + e.x, s.z + e.z);
  var as = (s, e) => at(s.x - e.x, s.z - e.z);
  var cn = (s, e) => at(s.x * e, s.z * e);
  var Ys = (s) => Math.hypot(s.x, s.z);
  var hs = (s) => {
    const e = Ys(s);
    return e < Bt ? at(0, 0) : cn(s, 1 / e);
  };
  var dc = (s, e) => s.x * e.x + s.z * e.z;
  var fc = (s, e) => s.x * e.z - s.z * e.x;
  var Ei = (s) => {
    const e = s * Math.PI / 180;
    return at(Math.sin(e), Math.cos(e));
  };
  function Tn(s, e) {
    const t = s.at(-1);
    (!t || Math.abs(t.x - e.x) > Bt || Math.abs(t.z - e.z) > Bt) && s.push(e);
  }
  function yd(s, e, t) {
    const n = [], i = (r, a, o, l) => {
      r >= -Bt && a >= t.minX - Bt && a <= t.maxX + Bt && o >= t.minZ - Bt && o <= t.maxZ + Bt && n.push({ distance: r, point: at(a, o), edge: l });
    };
    if (Math.abs(e.z) > Bt) {
      let r = (t.minZ - s.z) / e.z;
      i(r, s.x + e.x * r, t.minZ, 1);
      r = (t.maxZ - s.z) / e.z;
      i(r, s.x + e.x * r, t.maxZ, 0);
    }
    if (Math.abs(e.x) > Bt) {
      let r = (t.minX - s.x) / e.x;
      i(r, t.minX, s.z + e.z * r, 2);
      r = (t.maxX - s.x) / e.x;
      i(r, t.maxX, s.z + e.z * r, 3);
    }
    return n.sort((r, a) => r.distance - a.distance)[0];
  }
  function sh(s, e, t, n) {
    const i = fc(e, n);
    if (Math.abs(i) < Bt)
      return at(t.x, s.z);
    const r = fc(as(t, s), n) / i;
    return un(s, cn(e, r));
  }
  function rh(s, e, t = $t) {
    const n = t.parkingBounds ?? $t.parkingBounds, i = { minX: Math.min(n.minX, s.x - 0.1), maxX: Math.max(n.maxX, s.x + 0.1), minZ: Math.min(n.minZ, s.z - 0.1), maxZ: Math.max(n.maxZ, s.z + 0.1) }, r = at(s.x, s.z), a = hs(Ei(s.yaw)), o = yd(r, a, i), l = o?.point ?? r, c = at(i.minX, i.maxZ), h = at(i.maxX, i.maxZ), u = at(i.minX, i.minZ), d = at(i.maxX, i.minZ), f = hs(Ei(e.yaw ?? 180)), g = sh(c, at(1, 0), e, f), v = [];
    return Tn(v, r), Tn(v, l), o?.edge === 1 ? l.x + g.x - 2 * c.x > 2 * h.x - l.x - g.x ? (Tn(v, d), Tn(v, h)) : (Tn(v, u), Tn(v, c)) : o?.edge === 2 ? Tn(v, c) : o?.edge === 3 && Tn(v, h), Tn(v, g), Tn(v, at(e.x, e.z)), v;
  }
  function ah(s, e = $t) {
    const t = at(s.x, s.z), n = e.exitTurnOffsetX ?? -$t.turnRadius;
    if (Number.isFinite(s.approachX) && Number.isFinite(s.approachZ)) {
      const l = at(s.approachX, s.approachZ);
      return [t, l, un(l, at(n, 0))];
    }
    if (Number.isFinite(s.approachZ)) {
      const l = at(s.x, s.approachZ);
      return [t, l, un(l, at(n, 0))];
    }
    if (Number.isFinite(e.backDistance)) {
      const l = cn(hs(Ei(s.yaw ?? 180)), -e.backDistance), c = un(t, l);
      return [t, c, un(c, at(n, 0))];
    }
    const i = $t.parkingBounds, r = at(i.minX, i.maxZ), a = cn(hs(Ei(s.yaw ?? 180)), -1), o = sh(r, at(1, 0), t, a);
    return [t, o, un(o, at(n, 0))];
  }
  function os(s, e = $t) {
    const t = [];
    let n = s[0];
    const i = (a, o) => {
      const l = Ys(as(o, a));
      l > Bt && t.push({ type: "line", p0: a, p1: o, length: l });
    };
    for (let a = 1; a < s.length - 1; a += 1) {
      const o = s[a], l = s[a + 1], c = as(n, o), h = as(l, o), u = Ys(c), d = Ys(h);
      if (u < Bt || d < Bt)
        continue;
      const f = cn(c, 1 / u), g = cn(h, 1 / d), v = Math.min(u, e.turnRadius ?? $t.turnRadius, d * 0.5), m = un(o, cn(f, v)), p = un(o, cn(g, v));
      i(n, m);
      const w = un(m, cn(f, -Math.min(e.turnInController ?? $t.turnInController, v))), y = un(p, cn(g, -Math.min(e.turnOutController ?? $t.turnOutController, v))), x = Md(m, w, y, p, 64);
      t.push({ type: "cubic", p0: m, c1: w, c2: y, p1: p, ...x });
      n = p;
    }
    i(n, s.at(-1));
    const r = t.reduce((a, o) => a + o.length, 0);
    return { segments: t, length: r };
  }
  function Md(s, e, t, n, i) {
    const r = [];
    let a = 0, o = s;
    for (let l = 0; l < i; l += 1) {
      const c = (l + 1) / i, h = at(pa(s.x, e.x, t.x, n.x, c), pa(s.z, e.z, t.z, n.z, c)), u = as(h, o), d = Ys(u);
      r.push({ distance: a, point: o, tangent: hs(u), segmentLength: d });
      a += d;
      o = h;
    }
    return { samples: r, length: a };
  }
  function _r(s, e) {
    let t = Math.max(0, Math.min(s.length, e)), n = s.segments.at(-1);
    for (const r of s.segments) {
      if (n = r, t <= r.length)
        break;
      t -= r.length;
    }
    if (!n)
      return { position: at(0, 0), tangent: at(0, 1) };
    if (n.type === "line") {
      const r = hs(as(n.p1, n.p0));
      return { position: un(n.p0, cn(r, Math.min(t, n.length))), tangent: r };
    }
    if (t >= n.length) {
      const r = n.samples.at(-1);
      return { position: n.p1, tangent: r.tangent };
    }
    const i = n.samples.find((r) => t < r.distance + r.segmentLength) ?? n.samples.at(-1);
    return { position: un(i.point, cn(i.tangent, t - i.distance)), tangent: i.tangent };
  }
  var Rs = [{ distance: 2, speed: [3, 6], curve: Un.station2 }, { distance: 5, speed: [6, 9], curve: Un.station5 }, { distance: 12, speed: [9, 12], curve: Un.station12 }];
  function Sd(s) {
    let e = 0, t = Rs.at(-1);
    for (let r = 0; r < Rs.length - 1; r += 1) {
      if (Rs[r].distance >= s) {
        t = Rs[r];
        break;
      }
      e = Rs[r].distance;
    }
    const n = (s - e) / Math.max(Bt, t.distance - e), i = t.speed[0] + (t.speed[1] - t.speed[0]) * n;
    return { duration: s / i, curve: t.curve };
  }
  var Ps = [{ distance: 0.1, forwardSpeed: [5, 6], delay: 0.05, backwardSpeed: [3, 8], curve: Un.collideShort }, { distance: 1, forwardSpeed: [6, 15], delay: 0.03, backwardSpeed: [3, 8], curve: Un.collideLong }, { distance: 4.5, forwardSpeed: [15, 40], delay: 0.01, backwardSpeed: [8, 15], curve: Un.collideLong }];
  function bd(s) {
    let e = 0, t = Ps.at(-1);
    for (let a = 0; a < Ps.length - 1; a += 1) {
      if (Ps[a].distance >= s) {
        t = Ps[a];
        break;
      }
      e = Ps[a].distance;
    }
    const n = (s - e) / Math.max(Bt, t.distance - e), i = t.forwardSpeed[0] + (t.forwardSpeed[1] - t.forwardSpeed[0]) * n, r = t.backwardSpeed[0] + (t.backwardSpeed[1] - t.backwardSpeed[0]) * n;
    return { distance: s, forwardDuration: Math.max(1e-3, s / i), backwardDuration: Math.max(1e-3, s / r), delay: t.delay, forwardCurve: t.curve, backwardCurve: Un.collideBackward };
  }
  function wd(s, e) {
    const t = Ei(s.yaw), n = Ei(e.yaw), i = at(n.z, -n.x);
    return { x: dc(t, i), y: dc(t, n) };
  }
  var Wn = (s) => s.map(([e, t, n]) => mt(e, t, n, n));
  var yr = Wn([[0, 0, 0], [0.05, 0.1505738, -1.3360482], [0.15, 0.04188568, -0.7952916], [0.25, 0, 0]]);
  var Ed = Object.freeze({ right: { rotationAxis: "z", rotation: Wn([[0, 0, 235.56206], [0.1, 8.855473, -194.80673], [0.2, -6.975039, 175.2557], [0.25, 1.2566481, 124.77239], [0.3, 2.5782604, -101.14735], [0.4, -1.6602025, 38.60026], [0.5, 0, 0]]), positionAxis: "x", position: Wn([[0, 0, 0], [0.05, -0.05, 0], [0.15, 0.01, 0], [0.25, 0, 0]]), positionY: yr }, left: { rotationAxis: "z", rotation: Wn([[0, 0, -262.06903], [0.1, -7.741545, 112.22822], [0.2, 8.48204, -117.50041], [0.25, 0.80576897, -149.98378], [0.3, -2.559671, 54.932926], [0.4, 1.664262, -24.947739], [0.5, 0, 0]]), positionAxis: "x", position: Wn([[0, 0, 0], [0.05, 0.05, 0], [0.15, -0.01, 0], [0.25, 0, 0]]), positionY: yr }, front: { rotationAxis: "x", rotation: Wn([[0, 0, -291.03757], [0.1, -8.572966, 164.6131], [0.2, 8.623381, -182.97038], [0.3, -2.5353012, 67.91191], [0.4, 1.6215609, -28.040445], [0.5, 0, 0]]), positionAxis: "z", position: Wn([[0, 0, 0], [0.05, -0.01, 0], [0.15, 0.01, 0], [0.25, 0, 0]]), positionY: yr }, back: { rotationAxis: "x", rotation: Wn([[0, 0, 255.85867], [0.1, 8.653927, -275.62015], [0.2, -8.339767, 130.85188], [0.3, 2.510724, -95.49932], [0.4, -1.5714287, 28.19432], [0.5, 0, 0]]), positionAxis: "z", position: Wn([[0, 0, 0], [0.05, 0.01, 0], [0.15, -0.01, 0], [0.25, 0, 0]]), positionY: yr } });
  function Td(s) {
    return Math.abs(s.x) > Math.abs(s.y) ? s.x < 0 ? "right" : "left" : s.y < 0 ? "front" : "back";
  }
  function Ad(s, e) {
    const t = Ed[s], n = Math.max(0, Math.min($t.hitDuration, e));
    return { rotationAxis: t.rotationAxis, rotationDegrees: Yn(t.rotation, n), positionAxis: t.positionAxis, position: Yn(t.position, n), positionY: Yn(t.positionY, n) };
  }
  var Cd = 500;
  var ls = 1e-5;
  var Pi = (s = 0, e = 0) => ({ x: s, z: e });
  var Sn = (s, e) => Pi(s.x + e.x, s.z + e.z);
  var Kt = (s, e) => Pi(s.x - e.x, s.z - e.z);
  var dn = (s, e) => Pi(s.x * e, s.z * e);
  var pn = (s, e) => s.x * e.x + s.z * e.z;
  var oh = (s) => Math.hypot(s.x, s.z);
  function lh(s = 0) {
    const e = s * Math.PI / 180;
    return Pi(Math.sin(e), Math.cos(e));
  }
  function Rd(s) {
    return Pi(s.z, -s.x);
  }
  function pr(s, e = null) {
    if (!s || typeof s != "object")
      return e;
    const t = Number(s.width ?? s.x), n = Number(s.length ?? s.z ?? s.depth);
    return !(t > 0) || !(n > 0) ? e : { width: t, length: n };
  }
  function Pd(s) {
    const e = Number(s.mapScale) || 1, t = pr(s.vehicleSize, { width: 0.27, length: 0.6785897 });
    return { width: t.width / e, length: t.length / e };
  }
  function ch(s, e) {
    const t = s.collision ?? {}, n = e?.collisionSizeKey ?? t.vehicleSizeKeyByColor?.[e?.colorIndex] ?? e?.seats;
    return pr(e?.collisionSize ?? t.vehicleSizes?.[n] ?? s.vehicleCollisionSizes?.[n], Pd(s));
  }
  function pc(s, e) {
    const t = pr(s.collision?.maxVehicleSize);
    return t || e.reduce((n, i) => {
      const r = ch(s, i);
      return { width: Math.max(n.width, r.width), length: Math.max(n.length, r.length) };
    }, { width: 0, length: 0 });
  }
  function Js(s, e, t) {
    const n = lh(e);
    return { position: Pi(s.x, s.z), yaw: e, size: { ...t }, forward: n, right: Rd(n) };
  }
  function Id(s) {
    if (s.state === "leaving-garage" && s.motionData?.from && s.motionData?.to) {
      const e = Math.max(0, Math.min(1, Number(s.motion) || 0)), t = e * e * (3 - 2 * e);
      return { x: s.motionData.from.x + (s.motionData.to.x - s.motionData.from.x) * t, z: s.motionData.from.z + (s.motionData.to.z - s.motionData.from.z) * t, yaw: s.motionData.from.yaw + (s.motionData.to.yaw - s.motionData.from.yaw) * t };
    }
    if (s.state === "colliding" && s.collision) {
      const e = lh(s.yaw);
      return { x: s.x + e.x * (s.collision.offset ?? 0), z: s.z + e.z * (s.collision.offset ?? 0), yaw: s.yaw };
    }
    return s;
  }
  function si(s, e) {
    const t = Id(e);
    return Js(t, t.yaw, ch(s, e));
  }
  function Do(s, e = Cd) {
    const t = (e - s.size.length) * 0.5;
    return { ...s, position: Sn(s.position, dn(s.forward, t)), size: { width: s.size.width, length: e } };
  }
  function Lo(s, e) {
    return Math.abs(pn(s.forward, e)) * s.size.length * 0.5 + Math.abs(pn(s.right, e)) * s.size.width * 0.5;
  }
  function $n(s, e) {
    const t = Kt(e.position, s.position);
    return [s.forward, s.right, e.forward, e.right].every((n) => Math.abs(pn(t, n)) <= Lo(s, n) + Lo(e, n));
  }
  function Mr(s) {
    const e = String(s ?? "").trim().toLowerCase();
    return s === 3 || e === "conveyorbelt" || e === "conveyor-belt";
  }
  function Dd(s) {
    return pr(s.collision?.garageSize ?? s.garageCollisionSize);
  }
  function Ld(s) {
    const e = s.collision?.conveyor;
    if (!e)
      return null;
    const t = pr(e.size), n = Number(e.exitWidth), i = Number(e.wallThickness);
    return !t || !(n > 0) || !(i > 0) ? null : { size: t, exitWidth: n, wallThickness: i };
  }
  function Ud(s) {
    return s.position ?? s;
  }
  function Fd(s) {
    return Number(s.yaw ?? s.yawDegrees ?? 0);
  }
  function Sr(s, e) {
    const t = Lo(s, e), n = pn(s.position, e);
    return { min: n - t, max: n + t };
  }
  function br(s, e, t = "") {
    return `${s}:${e}${t ? `:${t}` : ""}`;
  }
  var DependencyGraph = class {
    constructor() {
      this.nodes = /* @__PURE__ */ new Map();
      this.exits = /* @__PURE__ */ new Map();
    }
    add(e) {
      return this.nodes.has(e.key) || (this.nodes.set(e.key, e), this.exits.set(e.key, /* @__PURE__ */ new Set())), this.nodes.get(e.key);
    }
    link(e, t) {
      this.add(e);
      this.add(t);
      this.exits.get(e.key).add(t.key);
    }
    get(e) {
      return this.nodes.get(e) ?? null;
    }
    getExits(e) {
      return [...this.exits.get(e) ?? []].map((t) => this.nodes.get(t));
    }
  };
  function Nd(s, e, t) {
    const n = Dd(s);
    if (!n)
      return null;
    const i = Js(e.position, e.yaw, n), r = i.forward, a = Sn(i.position, dn(r, n.length * 0.5 + t.length * 0.5)), o = Js(a, e.yaw, t);
    return { body: i, door: o, out: Do(o) };
  }
  function gc(s, e, t, n) {
    const i = Kt(t, s), r = Kt(dn(e, pn(i, e)), i), a = oh(r);
    if (a <= ls)
      return 0;
    const o = pn(dn(r, 1 / a), n);
    return Math.abs(o) <= ls ? null : a / o;
  }
  function Od(s, e, t, n) {
    let i = Math.min(s, e), r = Math.max(s, e);
    return r < -t - ls || i > t + ls ? null : (i = Math.max(i, -t), r = Math.min(r, t), Math.abs(n) < ls ? (i + r) * 0.5 : n > 0 ? i : r);
  }
  function Bd(s, e, t, n, i) {
    const r = Kt(i, n), a = oh(r);
    if (a <= ls)
      return null;
    const o = dn(r, 1 / a), l = dn(Sn(n, i), 0.5), c = gc(e, s.forward, l, o), h = gc(t, s.forward, l, o);
    if (c == null || h == null)
      return null;
    const u = Od(c, h, a * 0.5, pn(s.forward, o));
    if (u == null)
      return null;
    const d = Sn(l, dn(o, u));
    return { distance: Math.max(0, pn(Kt(d, s.position), s.forward) - s.size.length * 0.5), position: d };
  }
  function zd(s) {
    const e = dn(s.right, s.size.width * 0.5), t = dn(s.forward, s.size.length * 0.5);
    return [Kt(Kt(s.position, e), t), Sn(Kt(s.position, t), e), Sn(Sn(s.position, e), t), Sn(Kt(s.position, e), t)];
  }
  function kd(s, e, t) {
    const n = si(s, e), i = Sn(n.position, dn(n.forward, n.size.length * 0.5)), r = dn(n.right, n.size.width * 0.5), a = Kt(i, r), o = Sn(i, r), l = [...t].sort((u, d) => pn(Kt(u.box.position, n.position), n.forward) - pn(Kt(d.box.position, n.position), n.forward));
    let c = null, h = 0;
    for (const u of l) {
      if (h > 1 && c)
        break;
      const d = zd(u.box);
      for (let f = 0; f < d.length; f += 1) {
        const g = Bd(n, a, o, d[f], d[(f + 1) % d.length]);
        g && (!c || g.distance < c.distance) && (c = { ...g, candidate: u });
      }
      h += 1;
    }
    return c;
  }
  var VehicleCollisionGraph = class {
    constructor(e) {
      this.level = e;
      this.graph = new DependencyGraph();
      this.vehicleNodes = /* @__PURE__ */ new Map();
      this.garageNodes = /* @__PURE__ */ new Map();
      this.conveyors = /* @__PURE__ */ new Map();
      this.signature = null;
    }
    getStateSignature(e) {
      const t = (e.vehicles ?? []).map((i) => [i.id, i.state, i.x, i.z, i.yaw, ["colliding", "leaving-garage"].includes(i.state) ? i.motion : null, i.collision?.offset ?? null, i.garageId ?? null]), n = (e.mechanicState?.garages ?? []).map((i) => [i.id, i.hidden, i.exitingVehicleId, i.lastOutVehicleId, ...i.vehicleIds]);
      return JSON.stringify([e.resetVersion, t, n]);
    }
    ensure(e) {
      const t = this.getStateSignature(e);
      return t !== this.signature && this.rebuild(e, t), this;
    }
    rebuild(e, t = this.getStateSignature(e)) {
      this.graph = new DependencyGraph();
      this.vehicleNodes = /* @__PURE__ */ new Map();
      this.garageNodes = /* @__PURE__ */ new Map();
      this.conveyors = /* @__PURE__ */ new Map();
      const n = e.vehicles ?? [], i = Ld(this.level), r = n.filter((a) => ["parked", "colliding"].includes(a.state) && !(i && Mr(a.containerType)));
      for (const a of n) {
        const o = this.graph.add({ key: br("vehicle", a.id), kind: "vehicle", vehicleId: a.id });
        this.vehicleNodes.set(a.id, o);
      }
      for (const a of r) {
        const o = this.vehicleNodes.get(a.id), l = Do(si(this.level, a));
        for (const c of r)
          c.id !== a.id && $n(l, si(this.level, c)) && this.graph.link(o, this.vehicleNodes.get(c.id));
      }
      return this.buildGarageGraph(e, r), i && this.buildConveyorContexts(e, r, i), this.signature = t, this;
    }
    buildGarageGraph(e, t) {
      const n = e.mechanicState?.garages ?? [], i = pc(this.level, e.vehicles ?? []), r = [];
      for (const a of n) {
        if (a.hidden && a.vehicleIds.length === 0 && a.exitingVehicleId == null)
          continue;
        const o = Nd(this.level, a, i);
        if (!o)
          continue;
        const l = {};
        for (const h of ["head", "tail", "door", "out", "body"])
          l[h] = this.graph.add({ key: br("garage", a.id, h), kind: "garage", containerId: a.id, role: h, box: o[h] ?? null });
        this.graph.link(l.head, l.door);
        this.graph.link(l.head, l.out);
        this.graph.link(l.body, l.tail);
        this.garageNodes.set(a.id, { garage: a, geometry: o, nodes: l });
        r.push({ garage: a, geometry: o, nodes: l });
        for (const h of t)
          this.linkVehicleToGarage(h, l, o);
        let c = l.head;
        for (const h of a.vehicleIds) {
          if (h === a.exitingVehicleId)
            continue;
          const u = this.vehicleNodes.get(h);
          u && (this.graph.link(u, c), c = u);
        }
        if (this.graph.link(l.tail, c), a.exitingVehicleId != null) {
          const h = this.vehicleNodes.get(a.exitingVehicleId);
          h && (this.graph.link(l.door, h), this.graph.link(h, l.out));
        }
      }
      for (const a of r)
        for (const o of r)
          a !== o && ($n(o.geometry.body, a.geometry.door) && this.graph.link(a.nodes.door, o.nodes.body), $n(o.geometry.body, a.geometry.out) && this.graph.link(a.nodes.out, o.nodes.body), $n(o.geometry.door, a.geometry.out) && this.graph.link(a.nodes.out, o.nodes.door));
    }
    linkVehicleToGarage(e, t, n) {
      const i = this.vehicleNodes.get(e.id), r = si(this.level, e);
      if ($n(r, n.door)) {
        this.graph.link(t.door, i);
        return;
      }
      const a = Do(r);
      let o = $n(a, n.door), l = $n(a, n.body);
      if (o && l) {
        const c = pn(r.forward, Kt(n.door.position, r.position)), h = pn(r.forward, Kt(n.body.position, r.position));
        c <= h ? l = false : o = false;
      }
      if (o) {
        this.graph.link(i, t.door);
        return;
      }
      if (l) {
        this.graph.link(i, t.body);
        return;
      }
      $n(r, n.out) && this.graph.link(t.out, i);
    }
    buildConveyorContexts(e, t, n) {
      const i = pc(this.level, e.vehicles ?? []), r = (this.level.containers ?? []).filter((a) => Mr(a.type));
      for (const a of r) {
        const o = Ud(a), l = Fd(a), c = Js(o, l, { width: n.exitWidth, length: n.size.length }), h = c.right, u = Sr(c, h), d = [];
        for (const w of t) {
          if (!e.isVehicleBlocking(w, null))
            continue;
          const y = si(this.level, w), x = Sr(y, h);
          x.min < u.max && x.max > u.min && d.push({ ...x, candidate: { type: "vehicle", id: w.id, vehicle: w, box: y } });
        }
        for (const { garage: w, geometry: y } of this.garageNodes.values()) {
          const x = Sr(y.body, h);
          x.min < u.max && x.max > u.min && d.push({ ...x, candidate: { type: "container", id: w.id, role: "body", box: y.body } });
        }
        d.sort((w, y) => w.min - y.min);
        let f = u.min, g = false;
        for (const w of d) {
          if (w.min > f + i.width) {
            g = true;
            break;
          }
          f = Math.max(f, w.max);
        }
        g || (g = u.max > f + i.width);
        const v = c.forward, m = Js(Sn(Pi(o.x, o.z), dn(v, (n.size.length - n.wallThickness) * 0.5)), l, { width: n.size.width, length: n.wallThickness }), p = this.graph.add({ key: br("conveyor", a.id, "head"), kind: "conveyor", containerId: a.id, role: "head" });
        g || this.graph.link(p, this.graph.add({ key: br("conveyor", a.id, "block"), kind: "conveyor", containerId: a.id, role: "block" }));
        for (const w of e.vehicles ?? [])
          !Mr(w.containerType) || Number(w.containerId) !== Number(a.id) || this.graph.link(this.vehicleNodes.get(w.id), p);
        this.conveyors.set(a.id, { container: a, right: h, viewRange: u, obstacles: d, wallBox: m, hasGlobalExit: g });
      }
    }
    getConveyorEntry(e) {
      return Mr(e?.containerType) ? this.conveyors.get(Number(e.containerId)) ?? this.conveyors.get(e.containerId) ?? null : null;
    }
    getConveyorRange(e, t) {
      const n = Sr(si(this.level, e), t.right);
      return n.min < t.viewRange.max && n.max > t.viewRange.min ? n : null;
    }
    canConveyorVehicleDriveOut(e, t) {
      if (!t.hasGlobalExit)
        return false;
      const n = this.getConveyorRange(e, t);
      if (!n || n.min < t.viewRange.min || n.max > t.viewRange.max)
        return false;
      for (const i of t.obstacles) {
        if (i.min >= n.max)
          return true;
        if (!(i.max <= n.min))
          return false;
      }
      return true;
    }
    getConveyorCollisionCandidates(e, t) {
      const n = this.getConveyorRange(e, t);
      if (!n || n.min < t.viewRange.min || n.max > t.viewRange.max)
        return [{ type: "container", id: t.container.id, role: "wall", box: t.wallBox }];
      for (const i of t.obstacles) {
        if (i.min >= n.max)
          return [];
        if (!(i.max <= n.min))
          return [i.candidate];
      }
      return [];
    }
    isDriveOutLeaf(e, t, n = /* @__PURE__ */ new Set()) {
      if (!e || n.has(e.key))
        return true;
      n.add(e.key);
      for (const i of this.graph.getExits(e.key)) {
        if (i.kind === "vehicle") {
          const r = t.getVehicle(i.vehicleId);
          if (!r)
            continue;
          if (["in-garage", "leaving-garage"].includes(r.state) || ["parked", "colliding"].includes(r.state) && t.isVehicleBlocking(r, t.getVehicle(e.vehicleId)))
            return false;
          continue;
        }
        if (!this.isDriveOutLeaf(i, t, n))
          return false;
      }
      return true;
    }
    collectCandidates(e, t, n = [], i = /* @__PURE__ */ new Set()) {
      if (!e || i.has(e.key))
        return n;
      i.add(e.key);
      for (const r of this.graph.getExits(e.key)) {
        if (r.kind === "vehicle") {
          const a = t.getVehicle(r.vehicleId);
          a && ["parked", "colliding"].includes(a.state) && t.isVehicleBlocking(a, t.getVehicle(e.vehicleId)) && n.push({ type: "vehicle", id: a.id, vehicle: a, box: si(this.level, a) });
          continue;
        }
        if (r.kind === "garage" && r.role === "body") {
          n.push({ type: "container", id: r.containerId, role: "body", box: r.box });
          continue;
        }
        if (r.kind === "garage" && r.role === "door") {
          const a = this.graph.getExits(r.key).filter((o) => o.kind === "vehicle");
          if (a.length > 0)
            for (const o of a) {
              const l = t.getVehicle(o.vehicleId);
              !l || !t.isVehicleBlocking(l, t.getVehicle(e.vehicleId)) || n.push({ type: "vehicle", id: l.id, vehicle: l, box: si(this.level, l) });
            }
          else
            n.push({ type: "container", id: r.containerId, role: "door", box: r.box });
          continue;
        }
        this.collectCandidates(r, t, n, i);
      }
      return n;
    }
    getCollisionCandidates(e, t) {
      this.ensure(e);
      const n = e.getVehicle(t), i = this.vehicleNodes.get(t);
      if (!n || n.state !== "parked" || !i)
        return [];
      const r = this.getConveyorEntry(n);
      return r ? this.getConveyorCollisionCandidates(n, r) : this.collectCandidates(i, e);
    }
    canVehicleDriveOut(e, t) {
      this.ensure(e);
      const n = e.getVehicle(t), i = this.vehicleNodes.get(t), r = this.getConveyorEntry(n);
      return n?.state === "parked" && r ? this.canConveyorVehicleDriveOut(n, r) : !!(n && n.state === "parked" && i && this.isDriveOutLeaf(i, e));
    }
    isGarageDoorClear(e, t) {
      this.ensure(e);
      const n = this.garageNodes.get(Number(t)) ?? this.garageNodes.get(t);
      return n ? this.graph.getExits(n.nodes.door.key).every((i) => {
        if (i.kind !== "vehicle")
          return false;
        const r = e.getVehicle(i.vehicleId);
        return !r || !e.isVehicleBlocking(r, null);
      }) : true;
    }
  };
  function Hd(s) {
    return new VehicleCollisionGraph(s);
  }
  function vc(s, e) {
    const t = V.vehicleArea, n = t.positionUnitScale ?? Ge.mapScale, i = -(t.rotationDegrees || 0) * Math.PI / 180, r = s - t.pivotX, a = e - t.pivotZ, o = t.pivotX + r * Math.cos(i) - a * Math.sin(i), l = t.pivotZ + r * Math.sin(i) + a * Math.cos(i), c = (o - t.offsetX) / t.unityToWorldScale - t.sourceRootX, h = (l - t.offsetZ) / (t.unityToWorldScale * (t.mirrorZ ? -1 : 1)) - t.sourceRootZ;
    return { x: (c - t.positionPivotX) / n + t.positionPivotX, z: (h - t.positionPivotZ) / n + t.positionPivotZ };
  }
  var PassengerQueueGame2 = class extends PassengerQueueGame {
    constructor(level = Ge) {
      super(level, {
        collision: (level2) => Hd(level2),
        contact: (level2, vehicle, candidates) => kd(level2, vehicle, candidates),
        collisionTiming: (distance) => bd(distance),
        hitDirection: (source, target) => wd(source, target),
        curve: (keys, progress) => Yn(keys, progress),
        worldToBoard: (point2) => vc(point2.x, point2.z),
        arrival: (vehicle, spot) => {
          const path2 = os(rh(vehicle, spot, V.vehiclePath), V.vehiclePath), timing = Sd(path2.length);
          return { path: path2, duration: timing.duration, curve: timing.curve };
        },
        departure: (spot) => {
          const tuning = V.vehicleDeparturePath ?? {}, backwardPath = os(ah(spot, tuning), tuning), last = backwardPath.segments.at(-1)?.p1 ?? spot, forwardPath = os([last, { x: tuning.exitTargetX ?? 4.2, z: last.z + (tuning.exitTargetZOffset ?? 0) }], tuning);
          return { backwardPath, forwardPath, backwardDuration: backwardPath.length / Math.max(1e-3, tuning.backwardSpeed ?? 2.5), forwardDuration: forwardPath.length / Math.max(1e-3, tuning.forwardSpeed ?? 10) };
        }
      }, () => V);
    }
  };
  var sd = (s) => (!s || typeof s != "object" || Object.isFrozen(s) || (Object.freeze(s), Object.values(s).forEach(sd)), s);
  var fr = sd({ dualQueue2: { id: "dualQueue2", label: "GameSceneDualQueue2", sourcePrefab: "GameSceneDualQueue2.prefab", textureFile: "Loop_02.png", spriteRect: { x: 0, y: 57, width: 2100, height: 1243, imageWidth: 2100, imageHeight: 1300 }, conveyorCapacity: 32, queueCapacities: [24, 24], exitStart: 0.6050000190734863, exitEnd: 0.7799999713897705, splineType: "bSpline", splinePoints: [[-0.8212245, 15.494487], [-0.6354121, 15.661096], [-0.42046472, 15.735908], [-0.17919716, 15.77747], [0.053118944, 15.787669], [0.28579113, 15.765001], [0.52796626, 15.715597], [0.7419717, 15.592928], [0.8692199, 15.390943], [0.8745683, 15.120195], [0.7092973, 14.91469], [0.49285337, 14.816255], [0.25666875, 14.771048], [0.026976904, 14.763357], [-0.18797053, 14.771669], [-0.44673413, 14.801695], [-0.6660774, 14.884888], [-0.8289872, 15.029538], [-0.8942264, 15.262102]], queuePaths: [[[-1.1523999, 15.670884], [-1.3029, 15.742984], [-1.4361999, 15.832043], [-1.5436999, 15.950794], [-1.6211, 16.090746], [-1.6812999, 16.27311], [-1.7156999, 16.455479], [-1.7544, 16.680248], [-1.7844999, 16.858372], [-1.806, 17.006807], [-1.8232, 17.248547], [-1.8489999, 17.375778], [-1.8705, 17.63024], [-1.9049, 17.825327], [-1.9478999, 18.00345], [-1.9951999, 18.177332], [-2.0683, 18.346973], [-2.1844, 18.465721], [-2.3091, 18.563267], [-2.4596, 18.635365]], [[1.1394999, 15.666645], [1.29, 15.747223], [1.4232999, 15.836285], [1.5264999, 15.950794], [1.6082, 16.099228], [1.6683999, 16.27311], [1.7113999, 16.476679], [1.7458, 16.676008], [1.7716, 16.858372], [1.7974, 17.083147], [1.8232, 17.2231], [1.8403999, 17.3885], [1.8661999, 17.592072], [1.8963, 17.816845], [1.9350001, 17.994968], [1.9866, 18.181572], [2.064, 18.346973], [2.1715, 18.465721], [2.3091, 18.563267], [2.4596, 18.631124]]], assets: { loopScene: "./assets/images/image-001.webp", loopSpriteRect: { x: 0, y: 57, width: 2100, height: 1243, imageWidth: 2100, imageHeight: 1300 } } }, dualQueue3: { id: "dualQueue3", label: "GameSceneDualQueue3", sourcePrefab: "GameSceneDualQueue3.prefab", textureFile: "Loop_03.png", spriteRect: { x: 0, y: 56, width: 2100, height: 1244, imageWidth: 2100, imageHeight: 1300 }, conveyorCapacity: 36, queueCapacities: [22, 22], exitStart: 0.625, exitEnd: 0.7699999809265137, splineType: "bSpline", splinePoints: [[-0.8805266, 15.818091], [-0.7701386, 16.110334], [-0.5175847, 16.28468], [-0.23138702, 16.155579], [2951447e-9, 16.02706], [0.29718313, 16.202581], [0.6102225, 16.253637], [0.8058726, 16.051521], [0.8882541, 15.768693], [0.904001, 15.475206], [0.8544966, 15.1419325], [0.69344294, 14.8970585], [0.38694683, 14.836183], [0.090666704, 14.825476], [-0.20622657, 14.830438], [-0.5245092, 14.847511], [-0.7829442, 14.953319], [-0.8754945, 15.252299], [-0.905687, 15.5302305]], queuePaths: [[[-1.24003, 15.781142], [-1.390806, 15.813857], [-1.5373523, 15.855087], [-1.6626804, 15.930418], [-1.7497312, 16.056952], [-1.8072801, 16.255823], [-1.8515431, 16.408148], [-1.8789929, 16.607262], [-1.906759, 16.844543], [-1.9291716, 16.954634], [-1.9478812, 17.136854], [-1.9663098, 17.285147], [-1.9982002, 17.501188], [-2.029985, 17.704508], [-2.0659997, 17.899313], [-2.123373, 18.07698], [-2.2062292, 18.21627], [-2.310339, 18.325703], [-2.440072, 18.413721], [-2.5911644, 18.484604]], [[1.2663094, 15.779276], [1.4294229, 15.81452], [1.571002, 15.85383], [1.6908009, 15.926897], [1.7798334, 16.080296], [1.8345025, 16.229176], [1.8715854, 16.424572], [1.9043685, 16.619926], [1.9241819, 16.823662], [1.9404683, 16.934065], [1.9565086, 17.074152], [1.9760059, 17.316055], [2.0001192, 17.519825], [2.0327268, 17.73639], [2.06995, 17.914818], [2.1285677, 18.106142], [2.196312, 18.233923], [2.2986302, 18.340776], [2.4354882, 18.430946], [2.5811214, 18.499977]]], assets: { loopScene: "./assets/images/image-025.webp", loopSpriteRect: { x: 0, y: 56, width: 2100, height: 1244, imageWidth: 2100, imageHeight: 1300 } } }, dualQueue5: { id: "dualQueue5", label: "GameSceneDualQueue5", sourcePrefab: "GameSceneDualQueue5.prefab + ConveyorBelt6.prefab", textureFile: "Loop_06.png", spriteRect: { x: 0, y: 58, width: 2100, height: 1242, imageWidth: 2100, imageHeight: 1300 }, conveyorCapacity: 31, queueCapacities: [26, 26], exitStart: 0.6150000095367432, exitEnd: 0.7950000166893005, splineType: "bSpline", splinePoints: [[-0.8216857, 15.528818], [-0.6252597, 15.681496], [-0.4199053, 15.842654], [-0.21008661, 15.982609], [0.0428929, 16.055775], [0.2899068, 15.944439], [0.49526122, 15.783281], [0.7006157, 15.622121], [0.8970417, 15.443999], [0.97293353, 15.155607], [0.8211498, 14.930833], [0.59347427, 14.816325], [0.3568702, 14.773915], [0.10240927, 14.756951], [-0.13865899, 14.756951], [-0.3931199, 14.773915], [-0.6699019, 14.841772], [-0.88418484, 14.981727], [-0.96900517, 15.312527]], queuePaths: [[[-1.2324802, 15.631146], [-1.4135984, 15.70829], [-1.5611194, 15.851672], [-1.6458672, 16.042828], [-1.6515486, 16.26394], [-1.5803747, 16.47266], [-1.4705518, 16.679415], [-1.3396996, 16.87661], [-1.2092896, 17.065338], [-1.0958356, 17.259167], [-0.99978006, 17.449635], [-0.91120774, 17.661716], [-0.8432227, 17.89183], [-0.7992349, 18.157135], [-0.79159135, 18.386066], [-0.8165337, 18.650625], [-0.8690105, 18.882608], [-0.9436221, 19.102976], [-1.0320009, 19.307055], [-1.1332626, 19.51179]], [[1.2280135, 15.630928], [1.4132122, 15.712507], [1.5607458, 15.85588], [1.6452898, 16.05126], [1.6469172, 16.267921], [1.571026, 16.4849], [1.4569272, 16.691446], [1.3306074, 16.884636], [1.195699, 17.077389], [1.0915129, 17.258959], [0.9954742, 17.449436], [0.9114357, 17.657507], [0.84347105, 17.887627], [0.79499173, 18.156954], [0.78758913, 18.381649], [0.81211346, 18.654676], [0.86483145, 18.88242], [0.93946254, 19.102781], [1.0319331, 19.311306], [1.1291393, 19.511578]]], assets: { loopScene: "./assets/images/image-026.webp", loopSpriteRect: { x: 0, y: 58, width: 2100, height: 1242, imageWidth: 2100, imageHeight: 1300 } } }, dualQueue10: { id: "dualQueue10", label: "GameSceneDualQueue10", sourcePrefab: "GameSceneDualQueue10.prefab", textureFile: "Loop_04.png", spriteRect: { x: 0, y: 57, width: 2100, height: 1243, imageWidth: 2100, imageHeight: 1300 }, conveyorCapacity: 38, queueCapacities: [26, 26], exitStart: 0.6349999904632568, exitEnd: 0.7699999809265137, splineType: "bSpline", splinePoints: [[-1.0259699, 15.773688], [-0.74416614, 15.930825], [-0.38029167, 16.011463], [-0.2779029, 16.32682], [0.07167586, 16.367191], [0.33968705, 16.26475], [0.40992218, 15.994193], [0.902786, 15.896607], [1.1014067, 15.6453905], [1.1287673, 15.399958], [1.0237428, 15.102152], [0.7743102, 14.912248], [0.46798924, 14.843192], [0.14854038, 14.825928], [-0.20591664, 14.83456], [-0.5428696, 14.851824], [-0.8623185, 14.951094], [-1.0548631, 15.162578], [-1.1161273, 15.464695]], queuePaths: [[[-1.4302802, 15.764818], [-1.6113985, 15.84196], [-1.7589195, 15.985342], [-1.8436673, 16.176497], [-1.8493487, 16.397615], [-1.7781748, 16.606329], [-1.6683519, 16.81309], [-1.5374997, 17.01028], [-1.4070896, 17.199005], [-1.2936356, 17.392838], [-1.1975801, 17.583305], [-1.1090077, 17.795387], [-1.0410227, 18.025501], [-0.997035, 18.290806], [-0.9893913, 18.519735], [-1.0143337, 18.784294], [-1.0668105, 19.016277], [-1.1414222, 19.236645], [-1.2298009, 19.440725], [-1.3310627, 19.645458]], [[1.4259926, 15.7646], [1.6111839, 15.846195], [1.7587044, 15.989578], [1.8432302, 16.184969], [1.8448378, 16.40163], [1.7689266, 16.6186], [1.6548088, 16.825138], [1.5284712, 17.018316], [1.3935452, 17.211056], [1.2893424, 17.39262], [1.1932862, 17.583086], [1.1092286, 17.791151], [1.0412426, 18.021265], [0.9927386, 18.290586], [0.9853153, 18.515282], [1.0098146, 18.788313], [1.0625118, 19.016058], [1.1371225, 19.236425], [1.229574, 19.444962], [1.3267617, 19.64524]]], assets: { loopScene: "./assets/images/image-027.webp", loopSpriteRect: { x: 0, y: 57, width: 2100, height: 1243, imageWidth: 2100, imageHeight: 1300 } } } });
  Object.freeze(Object.keys(fr));
  var e_ = Math.max(...Object.values(fr).map((s) => s.conveyorCapacity));
  var t_ = Math.max(...Object.values(fr).flatMap((s) => s.queueCapacities));
  function n_(s) {
    return fr[s] ?? fr.dualQueue2;
  }
  var Cn = Math.PI / 180;
  var Ji = Object.freeze({ aboardSmoke: Object.freeze({ burst: 20, lifetime: Object.freeze([0.3, 0.4]), speed: Object.freeze([0.3, 0.8]), size: Object.freeze([0.06, 0.12]), localPosition: Object.freeze([0, 0.05, -0.25]) }), ribbon: Object.freeze({ burst: 50, lifetime: Object.freeze([0.6, 1.2]), speed: Object.freeze([6, 8]), speedOverLifetime: Object.freeze([[0, 1], [0.38, 0.85], [1, 0.18]]), moveRange: 2.15, initialSize: Object.freeze([0.1, 0.15]), sizeOverLifetime: Object.freeze([[0, 0.45], [1, 1.45]]), fadeOutSpeed: 0.35, atlas: Object.freeze({ columns: 3, rows: 3, frames: 9 }), localPosition: Object.freeze([0.03, 0.17, 0.25]), localEuler: Object.freeze([-111.451, 12.11, -11.293]), coneDegrees: 25, gravity: -7.85 }), ribbonSmoke: Object.freeze({ burst: Object.freeze([6, 8]), lifetime: Object.freeze([0.4, 0.7]), speed: Object.freeze([6, 10]), speedOverLifetime: Object.freeze([[0, 1], [0.22, 0.55], [1, 0.08]]), moveRange: 1.35, initialSize: Object.freeze([0.1, 0.32]), sizeOverLifetime: Object.freeze([[0, 0.45], [1, 1.45]]), fadeOutSpeed: 0.28, localPosition: Object.freeze([0.01, 0.41, 0.16]), localEuler: Object.freeze([-111.451, 12.11, -11.293]), coneDegrees: 25, gravity: -7.85 }), hit: Object.freeze({ emitters: Object.freeze([Object.freeze({ name: "ParticleHit_2", texture: "hitCircle", material: "Circle_01_Add", delay: 0.02, burst: 2, lifetime: [0.2, 0.2], speed: [0, 0], initialSize: [0.4, 0.4], sizeOverLifetime: [[0, 0.05115664], [1, 1]], colorOverLifetime: [{ t: 0, color: [1, 1, 1], alpha: 0 }, { t: 0.026474, color: [1, 0.8937694, 0], alpha: 1 }, { t: 0.40589, color: [1, 0.8937694, 0], alpha: 0.39215687 }, { t: 0.997055, color: [1, 0.8937694, 0], alpha: 0 }], blending: "additive", localEuler: [-90, 0, 0], startRotation: [0, Math.PI * 2] }), Object.freeze({ name: "ParticleHit_1", texture: "hitRound2", material: "Round_02_Add", delay: 0, burst: 2, lifetime: [0.15, 0.15], speed: [0, 0], initialSize: [0.4, 0.4], sizeOverLifetime: [[0, 1], [1, 1]], colorOverLifetime: [{ t: 0, color: [1, 1, 1], alpha: 1 }, { t: 0.379416, color: [1, 1, 1], alpha: 1 }, { t: 0.997055, color: [1, 1, 1], alpha: 0 }], blending: "additive", localEuler: [-90, 0, 0], startRotation: [0, Math.PI * 2] }), Object.freeze({ name: "ParticleHit", texture: "hitRound1", material: "Round_01_Add", delay: 0.03, burst: [9, 10], lifetime: [0.1, 0.3], speed: [4, 6], initialSize: [5e-3, 0.04], sizeOverLifetime: [[0, 0], [0.2368057, 0.052092046], [0.3267007, 1], [1, 0]], colorOverLifetime: [{ t: 0, color: [1, 1, 1], alpha: 1 }, { t: 1, color: [1, 1, 1], alpha: 1 }], blending: "additive", coneDegrees: 50, localEuler: [0, 90, 0], startRotation: [0, Math.PI * 2] })]) }), smokeTrail: Object.freeze({ name: "ParticleTrail", texture: "smokeTrail", material: "Round_01_Alp", rateOverTime: 25, lifetime: [0.2, 0.3], speed: [0.2, 0.3], initialSize: [0.06, 0.15], sizeOverLifetime: [[0, 0.60634995], [0.1144952, 0.95818204], [0.5231409, 1], [1, 0.2797222]], colorOverLifetime: [{ t: 0, color: [1, 1, 1], alpha: 0 }, { t: 0.091173, color: [1, 1, 1], alpha: 1 }, { t: 0.652949, color: [1, 1, 1], alpha: 1 }, { t: 1, color: [1, 1, 1], alpha: 0 }], localPosition: [0, 0.08, -0.46], localEuler: [0, 180, 0], shapeScale: [1, 0.5, 1], gravity: -0.5, blending: "normal" }) });
  function jt(s) {
    return Array.isArray(s) ? _e.lerp(s[0], s[1], Math.random()) : s;
  }
  function i_(s) {
    return Array.isArray(s) ? _e.randInt(Math.round(s[0]), Math.round(s[1])) : Math.round(s);
  }
  function To(s, e) {
    if (!s?.length)
      return 1;
    if (e <= s[0][0])
      return s[0][1];
    const t = s.at(-1);
    if (e >= t[0])
      return t[1];
    let n = s[0], i = s[1];
    for (let o = 1; o < s.length && (i = s[o], !(e <= i[0])); o += 1)
      n = i;
    const r = Math.max(1e-4, i[0] - n[0]), a = (e - n[0]) / r;
    return _e.lerp(n[1], i[1], a);
  }
  function s_(s, e) {
    if (!s?.length)
      return { color: new Te(16777215), alpha: 1 };
    if (e <= s[0].t)
      return ku(s[0]);
    const t = s.at(-1);
    if (e >= t.t)
      return ku(t);
    let n = s[0], i = s[1];
    for (let a = 1; a < s.length && (i = s[a], !(e <= i.t)); a += 1)
      n = i;
    const r = (e - n.t) / Math.max(1e-4, i.t - n.t);
    return { color: new Te(_e.lerp(n.color[0], i.color[0], r), _e.lerp(n.color[1], i.color[1], r), _e.lerp(n.color[2], i.color[2], r)), alpha: _e.lerp(n.alpha, i.alpha, r) };
  }
  function ku(s) {
    return { color: new Te(s.color[0], s.color[1], s.color[2]), alpha: s.alpha };
  }
  function Vu(s, e) {
    const t = Math.acos(_e.lerp(Math.cos(e * Cn), 1, Math.random())), n = Math.random() * Math.PI * 2;
    return new P(Math.sin(t) * Math.cos(n), Math.sin(t) * Math.sin(n), Math.cos(t)).applyQuaternion(new Tt().setFromUnitVectors(new P(0, 0, 1), s.clone().normalize()));
  }
  function r_(s, e) {
    return s < 0.12 ? s / 0.12 : _e.clamp((1 - s) / e, 0, 1);
  }
  function a_(s, e, t) {
    if (!e)
      return s;
    const n = e.columns, i = e.rows, r = t % e.frames, a = r % n, o = Math.floor(r / n), l = s.clone();
    return l.repeat.set(1 / n, 1 / i), l.offset.set(a / n, 1 - (o + 1) / i), l.needsUpdate = true, l;
  }
  function o_(s, e) {
    return s ? [[0, Number.isFinite(Number(s.speedStart)) ? Number(s.speedStart) : e[0][1]], [_e.clamp(Number(s.speedMidTime), 0, 1), Number.isFinite(Number(s.speedMid)) ? Number(s.speedMid) : e[1][1]], [1, Number.isFinite(Number(s.speedEnd)) ? Number(s.speedEnd) : e.at(-1)[1]]] : e;
  }
  function l_(s, e) {
    return Number.isFinite(Number(s?.moveRange)) ? Number(s.moveRange) : e;
  }
  function Hu(s, e = 1) {
    const t = Number(s);
    return Number.isFinite(t) && t > 0 ? t : e;
  }
  function c_(s, e) {
    const t = { ParticleHit_2: "particleHit2SizeScale", ParticleHit_1: "particleHit1SizeScale", ParticleHit: "particleHitSizeScale" };
    return Hu(s?.sizeScale) * Hu(s?.[t[e]]);
  }
  function Gu(s) {
    s.sprite.parent?.remove(s.sprite);
    s.material.dispose();
    s.ownsTexture && s.material.map?.dispose();
  }
  function u_(s) {
    return ["colliding", "moving-to-spot", "departing"].includes(s.state);
  }
  var VehicleEffects = class {
    constructor({ scene: e, vehicleViews: t, spotRoots: n, textures: i, effectsTuning: r = {} }) {
      this.scene = e;
      this.vehicleViews = t;
      this.spotRoots = n;
      this.textures = i;
      this.effectsTuning = r;
      this.particles = [];
      this.previousSpotVehicles = null;
      this.lastTime = null;
      this.lastCollisionContactKey = null;
      this.smokeTrailRemainders = /* @__PURE__ */ new Map();
    }
    clear() {
      for (const e of this.particles)
        Gu(e);
      this.particles.length = 0;
      this.previousSpotVehicles = null;
      this.lastTime = null;
      this.lastCollisionContactKey = null;
      this.smokeTrailRemainders.clear();
    }
    update(e) {
      this.lastTime !== null && e.time < this.lastTime && this.clear();
      const t = this.lastTime === null ? 0 : Math.max(0, e.time - this.lastTime);
      this.spawnSnapshotEvents(e);
      this.spawnSmokeTrails(e, t);
      this.lastTime = e.time;
      this.updateParticles(t);
    }
    spawnSnapshotEvents(e) {
      const t = e.spots.map((i) => i.vehicleId);
      if (this.previousSpotVehicles && t.forEach((i, r) => {
        i === null && this.previousSpotVehicles[r] !== null && this.spawnRibbon(r);
      }), this.previousSpotVehicles = t, e.lastEvent?.type !== "vehicle-collision-contact") {
        this.lastCollisionContactKey = null;
        return;
      }
      const n = `${e.lastEvent.vehicleId}:${e.lastEvent.targetId}`;
      n !== this.lastCollisionContactKey && (this.lastCollisionContactKey = n, this.spawnHit(e.lastEvent.vehicleId, e.lastEvent.targetId));
    }
    spawnSmokeTrails(e, t) {
      if (t <= 0 || !this.textures.smokeTrail)
        return;
      const n = Ji.smokeTrail;
      for (const i of e.vehicles ?? []) {
        if (!u_(i)) {
          this.smokeTrailRemainders.delete(i.id);
          continue;
        }
        const r = this.vehicleViews.get(i.id);
        if (!r)
          continue;
        const a = (this.smokeTrailRemainders.get(i.id) ?? 0) + n.rateOverTime * t, o = Math.floor(a);
        this.smokeTrailRemainders.set(i.id, a - o);
        for (let l = 0; l < o; l += 1)
          this.spawnSmokeTrailParticle(r, n);
      }
    }
    updateParticles(e) {
      for (let t = this.particles.length - 1; t >= 0; t -= 1) {
        const n = this.particles[t];
        if (n.age += e, n.age < n.delay)
          continue;
        const i = n.age - n.delay;
        if (i >= n.lifetime) {
          Gu(n);
          this.particles.splice(t, 1);
          continue;
        }
        const r = i / n.lifetime;
        n.gravityVelocity += n.gravity * e;
        const a = To(n.speedOverLifetime, r);
        n.velocity.copy(n.direction).multiplyScalar(n.initialSpeed * a);
        n.velocity.y += n.gravityVelocity;
        n.sprite.position.addScaledVector(n.velocity, e);
        const o = n.sprite.position.clone().sub(n.origin), l = o.length();
        if (n.moveRange > 0 && l > n.moveRange && n.sprite.position.copy(n.origin).add(o.multiplyScalar(n.moveRange / l)), n.useColorOverLifetime) {
          const h = s_(n.colorOverLifetime, r);
          n.material.color.copy(h.color);
          n.material.opacity = h.alpha * n.opacity;
        } else
          n.material.opacity = r_(r, n.fadeOutSpeed) * n.opacity;
        const c = n.initialSize * To(n.sizeOverLifetime, r);
        n.sprite.scale.setScalar(c);
        n.material.rotation += n.spin * e;
      }
    }
    spawnAboardSmoke(e) {
      const t = this.vehicleViews.get(e);
      if (!t || !this.textures.aboardSmoke)
        return;
      const n = Ji.aboardSmoke;
      for (let i = 0; i < n.burst; i += 1) {
        const r = new P(_e.randFloatSpread(0.7), _e.randFloat(0.45, 1), _e.randFloatSpread(0.7)).normalize();
        this.addParticle({ parent: t, texture: this.textures.aboardSmoke, position: new P(...n.localPosition), velocity: r.multiplyScalar(jt(n.speed)), lifetime: jt(n.lifetime), initialSize: jt(n.size), sizeOverLifetime: [[0, 0.45], [1, 1.45]], fadeOutSpeed: 0.35, speedOverLifetime: [[0, 1], [1, 0.2]], moveRange: 0, opacity: 0.82, gravity: 0, color: 16777215 });
      }
    }
    spawnRibbon(e) {
      const t = this.spotRoots[e];
      if (!t)
        return;
      t.updateWorldMatrix(true, false);
      this.spawnSpotBurst(t, Ji.ribbon, this.textures.ribbon, true, void 0, this.effectsTuning.ribbon);
      const n = Math.round(jt(Ji.ribbonSmoke.burst));
      this.spawnSpotBurst(t, Ji.ribbonSmoke, this.textures.ribbonSmoke, false, n, this.effectsTuning.ribbonSmoke);
    }
    spawnHit(e, t) {
      const n = this.vehicleViews.get(e), i = this.vehicleViews.get(t);
      if (!n || !i)
        return;
      n.updateWorldMatrix(true, false);
      i.updateWorldMatrix(true, false);
      const r = n.getWorldPosition(new P()), a = i.getWorldPosition(new P()), o = r.add(a).multiplyScalar(0.5);
      o.y += 0.42;
      const l = a.sub(r).normalize();
      for (const c of Ji.hit.emitters)
        this.spawnHitEmitter(o, l, c);
    }
    spawnHitEmitter(e, t, n) {
      const i = this.textures[n.texture];
      if (!i)
        return;
      const r = t.lengthSq() > 0 ? t : new P(0, 0, 1), a = new Tt().setFromEuler(new gt((n.localEuler?.[0] ?? 0) * Cn, (n.localEuler?.[1] ?? 0) * Cn, (n.localEuler?.[2] ?? 0) * Cn, "XYZ")), o = r.clone().applyQuaternion(a).normalize(), l = i_(n.burst), c = c_(this.effectsTuning.hit, n.name);
      for (let h = 0; h < l; h += 1) {
        const u = jt(n.speed), d = n.coneDegrees ? Vu(o, n.coneDegrees) : new P(0, 1, 0);
        this.addParticle({ parent: this.scene, texture: i, position: e.clone(), velocity: d.multiplyScalar(u), lifetime: jt(n.lifetime), initialSize: jt(n.initialSize) * c, sizeOverLifetime: n.sizeOverLifetime, fadeOutSpeed: 0.35, speedOverLifetime: [[0, 1], [1, 1]], moveRange: 0, opacity: 1, gravity: 0, color: 16777215, blending: n.blending, delay: n.delay, colorOverLifetime: n.colorOverLifetime, spin: 0, rotation: jt(n.startRotation) });
      }
    }
    spawnSmokeTrailParticle(e, t) {
      e.updateWorldMatrix(true, false);
      const n = e.localToWorld(new P(...t.localPosition));
      n.x += _e.randFloatSpread(t.shapeScale[0] * 0.08);
      n.y += _e.randFloatSpread(t.shapeScale[1] * 0.08);
      n.z += _e.randFloatSpread(t.shapeScale[2] * 0.08);
      const i = e.getWorldQuaternion(new Tt()), r = new Tt().setFromEuler(new gt(t.localEuler[0] * Cn, t.localEuler[1] * Cn, t.localEuler[2] * Cn, "XYZ")), a = new P(0, 0, 1).applyQuaternion(i.multiply(r));
      this.addParticle({ parent: this.scene, texture: this.textures.smokeTrail, position: n, velocity: a.multiplyScalar(jt(t.speed)), lifetime: jt(t.lifetime), initialSize: jt(t.initialSize), sizeOverLifetime: t.sizeOverLifetime, fadeOutSpeed: 0.35, speedOverLifetime: [[0, 1], [1, 1]], moveRange: 0, opacity: 1, gravity: t.gravity, color: 16777215, blending: t.blending, colorOverLifetime: t.colorOverLifetime, spin: 0, rotation: 0 });
    }
    spawnSpotBurst(e, t, n, i, r = t.burst, a = null) {
      if (!n)
        return;
      const o = e.localToWorld(new P(...t.localPosition)), l = e.getWorldQuaternion(new Tt()), c = new Tt().setFromEuler(new gt(t.localEuler[0] * Cn, t.localEuler[1] * Cn, t.localEuler[2] * Cn, "XYZ")), h = new P(0, 0, 1).applyQuaternion(l.multiply(c));
      for (let u = 0; u < r; u += 1) {
        const d = Vu(h, t.coneDegrees).multiplyScalar(jt(t.speed));
        this.addParticle({ parent: this.scene, texture: n, position: o.clone(), velocity: d, lifetime: jt(t.lifetime), initialSize: jt(t.initialSize), sizeOverLifetime: t.sizeOverLifetime, fadeOutSpeed: t.fadeOutSpeed, speedOverLifetime: o_(a, t.speedOverLifetime), moveRange: l_(a, t.moveRange), opacity: i ? 1 : 0.75, gravity: t.gravity, color: i ? new Te().setHSL(u / r, 0.85, 0.62) : 16777215, atlas: t.atlas, atlasFrame: t.atlas ? u % t.atlas.frames : void 0 });
      }
    }
    addParticle({ parent: e, texture: t, position: n, velocity: i, lifetime: r, initialSize: a, sizeOverLifetime: o, fadeOutSpeed: l, speedOverLifetime: c, moveRange: h, opacity: u, gravity: d, color: f, atlas: g, atlasFrame: v, blending: m = "normal", delay: p = 0, colorOverLifetime: w = null, spin: y = _e.randFloatSpread(5), rotation: x = 0 }) {
      const C = a_(t, g, v ?? 0), A = new ya({ map: C, color: f, transparent: true, opacity: 0, depthWrite: false, blending: m === "additive" ? Uo : oi });
      A.rotation = x;
      const R = new Sl(A);
      R.position.copy(n);
      R.scale.setScalar(a * To(o, 0));
      e.add(R);
      const D = i.length();
      this.particles.push({ sprite: R, material: A, velocity: i.clone(), direction: D > 0 ? i.clone().divideScalar(D) : new P(0, 1, 0), initialSpeed: D, gravityVelocity: 0, origin: n.clone(), lifetime: r, initialSize: a, sizeOverLifetime: o, fadeOutSpeed: l, speedOverLifetime: c, moveRange: h, opacity: u, gravity: d, ownsTexture: C !== t, spin: y, delay: p, colorOverLifetime: w, useColorOverLifetime: !!w, age: 0 });
    }
  };
  function d_({ width: s, height: e, fitWidth: t, fitHeight: n, padding: i = 0 }) {
    const r = Math.max(1, Number(s) || 1), a = Math.max(1, Number(e) || 1), o = r / a, l = Math.max(0.01, t + i * 2), c = Math.max(0.01, n + i * 2);
    return Math.max(c / 2, l / (2 * o));
  }
  function f_({ width: s, height: e, designWidth: t = 1080, designHeight: n = 2160, fitHeight: i }) {
    return Math.max(0.01, Number(i) / 2 || 0.01);
  }
  function p_(s, e) {
    const t = Math.max(0.01, Number(s) || 0.01), n = Math.min(179, Math.max(0.1, Number(e) || 0.1));
    return t / Math.tan(n * Math.PI / 360);
  }
  function ba(s, e, t) {
    return Math.min(t, Math.max(e, s));
  }
  function Wu(s, e, t) {
    if (e >= t)
      return 0;
    const n = (t - e) / 2;
    return ba(Number(s) || 0, -n, n);
  }
  function m_({ crop: s = {}, background: e = {} }) {
    const t = Math.max(1, Number(e.sourceWidth) || 1), n = Math.max(1, Number(e.sourceHeight) || 1), i = Math.max(0.01, Number(e.width) || 0.01), r = Math.max(0.01, Number(e.height) || 0.01), a = ba(Math.max(1, Number(s.width) || t), 1, t), o = ba(Math.max(1, Number(s.height) || n), 1, n), l = a, c = o, h = Wu(s.offsetX, l, t), u = Wu(s.offsetY, c, n);
    return { cropWidth: l, cropHeight: c, fitWidth: i * l / t, fitHeight: r * c / n, cropOffsetX: h * i / t, cropOffsetY: u * r / n, shortScreenScale: 1 };
  }
  function g_({ camera: s = {} }) {
    const e = Math.max(0.01, Number(s.fitWidth) || 0.01), t = Math.max(0.01, Number(s.fitHeight) || 0.01);
    return { fitWidth: e, fitHeight: t };
  }
  function v_(s, e = {}, t = "center") {
    if (!s.length)
      return [];
    const n = Number(e.offsetX) || 0, i = Number(e.offsetZ) || 0, r = Number.isFinite(Number(e.scaleX)) ? Number(e.scaleX) : 1, a = Number.isFinite(Number(e.scaleZ)) ? Number(e.scaleZ) : 1;
    let o, l;
    if (t === "entry")
      o = s[0].x, l = s[0].z;
    else {
      let c = 1 / 0, h = -1 / 0, u = 1 / 0, d = -1 / 0;
      for (const f of s)
        c = Math.min(c, f.x), h = Math.max(h, f.x), u = Math.min(u, f.z), d = Math.max(d, f.z);
      o = (c + h) / 2;
      l = (u + d) / 2;
    }
    return s.map((c) => ({ x: o + (c.x - o) * r + n, z: l + (c.z - l) * a + i }));
  }
  function x_(s, e) {
    return (s % e + e) % e;
  }
  function __(s, e, t, n, i) {
    return ((-s + t) / 2 + i * ((s - 2 * e + t) / 2 + i * (-s + 3 * e - 3 * t + n) / 6)) * i + (s + 4 * e + t) / 6;
  }
  function y_(s, e) {
    if (!s.length)
      return { x: 0, y: 0, z: 0 };
    if (s.length === 1)
      return { x: Number(s[0].x) || 0, y: Number(s[0].y) || 0, z: Number(s[0].z) || 0 };
    const t = s.length, n = ba(Number(e) || 0, 0, 1), i = t * n, r = Math.min(t - 1, Math.floor(i)), a = i - r, o = [-1, 0, 1, 2].map((c) => s[x_(r + c, t)]), l = (c) => __(Number(o[0][c]) || 0, Number(o[1][c]) || 0, Number(o[2][c]) || 0, Number(o[3][c]) || 0, a);
    return { x: l("x"), y: l("y"), z: l("z") };
  }
  var M_ = (s) => 1 - Math.pow(1 - s, 3);
  var Et = (s) => _e.degToRad(s);
  var Rl = 1.28;
  var Xu = "./assets/images/image-028.webp";
  var S_ = "dualQueue2";
  var wa = Object.freeze([{ baseColor: 16777215, emissionColor: 3581695 }, { baseColor: 16777215, emissionColor: 11393418 }, { baseColor: 16737073, emissionColor: 13911468 }, { baseColor: 16777215, emissionColor: 12875005 }, { baseColor: 16777215, emissionColor: 12939890 }, { baseColor: 16777215, emissionColor: 10786180 }, { baseColor: 16777215, emissionColor: 12623261 }, { baseColor: 16777215, emissionColor: 6668770 }, { baseColor: 16777215, emissionColor: 14060684 }, { baseColor: 16777215, emissionColor: 4868682 }, { baseColor: 16777215, emissionColor: 9141423 }]);
  var qn = new Te();
  var qu = new Te();
  function rd(s, e, t) {
    const n = e ?? null, i = t ?? null, r = s.map !== n || s.emissiveMap !== i;
    s.map = n;
    s.emissiveMap = i;
    r && (s.needsUpdate = true);
  }
  function b_(s) {
    return new P(0, 0, 1).applyEuler(new gt(Et(s.x ?? 0), Et(s.y ?? 0), Et(s.z ?? 0), "XYZ")).normalize();
  }
  function ad(s, e) {
    for (const [t, n] of Object.entries(e ?? {}))
      n && typeof n == "object" && !Array.isArray(n) ? (s[t] ??= {}, ad(s[t], n)) : s[t] = n;
    return s;
  }
  function w_(s, e) {
    const t = V.vehicleArea, n = Et(t.rotationDegrees), i = s - t.pivotX, r = e - t.pivotZ;
    return new Ue(t.pivotX + i * Math.cos(n) - r * Math.sin(n), t.pivotZ + i * Math.sin(n) + r * Math.cos(n));
  }
  function od(s) {
    const e = V.vehicleArea, t = e.positionUnitScale ?? Ge.mapScale, n = (s.x - e.positionPivotX) * t + e.positionPivotX, i = (s.z - e.positionPivotZ) * t + e.positionPivotZ, r = e.sourceRootX + n, a = e.sourceRootZ + i;
    return w_(r * e.unityToWorldScale + e.offsetX, a * e.unityToWorldScale * (e.mirrorZ ? -1 : 1) + e.offsetZ);
  }
  function Vs(s, e = V.vehicleArea.y) {
    const t = od(s);
    return new P(t.x, e, t.y);
  }
  function Ao(s, e = false) {
    const t = e ? { x: -s.x, z: -s.z } : s, n = Math.atan2(t.x, t.z) * 180 / Math.PI;
    return ld(n) + Et(V.facing.vehicleYawOffsetDegrees);
  }
  function ld(s) {
    const e = Et(s);
    return (V.vehicleArea.mirrorZ ? Math.PI - e : e) + Et(V.vehicleArea.rotationDegrees);
  }
  function E_([s, e]) {
    const t = V.path;
    return new P(s * t.scaleX + t.offsetX, t.groundY, (t.centerZ - e) * t.scaleZ + t.offsetZ);
  }
  function Yu(s, e, t) {
    const n = s.map((r) => E_(r)), i = v_(n, e, t);
    return n.map((r, a) => new P(i[a].x, r.y, i[a].z));
  }
  function Xs() {
    return n_(V.conveyorLayout?.selected ?? S_);
  }
  function Zu(s = Xs().id) {
    return V.conveyorLayouts?.[s] ?? { art: V.conveyorArt, curve: V.conveyorCurve, queueCurves: V.queueCurves };
  }
  function Ks(s) {
    return new P(s.x, s.y, s.z);
  }
  var ConveyorSpline = class extends Ql {
    constructor(e) {
      super();
      this.type = "DreamteckClosedBSplineCurve3";
      this.points = e.map(Ks);
    }
    getPoint(e, t = new P()) {
      const n = y_(this.points, e);
      return t.set(n.x, n.y, n.z);
    }
  };
  function A_(s, e) {
    return e === "bSpline" ? new ConveyorSpline(s) : new Dh(s.map(Ks), true, "catmullrom", 0.35);
  }
  function cd(s) {
    const e = s.length >= 2 ? s.map(Ks) : [Ks(s[0] ?? new P()), Ks(s[0] ?? new P())];
    return new Dh(e, false, "catmullrom", 0.35);
  }
  function C_(s, e, t) {
    const n = _e.clamp(e, 0, 1), i = _e.clamp(t, n, 1), r = Math.max(8, Math.ceil((i - n) * 36)), a = [];
    for (let o = 0; o <= r; o += 1) {
      const l = n + (i - n) * (o / r);
      a.push(s.getPointAt(l));
    }
    return cd(a);
  }
  function es(s) {
    return s.colorSpace = Je, s.wrapS = qt, s.wrapT = qt, s.needsUpdate = true, s;
  }
  function R_(s, e, t) {
    const n = V.passengerMaterial ?? {}, i = n.colors?.[e] ?? {}, r = wa[e] ?? wa[0], a = _e.clamp(n.baseColorStrength ?? 1, 0, 2), o = _e.clamp(n.brightness ?? 1, 0, 3), l = _e.clamp(n.emissionStrength ?? 1, 0, 5);
    qn.setHex(i.baseColor ?? r.baseColor);
    qu.setHex(i.emissionColor ?? r.emissionColor);
    rd(s, t, t);
    s.color.setRGB(_e.clamp(_e.lerp(1, qn.r, a) * o, 0, 3), _e.clamp(_e.lerp(1, qn.g, a) * o, 0, 3), _e.clamp(_e.lerp(1, qn.b, a) * o, 0, 3));
    s.emissive.copy(qu);
    s.emissiveIntensity = l;
    s.roughness = n.roughness ?? 0.58;
    s.metalness = n.metalness ?? 0;
    s.userData.passengerColorIndex = e;
  }
  function P_(s, e) {
    const t = V.passengerMaterial ?? {}, n = wa[e] ?? wa[0], i = t.solidColors?.[e] ?? n.emissionColor, r = _e.clamp(t.brightness ?? 1, 0, 3), a = _e.clamp(t.emissionStrength ?? 1, 0, 5);
    qn.setHex(i);
    rd(s, null, null);
    s.color.setRGB(_e.clamp(qn.r * r, 0, 3), _e.clamp(qn.g * r, 0, 3), _e.clamp(qn.b * r, 0, 3));
    s.emissive.copy(qn);
    s.emissiveIntensity = a;
    s.roughness = t.roughness ?? 0.58;
    s.metalness = t.metalness ?? 0;
    s.userData.passengerColorIndex = e;
  }
  function ts(s, e, t) {
    V.passengerMaterial?.mode === "solidColor" ? P_(s, e) : R_(s, e, t);
    refreshClayPaint(s, e);
  }
  async function I_(s, e) {
    e?.itemStart(s);
    let t;
    try {
      t = await fetch(s).then((v) => {
        if (!v.ok)
          throw new Error(`VAT mesh request failed: ${v.status}`);
        return v.arrayBuffer();
      });
      e?.itemEnd(s);
    } catch (v) {
      throw e?.itemError(s), e?.itemEnd(s), v;
    }
    const n = new DataView(t);
    if (String.fromCharCode(...new Uint8Array(t, 0, 4)) !== "VATM" || n.getUint32(4, true) !== 1)
      throw new Error("Unsupported VAT mesh binary.");
    const r = n.getUint32(8, true), a = n.getUint32(12, true);
    let o = 16;
    const l = (v) => {
      const m = new Float32Array(v);
      for (let p = 0; p < v; p += 1, o += 4)
        m[p] = n.getFloat32(o, true);
      return m;
    }, c = l(r * 3), h = l(r * 3), u = l(r * 2), d = new Uint32Array(a);
    for (let v = 0; v < a; v += 1, o += 4)
      d[v] = n.getUint32(o, true);
    const f = Float32Array.from({ length: r }, (v, m) => m), g = new Ft();
    return g.setAttribute("position", new kt(c, 3)), g.setAttribute("normal", new kt(h, 3)), g.setAttribute("uv", new kt(u, 2)), g.setAttribute("vatIndex", new kt(f, 1)), g.setIndex(new kt(d, 1)), g.computeBoundingBox(), g.computeBoundingSphere(), g;
  }
  async function D_(s, e, t, n) {
    n?.itemStart(s);
    let i;
    try {
      i = await fetch(s).then((a) => {
        if (!a.ok)
          throw new Error(`VAT texture request failed: ${a.status}`);
        return a.arrayBuffer();
      });
      n?.itemEnd(s);
    } catch (a) {
      throw n?.itemError(s), n?.itemEnd(s), a;
    }
    if (i.byteLength !== e * t * 8)
      throw new Error("Unexpected VAT texture size.");
    const r = new Rh(new Uint16Array(i), e, t, rn, Ss);
    return r.minFilter = Yt, r.magFilter = Yt, r.wrapS = qt, r.wrapT = qt, r.generateMipmaps = false, r.flipY = false, r.needsUpdate = true, r;
  }
  function ns(s, e, t = null) {
    const n = [];
    return s.traverse((i) => {
      !i.isMesh || t && !t(i) || (i.material = e, i.castShadow = false, i.receiveShadow = false, n.push(i));
    }), n;
  }
  function Ea(s) {
    s.userData.hitBasePosition = s.position.clone();
    s.userData.hitBaseRotation = s.rotation.clone();
  }
  function Pl(s, { color: e = 1513239, scale: t = Rl, depthTest: n = false } = {}) {
    s?.traverse?.((i) => {
      if (!i.isMesh && !i.isLineSegments || !i.userData.isArrowOutline)
        return;
      const r = Array.isArray(i.material) ? i.material : [i.material];
      for (const a of r)
        a && (a.color?.setHex(e), a.depthTest = !!n, "linewidth" in a && (a.linewidth = Math.max(1, t)), a.needsUpdate = true);
      i.userData.outlineBaseScale && i.scale.copy(i.userData.outlineBaseScale).multiplyScalar(t);
    });
  }
  function L_(s, e = {}) {
    const t = new yn({ color: e.color ?? 1513239, side: Lt, depthWrite: false, depthTest: !!e.depthTest, toneMapped: false }), n = new ar({ color: e.color ?? 1513239, depthWrite: false, depthTest: !!e.depthTest, toneMapped: false }), i = [];
    s.traverse((r) => {
      if (!r.isMesh || r.userData.isArrowOutline)
        return;
      const a = new Up(new Np(r.geometry, 25), n);
      i.push({ parent: r.parent, mesh: r, shell: new At(r.geometry, t), edge: a });
    });
    for (const { parent: r, mesh: a, shell: o, edge: l } of i) {
      const c = a.scale.clone();
      o.name = `${a.name || "Arrow"}_OutlineShell`;
      o.position.copy(a.position);
      o.quaternion.copy(a.quaternion);
      o.userData.outlineBaseScale = c.clone();
      o.scale.copy(o.userData.outlineBaseScale).multiplyScalar(e.scale ?? Rl);
      o.renderOrder = a.renderOrder - 1;
      o.userData.isArrowOutline = true;
      l.name = `${a.name || "Arrow"}_OutlineEdge`;
      l.position.copy(a.position);
      l.quaternion.copy(a.quaternion);
      l.userData.outlineBaseScale = c.clone();
      l.scale.copy(l.userData.outlineBaseScale).multiplyScalar(e.scale ?? Rl);
      l.renderOrder = a.renderOrder + 2;
      l.userData.isArrowOutline = true;
      a.renderOrder += 1;
      r.add(o, l);
    }
    Pl(s, e);
  }
  function Hs(s) {
    const e = new zt();
    return s.updateMatrixWorld(true), s.traverse((t) => {
      if (!t.isMesh)
        return;
      const n = t.geometry.clone();
      if (t.isSkinnedMesh && n.attributes.skinIndex) {
        t.skeleton.update();
        const r = n.attributes.position, a = new P();
        for (let o = 0; o < r.count; o += 1)
          a.fromBufferAttribute(r, o), t.applyBoneTransform(o, a), r.setXYZ(o, a.x, a.y, a.z);
        r.needsUpdate = true;
        n.deleteAttribute("skinIndex");
        n.deleteAttribute("skinWeight");
      }
      n.applyMatrix4(t.matrixWorld);
      n.computeBoundingBox();
      n.computeBoundingSphere();
      const i = new At(n);
      i.name = t.name;
      e.add(i);
    }), e;
  }
  function is(s, e) {
    s.updateMatrixWorld(true);
    let t = new Fn().setFromObject(s);
    const n = t.getSize(new P()), i = [];
    e.width && i.push(e.width / Math.max(n.x, 1e-4));
    e.height && i.push(e.height / Math.max(n.y, 1e-4));
    e.depth && i.push(e.depth / Math.max(n.z, 1e-4));
    const r = Math.min(...i);
    s.scale.multiplyScalar(r);
    s.updateMatrixWorld(true);
    t = new Fn().setFromObject(s);
    const a = t.getCenter(new P());
    return s.position.x -= a.x, s.position.y -= t.min.y, s.position.z -= a.z, s.updateMatrixWorld(true), s.userData.fittedSize = new Fn().setFromObject(s).getSize(new P()), s;
  }
  function U_(s) {
    const e = new zt();
    e.userData.vehicleId = s.id;
    const t = new Si({ color: ih[s.colorIndex].hex, roughness: 0.42 }), n = new At(new Ii(0.62, 0.4, 1.28), t);
    n.position.y = 0.25;
    n.userData.vehicleId = s.id;
    e.add(n);
    const i = new At(new Kl(0.15, 0.4, 3), new yn({ color: 16777215 }));
    return i.rotation.x = Math.PI / 2, i.position.set(0, 0.62, 0.1), i.userData.vehicleId = s.id, e.add(i), e.userData.bodyMeshes = [n], e.userData.hitMeshes = [n, i], Ea(n), Ea(i), e;
  }
  function ju(s) {
    const e = new zt();
    e.scale.setScalar(s);
    e.userData.personSlots = [];
    const t = V.passengers.groupSpacing;
    for (let n = 0; n < 4; n += 1) {
      const i = new zt(), r = new At(new jl(0.075, 0.16, 3, 6), new Si({ color: 16777215, roughness: 0.62 }));
      r.position.y = 0.2;
      i.add(r);
      i.userData.fallback = r;
      i.position.set((n - 1.5) * t, 0, 0);
      e.userData.personSlots.push(i);
      e.add(i);
    }
    return e;
  }
  var BusSceneRenderer = class {
    constructor(e, t, n = {}) {
      this.canvas = e;
      this.onVehicleClick = t;
      this.hooks = n;
      this.renderer = new vx({ canvas: e, antialias: true, alpha: true });
      this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      this.renderer.outputColorSpace = Je;
      this.renderer.setClearColor(15328213, 1);
      this.scene = new Tp();
      this.camera = new Xt(V.camera.fovDegrees, 1, 0.1, 1e3);
      this.raycaster = new Um();
      this.pointer = new Ue();
      this.loadingManager = new zh();
      this.loadingManager.onProgress = (i, r, a) => {
        this.hooks.onLoadingProgress?.(a > 0 ? r / a : 0);
      };
      this.loadingManager.onLoad = () => {
        this.hooks.onLoadingProgress?.(1);
      };
      this.textureLoader = new kh(this.loadingManager);
      this.artworkTextureCache = /* @__PURE__ */ new Map();
      this.fbxLoader = new Hx(this.loadingManager);
      this.vehicleViews = /* @__PURE__ */ new Map();
      this.passengerViews = [];
      this.queuePassengerViews = [[], []];
      this.spotRoots = [];
      this.spotPositions = [];
      this.seatCountBoards = [];
      this.passengerMaterials = [];
      this.passengerColorTextures = [];
      this.vehicleMaterials = [];
      this.vehicleColorTextures = [];
      this.vatTimeUniform = { value: 0 };
      this.boardingViews = [];
      this.vehicleBoardingPulses = /* @__PURE__ */ new Map();
      this.initialEntryPathStates = /* @__PURE__ */ new Map();
      this.queueEntryPathStates = /* @__PURE__ */ new Map();
      this.lastBoardingEventId = 0;
      this.vehicleEffects = null;
      this.guideHand = null;
      this.guideHandMaterial = null;
      this.firstClickGuideMask = this.createFirstClickGuideMask();
      this.vehiclePathLines = [];
      this.vehicleDeparturePathLines = [];
      this.lastSnapshot = null;
      this.lastGame = null;
      this.buildWorld();
      this.applyTuning();
      this.ready = this.loadUnityAssets();
      window.addEventListener("resize", () => this.resize());
      "ResizeObserver" in window && (this.resizeObserver = new ResizeObserver(() => this.resize()), this.resizeObserver.observe(e));
    }
    createFirstClickGuideMask() {
      const e = this.canvas.parentElement;
      if (!e)
        return null;
      const t = document.createElement("div");
      t.className = "first-click-guide-mask";
      t.hidden = true;
      const n = {};
      for (const a of ["top", "right", "bottom", "left"]) {
        const o = document.createElement("div");
        o.className = `first-click-guide-mask-piece is-${a}`;
        n[a] = o;
        t.append(o);
      }
      const i = document.createElement("div");
      i.className = "first-click-guide-hole";
      t.append(i);
      const r = document.createElement("img");
      return r.className = "first-click-guide-hand", r.alt = "", r.draggable = false, r.src = Xu, t.append(r), e.append(t), { root: t, pieces: n, hole: i, hand: r };
    }
    buildWorld() {
      this.hemisphereLight = new vm();
      this.directionalLight = new Hh();
      this.directionalLight.name = "Directional Light";
      this.directionalLightTarget = new ot();
      this.directionalLightTarget.name = "Directional Light Target";
      this.directionalLight.target = this.directionalLightTarget;
      this.scene.add(this.hemisphereLight, this.directionalLight, this.directionalLightTarget);
      this.applySceneLighting();
      this.backgroundPlane = this.makeArtworkPlane(Ge.assets.background);
      this.backgroundPlane.rotation.set(0, 0, 0);
      this.backgroundPlane.material.depthWrite = false;
      this.backgroundPlane.renderOrder = -100;
      this.backgroundPlane.material.color.setHex(16773850);
      const e = Xs();
      this.loopPlane = this.makeArtworkPlane(e.assets.loopScene, e.assets.loopSpriteRect);
      this.loopPlane.material.color.setHex(16774372);
      this.camera.add(this.backgroundPlane);
      this.scene.add(this.camera, this.loopPlane);
      this.buildPathCurves();
      this.buildSpots();
      this.buildGuideHand();
      for (const t of Ge.vehicles) {
        const n = U_(t);
        this.vehicleViews.set(t.id, n);
        this.scene.add(n);
      }
      for (let t = 0; t < e_; t += 1) {
        const n = ju(V.passengers.modelScale);
        n.visible = false;
        this.passengerViews.push(n);
        this.scene.add(n);
      }
      for (let t = 0; t < Ge.queueCount; t += 1)
        for (let n = 0; n < t_; n += 1) {
          const i = ju(V.passengers.modelScale);
          i.visible = false;
          this.queuePassengerViews[t].push(i);
          this.scene.add(i);
        }
    }
    makeArtworkPlane(e, t = null) {
      const n = new yn({ color: 16777215, transparent: true, depthWrite: false, alphaTest: 0.02, blending: oi, fog: false, side: Lt });
      let i = this.artworkTextureCache.get(e);
      i || (i = this.textureLoader.load(e, (a) => {
        a.colorSpace = Je;
        a.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
        a.needsUpdate = true;
      }), i.colorSpace = Je, i.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy()), this.artworkTextureCache.set(e, i));
      this.applyArtworkTextureRect(i, t);
      n.map = i;
      n.needsUpdate = true;
      const r = new At(new ys(1, 1), n);
      return r.rotation.x = -Math.PI / 2, r.userData.artworkUrl = e, r;
    }
    applyArtworkTextureRect(e, t = null) {
      e.wrapS = qt;
      e.wrapT = qt;
      t ? (e.repeat.set(t.width / t.imageWidth, t.height / t.imageHeight), e.offset.set(t.x / t.imageWidth, t.y / t.imageHeight)) : (e.repeat.set(1, 1), e.offset.set(0, 0));
      e.needsUpdate = true;
    }
    setArtworkPlaneTexture(e, t, n = null) {
      if (!e || e.userData.artworkUrl === t)
        return;
      let i = this.artworkTextureCache.get(t);
      i || (i = this.textureLoader.load(t, (r) => {
        r.colorSpace = Je;
        r.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
        r.needsUpdate = true;
      }), this.artworkTextureCache.set(t, i));
      this.applyArtworkTextureRect(i, n);
      e.material.map = i;
      e.material.needsUpdate = true;
      e.userData.artworkUrl = t;
    }
    buildGuideHand() {
      const e = new ya({ transparent: true, depthWrite: false, depthTest: false, opacity: V.vehicleGuideHand.opacity ?? 1 });
      e.map = this.textureLoader.load(Xu, (n) => {
        n.colorSpace = Je;
        n.wrapS = ms;
        n.repeat.x = -1;
        n.offset.x = 1;
        n.needsUpdate = true;
      });
      const t = new Sl(e);
      t.renderOrder = 1e3;
      t.visible = false;
      this.guideHand = t;
      this.guideHandMaterial = e;
      this.scene.add(t);
    }
    buildPathCurves() {
      const e = Xs(), t = Zu(e.id);
      this.activeConveyorLayout = e;
      this.curve = A_(Yu(e.splinePoints, t.curve, "center"), e.splineType);
      this.fullQueueCurves = e.queuePaths.map((n, i) => cd(Yu(n, t.queueCurves[i], "entry")));
      this.entryPercents = this.calculateConveyorEntryPercents();
      this.updateQueueCurvesForCamera();
    }
    calculateConveyorEntryPercents(e = 2048) {
      return this.curve ? (this.fullQueueCurves ?? []).map((t) => {
        const n = t.getPointAt(0);
        let i = 0, r = 1 / 0;
        for (let a = 0; a < e; a += 1) {
          const o = a / e, l = this.curve.getPointAt(o).distanceToSquared(n);
          l < r && (r = l, i = o);
        }
        return i;
      }) : [];
    }
    updateQueueCurvesForCamera() {
      const e = this.queueCurves;
      this.queueCurves = this.fullQueueCurves.map((t) => this.makeVisibleQueueCurve(t));
      e && this.lastSnapshot?.time === 0 && this.initialEntryPathStates.clear();
    }
    makeVisibleQueueCurve(e) {
      if (!e)
        return null;
      const t = Math.max(1e-4, e.getLength()), n = Ge.passengerQueue ?? {}, i = n.spacing ?? 0.4, r = (n.screenEdgeOffsetSpacing ?? 4) * i, a = (u) => {
        const d = u.clone().project(this.camera);
        return d.z >= -1 && d.z <= 1 && d.x >= -1 && d.x <= 1 && d.y >= -1 && d.y <= 1;
      };
      if (!a(e.getPointAt(0)))
        return e;
      let o = 0, l = 1, c = 0;
      for (let u = 0; u < 30; u += 1) {
        const d = (o + l) * 0.5;
        a(e.getPointAt(d)) ? (c = d, o = d) : l = d;
      }
      const h = Math.min(1, c + r / t);
      return C_(e, 0, h);
    }
    buildSpots() {
      for (let e = 0; e < V.parkingSpots.count; e += 1) {
        const t = new zt(), n = this.createSeatCountBoard();
        n.visible = false;
        n.renderOrder = 40;
        const i = new At(new Ii(0.82, 0.04, 1.42), new Si({ color: 11971019, roughness: 0.76 }));
        i.position.y = 0.02;
        t.add(i, n);
        this.spotRoots.push(t);
        this.spotPositions.push(new P());
        this.seatCountBoards.push(n);
        this.scene.add(t);
      }
    }
    clearVehiclePathLines() {
      for (const e of [...this.vehiclePathLines, ...this.vehicleDeparturePathLines])
        this.scene.remove(e), e.geometry.dispose(), e.material.dispose();
      this.vehiclePathLines.length = 0;
      this.vehicleDeparturePathLines.length = 0;
    }
    makeVehiclePathLine(e, t, n = V.vehiclePath.y) {
      const i = [], r = Math.max(8, Math.ceil(e.length / 0.08));
      for (let l = 0; l <= r; l += 1) {
        const c = _r(e, e.length * (l / r)), h = Vs(c.position, n);
        i.push(h);
      }
      const a = new Ft().setFromPoints(i), o = new Zl(a, t.clone());
      return o.renderOrder = 80, o.frustumCulled = false, o;
    }
    updateVehiclePathPreview(e = this.lastSnapshot, t = this.lastGame) {
      if (this.clearVehiclePathLines(), !e || !t)
        return;
      const n = V.vehiclePath;
      if (n?.enabled) {
        const i = e.spots.findIndex((r) => r.vehicleId === null);
        if (i >= 0) {
          const r = t.getSpotPosition(i), a = new ar({ color: n.color ?? 2160383, transparent: true, opacity: n.opacity ?? 0.88, linewidth: n.lineWidth ?? 3, depthTest: false, depthWrite: false });
          for (const o of e.vehicles) {
            if (o.state !== "parked")
              continue;
            const l = t.getBlockers(o.id);
            if (l.length && !n.showBlocked)
              continue;
            const c = rh(o, r, n), h = os(c, n), u = this.makeVehiclePathLine(h, a, n.y);
            u.material.opacity = l.length ? (n.opacity ?? 0.88) * 0.35 : n.opacity ?? 0.88;
            this.vehiclePathLines.push(u);
            this.scene.add(u);
          }
          a.dispose();
        }
      }
      this.updateVehicleDeparturePathPreview(e, t);
    }
    updateVehicleDeparturePathPreview(e = this.lastSnapshot, t = this.lastGame) {
      const n = V.vehicleDeparturePath;
      if (!n?.enabled || !e || !t)
        return;
      const i = new ar({ color: n.color ?? 16762967, transparent: true, opacity: n.opacity ?? 0.88, linewidth: n.lineWidth ?? 3, depthTest: false, depthWrite: false });
      for (const r of e.spots) {
        if (r.vehicleId === null)
          continue;
        const a = t.getSpotPosition(r.index), o = os(ah(a, n), n), l = o.segments.at(-1)?.p1 ?? a, c = os([l, { x: n.exitTargetX ?? 4.2, z: l.z + (n.exitTargetZOffset ?? 0) }], n);
        for (const h of [o, c]) {
          const u = this.makeVehiclePathLine(h, i, n.y);
          this.vehicleDeparturePathLines.push(u);
          this.scene.add(u);
        }
      }
      i.dispose();
    }
    createSeatCountBoard() {
      const e = new zt(), t = new yn({ color: 16777215, transparent: true, depthWrite: false, side: Lt }), n = new At(new ys(1, 1), t);
      n.rotation.x = -Math.PI / 2;
      n.position.y = 0.028;
      const i = document.createElement("canvas");
      i.width = 256;
      i.height = 160;
      const r = new Fp(i);
      r.colorSpace = Je;
      const a = new Sl(new ya({ map: r, transparent: true, depthWrite: false }));
      return a.position.set(0, 0.052, 0), a.scale.set(0.42, 0.26, 1), e.userData.textSprite = a, e.add(n, a), e.userData.boardMesh = n, e.userData.textCanvas = i, e.userData.textTexture = r, e;
    }
    async loadUnityAssets() {
      try {
        const e = Ge.assets.models, t = e.vehicleBySeats, [n, i, r, a, o, l, c, h, u, d, f, g, v, m, p, w, y, x, C, A, R, D, M, S, ...E] = await Promise.all([I_(e.passengerVatMesh, this.loadingManager), D_(e.passengerVatTexture, Ge.assets.passengerAnimations.textureWidth, Ge.assets.passengerAnimations.textureHeight, this.loadingManager), this.fbxLoader.loadAsync(e.shadow), this.fbxLoader.loadAsync(e.arrow), this.fbxLoader.loadAsync(t[4]), this.fbxLoader.loadAsync(t[6]), this.fbxLoader.loadAsync(t[10]), this.fbxLoader.loadAsync(e.parkingSpot), this.fbxLoader.loadAsync(e.vehicleShadowBySeats[4]), this.fbxLoader.loadAsync(e.vehicleShadowBySeats[6]), this.fbxLoader.loadAsync(e.vehicleShadowBySeats[10]), this.textureLoader.loadAsync(Ge.assets.textures.shadow), this.textureLoader.loadAsync(Ge.assets.textures.parkingSpot), this.textureLoader.loadAsync(Ge.assets.textures.seatCountBoard), this.textureLoader.loadAsync(Ge.assets.textures.vehicleShadowBySeats[4]), this.textureLoader.loadAsync(Ge.assets.textures.vehicleShadowBySeats[6]), this.textureLoader.loadAsync(Ge.assets.textures.vehicleShadowBySeats[10]), this.textureLoader.loadAsync(Ge.assets.textures.effects.aboardSmoke), this.textureLoader.loadAsync(Ge.assets.textures.effects.ribbon), this.textureLoader.loadAsync(Ge.assets.textures.effects.ribbonSmoke), this.textureLoader.loadAsync(Ge.assets.textures.effects.hitCircle), this.textureLoader.loadAsync(Ge.assets.textures.effects.hitRound2), this.textureLoader.loadAsync(Ge.assets.textures.effects.hitRound1), this.textureLoader.loadAsync(Ge.assets.textures.effects.smokeTrail), ...Ge.assets.colorTextures.map((H) => this.textureLoader.loadAsync(H))]);
        this.vehicleColorTextures = E.map(es);
        this.passengerColorTextures = this.vehicleColorTextures;
        this.passengerVatTexture = i;
        es(v);
        es(m);
        es(g);
        [p, w, y].forEach(es);
        [x, C, A, R, D, M, S].forEach(es);
        this.vehicleEffects = new VehicleEffects({ scene: this.scene, vehicleViews: this.vehicleViews, spotRoots: this.spotRoots, textures: { aboardSmoke: x, ribbon: C, ribbonSmoke: A, hitCircle: R, hitRound2: D, hitRound1: M, smokeTrail: S }, effectsTuning: V.effects });
        this.passengerMaterials = this.passengerColorTextures.map((H, X) => {
          const W = new Si({ roughness: 0.58, metalness: 0 });
          return ts(W, X, H), W;
        });
        this.vehicleMaterials = this.vehicleColorTextures.map((H) => new Si({ map: H, roughness: 0.58, metalness: 0 }));
        this.shadowMaterial = new yn({ map: g, transparent: true, opacity: V.shadows.opacity, depthWrite: false, side: Lt });
        this.vehicleShadowMaterials = { 4: new yn({ map: p, transparent: true, opacity: V.vehicleShadows.opacity, depthWrite: false, side: Lt }), 6: new yn({ map: w, transparent: true, opacity: V.vehicleShadows.opacity, depthWrite: false, side: Lt }), 10: new yn({ map: y, transparent: true, opacity: 0.8, depthWrite: false, side: Lt }) };
        this.parkingMaterial = new Si({ map: v, roughness: 0.68, transparent: true, alphaTest: 0.02 });
        this.seatCountBoardTexture = m;
        const L = new zt(), O = new At(n);
        O.userData.isVatPassenger = true;
        O.frustumCulled = false;
        L.add(O);
        this.personTemplate = is(L, { height: V.passengers.modelHeight });
        this.shadowTemplate = is(Hs(r), { width: 1, depth: 1.26 });
        this.arrowTemplate = is(Hs(a), { depth: 0.56 });
        ns(this.arrowTemplate, new yn({ color: 16777215, side: Lt }));
        L_(this.arrowTemplate, { color: V.vehicleArrow.outlineColor, scale: V.vehicleArrow.outlineScale, depthTest: V.vehicleArrow.outlineDepthTest });
        this.parkingTemplate = is(Hs(h), { width: V.parkingSpots.modelWidth, depth: V.parkingSpots.modelDepth });
        ns(this.parkingTemplate, this.parkingMaterial);
        this.vehicleTemplates = { 4: this.prepareVehicleTemplate(o, 4), 6: this.prepareVehicleTemplate(l, 6), 10: this.prepareVehicleTemplate(c, 10) };
        this.vehicleShadowTemplates = { 4: this.prepareVehicleShadowTemplate(u, 4), 6: this.prepareVehicleShadowTemplate(d, 6), 10: this.prepareVehicleShadowTemplate(f, 10) };
        this.upgradePassengerViews();
        this.upgradeVehicleViews();
        this.upgradeSpotViews();
        this.applyTuning();
      } catch (e) {
        console.warn("Unity asset load failed; keeping geometric fallbacks.", e);
      }
    }
    prepareVehicleTemplate(e, t) {
      const n = V.vehicleArea.modelDepthBySeats[t] ?? 1.2;
      return is(Hs(e), { depth: n });
    }
    prepareVehicleShadowTemplate(e, t) {
      const n = V.vehicleShadows.depthBySeats?.[t] ?? V.vehicleArea.modelDepthBySeats[t] ?? 1.2;
      return is(Hs(e), { depth: n });
    }
    createVatMaterial(e = 0) {
      const t = Ge.assets.passengerAnimations, n = t.idle, i = new Ye(n.uvMin, n.uvMax, 1 / n.duration, 0), r = this.passengerColorTextures[e] ?? this.passengerColorTextures[0], a = new Si({ roughness: 0.58, metalness: 0, side: Lt });
      return ts(a, e, r), a.userData.vat = { clip: i, clipName: null }, a.onBeforeCompile = (o) => {
        o.uniforms.vatMap = { value: this.passengerVatTexture };
        o.uniforms.vatTime = this.vatTimeUniform;
        o.uniforms.vatClip = { value: i };
        o.vertexShader = `
        uniform sampler2D vatMap;
        uniform float vatTime;
        uniform vec4 vatClip;
        attribute float vatIndex;
      ` + o.vertexShader.replace("#include <begin_vertex>", `
          float vatPhase = fract(vatTime * vatClip.z + vatClip.w);
          float vatX = (vatIndex + 0.5) / ${t.textureWidth.toFixed(1)};
          float vatY = mix(vatClip.x, vatClip.y, vatPhase)
            + 0.5 / ${t.textureHeight.toFixed(1)};
          vec3 transformed = texture2D(vatMap, vec2(vatX, vatY)).xyz;
        `);
      }, a.customProgramCacheKey = () => "busloop-passenger-vat-v1", this.setVatAnimation(a, "idle"), applyClayPaint(a, e), a;
    }
    setVatAnimation(e, t, n = 0) {
      const i = e?.userData?.vat, r = Ge.assets.passengerAnimations[t];
      !i || !r || i.clipName === t || (i.clipName = t, i.clip.set(r.uvMin, r.uvMax, 1 / r.duration, n - this.vatTimeUniform.value / r.duration));
    }
    setPassengerAnimation(e, t, n = 0) {
      for (const i of e.userData.personSlots)
        this.setVatAnimation(i.userData.vatMaterial, t, n);
    }
    createPassengerVisual(e = 0, t = "conveyor") {
      const n = new zt(), i = this.makeShadow(V.passengers.shadowScale, V.passengers.shadowScale * 1.2, t), r = this.personTemplate.clone(true), a = new zt();
      a.rotation.y = Et(V.facing.passengerModelYawDegrees);
      a.position.y = V.shadows.y + 2e-3;
      a.add(r);
      const o = this.createVatMaterial(e);
      return ns(r, o), n.add(i, a), n.userData.modelRoot = r, n.userData.modelPivot = a, n.userData.vatMaterial = o, n;
    }
    makeShadow(e, t, n = "conveyor") {
      const i = this.shadowTemplate.clone(true), r = V.passengerShadows[n] ?? V.passengerShadows.conveyor;
      return i.scale.set(e * r.scaleX, 1, t * r.scaleZ / 1.26), ns(i, this.shadowMaterial), i.traverse((a) => {
        a.isMesh && (a.userData.isFakeShadow = true);
      }), i.rotation.y = Et(V.facing.passengerShadowYawDegrees), i.position.set(r.offsetX, V.shadows.y, r.offsetZ), i.userData.passengerShadowKind = n, i.userData.shadowBaseWidth = e, i.userData.shadowBaseDepth = t, this.updatePassengerShadowObject(i), i;
    }
    updatePassengerShadowObject(e) {
      const t = e.userData.passengerShadowKind ?? "conveyor", n = V.passengerShadows[t] ?? V.passengerShadows.conveyor, i = e.userData.shadowBaseWidth ?? V.passengers.shadowScale, r = e.userData.shadowBaseDepth ?? V.passengers.shadowScale * 1.2;
      e.scale.set(i * n.scaleX, 1, r * n.scaleZ / 1.26);
      e.position.set(n.offsetX, V.shadows.y, n.offsetZ);
    }
    updatePassengerVisualTuning() {
      const e = V.passengers.modelScale, t = V.passengers.groupSpacing;
      for (const i of [...this.passengerViews, ...this.queuePassengerViews.flat()])
        i.scale.setScalar(e), i.userData.personSlots?.forEach((r, a) => {
          r.position.x = (a - 1.5) * t;
        });
      for (const i of this.boardingViews)
        i.root.scale.setScalar(e);
      const n = [...this.passengerViews, ...this.queuePassengerViews.flat(), ...this.boardingViews.map((i) => i.root)];
      for (const i of n)
        i.traverse((r) => {
          r.userData.passengerShadowKind && this.updatePassengerShadowObject(r);
        });
    }
    updatePassengerMaterialTuning({ colorIndex: e = null } = {}) {
      const t = (i) => e == null || i === e;
      this.passengerMaterials?.forEach((i, r) => {
        if (!t(r))
          return;
        const a = this.passengerColorTextures[r] ?? this.passengerColorTextures[0];
        ts(i, r, a);
      });
      const n = [...this.passengerViews, ...this.queuePassengerViews.flat(), ...this.boardingViews.map((i) => i.root)];
      for (const i of n) {
        if (i.userData.vatMaterial) {
          const r = i.userData.vatMaterial.userData.passengerColorIndex ?? i.userData.colorIndex ?? 0;
          if (!t(r))
            continue;
          const a = this.passengerColorTextures[r] ?? this.passengerColorTextures[0];
          ts(i.userData.vatMaterial, r, a);
        }
        for (const r of i.userData.personSlots ?? []) {
          const a = r.userData.vatMaterial;
          if (!a)
            continue;
          const o = a.userData.passengerColorIndex ?? i.userData.colorIndex ?? 0;
          if (!t(o))
            continue;
          const l = this.passengerColorTextures[o] ?? this.passengerColorTextures[0];
          ts(a, o, l);
        }
      }
    }
    upgradePassengerViews() {
      const e = [...this.passengerViews, ...this.queuePassengerViews.flat()];
      for (const t of e) {
        for (const n of t.userData.personSlots) {
          n.clear();
          const i = this.queuePassengerViews[0].includes(t) ? 0 : this.queuePassengerViews[1].includes(t) ? 1 : -1, r = i === 0 ? "leftQueue" : i === 1 ? "rightQueue" : "conveyor", a = this.createPassengerVisual(0, r);
          n.add(a);
          n.userData.visualRoot = a;
          n.userData.modelRoot = a.userData.modelRoot;
          n.userData.vatMaterial = a.userData.vatMaterial;
        }
        t.userData.modelReady = true;
        t.userData.colorIndex = null;
      }
    }
    upgradeVehicleViews() {
      for (const e of Ge.vehicles) {
        const t = this.vehicleViews.get(e.id), n = this.vehicleTemplates[e.seats] ?? this.vehicleTemplates[10], i = n.userData.fittedSize, r = this.vehicleMaterials[e.colorIndex].clone();
        applyClayPaint(r, e.colorIndex);
        t.clear();
        const a = this.makeVehicleShadow(e.seats), o = n.clone(true), l = ns(o, r), c = this.arrowTemplate.clone(true), h = new zt();
        this.applyVehicleArrowTuning(c, i);
        c.rotation.y = Et(V.facing.arrowYawDegrees);
        h.add(o, c);
        for (const u of [h, a])
          u.traverse((d) => {
            d.userData.vehicleId = e.id;
          });
        t.add(a, h);
        t.userData.bodyMeshes = l;
        t.userData.hitMeshes = [h];
        t.userData.modelRoot = o;
        t.userData.arrowRoot = c;
        t.userData.templateSize = i;
        t.userData.unityHitScale = i.z / 0.6785897;
        Ea(h);
        t.userData.modelReady = true;
      }
    }
    applyVehicleArrowTuning(e, t) {
      const n = V.vehicleArrow;
      e.position.set(n.offsetX, t.y + n.offsetY, n.offsetZ);
      Pl(e, { color: n.outlineColor, scale: n.outlineScale, depthTest: n.outlineDepthTest });
    }
    updateVehicleArrowTuning() {
      this.arrowTemplate && Pl(this.arrowTemplate, { color: V.vehicleArrow.outlineColor, scale: V.vehicleArrow.outlineScale, depthTest: V.vehicleArrow.outlineDepthTest });
      for (const e of Ge.vehicles) {
        const t = this.vehicleViews.get(e.id), n = t?.userData.arrowRoot, i = t?.userData.templateSize;
        n && i && (this.applyVehicleArrowTuning(n, i), n.rotation.y = Et(V.facing.arrowYawDegrees));
        const r = t?.userData.hitMeshes?.[0];
        r && Ea(r);
      }
    }
    makeVehicleShadow(e) {
      const t = this.vehicleShadowTemplates?.[e] ?? this.vehicleShadowTemplates?.[10];
      if (!t)
        return this.makeShadow(1, 1, "conveyor");
      const n = t.clone(true), i = this.vehicleShadowMaterials?.[e] ?? this.vehicleShadowMaterials?.[10];
      ns(n, i);
      n.traverse((a) => {
        a.isMesh && (a.userData.isFakeShadow = true);
      });
      n.position.y = V.vehicleShadows.y;
      const r = V.vehicleShadows.scaleBySeats?.[e] ?? {};
      return n.scale.multiply(new P(V.vehicleShadows.scaleX * (r.x ?? 1), 1, V.vehicleShadows.scaleZ * (r.z ?? 1))), n;
    }
    upgradeSpotViews() {
      for (let e = 0; e < this.spotRoots.length; e += 1) {
        const t = this.spotRoots[e], n = this.seatCountBoards[e];
        t.clear();
        t.add(this.parkingTemplate.clone(true), n);
        n.userData.boardMesh.material.map = this.seatCountBoardTexture;
        n.userData.boardMesh.material.needsUpdate = true;
      }
    }
    updateSeatCountBoard(e, t, n = 0) {
      const i = Math.max(0, t.seats - t.boardedGroups) * Ge.groupSize;
      let r = 0;
      for (const d of this.boardingViews)
        d.vehicleId === t.id && n < d.startedAt + d.delay + d.duration && (r += 1);
      const a = Math.max(0, i + r), o = a > 0 && (t.state === "at-spot" || t.state === "boarding-final"), l = e.userData.vehicleId !== t.id;
      if (e.visible = o, !o) {
        e.userData.vehicleId = null;
        e.userData.remaining = null;
        return;
      }
      if (!l && e.userData.remaining === a && e.userData.colorIndex === t.colorIndex)
        return;
      e.userData.vehicleId = t.id;
      e.userData.remaining = a;
      e.userData.colorIndex = t.colorIndex;
      const c = hc[t.colorIndex] ?? hc[0];
      e.userData.boardMesh.material.color.setHex(c.background);
      const h = e.userData.textCanvas, u = h.getContext("2d");
      u.clearRect(0, 0, h.width, h.height);
      u.font = "700 112px Arial, sans-serif";
      u.textAlign = "center";
      u.textBaseline = "middle";
      u.lineJoin = "round";
      u.miterLimit = 2;
      u.lineWidth = 18;
      u.strokeStyle = c.outline;
      u.fillStyle = "#ffffff";
      u.strokeText(String(a), h.width / 2, h.height / 2 + 2);
      u.fillText(String(a), h.width / 2, h.height / 2 + 2);
      e.userData.textTexture.needsUpdate = true;
    }
    setPassengerColor(e, t) {
      if (e.userData.colorIndex !== t) {
        if (e.userData.colorIndex = t, !e.userData.modelReady) {
          for (const n of e.userData.personSlots)
            n.userData.fallback?.material.color.setHex(ih[t].hex);
          return;
        }
        for (const n of e.userData.personSlots) {
          const i = n.userData.vatMaterial;
          if (i) {
            const r = this.passengerColorTextures[t] ?? this.passengerColorTextures[0];
            ts(i, t, r);
          }
        }
      }
    }
    applyTuning() {
      this.applySceneLighting();
      const e = V.background;
      this.backgroundPlane.material.opacity = e.opacity;
      this.vehicleShadowMaterials && Object.entries(this.vehicleShadowMaterials).forEach(([a, o]) => {
        o.opacity = a === "10" ? 0.8 : V.vehicleShadows.opacity;
      });
      this.updatePassengerVisualTuning();
      this.updatePassengerMaterialTuning();
      this.updateVehicleArrowTuning();
      this.updateGuideHandTuning();
      const t = Xs(), i = Zu(t.id).art;
      this.setArtworkPlaneTexture(this.loopPlane, t.assets.loopScene, t.assets.loopSpriteRect);
      this.loopPlane.position.set(i.x, i.y, i.z);
      this.loopPlane.rotation.set(-Math.PI / 2, 0, 0);
      this.loopPlane.scale.set(i.width, i.depth, 1);
      this.loopPlane.material.opacity = i.opacity;
      this.buildPathCurves();
      const r = V.parkingSpots;
      for (let a = 0; a < this.spotRoots.length; a += 1) {
        const o = this.spotPositions[a];
        o.set(r.startX + r.spacing * a, r.y, r.z);
        this.spotRoots[a].position.copy(o);
        this.spotRoots[a].rotation.y = Et(V.facing.parkingSpotYawDegrees);
        this.spotRoots[a].scale.set(r.scaleX, 1, r.scaleZ);
        const l = this.seatCountBoards[a];
        if (l) {
          const c = V.seatCountBoard;
          l.position.set(c.x, 0.03, c.z);
          l.rotation.y = -Et(V.facing.parkingSpotYawDegrees);
          l.scale.set(1 / Math.max(r.scaleX, 1e-4), 1, 1 / Math.max(r.scaleZ, 1e-4));
          l.userData.boardMesh.scale.set(c.width, c.depth, 1);
          l.userData.textSprite.scale.set(0.42 * c.textScale, 0.26 * c.textScale, 1);
        }
      }
      this.updateVehiclePathPreview();
      this.resize();
    }
    applySceneLighting() {
      const e = V.lighting?.hemisphere;
      this.hemisphereLight && e && (this.hemisphereLight.color.setHex(e.skyColor ?? 16777215), this.hemisphereLight.groundColor.setHex(e.groundColor ?? 7832207), this.hemisphereLight.intensity = e.intensity ?? 2.25);
      const t = V.lighting?.directional;
      if (!this.directionalLight || !this.directionalLightTarget || !t)
        return;
      const n = t.position ?? { x: 0, y: 3, z: 0 }, i = b_(t.eulerDegrees ?? {});
      this.directionalLight.visible = !!(t.enabled ?? 1);
      this.directionalLight.color.setHex(t.color ?? 16777215);
      this.directionalLight.intensity = t.intensity ?? 1;
      this.directionalLight.castShadow = false;
      this.directionalLight.position.set(n.x ?? 0, n.y ?? 3, n.z ?? 0);
      this.directionalLightTarget.position.copy(this.directionalLight.position).add(i);
      this.directionalLightTarget.updateMatrixWorld();
    }
    setTuning(e, { mode: t = "full", colorIndex: n = null } = {}) {
      return ad(V, e), t === "passengerMaterial" ? this.updatePassengerMaterialTuning({ colorIndex: n }) : this.applyTuning(), V;
    }
    update(e, t) {
      const n = this.lastSnapshot?.time ?? e.time, i = Math.max(0, Math.min(e.time - n, 0.1));
      this.lastSnapshot = e;
      this.lastGame = t;
      this.vatTimeUniform.value = e.time;
      e.lastEvent.type === "reset" && e.time === 0 && this.clearBoardingViews();
      this.processBoardingEvents(e);
      this.updateBoardingViews(e.time);
      const r = V.vehicleArea, a = Et(V.facing.vehicleYawOffsetDegrees);
      for (const u of this.seatCountBoards)
        u.visible = false;
      for (const u of e.vehicles) {
        const d = this.vehicleViews.get(u.id), f = od(u), g = ld(u.yaw) + a, v = new P(f.x, r.y, f.y), m = this.spotPositions[u.spotIndex ?? 0];
        d.visible = u.state !== "done";
        let p = u.state === "parked" || u.state === "colliding" ? 1 : $t.stationScaleBySeats[u.seats] ?? 1;
        if (u.state === "parked")
          d.position.copy(v), d.rotation.y = g;
        else if (u.state === "colliding") {
          const x = Ei(u.yaw), C = { x: u.x + x.x * u.collision.offset, z: u.z + x.z * u.collision.offset };
          d.position.copy(Vs(C));
          d.rotation.y = g;
        } else if (u.state === "moving-to-spot") {
          const x = u.motionData, C = Yn(x.curve, u.motion), A = _r(x.path, x.path.length * C);
          d.position.copy(Vs(A.position));
          d.rotation.y = Ao(A.tangent);
          p = _e.lerp(1, $t.stationScaleBySeats[u.seats] ?? 1, Yn(Un.smoothScale, u.motion));
        } else if (u.state === "at-spot" || u.state === "boarding-final")
          d.position.copy(m), d.rotation.y = Et(V.facing.parkingSpotYawDegrees + 180) + a;
        else if (u.state === "departing") {
          const x = u.motionData, C = x.backwardDuration + x.forwardDuration, A = u.motion * C, R = V.vehicleDeparturePath?.y ?? V.vehicleArea.y;
          if (A < x.backwardDuration) {
            const D = Yn(Un.outBackward, A / x.backwardDuration), M = _r(x.backwardPath, x.backwardPath.length * D);
            d.position.copy(Vs(M.position, R));
            d.rotation.y = Ao(M.tangent, true);
          } else {
            const D = Yn(Un.outForward, (A - x.backwardDuration) / x.forwardDuration), M = _r(x.forwardPath, x.forwardPath.length * D);
            d.position.copy(Vs(M.position, R));
            d.rotation.y = Ao(M.tangent);
          }
        }
        const w = this.getVehicleBoardingPulseScale(u.id, e.time);
        d.scale.setScalar(p * V.vehicleArea.modelScale * w);
        this.applyVehicleHit(d, u, e.time);
        const y = u.state === "parked" && t.getBlockers(u.id).length === 0;
        for (const x of d.userData.bodyMeshes ?? [])
          x.material.emissive && (x.material.emissive.setHex(y ? 1194528 : 0), x.material.emissiveIntensity = y ? 0.22 : 0);
        if (d.userData.boardedGroups = u.boardedGroups, u.spotIndex != null && e.spots[u.spotIndex]?.vehicleId === u.id) {
          const x = this.seatCountBoards[u.spotIndex];
          x && this.updateSeatCountBoard(x, u, e.time);
        }
      }
      const o = Et(V.facing.passengerYawDegrees), l = V.passengers.heightAbovePath, c = /* @__PURE__ */ new Set();
      for (const u of e.slots) {
        const d = this.passengerViews[u.index];
        if (d.visible = u.colorIndex !== null, !d.visible)
          continue;
        const f = this.curve.getPointAt(u.progress), g = this.curve.getTangentAt(u.progress);
        if (f.y += l, u.entryMotion) {
          const v = this.getInitialEntryPathKey(u);
          c.add(v);
          const m = this.getInitialEntryPathVisual(v, u, f, g, e.time, i, e.speedMultiplier, l);
          d.position.copy(m.position);
          d.rotation.y = Math.atan2(m.tangent.x, m.tangent.z) + o;
        } else
          d.position.copy(f), d.rotation.y = Math.atan2(g.x, g.z) + o;
        this.setPassengerColor(d, u.colorIndex);
        this.setPassengerAnimation(d, "move", u.index > 0 && u.index % 2 === 0 ? 0.3 : 0);
      }
      this.pruneInitialEntryPathStates(c);
      const h = e.queueItems ?? e.queues.map((u) => u.map((d, f) => ({ colorIndex: d, distanceFromHead: f * this.getQueueSpacing() })));
      h.forEach((u, d) => {
        const f = this.queueCurves[d], g = this.queuePassengerViews[d];
        for (let v = 0; v < g.length; v += 1) {
          const m = g[v], p = u[v], w = p?.colorIndex;
          if (m.visible = w !== void 0, !m.visible)
            continue;
          const y = this.getQueueProgressAtDistance(f, p.distanceFromHead), x = f.getPointAt(y), C = f.getTangentAt(y);
          x.y += l;
          const A = this.getQueueEntryVisual(d, p, x, C, i, e.speedMultiplier, l);
          m.position.copy(A.position);
          m.rotation.y = Math.atan2(-A.tangent.x, -A.tangent.z) + o;
          this.setPassengerColor(m, w);
          this.setPassengerAnimation(m, "idle", v % 4 * 0.17);
        }
      });
      this.pruneQueueEntryPathStates(h);
      this.processBoardingEvents(e);
      this.updateBoardingViews(e.time);
      this.vehicleEffects?.update(e);
      this.updateVehiclePathPreview(e, t);
      this.updateGuideHand(e.time, e);
      this.updateFirstClickGuideMask(e);
    }
    updateGuideHandTuning() {
      if (!this.guideHand || !this.guideHandMaterial)
        return;
      const e = V.vehicleGuideHand ?? {};
      this.guideHandMaterial.opacity = e.opacity ?? 1;
      this.updateGuideHand(this.lastSnapshot?.time ?? 0);
    }
    updateGuideHand(e = 0, t = this.lastSnapshot) {
      if (!this.guideHand)
        return;
      if (V.firstClickGuide?.enabled) {
        this.guideHand.visible = false;
        return;
      }
      const n = V.vehicleGuideHand ?? {}, i = Math.round(n.vehicleId ?? 1), r = this.vehicleViews.get(i), a = t?.vehicles?.find((d) => d.id === i)?.state;
      if (!n.enabled || !r || !r.visible || a !== "parked") {
        this.guideHand.visible = false;
        return;
      }
      const o = Math.max(1e-3, n.speed ?? 1), l = (Math.sin(e * Math.PI * 2 * o - Math.PI / 2) + 1) / 2, c = (n.offsetX ?? 0) + (n.approachOffsetX ?? 0) * (1 - l), h = (n.offsetZ ?? 0) + (n.approachOffsetZ ?? 0) * (1 - l);
      this.guideHand.position.set(r.position.x + c, r.position.y + (n.offsetY ?? 0.5), r.position.z + h);
      const u = (n.size ?? 1) * _e.lerp(n.farScale ?? 1.1, n.nearScale ?? 0.8, l);
      this.guideHand.scale.set(Math.max(1e-3, n.width ?? 0.46) * u, Math.max(1e-3, n.height ?? 0.56) * u, 1);
      this.guideHand.visible = true;
    }
    getFirstClickGuideTargetId() {
      const e = V.firstClickGuide ?? {};
      return Math.round(e.vehicleId ?? V.vehicleGuideHand?.vehicleId ?? 1);
    }
    isFirstClickGuideActive(e = this.lastSnapshot) {
      const t = V.firstClickGuide ?? {};
      if (!t.enabled)
        return false;
      const n = Math.max(0, Number(t.durationSeconds) || 0);
      if (n <= 0 || (e?.time ?? 0) > n)
        return false;
      const i = this.getFirstClickGuideTargetId(), r = this.vehicleViews.get(i);
      return !!(r && r.visible);
    }
    getObjectCanvasBounds(e) {
      e.updateWorldMatrix(true, true);
      const t = new Fn().setFromObject(e);
      if (t.isEmpty())
        return null;
      const n = this.canvas.getBoundingClientRect(), i = [[t.min.x, t.min.y, t.min.z], [t.min.x, t.min.y, t.max.z], [t.min.x, t.max.y, t.min.z], [t.min.x, t.max.y, t.max.z], [t.max.x, t.min.y, t.min.z], [t.max.x, t.min.y, t.max.z], [t.max.x, t.max.y, t.min.z], [t.max.x, t.max.y, t.max.z]], r = { minX: 1 / 0, minY: 1 / 0, maxX: -1 / 0, maxY: -1 / 0 }, a = new P();
      for (const [o, l, c] of i) {
        if (a.set(o, l, c).project(this.camera), !Number.isFinite(a.x) || !Number.isFinite(a.y))
          return null;
        const h = (a.x + 1) * n.width / 2, u = (1 - a.y) * n.height / 2;
        r.minX = Math.min(r.minX, h);
        r.minY = Math.min(r.minY, u);
        r.maxX = Math.max(r.maxX, h);
        r.maxY = Math.max(r.maxY, u);
      }
      return r;
    }
    updateFirstClickGuideMask(e = this.lastSnapshot) {
      const t = this.firstClickGuideMask;
      if (!t)
        return;
      if (!this.isFirstClickGuideActive(e)) {
        t.root.hidden = true;
        return;
      }
      const n = this.vehicleViews.get(this.getFirstClickGuideTargetId()), i = this.getObjectCanvasBounds(n), r = this.canvas.getBoundingClientRect();
      if (!i || r.width <= 0 || r.height <= 0) {
        t.root.hidden = true;
        return;
      }
      const a = V.firstClickGuide ?? {}, o = Math.max(0, Number(a.holePadding) || 0), l = (i.minX + i.maxX) * 0.5, c = (i.minY + i.maxY) * 0.5, h = Math.max(0, (i.maxX - i.minX + o * 2) * Math.max(0.01, Number(a.holeScaleX) || 1)), u = Math.max(0, (i.maxY - i.minY + o * 2) * Math.max(0.01, Number(a.holeScaleY) || 1)), d = Math.max(0, l - h * 0.5), f = Math.max(0, c - u * 0.5), g = Math.min(r.width, l + h * 0.5), v = Math.min(r.height, c + u * 0.5), m = Math.max(0, g - d), p = Math.max(0, v - f), w = (y, x, C, A, R) => {
        y.style.left = `${x}px`;
        y.style.top = `${C}px`;
        y.style.width = `${Math.max(0, A)}px`;
        y.style.height = `${Math.max(0, R)}px`;
      };
      t.root.style.setProperty("--first-click-guide-opacity", String(_e.clamp(a.maskOpacity ?? 0.8, 0, 1)));
      w(t.pieces.top, 0, 0, r.width, f);
      w(t.pieces.left, 0, f, d, p);
      w(t.pieces.right, g, f, r.width - g, p);
      w(t.pieces.bottom, 0, v, r.width, r.height - v);
      w(t.hole, d, f, m, p);
      this.updateFirstClickGuideHand(t, n, e);
      t.root.hidden = false;
    }
    updateFirstClickGuideHand(e, t, n = this.lastSnapshot) {
      if (!e.hand || !t)
        return;
      const i = V.vehicleGuideHand ?? {}, r = n?.time ?? 0, a = Math.max(1e-3, i.speed ?? 1), o = (Math.sin(r * Math.PI * 2 * a - Math.PI / 2) + 1) / 2, l = (i.offsetX ?? 0) + (i.approachOffsetX ?? 0) * (1 - o), c = (i.offsetZ ?? 0) + (i.approachOffsetZ ?? 0) * (1 - o), h = this.projectWorldToCanvas({ x: t.position.x + l, y: t.position.y + (i.offsetY ?? 0.5), z: t.position.z + c });
      if (!h) {
        e.hand.hidden = true;
        return;
      }
      const u = (i.size ?? 1) * _e.lerp(i.farScale ?? 1.1, i.nearScale ?? 0.8, o), d = this.canvas.getBoundingClientRect(), f = Math.max(1, Math.min(d.width, d.height));
      e.hand.style.left = `${h.x}px`;
      e.hand.style.top = `${h.y}px`;
      e.hand.style.width = `${Math.max(1, (i.width ?? 0.46) * u * f * 0.08)}px`;
      e.hand.style.height = `${Math.max(1, (i.height ?? 0.56) * u * f * 0.08)}px`;
      e.hand.style.opacity = String(_e.clamp(i.opacity ?? 1, 0, 1));
      e.hand.hidden = false;
    }
    getQueueSpacing() {
      return this.getConveyorSlotSpacing();
    }
    getConveyorSlotSpacing() {
      return Math.max(0.01, (this.curve?.getLength?.() ?? 0.01) / Math.max(1, Ge.beltRules?.capacity ?? this.activeConveyorLayout?.conveyorCapacity ?? Ge.conveyorCapacity));
    }
    getConveyorPathLength() {
      return Math.max(1e-4, this.curve?.getLength?.() ?? Ge.conveyorPathLength ?? 1);
    }
    getQueueProgressAtDistance(e, t) {
      const n = Math.max(1e-4, e?.getLength?.() ?? 1e-4);
      return _e.clamp(t / n, 0, 1);
    }
    getQueueCapacities() {
      return this.queueCurves.map((e, t) => Math.min(this.activeConveyorLayout?.queueCapacities?.[t] ?? Ge.queueCapacity, Math.floor((e?.getLength?.() ?? 0) / this.getQueueSpacing()) + 1));
    }
    getConveyorConfig() {
      const e = this.activeConveyorLayout ?? Xs();
      return { layoutId: e.id, capacity: e.conveyorCapacity, queueCapacities: [...e.queueCapacities], entryPercents: [...this.entryPercents ?? []], exitStart: e.exitStart, exitEnd: e.exitEnd };
    }
    getQueueLengths() {
      return this.queueCurves.map((e) => e?.getLength?.() ?? 0);
    }
    getInitialEntryPathKey(e) {
      return `${e.entryMotion?.passengerId ?? e.index}:${e.entryMotion?.startedAt ?? 0}`;
    }
    getInitialEntryPathVisual(e, t, n, i, r, a, o, l) {
      const c = Ge.passengerEntryMotion, h = this.entryPercents?.[t.entryMotion.entryIndex] ?? 0;
      let u = this.initialEntryPathStates.get(e);
      if (!u) {
        const E = this.getQueueItemKey(t.entryMotion.entryIndex, { id: t.entryMotion.passengerId }), L = this.queueEntryPathStates.get(E), O = this.getEntryMotionQueueDistance(t.entryMotion);
        u = { distance: Math.max(0, O - (L?.distanceFromHead ?? 0)), snapped: false };
        this.initialEntryPathStates.set(e, u);
      }
      if (!c || u.snapped)
        return { position: n, tangent: i, snapped: true };
      const d = Math.max(1e-4, this.curve.getLength()), f = (t.progress - h + 1) % 1 * d, g = this.getEntryMotionQueueDistance(t.entryMotion), v = g + f, m = (Math.abs(V.path.scaleX) + Math.abs(V.path.scaleZ)) * 0.5, p = Math.max(0, r - t.entryMotion.startedAt), w = Math.max(1, o), y = Math.max(c.initialFillCatchUpDuration, 0.01), x = _e.clamp(p / y, 0, 1), C = Math.max(0, c.catchUpExtraSpeed * x), A = (c.passengerSpeed + C) * m * w * Math.max(0, a);
      u.distance = Math.min(v, u.distance + A);
      const R = (c.snapDistance ?? 0.02) * m;
      if (v - u.distance <= R)
        return u.snapped = true, u.distance = v, { position: n, tangent: i, snapped: true };
      if (u.distance < g) {
        const E = this.queueCurves[t.entryMotion.entryIndex] ?? this.queueCurves[0], L = Math.max(1e-4, E.getLength()), O = (g - u.distance) / L, H = E.getPointAt(O), X = E.getTangentAt(O).multiplyScalar(-1);
        return H.y += l, { position: H, tangent: X, snapped: false };
      }
      const D = (h + (u.distance - g) / d) % 1, M = this.curve.getPointAt(D), S = this.curve.getTangentAt(D);
      return M.y += l, { position: M, tangent: S, snapped: false };
    }
    pruneInitialEntryPathStates(e) {
      for (const t of this.initialEntryPathStates.keys())
        e.has(t) || this.initialEntryPathStates.delete(t);
    }
    getQueueEntrySpawnDistance(e) {
      const t = this.queueCurves[e] ?? this.queueCurves[0], n = Math.max(1e-4, t?.getLength?.() ?? 1e-4), i = this.getQueueSpacing();
      return Math.min(n, i);
    }
    getEntryMotionQueueDistance(e) {
      const t = this.queueCurves[e.entryIndex] ?? this.queueCurves[0], n = Math.max(1e-4, t?.getLength?.() ?? 1e-4), i = Number.isFinite(e.fromQueueDistance) ? e.fromQueueDistance : (e.fromQueueProgress ?? 0) * n;
      return _e.clamp(i, 0, n);
    }
    getQueueItemKey(e, t, n = 0) {
      return `${e}:${t.id ?? `${t.createdAt ?? 0}:${n}:${t.colorIndex}`}`;
    }
    getQueueEntryVisual(e, t, n, i, r, a, o) {
      const l = this.queueCurves[e] ?? this.queueCurves[0], c = Ge.passengerEntryMotion;
      if (!l || !c)
        return { position: n, tangent: i };
      const h = this.getQueueItemKey(e, t);
      let u = this.queueEntryPathStates.get(h);
      if (!u) {
        const w = Math.max(1e-4, l.getLength());
        u = { distanceFromHead: Math.min(w, t.distanceFromHead + this.getQueueEntrySpawnDistance(e)) };
        this.queueEntryPathStates.set(h, u);
      }
      const f = Math.max(0.01, c.passengerSpeed ?? Ge.conveyorSpeed) * Math.max(0, r) * Math.max(1, a);
      u.distanceFromHead = Math.max(t.distanceFromHead, u.distanceFromHead - f);
      const g = Math.max(t.distanceFromHead, u.distanceFromHead);
      if (g - t.distanceFromHead <= (c.snapDistance ?? 0.02))
        return u.distanceFromHead = t.distanceFromHead, { position: n, tangent: i };
      const v = this.getQueueProgressAtDistance(l, g), m = l.getPointAt(v), p = l.getTangentAt(v);
      return m.y += o, { position: m, tangent: p, snapped: false };
    }
    pruneQueueEntryPathStates(e) {
      const t = /* @__PURE__ */ new Set();
      e.forEach((n, i) => {
        n.forEach((r, a) => t.add(this.getQueueItemKey(i, r, a)));
      });
      for (const n of this.queueEntryPathStates.keys())
        t.has(n) || this.queueEntryPathStates.delete(n);
    }
    applyVehicleHit(e, t, n) {
      const i = e.userData.hitMeshes ?? [];
      for (const l of i)
        l.position.copy(l.userData.hitBasePosition), l.rotation.copy(l.userData.hitBaseRotation);
      if (!t.hit || n - t.hit.startedAt >= $t.hitDuration)
        return;
      const r = Td(t.hit), a = Ad(r, n - t.hit.startedAt), o = e.userData.unityHitScale ?? 1;
      for (const l of i)
        l.position[a.positionAxis] += a.position * o, l.position.y += a.positionY * o, l.rotation[a.rotationAxis] += Et(a.rotationDegrees);
    }
    clearBoardingViews() {
      for (const e of this.boardingViews)
        this.scene.remove(e.root), e.material.dispose();
      this.boardingViews.length = 0;
      this.vehicleBoardingPulses.clear();
      this.initialEntryPathStates.clear();
      this.queueEntryPathStates.clear();
      this.lastBoardingEventId = 0;
    }
    triggerVehicleBoardingPulse(e, t) {
      const n = V.vehicleBoardingPulse ?? {};
      if ((n.scale ?? 1) <= 1 || (n.speed ?? 0) <= 0)
        return;
      const i = this.vehicleBoardingPulses.get(e) ?? [];
      i.push(t);
      this.vehicleBoardingPulses.set(e, i.slice(-12));
    }
    getVehicleBoardingPulseScale(e, t) {
      const n = V.vehicleBoardingPulse ?? {}, i = Math.max(1, n.scale ?? 1), r = Math.max(0, n.speed ?? 0), a = this.vehicleBoardingPulses.get(e);
      if (i <= 1 || r <= 0 || !a?.length)
        return 1;
      let o = 1, l = 0;
      for (const c of a) {
        const h = (t - c) * r;
        if (h < 0) {
          a[l] = c;
          l += 1;
          continue;
        }
        h >= 1 || (o = Math.max(o, 1 + (i - 1) * Math.sin(Math.PI * h)), a[l] = c, l += 1);
      }
      return a.length = l, a.length === 0 && this.vehicleBoardingPulses.delete(e), o;
    }
    processBoardingEvents(e) {
      if (this.personTemplate)
        for (const t of e.boardingEvents ?? [])
          t.id <= this.lastBoardingEventId || (this.spawnBoardingGroup(t), this.lastBoardingEventId = t.id);
    }
    spawnBoardingGroup(e) {
      const t = this.spotPositions[e.spotIndex];
      if (!t)
        return;
      const n = this.curve.getPointAt(e.progress);
      n.y += V.passengers.heightAbovePath;
      const i = this.curve.getTangentAt(e.progress), r = Math.atan2(i.x, i.z) + Et(V.facing.passengerYawDegrees), a = t.clone();
      a.y = V.path.groundY + V.passengers.heightAbovePath;
      for (let o = 0; o < Ge.groupSize; o += 1) {
        const l = this.createPassengerVisual(e.colorIndex);
        l.scale.setScalar(V.passengers.modelScale);
        const c = new P((o - 1.5) * V.passengers.groupSpacing * V.passengers.modelScale, 0, 0).applyAxisAngle(new P(0, 1, 0), r), h = n.clone().add(c), u = a.clone().sub(h);
        l.position.copy(h);
        l.rotation.y = Math.atan2(u.x, u.z) + Et(V.facing.passengerYawDegrees);
        this.setVatAnimation(l.userData.vatMaterial, "move");
        this.scene.add(l);
        this.boardingViews.push({ root: l, material: l.userData.vatMaterial, vehicleId: e.vehicleId, start: h, target: a.clone(), startedAt: e.startedAt, delay: o * V.passengers.aboardInterval, duration: Math.max(0.25, h.distanceTo(a) / V.passengers.aboardSpeed) });
      }
    }
    updateBoardingViews(e) {
      for (let t = this.boardingViews.length - 1; t >= 0; t -= 1) {
        const n = this.boardingViews[t], i = e - n.startedAt - n.delay;
        if (i < 0)
          continue;
        const r = _e.clamp(i / n.duration, 0, 1);
        n.root.position.lerpVectors(n.start, n.target, M_(r));
        !(r < 1) && (this.triggerVehicleBoardingPulse(n.vehicleId, e), this.vehicleEffects?.spawnAboardSmoke(n.vehicleId), this.hooks.onPassengerAboard?.(n.vehicleId), this.scene.remove(n.root), n.material.dispose(), this.boardingViews.splice(t, 1));
      }
    }
    projectWorldToCanvas({ x: e = 0, y: t = 0, z: n = 0 } = {}) {
      const i = this.canvas.getBoundingClientRect(), r = new P(Number(e) || 0, Number(t) || 0, Number(n) || 0).project(this.camera);
      return !Number.isFinite(r.x) || !Number.isFinite(r.y) || !Number.isFinite(r.z) ? null : { x: (r.x + 1) * i.width / 2, y: (1 - r.y) * i.height / 2, depth: r.z };
    }
    resize() {
      const e = this.canvas.getBoundingClientRect(), t = Math.max(1, Math.round(e.width || this.canvas.clientWidth || innerWidth)), n = Math.max(1, Math.round(e.height || this.canvas.clientHeight || innerHeight)), i = t / n, r = V.camera, a = V.sourceCrop, o = !!a?.enabled, l = o ? m_({ crop: a, background: V.background }) : null, c = o ? f_({ width: t, height: n, designWidth: V.preview?.width ?? 1080, designHeight: V.preview?.height ?? 2160, fitHeight: r.fitHeight }) : d_({ width: t, height: n, ...g_({ camera: r }), padding: r.padding }), h = p_(c, r.fovDegrees), u = Et(r.elevationDegrees), d = o ? l.cropOffsetX : 0, f = o ? l.cropOffsetY : 0, g = new P(r.targetX + d, r.targetY, r.targetZ + f);
      this.camera.fov = r.fovDegrees;
      this.camera.aspect = i;
      this.camera.position.set(g.x, g.y + Math.sin(u) * h, g.z + Math.cos(u) * h);
      this.camera.lookAt(g);
      const v = V.background, m = h + v.distanceOffset, p = v.width, w = v.height;
      this.backgroundPlane.position.set(v.offsetX - d, v.offsetY + f, -m);
      this.backgroundPlane.scale.set(p, w, 1);
      this.camera.near = Math.max(0.1, h - 35);
      this.camera.far = m + 5;
      this.camera.updateProjectionMatrix();
      this.camera.updateMatrixWorld(true);
      this.renderer.setSize(t, n, false);
      this.fullQueueCurves && this.updateQueueCurvesForCamera();
    }
    render() {
      this.renderer.render(this.scene, this.camera);
    }
  };
  async function loadBusProject() {
    Ge = await loadPassengerProject();
    return Ge;
  }
  function createBusGame() {
    return new PassengerQueueGame2();
  }
  function createBusView(canvas, onClick, hooks) {
    return new BusSceneRenderer(canvas, onClick, hooks);
  }
  function getBusTuning() {
    return V;
  }

  // projects/bus-fever/src/content/PassengerDesign.ts
  var busColors = ["Blue", "Green", "Pink", "Purple", "Red", "Yellow", "Orange", "Light blue", "Brown", "Dark green", "Dark blue"];
  function makeVehicleGrid(count, seats, colorIndex) {
    if (!Number.isInteger(count) || count < 1 || count > 16)
      throw Error("Choose 1 to 16 buses.");
    const columns = Math.min(4, count);
    return Array.from({ length: count }, (_, index) => ({ id: index + 1, seats, colorIndex, x: (index % columns - (columns - 1) / 2) * 0.75, z: 1.2 - Math.floor(index / columns) * 0.85, yaw: 0, isHidden: false, containerType: 1, containerId: 0 }));
  }
  function buildPassengerDesign(template, id3, vehicles, capacity) {
    if (!id3.startsWith("custom-bus-"))
      throw Error("Custom boards need an isolated id.");
    if (!vehicles.length || vehicles.length > 16)
      throw Error("Choose 1 to 16 buses.");
    for (const vehicle of vehicles) {
      if (![4, 6, 10].includes(vehicle.seats))
        throw Error("Use the original 4, 6 or 10 seat models.");
      if (!Number.isInteger(vehicle.colorIndex) || vehicle.colorIndex < 0 || vehicle.colorIndex >= busColors.length)
        throw Error("Choose an available source bus color.");
      if (![0, 90, 180, 270].includes(vehicle.yaw))
        throw Error("Buses must face one of the four directions.");
      if (!Number.isFinite(vehicle.x) || !Number.isFinite(vehicle.z) || Math.abs(vehicle.x) > 1.8 || vehicle.z < -2.3 || vehicle.z > 1.4)
        throw Error("Keep buses inside x -1.8 to 1.8 and z -2.3 to 1.4.");
    }
    for (let i = 0; i < vehicles.length; i++)
      for (let j = 0; j < i; j++) {
        const a = vehicles[i], b = vehicles[j], axes = [a.yaw, a.yaw + 90, b.yaw, b.yaw + 90];
        const radius = (vehicle, angle) => Math.abs(Math.cos((vehicle.yaw - angle) * Math.PI / 180)) * 0.679 / 2 + Math.abs(Math.sin((vehicle.yaw - angle) * Math.PI / 180)) * 0.27 / 2;
        if (axes.every((angle) => Math.abs((a.x - b.x) * Math.sin(angle * Math.PI / 180) + (a.z - b.z) * Math.cos(angle * Math.PI / 180)) < radius(a, angle) + radius(b, angle) + 0.025))
          throw Error("Buses overlap. Move them apart before playing.");
      }
    const result = structuredClone(template), sequence = vehicles.flatMap((vehicle) => Array.from({ length: vehicle.seats }, () => vehicle.colorIndex)), queues = [[], []];
    sequence.forEach((color, index) => queues[index % 2].push(color));
    result.id = id3;
    result.vehicles = vehicles.map((vehicle) => ({ ...vehicle }));
    result.passengerSequence = sequence;
    result.passengerQueues = queues;
    result.beltRules = { capacity };
    return validatePassengerLevel(result);
  }

  // projects/bus-fever/src/editor/PassengerCreator.ts
  var PassengerCreator = class {
    options;
    dialog = document.createElement("dialog");
    fields = document.createElement("div");
    message = document.createElement("p");
    saved = document.createElement("select");
    count = document.createElement("input");
    capacity = document.createElement("input");
    selection = document.createElement("select");
    inputs = /* @__PURE__ */ new Map();
    vehicles = [];
    id = "";
    opened = false;
    constructor(options) {
      this.options = options;
      const style = document.createElement("style");
      style.textContent = `
  .bus-creator{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:auto;color:#473c36;font-family:system-ui,sans-serif}.bus-creator[open]{display:block}.bus-creator::backdrop{background:transparent}
  .bus-editor-scenery{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;pointer-events:none}.bus-editor-content{max-width:680px;margin:auto;padding:80px 12px 90px;box-sizing:border-box;text-align:center}.bus-editor-content h1{font:800 23px/1.2 system-ui,sans-serif;margin:0 0 8px;color:inherit}.bus-editor-content p{font-size:14px;line-height:1.4}.bus-editor-fields,.bus-editor-actions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}
  .bus-editor-tile,.bus-editor-button{isolation:isolate;position:relative;display:flex;align-items:center;justify-content:center;flex-direction:column;width:156px;height:68px;gap:2px;padding:8px 16px;box-sizing:border-box;border:0;background:transparent;color:inherit;font:700 14px system-ui}.bus-editor-tile>img,.bus-editor-button>img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:-1;pointer-events:none}.bus-editor-tile label{font-size:12px;max-width:125px}.bus-editor-tile input,.bus-editor-tile select{font:700 16px system-ui;width:82px;max-width:100%;padding:2px;border:0;background:transparent;color:inherit;text-align:center;box-sizing:border-box}.bus-editor-button{cursor:pointer}.bus-editor-button span{max-width:125px;font-size:13px;line-height:1.2}.bus-editor-button:disabled{opacity:.5}.bus-editor-select{font:inherit;max-width:90%;border:0;background:transparent;color:inherit;padding:6px}.bus-editor-trigger{position:absolute;right:6px;bottom:6px;width:46px;height:46px;padding:0;border:0;background:transparent;z-index:11;cursor:pointer}.bus-editor-trigger img{width:100%;height:100%;object-fit:contain}
  `;
      document.head.append(style);
      this.dialog.className = "bus-creator";
      this.dialog.setAttribute("aria-label", "Bus board creator");
      const scenery = this.image("craft-room.png");
      scenery.className = "bus-editor-scenery";
      const content = document.createElement("div");
      content.className = "bus-editor-content";
      const title = document.createElement("h1");
      title.textContent = "Build a bus board";
      const description = document.createElement("p");
      description.textContent = "Arrange buses and choose their colors. Matching passenger groups are made for you. Save & play opens the real 3D board.";
      this.count.type = "number";
      this.count.min = "1";
      this.count.max = "16";
      this.count.value = "4";
      this.capacity.type = "number";
      this.capacity.min = "1";
      this.capacity.max = "38";
      this.capacity.value = "16";
      const setup = document.createElement("div");
      setup.className = "bus-editor-fields";
      setup.append(this.tile("Bus count", this.count), this.tile("Belt groups", this.capacity), this.button("Make grid", () => this.generate()));
      this.selection.className = "bus-editor-select";
      this.selection.setAttribute("aria-label", "Edit bus");
      this.selection.addEventListener("change", () => this.showVehicle());
      this.fields.className = "bus-editor-fields";
      for (const key of ["seats", "color", "x", "z", "yaw"]) {
        let input;
        if (["seats", "color", "yaw"].includes(key)) {
          const select = document.createElement("select");
          const choices = key === "seats" ? ["4", "6", "10"] : key === "yaw" ? ["0", "90", "180", "270"] : busColors;
          choices.forEach((label, index) => select.add(new Option(label, key === "color" ? String(index) : label)));
          input = select;
        } else {
          input = document.createElement("input");
          input.type = "number";
          input.step = ".05";
        }
        input.setAttribute("aria-label", key === "color" ? "Bus color" : key === "seats" ? "Bus seats" : key === "yaw" ? "Bus direction" : "Bus " + key.toUpperCase());
        input.addEventListener("change", () => this.editVehicle());
        this.inputs.set(key, input);
        this.fields.append(this.tile(key === "yaw" ? "Direction" : key === "color" ? "Color" : key === "seats" ? "Seats" : key.toUpperCase(), input));
      }
      this.saved.className = "bus-editor-select";
      this.saved.setAttribute("aria-label", "Saved bus boards");
      const actions = document.createElement("div");
      actions.className = "bus-editor-actions";
      actions.append(this.button("Save & play", () => this.save()), this.button("Open saved", () => this.loadSaved()), this.button("Delete saved", () => this.removeSaved()), this.button("Original board", () => this.builtIn()), this.button("Back", () => this.close()));
      this.message.setAttribute("role", "status");
      content.append(title, description, setup, this.selection, this.fields, this.message, this.saved, actions);
      this.dialog.append(scenery, content);
      document.body.append(this.dialog);
      this.dialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        this.close();
      });
      const trigger = document.createElement("button");
      trigger.className = "bus-editor-trigger";
      trigger.setAttribute("aria-label", "Create a bus board");
      trigger.append(this.image("create-level.png"));
      trigger.addEventListener("click", () => this.open());
      this.options.host.append(trigger);
      document.addEventListener("keydown", (event) => {
        if (event.code === "KeyE" && !event.ctrlKey && !event.metaKey && !/INPUT|TEXTAREA|SELECT/.test(event.target?.tagName ?? "")) {
          event.preventDefault();
          if (this.opened)
            this.close();
          else
            this.open();
        }
      });
    }
    image(name) {
      const image = document.createElement("img");
      image.src = "./assets/images/clay/" + ({ "craft-room.png": "paper.png", "create-level.png": "creator.png", "action-tile.png": "counter.png" }[name] ?? name);
      image.alt = "";
      return image;
    }
    tile(label, input) {
      const root = document.createElement("div"), caption = document.createElement("label");
      root.className = "bus-editor-tile";
      caption.textContent = label;
      if (!input.getAttribute("aria-label"))
        input.setAttribute("aria-label", label);
      root.append(this.image("action-tile.png"), caption, input);
      return root;
    }
    button(label, action) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bus-editor-button";
      const text = document.createElement("span");
      text.textContent = label;
      button.append(this.image("action-tile.png"), text);
      button.addEventListener("click", () => {
        try {
          action();
        } catch (error) {
          this.message.textContent = error instanceof Error ? error.message : String(error);
        }
      });
      return button;
    }
    generate() {
      this.vehicles = makeVehicleGrid(Number(this.count.value), 4, 4);
      this.id = "custom-bus-" + Date.now().toString(36);
      this.capacity.value = String(Math.min(32, this.vehicles.length * 4));
      this.refreshVehicles();
      this.message.textContent = "Edit each bus. Coordinates use the original board space.";
    }
    refreshVehicles() {
      this.selection.replaceChildren(...this.vehicles.map((_, index) => new Option("Bus " + (index + 1), String(index))));
      this.showVehicle();
    }
    showVehicle() {
      const vehicle = this.vehicles[Number(this.selection.value)];
      if (!vehicle)
        return;
      for (const [key, input] of this.inputs)
        input.value = String(key === "color" ? vehicle.colorIndex : key === "seats" ? vehicle.seats : key === "yaw" ? vehicle.yaw : key === "x" ? vehicle.x : vehicle.z);
    }
    editVehicle() {
      const vehicle = this.vehicles[Number(this.selection.value)];
      if (!vehicle)
        return;
      vehicle.seats = Number(this.inputs.get("seats").value);
      vehicle.colorIndex = Number(this.inputs.get("color").value);
      vehicle.yaw = Number(this.inputs.get("yaw").value);
      vehicle.x = Number(this.inputs.get("x").value);
      vehicle.z = Number(this.inputs.get("z").value);
      this.message.textContent = "Changes stay in this draft until Save & play.";
    }
    refreshSaved() {
      const document2 = this.options.repository.read();
      this.saved.replaceChildren(new Option("Choose a saved board", ""), ...document2.designs.map((level, index) => new Option("Board " + (index + 1) + " \xB7 " + level.vehicles.length + " buses", String(level.id))));
    }
    open() {
      if (this.opened)
        return;
      this.opened = true;
      this.options.pause(true);
      this.dialog.showModal();
      try {
        if (!this.vehicles.length)
          this.generate();
        this.refreshSaved();
        if (this.options.notice?.())
          this.message.textContent = this.options.notice();
      } catch (error) {
        this.message.textContent = String(error);
      }
    }
    close() {
      if (!this.opened)
        return;
      this.opened = false;
      this.dialog.close();
      this.options.pause(false);
    }
    save() {
      this.editVehicle();
      const level = buildPassengerDesign(this.options.template, this.id, this.vehicles, Number(this.capacity.value));
      this.options.repository.saveAndSelect(level);
      this.options.play(level.id);
    }
    loadSaved() {
      const level = this.options.repository.read().designs.find((level2) => level2.id === this.saved.value);
      if (!level)
        throw Error("Choose a saved board.");
      this.id = String(level.id);
      this.vehicles = structuredClone(level.vehicles);
      this.count.value = String(this.vehicles.length);
      this.capacity.value = String(level.beltRules?.capacity ?? level.conveyorCapacity);
      this.refreshVehicles();
      this.message.textContent = "Saved design reopened for editing.";
    }
    removeSaved() {
      if (!this.saved.value)
        throw Error("Choose a saved board.");
      this.options.repository.remove(this.saved.value);
      this.refreshSaved();
      this.message.textContent = "Saved board deleted.";
    }
    builtIn() {
      this.options.repository.select(null);
      this.options.play();
    }
  };

  // projects/bus-fever/src/platform/BusPause.ts
  var BusPause = class {
    reasons = /* @__PURE__ */ new Set();
    get paused() {
      return this.reasons.size > 0;
    }
    set(reason, value) {
      if (value)
        this.reasons.add(reason);
      else
        this.reasons.delete(reason);
    }
  };

  // projects/bus-fever/src/content/PassengerCheckpoint.ts
  function object2(value) {
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw Error("Invalid checkpoint object.");
    return value;
  }
  function finite(value, min = -Infinity, max = Infinity) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max)
      throw Error("Invalid checkpoint number.");
    return value;
  }
  function integer2(value, min = 0, max = Infinity) {
    const number2 = finite(value, min, max);
    if (!Number.isInteger(number2))
      throw Error("Invalid checkpoint integer.");
    return number2;
  }
  function array(value, length) {
    if (!Array.isArray(value) || value.length > 1e5 || length !== void 0 && value.length !== length)
      throw Error("Invalid checkpoint array.");
    return value;
  }
  function boolean(value) {
    if (typeof value !== "boolean")
      throw Error("Invalid checkpoint boolean.");
  }
  function choice(value, values) {
    return typeof value === "string" && values.includes(value);
  }
  function point(value) {
    const p = object2(value);
    finite(p.x);
    finite(p.z);
  }
  function curve(value) {
    const keys = array(value);
    if (!keys.length)
      throw Error("Empty saved motion curve.");
    for (const item of keys) {
      const key = object2(item);
      for (const field of ["time", "value", "inSlope", "outSlope", "inWeight", "outWeight"])
        finite(key[field]);
      integer2(key.weightedMode);
    }
  }
  function path(value) {
    const data = object2(value);
    finite(data.length, 0);
    for (const item of array(data.segments)) {
      const segment = object2(item);
      if (!choice(segment.type, ["line", "cubic"]))
        throw Error("Invalid travel segment.");
      point(segment.p0);
      point(segment.p1);
      finite(segment.length, 0);
      if (segment.type === "cubic") {
        point(segment.c1);
        point(segment.c2);
        for (const sampleValue of array(segment.samples)) {
          const sample = object2(sampleValue);
          finite(sample.distance, 0);
          finite(sample.segmentLength, 0);
          point(sample.point);
          point(sample.tangent);
        }
      }
    }
  }
  function capturePassengerCheckpoint(game, identity) {
    return structuredClone({ version: 1, identity, snapshot: game.snapshot(), sourceQueues: game.sourceQueues, nextPassengerId: game.nextPassengerId, initialFilledSlots: [...game.initialFilledSlotIndices], failureStartedAt: game.failureConditionStartedAt, boardingEventId: game.boardingEventId });
  }
  function parsePassengerCheckpoint(value, game, identity) {
    const document2 = object2(value);
    if (document2.version !== 1 || document2.identity !== identity)
      throw Error("Checkpoint belongs to different content or settings.");
    const state = object2(document2.snapshot), time = finite(state.time, 0);
    integer2(state.resetVersion, 1);
    finite(state.speedMultiplier, 1);
    boolean(state.initialFillActive);
    if (!choice(state.status, ["playing", "won", "lost"]))
      throw Error("Invalid saved game status.");
    const colorTotals = /* @__PURE__ */ new Map(), initialTotals = /* @__PURE__ */ new Map(), ids = /* @__PURE__ */ new Set();
    const add = (color2, count = 1) => colorTotals.set(color2, (colorTotals.get(color2) ?? 0) + count);
    for (const queue of game.level.passengerQueues ?? [game.level.passengerSequence])
      for (const color2 of queue)
        initialTotals.set(color2, (initialTotals.get(color2) ?? 0) + 1);
    const color = (value2) => {
      const result2 = integer2(value2);
      if (!initialTotals.has(result2))
        throw Error("Unknown checkpoint passenger color.");
      return result2;
    };
    const nextId = integer2(document2.nextPassengerId, 1), queueItems = array(state.queueItems, game.queues.length), sources = array(document2.sourceQueues, game.queues.length);
    for (let index = 0; index < queueItems.length; index++) {
      const items = array(queueItems[index]);
      if (items.length > game.queueCapacities[index])
        throw Error("Saved queue is over capacity.");
      for (const item of items) {
        const passenger = object2(item), id3 = integer2(passenger.id, 1, nextId - 1);
        if (ids.has(id3))
          throw Error("Duplicate live passenger id.");
        ids.add(id3);
        add(color(passenger.colorIndex));
        finite(passenger.createdAt, 0, time);
        finite(passenger.distanceFromHead, 0, game.queueAvailableLengths[index] + 1e-9);
      }
      for (const item of array(sources[index]))
        add(color(item));
    }
    const slots = array(state.slots, game.conveyorCapacity);
    slots.forEach((item, index) => {
      const slot = object2(item);
      if (slot.index !== index)
        throw Error("Invalid saved belt index.");
      finite(slot.progress, 0, 1);
      finite(slot.previousProgress, 0, 1);
      if (slot.colorIndex !== null)
        add(color(slot.colorIndex));
      if (slot.colorIndex === null) {
        if (slot.entryIndex !== null || slot.entryMotion !== null)
          throw Error("An empty slot cannot carry entry state.");
      } else {
        integer2(slot.entryIndex, 0, game.entryPercents.length - 1);
        const motion = object2(slot.entryMotion);
        if (motion.entryIndex !== slot.entryIndex)
          throw Error("Entry index mismatch.");
        finite(motion.startedAt, 0, time);
        finite(motion.fromQueueDistance, 0);
        finite(motion.fromQueueProgress, 0, 1);
        boolean(motion.initialFill);
        if (motion.passengerId !== null) {
          const id3 = integer2(motion.passengerId, 1, nextId - 1);
          if (ids.has(id3))
            throw Error("Duplicated entering passenger.");
          ids.add(id3);
        }
      }
    });
    const vehicles = array(state.vehicles, game.level.vehicles.length), spots = array(state.spots, game.spots.length), vehicleIds = new Set(game.level.vehicles.map((vehicle) => vehicle.id));
    const savedVehicles = /* @__PURE__ */ new Map();
    vehicles.forEach((item, index) => {
      const vehicle = object2(item), definition = game.level.vehicles[index];
      for (const field of ["id", "seats", "colorIndex", "x", "z", "yaw"])
        if (vehicle[field] !== definition[field])
          throw Error("Saved vehicle definition changed.");
      savedVehicles.set(definition.id, vehicle);
      integer2(vehicle.boardedGroups, 0, definition.seats);
      add(definition.colorIndex, vehicle.boardedGroups);
      finite(vehicle.motion, 0, 1);
      if (!choice(vehicle.state, ["parked", "moving-to-spot", "at-spot", "colliding", "boarding-final", "departing", "done"]))
        throw Error("Invalid saved vehicle state.");
      if (vehicle.spotIndex !== null)
        integer2(vehicle.spotIndex, 0, spots.length - 1);
      if (["parked", "colliding"].includes(String(vehicle.state))) {
        if (vehicle.spotIndex !== null || vehicle.boardedGroups !== 0)
          throw Error("Parked/colliding bus cannot have boarded groups.");
      } else if (vehicle.spotIndex === null)
        throw Error("Dispatched bus is missing its parking index.");
      if (["boarding-final", "departing", "done"].includes(String(vehicle.state)) && vehicle.boardedGroups !== definition.seats)
        throw Error("Departing bus must be full.");
      if (vehicle.state === "moving-to-spot") {
        const motion = object2(vehicle.motionData);
        path(motion.path);
        finite(motion.duration, 1e-6);
        curve(motion.curve);
        if (vehicle.boardedGroups !== 0)
          throw Error("Moving bus already boarded.");
      } else if (vehicle.state === "departing") {
        const motion = object2(vehicle.motionData);
        path(motion.backwardPath);
        path(motion.forwardPath);
        finite(motion.backwardDuration, 0);
        finite(motion.forwardDuration, 0);
        if (motion.backwardDuration + motion.forwardDuration <= 0)
          throw Error("Invalid departure timing.");
      } else if (vehicle.motionData !== null)
        throw Error("Unexpected saved travel data.");
      if (vehicle.state === "colliding") {
        const collision = object2(vehicle.collision);
        for (const field of ["distance", "elapsed", "offset", "delay"])
          finite(collision[field], 0);
        finite(collision.forwardDuration, 1e-6);
        finite(collision.backwardDuration, 1e-6);
        curve(collision.forwardCurve);
        curve(collision.backwardCurve);
        point(collision.contactPosition);
        boolean(collision.contactTriggered);
        if (!choice(collision.targetType, ["vehicle", "container"]))
          throw Error("Invalid collision target.");
        if (collision.targetId !== null && !vehicleIds.has(integer2(collision.targetId)))
          throw Error("Missing collision bus.");
        if (collision.targetContainerId !== null)
          integer2(collision.targetContainerId);
        if (collision.targetContainerRole !== null && typeof collision.targetContainerRole !== "string")
          throw Error("Invalid container role.");
        if (collision.hitDirection !== null) {
          const hit = object2(collision.hitDirection);
          finite(hit.x);
          finite(hit.y);
        }
      } else if (vehicle.collision !== null)
        throw Error("Unexpected collision state.");
      if (vehicle.hit !== null) {
        const hit = object2(vehicle.hit);
        finite(hit.startedAt, 0, time);
        if (hit.x !== void 0)
          finite(hit.x);
        if (hit.y !== void 0)
          finite(hit.y);
      }
    });
    const occupied = /* @__PURE__ */ new Set();
    spots.forEach((item, index) => {
      const spot = object2(item);
      if (spot.index !== index)
        throw Error("Invalid parking index.");
      if (spot.vehicleId === null)
        return;
      const id3 = integer2(spot.vehicleId), vehicle = savedVehicles.get(id3);
      if (!vehicle || occupied.has(id3) || vehicle.spotIndex !== index || !["moving-to-spot", "at-spot", "boarding-final"].includes(String(vehicle.state)))
        throw Error("Invalid parking ownership.");
      occupied.add(id3);
    });
    for (const [id3, vehicle] of savedVehicles)
      if (["moving-to-spot", "at-spot", "boarding-final"].includes(String(vehicle.state)) && !occupied.has(id3))
        throw Error("Missing occupied parking spot.");
    for (const [color2, count] of initialTotals)
      if (colorTotals.get(color2) !== count)
        throw Error("Checkpoint lost or duplicated passenger groups.");
    const filled = array(document2.initialFilledSlots);
    const uniqueFilled = new Set(filled.map((item) => integer2(item, 0, game.conveyorCapacity - 1)));
    if (uniqueFilled.size !== filled.length)
      throw Error("Duplicate initial belt mark.");
    if (document2.failureStartedAt !== null)
      finite(document2.failureStartedAt, 0, time);
    const events = array(state.boardingEvents);
    if (events.length > 24)
      throw Error("Too many saved boarding events.");
    let lastId = 0;
    for (const item of events) {
      const event = object2(item);
      const id3 = integer2(event.id, 1);
      if (id3 <= lastId)
        throw Error("Invalid boarding event order.");
      lastId = id3;
      if (!vehicleIds.has(integer2(event.vehicleId)))
        throw Error("Missing boarding bus.");
      integer2(event.spotIndex, 0, spots.length - 1);
      color(event.colorIndex);
      integer2(event.slotIndex, 0, game.conveyorCapacity - 1);
      finite(event.progress, 0, 1);
      finite(event.startedAt, 0, time);
    }
    integer2(document2.boardingEventId, lastId);
    const remaining = queueItems.reduce((sum, queue) => sum + array(queue).length, 0) + sources.reduce((sum, queue) => sum + array(queue).length, 0) + slots.filter((item) => object2(item).colorIndex !== null).length;
    if (state.status === "won" && (!vehicles.every((item) => object2(item).state === "done") || remaining !== 0))
      throw Error("Invalid saved victory.");
    if (state.status === "lost") {
      if (document2.failureStartedAt === null || time - document2.failureStartedAt + 1e-9 < game.getFailureDelaySeconds() || spots.some((item) => object2(item).vehicleId === null) || slots.some((item) => object2(item).colorIndex === null) || spots.some((item) => savedVehicles.get(object2(item).vehicleId)?.state !== "at-spot"))
        throw Error("Invalid saved loss.");
      if (slots.some((item) => spots.some((spot) => savedVehicles.get(object2(spot).vehicleId)?.colorIndex === object2(item).colorIndex)))
        throw Error("A boardable passenger cannot be a parking loss.");
    }
    const result = structuredClone(value);
    result.snapshot.lastEvent = { type: "reset" };
    result.snapshot.queues = result.snapshot.queueItems.map((queue) => queue.map((passenger) => passenger.colorIndex));
    result.snapshot.queueRemaining = result.snapshot.queueItems.map((queue) => queue.length);
    result.snapshot.sourceRemaining = result.sourceQueues.reduce((sum, queue) => sum + queue.length, 0);
    result.snapshot.remainingGroups = remaining;
    const counts = { 0: 0, 4: 0, 5: 0 };
    for (const queue of [...result.sourceQueues, ...result.snapshot.queueItems])
      for (const item of queue) {
        const index = typeof item === "number" ? item : item.colorIndex;
        counts[index] = (counts[index] ?? 0) + 1;
      }
    for (const slot of result.snapshot.slots)
      if (slot.colorIndex !== null)
        counts[slot.colorIndex] = (counts[slot.colorIndex] ?? 0) + 1;
    result.snapshot.remainingByColor = counts;
    result.snapshot.vehicles = result.snapshot.vehicles.map((saved, index) => ({ ...game.level.vehicles[index], state: saved.state, spotIndex: saved.spotIndex, boardedGroups: saved.boardedGroups, motion: saved.motion, motionData: saved.motionData, collision: saved.collision, hit: saved.hit }));
    return result;
  }
  function applyPassengerCheckpoint(game, checkpoint) {
    const state = checkpoint.snapshot;
    game.time = state.time;
    game.resetVersion = state.resetVersion;
    game.status = state.status;
    game.speedMultiplier = 1;
    game.initialFillActive = state.initialFillActive;
    game.initialFilledSlotIndices = new Set(checkpoint.initialFilledSlots);
    game.failureConditionStartedAt = checkpoint.failureStartedAt;
    game.nextPassengerId = checkpoint.nextPassengerId;
    game.queues = structuredClone(state.queueItems);
    game.sourceQueues = structuredClone(checkpoint.sourceQueues);
    game.vehicles = structuredClone(state.vehicles);
    game.spots = structuredClone(state.spots);
    game.slots = structuredClone(state.slots);
    game.boardingEvents = structuredClone(state.boardingEvents);
    game.boardingEventId = checkpoint.boardingEventId;
    game.lastEvent = { type: "reset" };
  }

  // projects/bus-fever/src/platform/BusProgress.ts
  var busProgressKey = (id3) => "new01.bus.progress.v1:" + JSON.stringify(id3);
  var BusProgress = class {
    game;
    identity;
    key;
    restored = false;
    error = null;
    lastSavedTime = null;
    restoredState = null;
    storage;
    lastWriteAt = -Infinity;
    lastWritten = "";
    stopped = false;
    restoreFailure = null;
    constructor(game, storage, identity) {
      this.game = game;
      this.storage = storage;
      this.identity = identity;
      this.key = busProgressKey(game.level.id);
    }
    restore() {
      try {
        const text = this.storage.getItem(this.key);
        if (!text)
          return false;
        const value = JSON.parse(text);
        if (typeof value?.identity !== "string")
          throw Error("Saved progress is invalid.");
        if (value.identity !== this.identity)
          return false;
        const checkpoint = parsePassengerCheckpoint(value, this.game, this.identity);
        applyPassengerCheckpoint(this.game, checkpoint);
        this.restoredState = capturePassengerCheckpoint(this.game, this.identity);
        this.restored = true;
        this.lastSavedTime = this.game.time;
        this.error = null;
        return true;
      } catch (error) {
        this.error = "Progress could not be restored: " + (error instanceof Error ? error.message : String(error));
        this.restoreFailure = this.error;
        return false;
      }
    }
    tick(now) {
      if (now - this.lastWriteAt < 500)
        return;
      this.lastWriteAt = now;
      this.flush();
    }
    flush() {
      if (this.stopped)
        return true;
      try {
        const checkpoint = capturePassengerCheckpoint(this.game, this.identity);
        parsePassengerCheckpoint(checkpoint, this.game, this.identity);
        const text = JSON.stringify(checkpoint);
        if (text === this.lastWritten)
          return true;
        this.storage.setItem(this.key, text);
        this.lastWritten = text;
        this.lastSavedTime = this.game.time;
        this.error = this.restoreFailure;
        return true;
      } catch (error) {
        this.error = "Progress could not be saved: " + (error instanceof Error ? error.message : String(error));
        return false;
      }
    }
    stop() {
      this.stopped = true;
    }
    clear() {
      try {
        this.storage.removeItem(this.key);
        this.lastWritten = "";
        this.lastSavedTime = null;
        this.restored = false;
        this.restoredState = null;
        this.restoreFailure = null;
        this.error = null;
        return true;
      } catch (error) {
        this.error = "Progress could not be reset: " + (error instanceof Error ? error.message : String(error));
        return false;
      }
    }
  };

  // projects/bus-fever/src/audio/BusAudio.ts
  var BusAudio = class {
    constructor(config) {
      this.config = config;
    }
    config;
    context = null;
    gain = null;
    buffers = /* @__PURE__ */ new Map();
    lastKey = "";
    muted = false;
    active = true;
    async unlock() {
      if (!this.context) {
        const Constructor = globalThis.AudioContext;
        if (!Constructor)
          return;
        this.context = new Constructor();
        this.gain = this.context.createGain();
        this.gain.connect(this.context.destination);
        this.gain.gain.value = this.muted ? 0 : 1;
      }
      if (this.active && this.context.state === "suspended")
        await this.context.resume();
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.gain)
        this.gain.gain.value = muted ? 0 : 1;
    }
    setActive(active) {
      if (this.active === active)
        return;
      this.active = active;
      if (!active)
        void this.context?.suspend().catch(() => {
        });
      else
        void this.unlock().catch(() => {
        });
    }
    load(path2) {
      const saved = this.buffers.get(path2);
      if (saved)
        return saved;
      const pending = (async () => {
        if (!this.context)
          return null;
        const response = await fetch(path2);
        if (!response.ok)
          throw Error("Missing local audio");
        return this.context.decodeAudioData(await response.arrayBuffer());
      })().catch(() => null);
      this.buffers.set(path2, pending);
      return pending;
    }
    play(name) {
      if (!this.active || this.muted)
        return;
      const entry = this.config[name];
      if (!entry?.clips.length)
        return;
      void this.unlock().then(async () => {
        const buffer = await this.load(entry.clips[Math.floor(Math.random() * entry.clips.length)]);
        if (!buffer || !this.context || !this.gain || !this.active || this.muted)
          return;
        const source = this.context.createBufferSource(), volume = this.context.createGain();
        source.buffer = buffer;
        volume.gain.value = entry.volume ?? 1;
        source.connect(volume).connect(this.gain);
        source.start();
        source.onended = () => {
          source.disconnect();
          volume.disconnect();
        };
      }).catch(() => {
      });
    }
    event(event, time) {
      if (event.type === "reset") {
        this.lastKey = "";
        return;
      }
      const name = event.type === "vehicle-collision-contact" ? "bus_hit" : event.type === "vehicle-full" ? "bus_full" : null;
      if (!name)
        return;
      const key = JSON.stringify(event) + ":" + time.toFixed(3);
      if (key === this.lastKey)
        return;
      this.lastKey = key;
      this.play(name);
    }
  };

  // projects/bus-fever/src/ui/BusLocalUI.ts
  var imagePath = (name) => "./assets/images/clay/" + name + ".png";
  var BusLocalUI = class {
    constructor(ports) {
      this.ports = ports;
      const style = document.createElement("style");
      style.textContent = `.bus-local-ui{position:absolute;inset:0;z-index:10;pointer-events:none;color:#4e5144;font:700 15px/1.3 system-ui}.bus-tools{position:absolute;left:6px;right:6px;top:6px;display:flex;justify-content:space-between}.bus-local-ui button{border:0;background:transparent;padding:0;cursor:pointer;pointer-events:auto;width:44px;height:44px}.bus-local-ui button img{width:100%;height:100%;display:block;object-fit:contain}.bus-tools button[aria-pressed=true]{opacity:.5}.bus-local-result,.bus-local-loading{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;isolation:isolate;pointer-events:auto;text-align:center}.bus-local-result[hidden],.bus-local-loading[hidden]{display:none}.bus-paper{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;pointer-events:none}.bus-local-result h2{font-size:clamp(22px,5vmin,36px);margin:0;padding:0 20px}.bus-local-result button{width:80px;height:80px}.bus-counter{position:absolute;left:60px;bottom:12px;width:150px;height:44px;display:flex;justify-content:center;align-items:center;isolation:isolate;font-size:12px}.bus-counter img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:-1}`;
      document.head.append(style);
      const layer = document.createElement("div");
      layer.className = "bus-local-ui";
      const tools = document.createElement("div");
      tools.className = "bus-tools";
      this.pauseButton = this.button("Pause game", "pause", () => this.setPaused(!this.paused));
      tools.append(this.button("Restart game", "replay", () => ports.restart()), this.pauseButton, this.button("Mute sound", "sound", (button) => {
        this.muted = !this.muted;
        ports.mute(this.muted);
        button.ariaLabel = this.muted ? "Enable sound" : "Mute sound";
        button.setAttribute("aria-pressed", String(this.muted));
      }));
      this.result.className = "bus-local-result";
      this.result.hidden = true;
      this.result.append(this.paper(), this.heading, this.button("Play again", "replay", () => ports.restart()));
      this.loading.className = "bus-local-loading";
      this.loading.setAttribute("role", "status");
      this.progress.textContent = "Loading 0%";
      this.loading.append(this.paper(), this.progress);
      const counter = document.createElement("div");
      counter.className = "bus-counter";
      const frame = new Image();
      frame.src = imagePath("counter");
      frame.alt = "";
      counter.append(frame, this.count);
      layer.append(counter, tools, this.result, this.loading);
      ports.host.append(layer);
      layer.addEventListener("pointerdown", (event) => event.stopPropagation());
      layer.addEventListener("pointerup", (event) => event.stopPropagation());
    }
    ports;
    loading = document.createElement("div");
    result = document.createElement("div");
    heading = document.createElement("h2");
    progress = document.createElement("span");
    count = document.createElement("span");
    paused = false;
    muted = false;
    pauseButton;
    paper() {
      const image = new Image();
      image.className = "bus-paper";
      image.src = imagePath("paper");
      image.alt = "";
      return image;
    }
    button(label, file, action) {
      const button = document.createElement("button");
      button.type = "button";
      button.ariaLabel = label;
      const image = new Image();
      image.src = imagePath(file);
      image.alt = "";
      button.append(image);
      button.addEventListener("click", () => action(button));
      return button;
    }
    setPaused(paused) {
      this.paused = paused;
      this.pauseButton.ariaLabel = paused ? "Resume game" : "Pause game";
      this.pauseButton.setAttribute("aria-pressed", String(paused));
      this.ports.pause(paused);
    }
    load(ratio) {
      this.progress.textContent = "Loading " + Math.max(0, Math.min(100, Math.round(ratio * 100))) + "%";
    }
    ready() {
      this.loading.hidden = true;
    }
    fail(error) {
      this.loading.hidden = false;
      this.loading.setAttribute("role", "alert");
      this.progress.textContent = "Unable to start this board: " + (error instanceof Error ? error.message : String(error));
    }
    update(state) {
      this.count.textContent = state.remainingGroups + " groups / " + state.spots.filter((spot) => spot.vehicleId !== null).length + "/" + state.spots.length + " bays";
      if (state.status === "playing") {
        this.result.hidden = true;
        return;
      }
      this.heading.textContent = state.status === "won" ? "Everyone is on board" : "No waiting bays available";
      this.result.hidden = false;
    }
    reset() {
      this.result.hidden = true;
      this.setPaused(false);
    }
  };

  // projects/bus-fever/src/input/BusPointerInput.ts
  var BusPointerInput = class {
    constructor(ports) {
      this.ports = ports;
      const options = { signal: this.abort.signal };
      ports.canvas.addEventListener("pointerdown", () => {
        if (!ports.enabled())
          return;
        ports.unlock();
        this.held = true;
        window.clearTimeout(this.timer);
        this.timer = window.setTimeout(() => {
          if (this.held && ports.enabled())
            ports.speed(ports.holdMultiplier);
        }, ports.holdSeconds * 1e3);
      }, options);
      ports.canvas.addEventListener("pointerup", (event) => {
        if (!ports.enabled())
          return;
        const id3 = this.pick(event.clientX, event.clientY);
        if (id3 !== null)
          ports.dispatch(id3);
      }, options);
      window.addEventListener("pointerup", () => this.release(), options);
      window.addEventListener("pointercancel", () => this.release(), options);
      window.addEventListener("blur", () => this.release(), options);
    }
    ports;
    held = false;
    timer;
    abort = new AbortController();
    pick(x, y) {
      const { canvas, scene } = this.ports, rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height || x < rect.left || x > rect.right || y < rect.top || y > rect.bottom)
        return null;
      scene.pointer.x = (x - rect.left) / rect.width * 2 - 1;
      scene.pointer.y = -(y - rect.top) / rect.height * 2 + 1;
      scene.raycaster.setFromCamera(scene.pointer, scene.camera);
      const visibleRoots = [...scene.vehicleViews.values()].filter((object4) => !(object4 && typeof object4 === "object" && "visible" in object4 && object4.visible === false));
      let object3 = scene.raycaster.intersectObjects(visibleRoots, true)[0]?.object ?? null;
      while (object3 && object3.userData.vehicleId == null)
        object3 = object3.parent;
      return object3?.userData.vehicleId ?? null;
    }
    release() {
      this.held = false;
      window.clearTimeout(this.timer);
      this.ports.speed(1);
    }
    dispose() {
      this.release();
      this.abort.abort();
    }
  };

  // projects/bus-fever/src/platform/StartBus.ts
  async function start() {
    const app = document.getElementById("app"), host = document.getElementById("stage"), canvas = document.getElementById("game-canvas");
    if (!app || !host || !(canvas instanceof HTMLCanvasElement))
      throw Error("Missing bus stage");
    document.title = "Game";
    const pauses = new BusPause();
    pauses.set("visibility", document.hidden);
    let game = null, view = null, progress = null, audio = null, input = null;
    const release = () => input?.release();
    function reset() {
      if (!game || !view || !progress || !progress.clear())
        return;
      release();
      view.clearBoardingViews();
      game.reset();
      initialize();
      ui3.reset();
      progress.flush();
    }
    const ui3 = new BusLocalUI({ host, restart: reset, pause: (paused) => {
      pauses.set("manual", paused);
      if (paused)
        release();
      audio?.setActive(!pauses.paused);
    }, mute: (muted) => audio?.setMuted(muted) });
    const initialize = () => {
      if (game && view)
        game.initializeQueues(view.getQueueCapacities(), view.getQueueSpacing(), view.getQueueLengths(), view.getConveyorPathLength(), { ...view.getConveyorConfig(), resetSlots: true });
    };
    const identity = () => JSON.stringify({ level: game?.level, tuning: getBusTuning(), layout: game ? { capacity: game.conveyorCapacity, queueCapacities: game.queueCapacities, lengths: game.queueAvailableLengths, spacing: game.queueSpacing, pathLength: game.conveyorPathLength, entries: game.entryPercents, exitStart: game.exitStart, exitEnd: game.exitEnd } : null });
    try {
      let frame2 = function(now) {
        const delta = Math.max(0, Math.min(0.1, (now - previous) / 1e3));
        previous = now;
        if (!pauses.paused)
          current.update(delta);
        scene.update(current.snapshot(), current);
        scene.render();
        progress?.tick(now);
        requestAnimationFrame(frame2);
      };
      var frame = frame2;
      const project = await loadBusProject();
      game = createBusGame();
      audio = new BusAudio(project.assets.audio);
      canvas.addEventListener("pointerup", (event) => {
        if (pauses.paused)
          event.stopImmediatePropagation();
      }, { capture: true });
      const dispatch = (id3) => game.clickVehicle(id3);
      view = createBusView(canvas, dispatch, { onPassengerAboard: () => audio?.play("passenger_up"), onLoadingProgress: (ratio) => ui3.load(ratio) });
      await view.ready;
      initialize();
      progress = new BusProgress(game, localStorage, identity());
      progress.restore();
      if (progress.restored)
        view.lastBoardingEventId = game.boardingEventId;
      ui3.ready();
      const current = game, scene = view;
      new PassengerCreator({ host, template: project, repository: new PassengerRepository(localStorage), pause: (value) => {
        pauses.set("editor", value);
        release();
        audio?.setActive(!pauses.paused);
        if (value)
          progress?.flush();
      }, notice: () => progress?.error ?? null, play: (id3) => {
        if (id3 !== void 0)
          localStorage.removeItem(busProgressKey(id3));
        progress?.stop();
        location.reload();
      } });
      input = new BusPointerInput({ canvas, scene, enabled: () => !pauses.paused && current.status === "playing", dispatch: (id3) => {
        current.clickVehicle(id3);
      }, speed: (value) => current.setSpeedMultiplier(value), unlock: () => {
        void audio?.unlock().catch(() => {
        });
      }, holdSeconds: project.longPressThreshold, holdMultiplier: project.longPressMultiplier });
      window.addEventListener("bus:restart", () => {
        if (pauses.paused)
          return;
        reset();
        progress?.stop();
        location.reload();
      });
      window.addEventListener("new01:restart", (event) => {
        event.preventDefault();
        reset();
      });
      document.addEventListener("visibilitychange", () => {
        pauses.set("visibility", document.hidden);
        if (document.hidden) {
          release();
          progress?.flush();
        }
        audio?.setActive(!pauses.paused);
      });
      window.addEventListener("pagehide", () => {
        release();
        progress?.flush();
        audio?.setActive(false);
      });
      window.addEventListener("blur", () => {
        release();
        pauses.set("focus", true);
        audio?.setActive(false);
      });
      window.addEventListener("focus", () => {
        pauses.set("focus", false);
        audio?.setActive(!pauses.paused);
      });
      current.subscribe((snapshot) => {
        audio?.event(snapshot.lastEvent, snapshot.time);
        ui3.update(snapshot);
      });
      const reconfigure = (value, options = {}) => {
        const material = options.path?.startsWith("passengerMaterial.");
        if (material)
          return scene.setTuning(value, { mode: "passengerMaterial", colorIndex: Number(options.path?.match(/\.(\d+)/)?.[1] ?? 0) });
        progress?.clear();
        release();
        const tuned = scene.setTuning(value, { mode: "full" });
        scene.clearBoardingViews();
        current.reset();
        initialize();
        progress = new BusProgress(current, localStorage, identity());
        ui3.reset();
        progress.flush();
        return tuned;
      };
      const diagnostics = { game: current, view: scene, get progress() {
        return progress;
      }, tuning: getBusTuning(), snapshot: () => current.snapshot(), pickVehicleAt: (x, y) => input?.pick(x, y) ?? null, setTuning: reconfigure, reset };
      Object.assign(window, { __busLoop: diagnostics });
      let previous = performance.now();
      requestAnimationFrame(frame2);
    } catch (error) {
      ui3.fail(error);
    }
  }
  void start();
})();
