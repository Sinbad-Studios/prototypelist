"use strict";
(() => {
  // projects/tasty-travels/src/components/AudioManager.ts
  function AudioManager_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "5f751CMkSlKEJ/Z1V9D82Y7", "AudioManager");
    var t = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r = e2.length - 1; 0 <= r; r--)
          (i2 = e2[r]) && (c = (a2 < 3 ? i2(c) : 3 < a2 ? i2(t2, o2, c) : i2(t2, o2)) || c);
      return 3 < a2 && c && Object.defineProperty(t2, o2, c), c;
    }, n = (Object.defineProperty(o, "__esModule", { value: true }), cc._decorator), i = n.ccclass, n = (n.property, a.play = function(e2, t2) {
      e2 = e2.getComponent(cc.AudioSource) ? e2.getComponent(cc.AudioSource) : e2.addComponent(cc.AudioSource);
      t2 && (e2.clip = t2, e2.isPlaying) || e2.play();
    }, a.playDefault = function(e2) {
      (e2 = e2.getComponent(cc.AudioSource) ? e2.getComponent(cc.AudioSource) : e2.addComponent(cc.AudioSource)).isPlaying || e2.play();
    }, a.stop = function(e2) {
      (e2 = e2.getComponent(cc.AudioSource) ? e2.getComponent(cc.AudioSource) : e2.addComponent(cc.AudioSource)).isPlaying && e2.stop();
    }, t([i], a));
    function a() {
    }
    o.default = n;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/BaoZhaScript.ts
  function BaoZhaScript_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "5a508sxTOdHYJLlqFKQgyMr", "BaoZhaScript");
    var n, i, t = this && this.__extends || (n = function(e2, t2) {
      return (n = Object.setPrototypeOf || ({ __proto__: [] } instanceof Array ? function(e3, t3) {
        e3.__proto__ = t3;
      } : function(e3, t3) {
        for (var o2 in t3)
          Object.prototype.hasOwnProperty.call(t3, o2) && (e3[o2] = t3[o2]);
      }))(e2, t2);
    }, function(e2, t2) {
      function o2() {
        this.constructor = e2;
      }
      n(e2, t2);
      e2.prototype = null === t2 ? Object.create(t2) : (o2.prototype = t2.prototype, new o2());
    }), a = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c2 = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c2 = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r2 = e2.length - 1; 0 <= r2; r2--)
          (i2 = e2[r2]) && (c2 = (a2 < 3 ? i2(c2) : 3 < a2 ? i2(t2, o2, c2) : i2(t2, o2)) || c2);
      return 3 < a2 && c2 && Object.defineProperty(t2, o2, c2), c2;
    }, c = (Object.defineProperty(o, "__esModule", { value: true }), cc._decorator), r = c.ccclass, c = (c.property, i = cc.Component, t(l, i), l.prototype.start = function() {
    }, l.prototype.destorySelf = function() {
      this.node.active = false;
    }, a([r], l));
    function l() {
      return null !== i && i.apply(this, arguments) || this;
    }
    o.default = c;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/BtnAnim.ts
  function BtnAnim_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "316091TqSZJL4hxP8ffx4GJ", "BtnAnim");
    var n, i, t = this && this.__extends || (n = function(e2, t2) {
      return (n = Object.setPrototypeOf || ({ __proto__: [] } instanceof Array ? function(e3, t3) {
        e3.__proto__ = t3;
      } : function(e3, t3) {
        for (var o2 in t3)
          Object.prototype.hasOwnProperty.call(t3, o2) && (e3[o2] = t3[o2]);
      }))(e2, t2);
    }, function(e2, t2) {
      function o2() {
        this.constructor = e2;
      }
      n(e2, t2);
      e2.prototype = null === t2 ? Object.create(t2) : (o2.prototype = t2.prototype, new o2());
    }), a = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c2 = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c2 = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r2 = e2.length - 1; 0 <= r2; r2--)
          (i2 = e2[r2]) && (c2 = (a2 < 3 ? i2(c2) : 3 < a2 ? i2(t2, o2, c2) : i2(t2, o2)) || c2);
      return 3 < a2 && c2 && Object.defineProperty(t2, o2, c2), c2;
    }, c = (Object.defineProperty(o, "__esModule", { value: true }), cc._decorator), r = c.ccclass, c = (c.property, i = cc.Component, t(l, i), l.prototype.onLoad = function() {
      var e2 = this.node;
      this.initScale = e2.scaleX;
      e2.on(cc.Node.EventType.TOUCH_START, this.onTouch1, this);
      e2.on(cc.Node.EventType.TOUCH_END, this.onTouch2, this);
      e2.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouch3, this);
    }, l.prototype.onDisable = function() {
      var e2 = this.node;
      e2.off(cc.Node.EventType.TOUCH_START, this.onTouch1, this);
      e2.off(cc.Node.EventType.TOUCH_END, this.onTouch2, this);
      e2.off(cc.Node.EventType.TOUCH_CANCEL, this.onTouch3, this);
    }, l.prototype.onTouch1 = function() {
      var e2 = this.node;
      e2.scaleX = 0.9 * this.initScale;
      e2.scaleY = 0.9 * this.initScale;
    }, l.prototype.onTouch2 = function() {
      var e2 = this.node;
      e2.scaleX = this.initScale;
      e2.scaleY = this.initScale;
    }, l.prototype.onTouch3 = function() {
      var e2 = this.node;
      e2.scaleX = this.initScale;
      e2.scaleY = this.initScale;
    }, a([r], l));
    function l() {
      var e2 = null !== i && i.apply(this, arguments) || this;
      return e2.initScale = 1, e2;
    }
    o.default = c;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/ConstValue.ts
  function ConstValue_default(e, t, o) {
    "use strict";
    function n() {
    }
    cc._RF.push(t, "6213f87izpG/4L9Eir43vhx", "ConstValue");
    Object.defineProperty(o, "__esModule", { value: true });
    o.ConstValue = void 0;
    n.AUDIO_DIR = "audios/";
    n.VIDEOS_DIR = "videos/";
    n.IMAGES_DIR = "images/";
    n.ATLAS_DIR = "atlas/";
    n.JSON_DIR = "json/";
    n.PREFAB_DIR = "prefabs/";
    o.ConstValue = n;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/DataScript.ts
  function DataScript_default(e, t, o) {
    "use strict";
    function n() {
    }
    cc._RF.push(t, "03970eoJhpHI6wvFwk9I8lS", "DataScript");
    Object.defineProperty(o, "__esModule", { value: true });
    n.muteOpenBgm = function() {
      n.is_mute = true;
      cc.find("audio_bgm1").getComponent(cc.AudioSource).mute = true;
      cc.find("audio_bgm2").getComponent(cc.AudioSource).mute = true;
      cc.find("audio_click").getComponent(cc.AudioSource).mute = true;
      cc.find("audio_hc").getComponent(cc.AudioSource).mute = true;
      cc.find("audio_jinbi").getComponent(cc.AudioSource).mute = true;
      cc.find("audio4").getComponent(cc.AudioSource).mute = true;
      cc.find("audiobgm3").getComponent(cc.AudioSource).mute = true;
      cc.find("lose").getComponent(cc.AudioSource).mute = true;
    };
    n.muteCloseBgm = function() {
      n.is_mute = false;
      cc.find("audio_bgm1").getComponent(cc.AudioSource).mute = false;
      cc.find("audio_bgm2").getComponent(cc.AudioSource).mute = false;
      cc.find("audio_click").getComponent(cc.AudioSource).mute = false;
      cc.find("audio_hc").getComponent(cc.AudioSource).mute = false;
      cc.find("audio_jinbi").getComponent(cc.AudioSource).mute = false;
      cc.find("audio4").getComponent(cc.AudioSource).mute = false;
      cc.find("audiobgm3").getComponent(cc.AudioSource).mute = false;
      cc.find("lose").getComponent(cc.AudioSource).mute = false;
    };
    n.all_Coin_Num = 0;
    n.last_Coin_Num = 0;
    n.yuGoulevel = 0;
    n.yuxianLength = [1700, 1700, 3500, 3500, 3e3];
    n.yugouRongliang = [6, 6, 12];
    n.yugouNum = [];
    n.renwuMaxNum = [3, 3, 4, 4, 6, 6];
    n.diaoYuState = 0;
    n.isOncePlay = true;
    n.stopMove = false;
    n.isCanDiaoYu = false;
    n.nowState = 0;
    n.isStart = false;
    n.timeNum = 30;
    n.roleNowNum = 0;
    n.isCanDown = false;
    n.roleArray = [];
    n.fish1Num = 30;
    n.fish1Array = [];
    n.fish2Num = 30;
    n.fish2Array = [];
    n.fish3Num = 30;
    n.fish3Array = [];
    n.fishOtherNum = 12;
    n.fishOtherArray = [];
    n.ToolArray = [];
    n.ToolPosArray = [];
    n.isTeach = true;
    n.upLvIng = false;
    n.isLose = false;
    n.setLV = 1;
    n.is_mute = false;
    n.orderIdx = 0;
    n.nextIconScale = [1, 1, 0.9, 0.8, 0.6, 0.55, 0.4, 0.3, 0.2];
    n.nextIconOffsetX = [18, 21, 17, 17, 17, 17, 20, 20, 4];
    o.default = n;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/Decorator.ts
  function Decorator_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "cf149NgOWFNUYIaXVT1GTB1", "Decorator");
    Object.defineProperty(o, "__esModule", { value: true });
    o.Once = o.Throttle = o.Debounce = o.WatchProperty = void 0;
    o.WatchProperty = function(e2) {
      return function(o2, n) {
        var i = o2[e2];
        Object.defineProperty(o2, e2, { get: function() {
          return i;
        }, set: function(e3) {
          var t2 = i;
          t2 !== (i = e3) && "function" == typeof o2[n] && o2[n](e3, t2);
        }, configurable: true, enumerable: true });
      };
    };
    o.Debounce = function(a) {
      return void 0 === a && (a = 300), function(e2, t2, o2) {
        var n, i = o2.value;
        return o2.value = function() {
          for (var e3 = this, t3 = [], o3 = 0; o3 < arguments.length; o3++)
            t3[o3] = arguments[o3];
          clearTimeout(n);
          n = setTimeout(function() {
            return i.apply(e3, t3);
          }, a);
        }, o2;
      };
    };
    o.Throttle = function(a) {
      return void 0 === a && (a = 300), function(e2, t2, o2) {
        var n = o2.value, i = 0;
        return o2.value = function() {
          for (var e3 = [], t3 = 0; t3 < arguments.length; t3++)
            e3[t3] = arguments[t3];
          var o3 = Date.now();
          a <= o3 - i && (i = o3, n.apply(this, e3));
        }, o2;
      };
    };
    o.Once = function() {
      return function(e2, t2, o2) {
        var n = o2.value, i = false;
        return o2.value = function() {
          for (var e3 = [], t3 = 0; t3 < arguments.length; t3++)
            e3[t3] = arguments[t3];
          if (!i)
            return i = true, n.apply(this, e3);
        }, o2;
      };
    };
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/DiaLogScript.ts
  function DiaLogScript_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "95292gBeUxHE62E+LEg1WP4", "DiaLogScript");
    var n, i, t = this && this.__extends || (n = function(e2, t2) {
      return (n = Object.setPrototypeOf || ({ __proto__: [] } instanceof Array ? function(e3, t3) {
        e3.__proto__ = t3;
      } : function(e3, t3) {
        for (var o2 in t3)
          Object.prototype.hasOwnProperty.call(t3, o2) && (e3[o2] = t3[o2]);
      }))(e2, t2);
    }, function(e2, t2) {
      function o2() {
        this.constructor = e2;
      }
      n(e2, t2);
      e2.prototype = null === t2 ? Object.create(t2) : (o2.prototype = t2.prototype, new o2());
    }), a = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c2 = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c2 = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r2 = e2.length - 1; 0 <= r2; r2--)
          (i2 = e2[r2]) && (c2 = (a2 < 3 ? i2(c2) : 3 < a2 ? i2(t2, o2, c2) : i2(t2, o2)) || c2);
      return 3 < a2 && c2 && Object.defineProperty(t2, o2, c2), c2;
    }, c = (Object.defineProperty(o, "__esModule", { value: true }), cc._decorator), r = c.ccclass, c = c.property, t = (i = cc.Component, t(l, i), l.prototype.start = function() {
    }, l.prototype.tweenDialog = function(e2) {
      var t2 = this;
      this.wenben.string = e2;
      cc.tween(this.node).to(0.5, { y: this.node.y + 100 }).delay(0.5).call(function() {
        t2.node.destroy();
      }).start();
    }, a([c(cc.Label)], l.prototype, "wenben", void 0), a([r], l));
    function l() {
      var e2 = null !== i && i.apply(this, arguments) || this;
      return e2.wenben = null, e2;
    }
    o.default = t;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/EventString.ts
  function EventString_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "46aa40SGQZF7Z15xWZnw4mX", "EventString");
    Object.defineProperty(o, "__esModule", { value: true });
    o.EventName = void 0;
    (t = o.EventName || (o.EventName = {})).addRoleNum = "addRoleNum";
    t.addCoinNum = "addCoinNum";
    t.playAnim = "playAnim";
    t.showHand = "showHand";
    t.endTween = "endTween";
    t.changeState = "changeState";
    t.clearSha = "clearSha";
    t.start = "start";
    t.updateOrder = "updateOrder";
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/GameManager.ts
  function GameManager_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "34327cY1dJJSZ45Tsj+z0tu", "GameManager");
    Object.defineProperty(o, "__esModule", { value: true });
    o.GameManager = void 0;
    n.getInstance = function() {
      return null === this._instance && (this._instance = new n()), this._instance;
    };
    n._instance = null;
    t = n;
    function n() {
      this.screenMode = 0;
      this.moneyNum = 0;
      this.roleNum = 0;
      this.retryNum = 0;
      this.isMultilingual = true;
      this.curLanguage = "en";
      this.isMute = false;
      this.canPlayAudio = false;
      this.colNodeArr = [];
      this.canTouch = true;
      this.curLevel = 0;
      this.colliderNodeArr = [];
      this.colliderNode = null;
      this.itemType = 6;
      this.itemCount = [];
    }
    o.GameManager = t.getInstance();
    cc._RF.pop();
  }

  // projects/tasty-travels/src/model/DrinkRules.ts
  function drinkMerge(first, second, maximumTier = 9) {
    if (first.y < second.y || first.name !== second.name || first.tier >= maximumTier) return null;
    return { tier: first.tier + 1, coins: first.name === "beike5" ? 300 : ["beike6", "beike7", "beike8"].includes(first.name) ? 500 : 0, sound: "merge" + (first.tier + 1), order: first.name === "beike6" ? 0 : first.name === "beike8" ? 1 : null };
  }
  function contactSound(name, other) {
    if (other === "left1" || other === "left2") return null;
    if (other === "left5") return "pengTable";
    if (["beike0", "beike1", "beike2"].includes(name)) return "peng123";
    if (["beike3", "beike4"].includes(name)) return "peng45";
    return "peng67";
  }
  function crossesFailureLine(y, lineY, touched, gameEnded) {
    return touched && !gameEnded && y <= lineY;
  }
  var defaultDropTuning = { halfWidth: 256, impulse: 320, horizontalRatio: 0.5, verticalRatio: 0.8 };
  function dropImpulse(x, mass, tuning = defaultDropTuning) {
    const strength = tuning.impulse * Math.max(1, mass);
    return { x: tuning.horizontalRatio * strength * (-x / tuning.halfWidth), y: -tuning.verticalRatio * strength };
  }
  function clampDropX(x, width, left, right) {
    const maximum = right - width / 2, minimum = left + width / 2;
    if (x >= maximum) return maximum;
    if (x <= minimum) return minimum;
    return x;
  }

  // projects/tasty-travels/src/input/DrinkDropInput.ts
  var DrinkDropInput = class {
    stopped = false;
    disposed = false;
    released = false;
    paused = false;
    pending = /* @__PURE__ */ new Set();
    ports;
    constructor(ports) {
      this.ports = ports;
    }
    deferred = [];
    current() {
      return this.stopped || this.disposed || this.paused || this.ports.ended() || this.ports.blocked?.() ? null : this.ports.piece();
    }
    pause() {
      this.paused = true;
    }
    resume() {
      if (!this.disposed && !this.stopped) {
        this.paused = false;
        const pending = this.deferred.splice(0);
        for (const callback of pending) if (!this.ports.ended()) callback();
      }
    }
    place(piece, x) {
      const bounds = this.ports.bounds(), width = this.ports.geometry(piece).width, tuning = this.ports.tuning(), position = clampDropX(x, width, bounds.left, bounds.right);
      this.ports.place(piece, position, 180 + position / tuning.halfWidth * 9);
    }
    begin(x) {
      const piece = this.current();
      if (piece === null) return false;
      this.ports.begin(piece, this.released);
      this.place(piece, x);
      return true;
    }
    move(x) {
      const piece = this.current();
      if (piece === null) return false;
      this.place(piece, x);
      return true;
    }
    end() {
      const piece = this.current();
      if (piece === null) return false;
      if (!this.released) {
        this.released = true;
        this.ports.firstRelease(piece);
      }
      const point = this.ports.geometry(piece);
      this.ports.release(piece, dropImpulse(point.x, this.ports.mass(piece), this.ports.tuning()));
      this.ports.clear(piece);
      this.after(1, () => this.ports.arm(piece));
      this.after(0.5, () => this.ports.createNext());
      this.ports.playDrop();
      return true;
    }
    after(seconds, callback) {
      let cancel = () => {
      };
      cancel = this.ports.schedule(seconds, () => {
        this.pending.delete(cancel);
        if (this.stopped || this.disposed || this.ports.ended()) return;
        if (this.paused) this.deferred.push(callback);
        else callback();
      });
      this.pending.add(cancel);
    }
    stop() {
      if (this.stopped) return;
      this.stopped = true;
      for (const cancel of this.pending) cancel();
      this.pending.clear();
      this.deferred.length = 0;
    }
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.stop();
    }
  };

  // projects/tasty-travels/src/content/DrinkLevels.ts
  function getDrinkLevel() {
    const level = globalThis.drinkLevel;
    if (!level) throw Error("Drink content is not ready.");
    return level;
  }

  // projects/tasty-travels/src/gameplay/DrinkDropBinding.ts
  var child = (parent, name) => {
    const node = parent.getChildByName(name);
    if (!node) throw Error("Missing drop node: " + name);
    return node;
  };
  var component = (node, kind) => node.getComponent(kind);
  function bindDrinkDropInput(host, toolKind, position, play) {
    const engine = globalThis.cc;
    return new DrinkDropInput({
      piece: () => host.tool,
      ended: () => host.isEnd,
      blocked: () => !!globalThis.drinkUiInput,
      geometry: (piece) => ({ x: piece.x, width: piece.width }),
      mass: (piece) => component(piece, engine.RigidBody).getMass?.() ?? 1,
      bounds: () => {
        const walls = child(child(host.dikuang, "shu"), "left");
        return { left: position(child(walls, "left3"), host.itemParent).x, right: position(child(walls, "left4"), host.itemParent).x };
      },
      tuning: () => getDrinkLevel().drop,
      place: (piece, x, angle) => {
        piece.x = x;
        child(piece, "baixian").angle = angle;
      },
      begin: (piece, released) => {
        if (released) host.beikeTeach.active = false;
        host.hand.active = false;
        piece.zIndex = host.itemParent.childrenCount;
      },
      firstRelease: (piece) => {
        host.isOnce = true;
        const ghost = host.beikeTeach;
        engine.tween(ghost).repeatForever(engine.tween(ghost).call(() => {
          ghost.x = host.bronPoint.x;
          ghost.y = host.bronPoint.y;
        }).to(0.5, { opacity: 100 }).to(0.5, { x: piece.x }).to(0.5, { opacity: 0 })).start();
      },
      release: (piece, impulse) => {
        host.consecutiveMergeCount = 0;
        child(piece, "baixian").active = false;
        const body = component(piece, engine.RigidBody);
        body.awake = true;
        component(piece, engine.PhysicsPolygonCollider).enabled = true;
        body.applyLinearImpulse(engine.v2(impulse.x, impulse.y), body.getWorldCenter(), true);
      },
      clear: (piece) => {
        if (host.tool === piece) host.tool = null;
      },
      arm: (piece) => {
        component(piece, toolKind()).isTool = true;
      },
      createNext: () => host.createTool(),
      playDrop: play,
      schedule: (seconds, callback) => {
        host.scheduleOnce(callback, seconds);
        return () => host.unschedule(callback);
      }
    });
  }

  // projects/tasty-travels/src/rendering/DrinkSkin.ts
  var ownedFrames = /* @__PURE__ */ new WeakSet();
  var isDrinkSkinOwned = (node) => ownedFrames.has(node);
  var orderHomes = /* @__PURE__ */ new WeakMap();
  function layoutDrinkSkin(value, width, height) {
    const root = value, role = root.getChildByName("role"), rear = role?.getChildByName("order1"), front = role?.getChildByName("order0");
    if (!rear || !front)
      return;
    if (!orderHomes.has(rear))
      orderHomes.set(rear, rear.y);
    rear.y = front.opacity === 0 ? front.y : orderHomes.get(rear) - (height / width > 2 ? 55 : 0);
  }
  var skinWindows = [
    [66, 60, 205, 226],
    [363, 14, 224, 272],
    [675, 37, 215, 248],
    [972, 20, 249, 273],
    [55, 332, 220, 289],
    [370, 312, 195, 309],
    [683, 324, 216, 299],
    [969, 313, 247, 311],
    [39, 625, 254, 315],
    [345, 633, 259, 306],
    [649, 658, 262, 262],
    [1008, 647, 168, 282],
    [14, 956, 282, 278],
    [309, 1015, 315, 186],
    [641, 965, 284, 267],
    [936, 991, 302, 216]
  ];
  var sourceDrinkSizes = [[118, 95], [141, 117], [131, 125], [138, 140], [181, 194], [221, 208], [243, 261], [301, 296], [475, 400], [565, 589]];
  function fitDrinkPreview(node, tier) {
    const rect = skinWindows[tier], box = sourceDrinkSizes[tier];
    if (!rect || !box)
      return;
    const scale = Math.min(box[0] / rect[2], box[1] / rect[3]);
    node.width = rect[2] * scale;
    node.height = rect[3] * scale;
    node.x = 0;
  }
  function applyDrinkSkin(value, rootValue) {
    const cc2 = value, root = rootValue, images = window.drinkSkinImages;
    if (!images)
      throw Error("Drink artwork was not decoded before scene startup.");
    const textures = images.map((image) => {
      const texture = new cc2.Texture2D();
      texture.initWithElement(image);
      texture.handleLoadedTexture();
      return texture;
    });
    const frame = (index) => {
      const [x, y, w, h] = skinWindows[index];
      return new cc2.SpriteFrame(textures[2], cc2.rect(x, y, w, h), false, cc2.v2(0, 0), cc2.size(w, h));
    };
    const sprite = (node) => node.getComponent(cc2.Sprite);
    const fit = (node, index) => {
      const component3 = sprite(node);
      if (!component3)
        return;
      const [, , w, h] = skinWindows[index], scale = Math.min(node.width / w, node.height / h);
      component3.sizeMode = cc2.Sprite.SizeMode.CUSTOM;
      component3.type = 0;
      component3.spriteFrame = frame(index);
      node.width = w * scale;
      node.height = h * scale;
    };
    const slice = (node, index, inset) => {
      const component3 = sprite(node) ?? node.addComponent(cc2.Sprite), art = frame(index);
      art.insetLeft = art.insetRight = art.insetTop = art.insetBottom = inset;
      component3.sizeMode = cc2.Sprite.SizeMode.CUSTOM;
      component3.spriteFrame = art;
      component3.type = cc2.Sprite.Type.SLICED;
    };
    const child3 = (parent, name, x, y, w, h) => {
      const node = new cc2.Node(name);
      node.parent = parent;
      node.x = x;
      node.y = y;
      node.width = w;
      node.height = h;
      return node;
    };
    const icon = (parent, name, index, x, y, w, h) => {
      const node = child3(parent, name, x, y, w, h);
      node.addComponent(cc2.Sprite);
      fit(node, index);
      return node;
    };
    const text = (parent, name, content, x, y, w, h, font) => {
      const node = child3(parent, name, x, y, w, h), label = node.addComponent(cc2.Label);
      label.string = content;
      label.fontSize = font;
      label.lineHeight = font + 4;
      label.horizontalAlign = 1;
      label.verticalAlign = 1;
      label.overflow = 1;
      node.width = w;
      node.height = h;
      node.color = cc2.color(64, 74, 69);
    };
    const panel = (parent, vertical, hud = false) => {
      const rect = hud ? [23, 137, 1211, 523] : [16, 889, 1223, 289], [x, y, w, h] = rect;
      const node = child3(parent, "cozy-panel", 0, 0, 0, 0), component3 = node.addComponent(cc2.Sprite);
      const scale = Math.min((vertical ? parent.height : parent.width) / w, (vertical ? parent.width : parent.height) / h);
      component3.sizeMode = cc2.Sprite.SizeMode.CUSTOM;
      component3.spriteFrame = new cc2.SpriteFrame(textures[3], cc2.rect(x, y, w, h), false, cc2.v2(0, 0), cc2.size(w, h));
      node.width = w * scale;
      node.height = h * scale;
      if (vertical)
        node.angle = 90;
      sprite(parent).enabled = false;
    };
    const walk = (node, path) => {
      const here = path + "/" + node.name;
      const label = node.getComponent(cc2.Label);
      if (label && /^NEXT$/i.test(label.string)) {
        node.color = cc2.color(64, 74, 69);
        const outline = node.getComponent(cc2.LabelOutline);
        if (outline)
          outline.enabled = false;
      }
      if (node.name === "bg" || node.name === "bg1") {
        const index = node.name === "bg" ? 0 : 1, image = images[index], ratio = node.width / node.height;
        let width = image.naturalWidth, height = image.naturalHeight;
        if (width / height > ratio)
          width = height * ratio;
        else
          height = width / ratio;
        const component3 = sprite(node);
        component3.sizeMode = cc2.Sprite.SizeMode.CUSTOM;
        component3.spriteFrame = new cc2.SpriteFrame(textures[index], cc2.rect((image.naturalWidth - width) / 2, (image.naturalHeight - height) / 2, width, height), false, cc2.v2(0, 0), cc2.size(width, height));
      }
      const drink = /\/beike(\d+)\/sp$/.exec(here);
      if (drink)
        fit(node, Number(drink[1]));
      const light = /\/beike(\d+)\/light$/.exec(here);
      if (light)
        fit(node, Number(light[1]));
      if (node.name === "beike9" && sprite(node))
        sprite(node).enabled = false;
      if (/\/(beikeTeach|toolNode|toolNode2)\/sp$/.test(here))
        fit(node, 0);
      if (node.name === "NextTool" || node.name === "NextToolH")
        slice(node, 12, 54);
      if (/\/coin(H)?\/coin(H)?$/.test(here)) {
        panel(node, false, true);
        icon(node, "cozy-coin", 10, -node.width / 2 + 48, 0, 67, 67);
      }
      if (node.name === "ic_coin")
        sprite(node).enabled = false;
      if (node.name === "coinSp")
        fit(node, 10);
      if (node.name === "jiazi")
        fit(node, 11);
      if (node.name === "ok")
        fit(node, 14);
      if (/\/hand\/hand$/.test(here)) {
        fit(node, 15);
        node.angle = 75;
      }
      if (/\/ban\/(heng|veng)$/.test(here) || /\/tip1\/(heng|veng)$/.test(here)) {
        const vertical = node.name === "veng" && node.height > node.width;
        for (const entry of node.children)
          entry.active = false;
        panel(node, vertical);
        const count = 10, padding = vertical ? 18 : 20, available = (vertical ? node.height : node.width) - padding * 2, step = available / count;
        for (let i = 0; i < count; i++)
          icon(node, "cozy-tier-" + i, i, vertical ? 0 : -available / 2 + step * (i + 0.5), vertical ? available / 2 - step * (i + 0.5) : 0, vertical ? node.width * 0.72 : step * 0.8, vertical ? step * 0.84 : node.height * 0.72);
      }
      if (/\/role\/order[01]\/order[12]$/.test(here)) {
        ownedFrames.add(node);
        const second = here.includes("/order1/order2");
        slice(node, 12, 54);
        text(node, "cozy-order-title", "ORDER", 0, 190, 300, 70, 54);
        icon(node, "cozy-order-drink", second ? 9 : 7, 0, 8, 265, 290);
        icon(node, "cozy-order-reward", 10, -94, -201, 54, 54);
        text(node, "cozy-order-value", second ? "600" : "500", 40, -196, 190, 92, 80);
      }
      for (const entry of [...node.children])
        walk(entry, here);
    };
    walk(root, "");
    window.drinkSkinReady = true;
  }

  // projects/tasty-travels/src/components/GameScript.ts
  function GameScript_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "8495aGo165L3J5PCFH/6bNt", "GameScript");
    var n, i, a, t = this && this.__extends || (n = function(e2, t2) {
      return (n = Object.setPrototypeOf || ({ __proto__: [] } instanceof Array ? function(e3, t3) {
        e3.__proto__ = t3;
      } : function(e3, t3) {
        for (var o2 in t3)
          Object.prototype.hasOwnProperty.call(t3, o2) && (e3[o2] = t3[o2]);
      }))(e2, t2);
    }, function(e2, t2) {
      function o2() {
        this.constructor = e2;
      }
      n(e2, t2);
      e2.prototype = null === t2 ? Object.create(t2) : (o2.prototype = t2.prototype, new o2());
    }), c = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c2 = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c2 = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r2 = e2.length - 1; 0 <= r2; r2--)
          (i2 = e2[r2]) && (c2 = (a2 < 3 ? i2(c2) : 3 < a2 ? i2(t2, o2, c2) : i2(t2, o2)) || c2);
      return 3 < a2 && c2 && Object.defineProperty(t2, o2, c2), c2;
    }, s = (Object.defineProperty(o, "__esModule", { value: true }), cc.macro.ENABLE_WEBGL_ANTIALIAS = true, e("./DataScript")), r = e("./Manager/GameManager"), p = e("./Manager/SoundManager"), u = e("./MarkUtil"), l = e("./SaveAreaHelper"), d = e("./super_html_playable"), h = e("./Tool/EventString"), f = e("./Tool/LanguageCfg"), g = e("./Tool/Tool"), y = e("./Tool/Utils"), m = e("./ToolScript"), e = cc._decorator, _ = e.ccclass, e = e.property, t = (i = cc.Component, t(v, i), (a = v).prototype.onLoad = function() {
      var e2 = this;
      u.MarkUtil.report(u.ReportEvents.LOADED);
      null != window.SW_qudao && "ironsource" == window.SW_qudao && (this.downLoadBtn.getComponent(cc.Widget).isAlignLeft = false, this.downLoadBtn.getComponent(cc.Widget).isAlignRight = true, this.downLoadBtn.getComponent(cc.Widget).right = 15, this.downLoadBtnH.getComponent(cc.Widget).isAlignLeft = false, this.downLoadBtnH.getComponent(cc.Widget).isAlignRight = true, this.downLoadBtnH.getComponent(cc.Widget).right = 30);
      a.instance ? this.destroy() : (a.instance = this, null != window.isMute && (1 == window.isMute ? (console.log("\u542F\u52A8\u5F00\u59CB\u5C31\u5F00\u542F\u9759\u97F3"), r.GameManager.isMute = true, p.SoundManager.stopAll()) : (console.log("\u542F\u52A8\u5F00\u59CB\u5C31\u5173\u95ED\u9759\u97F3"), r.GameManager.isMute = false, r.GameManager.canPlayAudio && (p.SoundManager.playEffect("bgm2", true, false, false, 1.5), p.SoundManager.playEffect("bgm", true, false, false, 1)))), d.default.set_google_play_url("https://play.google.com/store/apps/details?id=com.fatmerge.global"), d.default.set_app_store_url("https://apps.apple.com/us/app/food-and-travel-merge-game/id6471045672"), this.traverseSceneNodes(), cc.director.getPhysicsManager().enabled = true, cc.director.getCollisionManager().enabled = true, this.setLanguage(), applyDrinkSkin(cc, this.gameView), this.changeLV(), cc.view.setResizeCallback(function() {
        e2.changeLV();
      }), this.toolNode.active = true, this.nextToolSp.scale = 1, this.nextToolSp2.scale = 1, this.toolNode.getChildByName("sp").scale = 1, this.playSeaTween(), this.gameStart());
    }, v.prototype.start = function() {
      u.MarkUtil.report(u.ReportEvents.DISPLAYED);
      this.initListener();
    }, v.prototype.playSeaTween = function() {
    }, v.prototype.tip1Touch = function() {
      var e2 = this, t2 = (this.tip1.active = false, this.tip2.active = true, this.tip2.getChildByName("title")), o2 = this.tip2.getChildByName("hongxian");
      o2.active = true;
      cc.tween(t2).to(0.2, { opacity: 255 }).start();
      cc.tween(o2).repeat(3, cc.tween(o2).to(0.5, { opacity: 80 }).to(0.5, { opacity: 255 })).call(function() {
        cc.tween(e2.mask).to(0.2, { opacity: 0 }).call(function() {
          e2.gameStart();
        }).start();
      }).start();
      this.mask.off(cc.Node.EventType.TOUCH_START, this.tip1Touch, this);
    }, v.prototype.gameStart = function() {
      this.mask.active = false;
      this.hand.active = true;
      cc.tween(this.hand).to(0.3, { scale: 0.9 }).to(0.3, { scale: 1 }).delay(0.2).union().repeatForever().start();
      this.toolNode.active = false;
      this.toolNode.getChildByName("sp").scale = 0;
      this.nextToolSp.scale = 0;
      this.nextToolSp2.scale = 0;
      this.createTool();
      this.gameView.on(cc.Node.EventType.TOUCH_START, this.game1_Start, this);
      this.gameView.on(cc.Node.EventType.TOUCH_MOVE, this.game1_Move, this);
      this.gameView.on(cc.Node.EventType.TOUCH_END, this.game1_End, this);
      this.gameView.on(cc.Node.EventType.TOUCH_CANCEL, this.game1_End, this);
      this.showOrder();
    }, v.prototype.updateOrder = function(e2, t2) {
      var o2, n2, i2, a2, c2, r2, l2 = this;
      1 < s.default.orderIdx || (o2 = this.role.getChildByName("order" + s.default.orderIdx), n2 = this.role.getChildByName("order" + (s.default.orderIdx + 1)), 0 == e2 && 0 == s.default.orderIdx ? (u.MarkUtil.report(u.ReportEvents.CHALLENGE_PASS_50), s.default.orderIdx++, t2.getComponent(cc.RigidBody).active = false, t2.getComponent(cc.PhysicsPolygonCollider).enabled = false, p.SoundManager.playEffect("success", false, false, false, 0.5), (i2 = o2.getChildByName("ok")).scale = 0, i2.active = true, a2 = t2.x < 0 ? -300 : 300, c2 = y.default.getNodePos(o2.children[1], this.itemParent), cc.tween(t2).to(0.8, { scale: 0.5 }).start(), cc.tween(t2).bezierTo(0.8, t2.position, cc.v2(t2.x + a2, t2.y + 200), cc.v2(c2.x, c2.y)).call(function() {
        t2.destroy();
        var e3 = s.default.ToolArray.indexOf(t2);
        s.default.ToolArray.splice(e3, 1);
        cc.tween(i2).to(0.3, { scale: 1.5 }, { easing: "backOut" }).start();
        l2.getGold(o2.children[1], 0, function() {
          cc.tween(o2).to(0.3, { x: -200, opacity: 0 }, { easing: "sineOut" }).call(function() {
            l2.showOrder();
          }).start();
          n2 && (n2.getChildByName("mask").active = false, cc.tween(n2).to(0.3, { x: 0, y: o2.y, scale: 0.38 }, { easing: "sineOut" }).start());
        });
      }).start()) : 1 == e2 && 1 == s.default.orderIdx && (p.SoundManager.playEffect("success", false, false, false, 0.5), t2.getComponent(cc.RigidBody).active = false, t2.getComponent(cc.PhysicsPolygonCollider).enabled = false, (r2 = o2.getChildByName("ok")).scale = 0, r2.active = true, a2 = t2.x < 0 ? -300 : 300, c2 = y.default.getNodePos(o2.children[1], this.itemParent), cc.tween(t2).to(0.8, { scale: 0.5 }).start(), cc.tween(t2).bezierTo(0.8, t2.position, cc.v2(t2.x + a2, t2.y + 200), cc.v2(c2.x, c2.y)).call(function() {
        t2.destroy();
        var e3 = s.default.ToolArray.indexOf(t2);
        s.default.ToolArray.splice(e3, 1);
        cc.tween(r2).to(0.3, { scale: 1 }, { easing: "backOut" }).start();
        l2.getGold(o2.children[1], 1, function() {
          s.default.orderIdx++;
          cc.tween(o2).to(0.3, { x: -200, opacity: 0 }, { easing: "sineOut" }).call(function() {
          }).start();
          l2.endToGo();
        });
      }).start()));
    }, v.prototype.showOrder = function() {
      var e2, t2;
      1 < s.default.orderIdx || (e2 = this.role.getChildByName("order" + s.default.orderIdx), t2 = this.role.getChildByName("order" + (s.default.orderIdx + 1)), cc.tween(e2).to(1.5, { angle: -2 }, { easing: "sineOut" }).to(3, { angle: 2 }, { easing: "sineOut" }).to(1.5, { angle: 0 }).union().repeatForever().start(), cc.tween(t2).to(1.5, { angle: -2 }, { easing: "sineOut" }).to(3, { angle: 2 }, { easing: "sineOut" }).to(1.5, { angle: 0 }).union().repeatForever().start());
    }, v.prototype.game1_Start = function(event) {
      const point = this.gameView.convertToNodeSpaceAR(event.touch.getLocation());
      return this.getDrinkInput().begin(point.x);
    }, v.prototype.game1_Move = function(event) {
      const point = this.gameView.convertToNodeSpaceAR(event.touch.getLocation());
      return this.getDrinkInput().move(point.x);
    }, v.prototype.game1_End = function(event) {
      return this.getDrinkInput().end();
    }, v.prototype.createTool = function() {
      this.toolNum > this.spToolAll.length - 1 && (this.toolNum = 0);
      this.tool = cc.instantiate(this.spTool[this.spToolAll[this.toolNum]]);
      this.tool.getChildByName("baixian").active = true;
      this.tool.getComponent(cc.RigidBody).awake = false;
      this.tool.getComponent(cc.PhysicsPolygonCollider).enabled = false;
      this.tool.getComponent(m.default).fruitNumber = this.spToolAll[this.toolNum];
      this.toolNum++;
      this.tool.x = this.bronPoint.x;
      this.tool.y = this.bronPoint.y;
      this.tool.parent = this.itemParent;
      this.tool.active = true;
      s.default.ToolArray.push(this.tool);
      var e2 = this.tool.getChildByName("sp");
      cc.tween(e2).to(0.2, { scale: 1 }, { easing: "bounceOut" }).start();
      this.spTool[this.spToolAll[this.toolNum]] && this.spTool[this.spToolAll[this.toolNum]].getChildByName("sp") && (this.nextToolSp.getComponent(cc.Sprite).spriteFrame = this.spTool[this.spToolAll[this.toolNum]].getChildByName("sp").getComponent(cc.Sprite).spriteFrame, this.nextToolSp2.getComponent(cc.Sprite).spriteFrame = this.spTool[this.spToolAll[this.toolNum]].getChildByName("sp").getComponent(cc.Sprite).spriteFrame, this.nextToolSp.scale = 0, this.nextToolSp2.scale = 0, this.nextToolSp.x = s.default.nextIconOffsetX[this.spToolAll[this.toolNum]], this.nextToolSp2.x = s.default.nextIconOffsetX[this.spToolAll[this.toolNum]], fitDrinkPreview(this.nextToolSp, this.spToolAll[this.toolNum]), fitDrinkPreview(this.nextToolSp2, this.spToolAll[this.toolNum]), cc.tween(this.nextToolSp).to(0.1, { scale: 0 }).to(0.2, { scale: s.default.nextIconScale[this.spToolAll[this.toolNum]] }, { easing: "bounceOut" }).start(), cc.tween(this.nextToolSp2).to(0.1, { scale: 0 }).to(0.2, { scale: s.default.nextIconScale[this.spToolAll[this.toolNum]] }, { easing: "bounceOut" }).start());
    }, v.prototype.createTool2 = function(e2, t2, o2, n2) {
      var i2 = this, a2 = (5 == e2 ? u.MarkUtil.report(u.ReportEvents.CHALLENGE_PASS_25) : 8 == e2 && u.MarkUtil.report(u.ReportEvents.CHALLENGE_PASS_75), cc.instantiate(this.spTool[e2])), e2 = (a2.getChildByName("baixian").active = false, a2.getComponent(cc.PhysicsPolygonCollider).enabled = false, a2.getComponent(m.default).fruitNumber = e2, a2.x = t2.x, a2.y = t2.y, a2.setParent(this.itemParent), a2.active = true, a2.getComponent(m.default).updateZindex(), s.default.ToolArray.push(a2), a2.getChildByName("sp")), t2 = (e2.scale = 0, cc.tween(e2).to(0.1, { scale: 1 }, { easing: "bounceOut" }).call(function() {
        "beike6" == o2 && "beike6" == n2 ? i2.updateOrder(0, a2) : "beike8" == o2 && "beike8" == n2 && i2.updateOrder(1, a2);
        i2.scheduleOnce(function() {
          a2.getComponent(cc.PhysicsPolygonCollider).enabled = true;
          a2.getComponent(cc.RigidBody).awakeOnLoad = true;
          a2.getComponent(cc.RigidBody).linearVelocity = cc.v2(0, 200);
          a2.getComponent(cc.PhysicsPolygonCollider).apply();
        }, 0);
      }).start(), a2.getChildByName("light"));
      t2.opacity = 255;
      cc.tween(t2).to(1.5, { opacity: 0 }, { easing: "bounceOut" }).start();
    }, v.prototype.endToGo = function() {
      var e2 = this;
      this.scheduleOnce(function() {
        e2.EndStep();
        e2.downLoad();
      }, 0.3);
    }, v.prototype.EndStep = function() {
      this.isEnd = true;
      this.drinkInput?.stop();
      this.gameView.off(cc.Node.EventType.TOUCH_MOVE, this.game1_Move, this);
      this.gameView.off(cc.Node.EventType.TOUCH_END, this.game1_End, this);
      this.gameView.off(cc.Node.EventType.TOUCH_CANCEL, this.game1_End, this);
    }, v.prototype.getDrinkInput = function() {
      return this.drinkInput ??= bindDrinkDropInput(this, () => m.default, (node, parent) => y.default.getNodePos(node, parent), () => p.SoundManager.playEffect("move", false, false, false, 1));
    }, v.prototype.onDestroy = function() {
      this.drinkInput?.dispose();
    }, v.prototype.initListener = function() {
      var e2 = this;
      this.node.on(cc.Node.EventType.TOUCH_START, this.playBgm, this);
      this.canvas.on(cc.Node.EventType.TOUCH_START, function() {
        s.default.isCanDown && e2.downLoadApp();
      }, this);
      this.downLoadBtn.on(cc.Node.EventType.TOUCH_START, this.downLoadApp, this);
      this.downLoadBtnH.on(cc.Node.EventType.TOUCH_START, this.downLoadApp, this);
      g.default.on(h.EventName.updateOrder, this.updateOrder, this);
    }, v.prototype.playBgm = function() {
      r.GameManager.canPlayAudio = true;
      this.node.off(cc.Node.EventType.TOUCH_START, this.playBgm, this);
      p.SoundManager.playEffect("bgm2", true, false, false, 1.5);
      p.SoundManager.playEffect("bgm", true, false, false, 1);
    }, v.prototype.getGold = function(o2, e2, n2) {
      var i2 = this, e2 = this.numArr[e2], a2 = cc.v2(0, 0), c2 = 15 < e2 / 10 ? 15 : e2 / 10;
      p.SoundManager.playEffect("coinPop", false, false, false, 1);
      this.schedule(function() {
        var e3 = cc.instantiate(i2.coin), t2 = y.default.getNodePos(o2, i2.coinUI), t2 = 0 == s.default.setLV ? (e3.setParent(i2.coinUI2), y.default.getNodePos(o2, i2.coinUI2)) : (e3.setParent(i2.coinUI), y.default.getNodePos(o2, i2.coinUI));
        e3.setPosition(t2);
        e3.active = true;
        e3.runAction(cc.sequence(cc.spawn(cc.bezierTo(0.4, [cc.v2(t2.x, t2.y), cc.v2(a2.x + 300, a2.y + 100), a2]), cc.sequence(cc.scaleTo(0.2, 1), cc.scaleTo(0.2, 0.8))), cc.callFunc(function() {
          e3.destroy();
        })));
        0 == --c2 && n2();
      }, 0.06, c2 - 1);
      s.default.last_Coin_Num = s.default.all_Coin_Num;
      s.default.all_Coin_Num += e2;
      this.createlabel();
    }, v.prototype.createlabel = function() {
      var e2 = { a: s.default.last_Coin_Num }, i2 = this.coinUI.getChildByName("New Label").getComponent(cc.Label), i2 = (0 == s.default.setLV ? this.coinUI2 : this.coinUI).getChildByName("New Label").getComponent(cc.Label);
      cc.tween(e2).delay(1.1).call(function() {
        p.SoundManager.playEffect("coinNum", false, false, false, 1);
      }).to(1, { a: s.default.all_Coin_Num }, { progress: function(e3, t2, o2, n2) {
        return i2.string = Math.round(e3 + (t2 - e3) * n2) + "", e3 + (t2 - e3) * n2;
      } }).call(function() {
      }).start();
    }, v.prototype.traverseSceneNodes = function() {
      var t2 = this;
      cc.director.getScene().children.forEach(function(e2) {
        t2.traverseNode(e2);
      });
    }, v.prototype.traverseNode = function(e2) {
      "ban" !== e2.group && "tool" !== e2.group && "other" !== e2.group || e2.getComponent(cc.RigidBody) && this.allGroupArr.push(e2);
      for (var t2 = e2.children, o2 = 0; o2 < t2.length; o2++)
        this.traverseNode(t2[o2]);
    }, v.prototype.update = function() {
    }, v.prototype.changeLV = function() {
      var e2 = cc.view.getCanvasSize().width, t2 = cc.view.getCanvasSize().height, o2 = this.dikuang.getChildByName("shu"), n2 = o2.getChildByName("left"), n2 = (n2.getChildByName("left1"), n2.getChildByName("left2"), o2.getChildByName("ban")), o2 = (n2.getChildByName("ban1"), n2.getChildByName("ban2"), n2.getChildByName("ban3"), n2.getChildByName("veng")), n2 = n2.getChildByName("heng"), i2 = this.tip1.getChildByName("veng"), a2 = this.tip1.getChildByName("heng"), c2 = this.gameView.getChildByName("hongxian");
      t2 < e2 ? (s.default.setLV = 0, console.log(e2 / t2)) : (s.default.setLV = 1, console.log(t2 / e2));
      0 == s.default.setLV ? (this.bg.active = false, this.bg1.active = true, console.log("hengping"), n2.active = false, o2.active = true, a2.active = false, i2.active = true, this.camera.getComponent(cc.Camera).zoomRatio = 1.37, this.camera.y = 28, c2.y = -330, this.logo.scale = 0.6, this.downLoadBtn.active = false, this.downLoadBtnH.active = true, this.nextToolSp.parent.active = false, this.nextToolSp2.parent.active = true, this.coinUI.active = false, this.coinUI2.active = true, this.toolNode.x = this.bronPoint.x, this.toolNode.y = this.bronPoint.y, this.itemParent.y = 0, this.toolNode.y = -200) : (console.log("shuping"), this.bg.active = true, this.bg1.active = false, l.SafeAreaHelper.isNotchScreen() && (this.coinUI.getComponent(cc.Widget).top = l.SafeAreaHelper.getOffsetTop(), this.nextToolSp.parent.getComponent(cc.Widget).top = l.SafeAreaHelper.getOffsetTop()), n2.active = true, o2.active = false, a2.active = true, i2.active = false, this.camera.getComponent(cc.Camera).zoomRatio = 1, this.camera.y = 0, c2.y = -248, this.logo.scale = 0.3, this.downLoadBtn.active = true, this.downLoadBtnH.active = false, this.nextToolSp.parent.active = true, this.nextToolSp2.parent.active = false, this.coinUI2.active = false, this.coinUI.active = true, this.toolNode.x = this.bronPoint.x, this.toolNode.y = this.bronPoint.y, this.itemParent.y = 0, this.toolNode.y = -280);
      this.downLoadBtn.active = false;
      this.downLoadBtnH.active = false;
      this.logo.active = false;
      this.role.scale = 1;
      layoutDrinkSkin(this.gameView, e2, t2);
    }, v.prototype.setLanguage = function() {
      this.languageName = cc.sys.languageCode.slice(0, 2);
      f.LanguageCfg.language[this.languageName] ? (this.tipLab1_1.string = f.LanguageCfg.language[this.languageName].tip1Lab, this.tipLab1_2.string = f.LanguageCfg.language[this.languageName].tip1Lab, this.tipLab2_1.string = f.LanguageCfg.language[this.languageName].tip2Lab, this.tipLab2_2.string = f.LanguageCfg.language[this.languageName].tip2Lab, this.tipLab3_1.string = f.LanguageCfg.language[this.languageName].tip3Lab, this.tipLab3_2.string = f.LanguageCfg.language[this.languageName].tip3Lab, this.tipLab4_1.string = f.LanguageCfg.language[this.languageName].tip4Lab, this.tipLab4_2.string = f.LanguageCfg.language[this.languageName].tip4Lab, this.NextLab.string = f.LanguageCfg.language[this.languageName].NextLab, this.NextLab2.string = f.LanguageCfg.language[this.languageName].NextLab) : (this.tipLab1_1.string = f.LanguageCfg.language.en.tip1Lab, this.tipLab1_2.string = f.LanguageCfg.language.en.tip1Lab, this.tipLab2_1.string = f.LanguageCfg.language.en.tip2Lab, this.tipLab2_2.string = f.LanguageCfg.language.en.tip2Lab, this.tipLab3_1.string = f.LanguageCfg.language.en.tip3Lab, this.tipLab3_2.string = f.LanguageCfg.language.en.tip3Lab, this.tipLab4_1.string = f.LanguageCfg.language.en.tip4Lab, this.tipLab4_2.string = f.LanguageCfg.language.en.tip4Lab, this.NextLab.string = f.LanguageCfg.language.en.NextLab, this.NextLab2.string = f.LanguageCfg.language.en.NextLab);
    }, v.prototype.downLoadApp = function() {
    }, v.prototype.downLoad = function() {
    }, v.instance = null, c([e(cc.Node)], v.prototype, "canvas", void 0), c([e(cc.Node)], v.prototype, "bg", void 0), c([e(cc.Node)], v.prototype, "bg1", void 0), c([e(cc.Node)], v.prototype, "coin", void 0), c([e(cc.Node)], v.prototype, "role", void 0), c([e(cc.Node)], v.prototype, "gameView", void 0), c([e(cc.Node)], v.prototype, "itemParent", void 0), c([e(cc.Node)], v.prototype, "mask", void 0), c([e(cc.Node)], v.prototype, "tip1", void 0), c([e(cc.Node)], v.prototype, "tip2", void 0), c([e(cc.Node)], v.prototype, "maskHeiDi", void 0), c([e(cc.Node)], v.prototype, "coinUI", void 0), c([e(cc.Node)], v.prototype, "coinUI2", void 0), c([e(cc.Node)], v.prototype, "bronPoint", void 0), c([e(cc.Node)], v.prototype, "toolNode", void 0), c([e(cc.Node)], v.prototype, "toolNode2", void 0), c([e(cc.Node)], v.prototype, "nextToolSp", void 0), c([e(cc.Node)], v.prototype, "nextToolSp2", void 0), c([e(cc.Node)], v.prototype, "downLoadBtn", void 0), c([e(cc.Node)], v.prototype, "downLoadBtnH", void 0), c([e(cc.Node)], v.prototype, "logo", void 0), c([e(cc.Node)], v.prototype, "hand", void 0), c([e(cc.Node)], v.prototype, "beikeTeach", void 0), c([e(cc.Node)], v.prototype, "spTool", void 0), c([e(cc.Node)], v.prototype, "dikuang", void 0), c([e(cc.Node)], v.prototype, "camera", void 0), c([e(cc.Label)], v.prototype, "tipLab1_1", void 0), c([e(cc.Label)], v.prototype, "tipLab1_2", void 0), c([e(cc.Label)], v.prototype, "tipLab2_1", void 0), c([e(cc.Label)], v.prototype, "tipLab2_2", void 0), c([e(cc.Label)], v.prototype, "tipLab3_1", void 0), c([e(cc.Label)], v.prototype, "tipLab3_2", void 0), c([e(cc.Label)], v.prototype, "tipLab4_1", void 0), c([e(cc.Label)], v.prototype, "tipLab4_2", void 0), c([e(cc.Label)], v.prototype, "NextLab", void 0), c([e(cc.Label)], v.prototype, "NextLab2", void 0), a = c([_], v));
    function v() {
      var e2 = null !== i && i.apply(this, arguments) || this;
      return e2.canvas = null, e2.bg = null, e2.bg1 = null, e2.coin = null, e2.role = null, e2.gameView = null, e2.itemParent = null, e2.mask = null, e2.tip1 = null, e2.tip2 = null, e2.maskHeiDi = null, e2.coinUI = null, e2.coinUI2 = null, e2.bronPoint = null, e2.toolNode = null, e2.toolNode2 = null, e2.nextToolSp = null, e2.nextToolSp2 = null, e2.downLoadBtn = null, e2.downLoadBtnH = null, e2.logo = null, e2.hand = null, e2.beikeTeach = null, e2.spTool = [], e2.spToolAll = [...getDrinkLevel().spawnSequence], e2.tool = null, e2.shitouPos = new cc.Vec2(), e2.consecutiveMergeCount = 0, e2.isSoundPlay = false, e2.mouseAngle = 0, e2.startAngle = 0, e2.isTween = false, e2.isNoTouch = false, e2.isOnce = false, e2.toolNum = 0, e2.mergeNum = 0, e2.isEnd = false, e2.numArr = [500, 600, 100, 90, 80], e2.allGroupArr = [], e2.dikuang = null, e2.camera = null, e2.isSet = -1, e2.tipLab1_1 = null, e2.tipLab1_2 = null, e2.tipLab2_1 = null, e2.tipLab2_2 = null, e2.tipLab3_1 = null, e2.tipLab3_2 = null, e2.tipLab4_1 = null, e2.tipLab4_2 = null, e2.NextLab = null, e2.NextLab2 = null, e2.languageName = "", e2.isOpenLuna = false, e2.isDownLoadApp = false, e2;
    }
    o.default = t;
    window.muteOpen = function() {
      console.log("\u9759\u97F3\u5F00\u542F");
      r.GameManager.isMute = true;
      p.SoundManager.stopAll();
    };
    window.muteClose = function() {
      console.log("\u9759\u97F3\u5173\u95ED");
      r.GameManager.isMute = false;
      r.GameManager.canPlayAudio && p.SoundManager.playEffect("bgm1", true, false, false, 0.4);
    };
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/LangScript.ts
  function LangScript_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "1068cTcwLxLj6bhb5VtT7B3", "LangScript");
    var n, i, t = this && this.__extends || (n = function(e2, t2) {
      return (n = Object.setPrototypeOf || ({ __proto__: [] } instanceof Array ? function(e3, t3) {
        e3.__proto__ = t3;
      } : function(e3, t3) {
        for (var o2 in t3)
          Object.prototype.hasOwnProperty.call(t3, o2) && (e3[o2] = t3[o2]);
      }))(e2, t2);
    }, function(e2, t2) {
      function o2() {
        this.constructor = e2;
      }
      n(e2, t2);
      e2.prototype = null === t2 ? Object.create(t2) : (o2.prototype = t2.prototype, new o2());
    }), a = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c2 = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c2 = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r2 = e2.length - 1; 0 <= r2; r2--)
          (i2 = e2[r2]) && (c2 = (a2 < 3 ? i2(c2) : 3 < a2 ? i2(t2, o2, c2) : i2(t2, o2)) || c2);
      return 3 < a2 && c2 && Object.defineProperty(t2, o2, c2), c2;
    }, c = (Object.defineProperty(o, "__esModule", { value: true }), cc._decorator), r = c.ccclass, c = c.property, t = (i = cc.Component, t(l, i), l.prototype.start = function() {
      this.createLang();
      this.schedule(this.createLang, 4, cc.macro.REPEAT_FOREVER);
    }, l.prototype.update = function() {
    }, l.prototype.createLang = function() {
      var e2 = cc.instantiate(this.langPrefab);
      e2.x = 0;
      e2.y = -205;
      e2.setParent(this.node);
      e2.active = true;
      cc.winSize.height;
      cc.tween(e2).repeatForever(cc.tween(e2).to(1.5, { opacity: 80 }).to(1.5, { opacity: 10 })).start();
      cc.tween(e2).to(30, { y: -60 }).call(function() {
        e2.destroy();
      }).start();
    }, a([c(cc.Node)], l.prototype, "langNode", void 0), a([c(cc.Node)], l.prototype, "langPrefab", void 0), a([r], l));
    function l() {
      var e2 = null !== i && i.apply(this, arguments) || this;
      return e2.langNode = null, e2.langPrefab = null, e2;
    }
    o.default = t;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/LanguageCfg.ts
  function LanguageCfg_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "d6057d9WrZARZyYv2aqjiIz", "LanguageCfg");
    var t = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r = e2.length - 1; 0 <= r; r--)
          (i2 = e2[r]) && (c = (a2 < 3 ? i2(c) : 3 < a2 ? i2(t2, o2, c) : i2(t2, o2)) || c);
      return 3 < a2 && c && Object.defineProperty(t2, o2, c), c;
    }, n = (Object.defineProperty(o, "__esModule", { value: true }), o.LanguageCfg = void 0, cc._decorator), i = n.ccclass, n = (n.property, a.language = { zh: { language: "\u7E41\u4E2D", tip1Lab: "\u8B93\u7269\u54C1\u6389\u843D", tip2Lab: "\u5408\u6210\u4E26\u5347\u7D1A", tip3Lab: "\u5225\u8B93\u7269\u54C1", tip4Lab: "\u8D85\u904E\u9019\u689D\u7DDA", NextLab: "\u4E0B\u4E00\u500B" }, en: { language: "\u82F1\u8BED", tip1Lab: "DROP THE ITEMS", tip2Lab: "TO MERGE & UPGRADE", tip3Lab: "KEEP THE ITEMS", tip4Lab: "BELOW THE FAIL LINE", NextLab: "NEXT" }, ja: { language: "\u65E5\u8BED", tip1Lab: "\u30A2\u30A4\u30C6\u30E0\u3092\u30C9\u30ED\u30C3\u30D7\u3057\u3066", tip2Lab: "\u5408\u6210\uFF06\u30A2\u30C3\u30D7\u30B0\u30EC\u30FC\u30C9", tip3Lab: "\u7DDA\u306E\u4E0B\u306B\u30A2\u30A4\u30C6\u30E0\u3092", tip4Lab: "\u7F6E\u304D\u307E\u3057\u3087\u3046", NextLab: "\u6B21\u3078" }, ko: { language: "\u97E9\u8BED", tip1Lab: "\uC544\uC774\uD15C\uC744 \uB5A8\uC5B4\uD2B8\uB824", tip2Lab: "\uD569\uC131 & \uC5C5\uADF8\uB808\uC774\uB4DC", tip3Lab: "\uC544\uC774\uD15C\uC744 \uC120 \uC544\uB798\uB85C", tip4Lab: "\uC720\uC9C0\uD558\uC138\uC694", NextLab: "\uB2E4\uC74C" }, ar: { language: "\u963F\u62C9\u4F2F\u8BED", tip1Lab: "DROP THE ITEMS", tip2Lab: "TO MERGE & UPGRADE", tip3Lab: "KEEP THE ITEMS", tip4Lab: "BELOW THE FAIL LINE", NextLab: "NEXT" }, de: { language: "\u5FB7\u8BED", tip1Lab: "LASS GEGENST\xC4NDE ZUM", tip2Lab: "KOMBINIEREN & VERBESSERN FALLEN", tip3Lab: "HALTE DIE GEGENST\xC4NDE", tip4Lab: "UNTER DER LINIE", NextLab: "WEITER" }, fr: { language: "\u6CD5\u8BED", tip1Lab: "D\xC9POSEZ LES OBJETS", tip2Lab: "POUR FUSIONNER & AM\xC9LIORER", tip3Lab: "GARDEZ LES OBJETS", tip4Lab: "SOUS LA LIGNE D'\xC9CHEC", NextLab: "SUIVANT" }, ru: { language: "\u4FC4\u8BED", tip1Lab: "DROP THE ITEMS", tip2Lab: "TO MERGE & UPGRADE", tip3Lab: "KEEP THE ITEMS", tip4Lab: "BELOW THE FAIL LINE", NextLab: "NEXT" } }, t([i("LanguageCfg")], a));
    function a() {
    }
    o.LanguageCfg = n;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/LoseScript.ts
  function LoseScript_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "521486TFY9NdoqLtZf9i0t+", "LoseScript");
    var n, i, t = this && this.__extends || (n = function(e2, t2) {
      return (n = Object.setPrototypeOf || ({ __proto__: [] } instanceof Array ? function(e3, t3) {
        e3.__proto__ = t3;
      } : function(e3, t3) {
        for (var o2 in t3)
          Object.prototype.hasOwnProperty.call(t3, o2) && (e3[o2] = t3[o2]);
      }))(e2, t2);
    }, function(e2, t2) {
      function o2() {
        this.constructor = e2;
      }
      n(e2, t2);
      e2.prototype = null === t2 ? Object.create(t2) : (o2.prototype = t2.prototype, new o2());
    }), a = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c2 = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c2 = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r2 = e2.length - 1; 0 <= r2; r2--)
          (i2 = e2[r2]) && (c2 = (a2 < 3 ? i2(c2) : 3 < a2 ? i2(t2, o2, c2) : i2(t2, o2)) || c2);
      return 3 < a2 && c2 && Object.defineProperty(t2, o2, c2), c2;
    }, c = (Object.defineProperty(o, "__esModule", { value: true }), e("./Tool/EventString")), r = e("./Tool/Tool"), e = cc._decorator, l = e.ccclass, e = e.property, t = (i = cc.Component, t(s, i), s.prototype.onLoad = function() {
    }, s.prototype.start = function() {
      this.againBtn.on(cc.Node.EventType.TOUCH_START, this.touchStart, this);
    }, s.prototype.touchStart = function() {
      this.node.active = false;
      r.default.emit(c.EventName.tryAnain);
    }, a([e(cc.Node)], s.prototype, "againBtn", void 0), a([l], s));
    function s() {
      var e2 = null !== i && i.apply(this, arguments) || this;
      return e2.againBtn = null, e2;
    }
    o.default = t;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/MarkUtil.ts
  function MarkUtil_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "72bd0ZjR4dAaKZ8mRzoNcsI", "MarkUtil");
    var n, i, a, c, r, t = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c2 = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c2 = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r2 = e2.length - 1; 0 <= r2; r2--)
          (i2 = e2[r2]) && (c2 = (a2 < 3 ? i2(c2) : 3 < a2 ? i2(t2, o2, c2) : i2(t2, o2)) || c2);
      return 3 < a2 && c2 && Object.defineProperty(t2, o2, c2), c2;
    }, e = (Object.defineProperty(o, "__esModule", { value: true }), o.MarkUtil = o.ReportEvents = o.GameBeginTime = void 0, e("./Decorator")), l = window;
    o.GameBeginTime = (/* @__PURE__ */ new Date()).getTime();
    var s, p, u = null, d = ((p = s = o.ReportEvents || (o.ReportEvents = {})).LOADING = "LOADING", p.LOADED = "LOADED", p.DISPLAYED = "DISPLAYED", p.CHALLENGE_STARTED = "CHALLENGE_STARTED", p.CHALLENGE_FAILED = "CHALLENGE_FAILED", p.CHALLENGE_RETRY = "CHALLENGE_RETRY", p.CHALLENGE_PASS_25 = "CHALLENGE_PASS_25", p.CHALLENGE_PASS_50 = "CHALLENGE_PASS_50", p.CHALLENGE_PASS_75 = "CHALLENGE_PASS_75", p.CHALLENGE_SOLVED = "CHALLENGE_SOLVED", p.COMPLETED = "COMPLETED", p.CTA_CLICKED = "CTA_CLICKED", p.ENDCARD_SHOWN = "ENDCARD_SHOWN", 0), h = false;
    try {
      h = (null == (a = null == (i = null == (n = l.parent) ? void 0 : n.location) ? void 0 : i.href) ? void 0 : a.includes("debug=centurygames")) || (null == (r = null == (c = l.location) ? void 0 : c.href) ? void 0 : r.includes("debug=centurygames"));
    } catch (e2) {
    }
    l.showMarkMsg = function(e2) {
      var t2, o2;
      h && ((t2 = document.createElement("div")).innerHTML = "\u89E6\u53D1\u70B9\u4F4D " + e2.replace(/\n/g, "<br>"), o2 = 6 * d++ + 20, Object.assign(t2.style, { position: "fixed", top: o2 + "%", left: "50%", transform: "translate(-50%, -50%)", padding: "10px 20px", backgroundColor: "#33333380", color: "#fff", borderRadius: "6px", fontSize: "14px", fontWeight: "bold", zIndex: 9999, boxShadow: "0 10px 30px rgba(0,0,0,0.3)", width: "200px", textAlign: "center", whiteSpace: "pre-wrap", wordBreak: "break-word", transition: "all 0.3s ease-out" }), document.body.appendChild(t2), setTimeout(function() {
        d--;
        t2.style.opacity = "0";
        t2.style.top = "calc(" + o2 + "% - " + (o2 - 10) + "%)";
        setTimeout(function() {
          return t2.remove();
        }, 300);
      }, 1500));
    };
    try {
      "applovin" === l.super_html_channel && (u = function(e2, t2) {
        l.ALPlayableAnalytics && l.ALPlayableAnalytics.trackEvent(e2, t2);
        l.showMarkMsg(e2);
      });
    } catch (e2) {
    }
    function f() {
    }
    f.report = function(e2, t2) {
      var o2 = this.eventMap[e2];
      o2 && "function" == typeof this[o2] ? this[o2](t2) : console.warn("MarkUtil: Function not found for event " + e2);
    };
    f.reportTouchStart = function() {
      this.touchStartTimes[this.touchStartTimes.length - 1]++;
      var e2 = (/* @__PURE__ */ new Date()).getTime();
      Math.floor((e2 - o.GameBeginTime) / 1e3);
      l.super_html_channel;
    };
    f.reportTouchEnd = function() {
      this.touchEndTimes[this.touchEndTimes.length - 1]++;
    };
    f.reportTutorialComplete = function(e2) {
      "applovin" === l.super_html_channel && u && u(s.DISPLAYED, e2);
    };
    f.reportHintTrigger = function(e2) {
      "applovin" === l.super_html_channel && u && u(s.CHALLENGE_STARTED, e2);
    };
    f.reportLoading = function(e2) {
      l.super_html_channel;
      u && u(s.LOADING, e2);
    };
    f.reportLoaded = function(e2) {
      l.super_html_channel;
      u && u(s.LOADED, e2);
    };
    f.reportDisplayed = function(e2) {
      l.super_html_channel;
      u && u(s.DISPLAYED, e2);
    };
    f.reportChallengeStarted = function(e2) {
      l.super_html_channel;
      u && u(s.CHALLENGE_STARTED, e2);
    };
    f.reportChallengeFailed = function(e2) {
      l.super_html_channel;
      u && u(s.CHALLENGE_FAILED, e2);
    };
    f.reportChallengeRetry = function(e2) {
      l.super_html_channel;
      u && u(s.CHALLENGE_RETRY, e2);
    };
    f.reportPass25 = function(e2) {
      l.super_html_channel;
      u && u(s.CHALLENGE_PASS_25, e2);
    };
    f.reportPass50 = function(e2) {
      l.super_html_channel;
      u && u(s.CHALLENGE_PASS_50, e2);
    };
    f.reportPass75 = function(e2) {
      l.super_html_channel;
      u && u(s.CHALLENGE_PASS_75, e2);
    };
    f.reportChallengeSolved = function(e2) {
      this.hasFirstClickReported || (this.hasFirstClickReported = true, l.super_html_channel, u && u(s.CHALLENGE_SOLVED, e2));
    };
    f.reportCompleted = function(e2) {
      l.super_html_channel;
      u && u(s.COMPLETED, e2);
    };
    f.reportCTAClicked = function(e2) {
      l.super_html_channel;
      u && u(s.CTA_CLICKED, e2);
    };
    f.reportEndcardShown = function(e2) {
      l.super_html_channel;
      u && u(s.ENDCARD_SHOWN, e2);
    };
    f.touchStartTimes = [0];
    f.touchEndTimes = [0];
    f.hasFirstClickReported = false;
    f.eventMap = { LOADING: "reportLoading", LOADED: "reportLoaded", DISPLAYED: "reportDisplayed", CHALLENGE_STARTED: "reportChallengeStarted", CHALLENGE_FAILED: "reportChallengeFailed", CHALLENGE_RETRY: "reportChallengeRetry", CHALLENGE_PASS_25: "reportPass25", CHALLENGE_PASS_50: "reportPass50", CHALLENGE_PASS_75: "reportPass75", CHALLENGE_SOLVED: "reportChallengeSolved", COMPLETED: "reportCompleted", CTA_CLICKED: "reportCTAClicked", ENDCARD_SHOWN: "reportEndcardShown" };
    t([e.Once()], f, "reportTouchStart", null);
    t([e.Once()], f, "reportLoading", null);
    t([e.Once()], f, "reportLoaded", null);
    t([e.Once()], f, "reportDisplayed", null);
    t([e.Once()], f, "reportChallengeStarted", null);
    t([e.Once()], f, "reportChallengeFailed", null);
    t([e.Once()], f, "reportPass25", null);
    t([e.Once()], f, "reportPass50", null);
    t([e.Once()], f, "reportPass75", null);
    t([e.Once()], f, "reportChallengeSolved", null);
    t([e.Once()], f, "reportCompleted", null);
    t([e.Once()], f, "reportCTAClicked", null);
    t([e.Once()], f, "reportEndcardShown", null);
    o.MarkUtil = f;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/NpcScript.ts
  function NpcScript_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "66beeCuGwVKwr7/oVoeHyBP", "NpcScript");
    var n, i, t = this && this.__extends || (n = function(e2, t2) {
      return (n = Object.setPrototypeOf || ({ __proto__: [] } instanceof Array ? function(e3, t3) {
        e3.__proto__ = t3;
      } : function(e3, t3) {
        for (var o2 in t3)
          Object.prototype.hasOwnProperty.call(t3, o2) && (e3[o2] = t3[o2]);
      }))(e2, t2);
    }, function(e2, t2) {
      function o2() {
        this.constructor = e2;
      }
      n(e2, t2);
      e2.prototype = null === t2 ? Object.create(t2) : (o2.prototype = t2.prototype, new o2());
    }), a = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c2 = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c2 = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r2 = e2.length - 1; 0 <= r2; r2--)
          (i2 = e2[r2]) && (c2 = (a2 < 3 ? i2(c2) : 3 < a2 ? i2(t2, o2, c2) : i2(t2, o2)) || c2);
      return 3 < a2 && c2 && Object.defineProperty(t2, o2, c2), c2;
    }, c = (Object.defineProperty(o, "__esModule", { value: true }), e("./DataScript")), r = e("./Tool/EventString"), l = e("./Tool/Tool"), e = cc._decorator, s = e.ccclass, e = (e.property, i = cc.Component, t(p, i), p.prototype.start = function() {
      var e2 = "HanLeng";
      switch (Math.floor(3 * Math.random())) {
        case 0:
          e2 = "HanLeng";
          break;
        case 1:
          e2 = "JiE";
          break;
        case 2:
          e2 = "shengqi";
      }
      this.node.children[0].children[0].getComponent(sp.Skeleton).setAnimation(0, e2, true);
      this.ani = this.node.getComponent(cc.Animation);
    }, p.prototype.changeAni = function(e2) {
      this.ani.play(e2);
    }, p.prototype.moveToRole = function(e2) {
      var t2 = this;
      this.node.getComponent(cc.Animation).play("npc_run");
      cc.tween(this.node).to(0.3, { x: 40 + 50 * (e2 - 1) }).call(function() {
        t2.node.getComponent(cc.Animation).play("npc_dou");
      }).start();
    }, p.prototype.moveToHouse = function() {
      var e2 = this;
      this.node.getComponent(cc.Animation).play("npc_run");
      cc.tween(this.node).to(0.3, { x: -50, y: 126 }).to(0.3, { x: -110, y: 126 }).call(function() {
        e2.node.active = false;
        c.default.roleArray.shift();
        c.default.roleNowNum++;
        l.default.emit(r.EventName.addCoinNum);
        console.log(e2.node.name + "\u53D1\u9001");
      }).start();
    }, a([s], p));
    function p() {
      var e2 = null !== i && i.apply(this, arguments) || this;
      return e2.ani = null, e2;
    }
    o.default = e;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/OtherScript.ts
  function OtherScript_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "7faadKHo0ZMNogAZzRxh6+H", "OtherScript");
    var n, i, t = this && this.__extends || (n = function(e2, t2) {
      return (n = Object.setPrototypeOf || ({ __proto__: [] } instanceof Array ? function(e3, t3) {
        e3.__proto__ = t3;
      } : function(e3, t3) {
        for (var o2 in t3)
          Object.prototype.hasOwnProperty.call(t3, o2) && (e3[o2] = t3[o2]);
      }))(e2, t2);
    }, function(e2, t2) {
      function o2() {
        this.constructor = e2;
      }
      n(e2, t2);
      e2.prototype = null === t2 ? Object.create(t2) : (o2.prototype = t2.prototype, new o2());
    }), a = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c2 = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c2 = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r2 = e2.length - 1; 0 <= r2; r2--)
          (i2 = e2[r2]) && (c2 = (a2 < 3 ? i2(c2) : 3 < a2 ? i2(t2, o2, c2) : i2(t2, o2)) || c2);
      return 3 < a2 && c2 && Object.defineProperty(t2, o2, c2), c2;
    }, c = (Object.defineProperty(o, "__esModule", { value: true }), cc._decorator), r = c.ccclass, c = (c.property, i = cc.Component, t(l, i), l.prototype.start = function() {
      this.yugou = this.node.parent.children[4].children[0];
      cc.view.getVisibleSize().width;
      this.speed = Math.floor(10 * (2 * Math.random() + 1)) / 10;
      cc.tween(this.node).repeatForever(cc.tween(this.node).to(this.speed, { y: this.node.y + 30 }).to(this.speed, { y: this.node.y - 30 })).start();
    }, l.prototype.init = function() {
      this.node.angle = 100 * Math.random() + 200;
      this.node.x = 0;
      this.node.y = 50;
    }, l.prototype.update = function() {
    }, a([r], l));
    function l() {
      var e2 = null !== i && i.apply(this, arguments) || this;
      return e2.yugou = null, e2.speed = 1, e2.isBeDie = false, e2;
    }
    o.default = c;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/SaveAreaHelper.ts
  function SaveAreaHelper_default(e, t, o) {
    "use strict";
    function n() {
    }
    cc._RF.push(t, "f91aeEFZStFMIxMlBZbRQtu", "SaveAreaHelper");
    Object.defineProperty(o, "__esModule", { value: true });
    o.SafeAreaHelper = void 0;
    n.isNotchScreen = function() {
      return this.checkWebNotch();
    };
    n.matchIPhoneDevice = function(e2, t2, o2) {
      void 0 === o2 && (o2 = 1);
      for (var n2 = 0, i = this.IPHONE_NOTCH_DEVICES; n2 < i.length; n2++) {
        var a = i[n2];
        if (Math.abs(e2 - a.w) <= o2 && Math.abs(t2 - a.h) <= o2)
          return a;
      }
      return null;
    };
    n.checkWebNotch = function() {
      var e2 = this.getSafeAreaInsetTop(), t2 = this.getViewportFit(), o2 = this.isTallAspectRatio(), n2 = this.isIPhoneNotchDeviceWeb();
      return 0 < e2 || "cover" === t2 || n2 || o2;
    };
    n.isIPhoneNotchDeviceWeb = function() {
      try {
        var e2, t2, o2, n2, i, a, c, r, l;
        return "undefined" == typeof navigator ? false : (e2 = navigator.userAgent.toLowerCase(), !!/iphone/i.test(e2) && (t2 = window.screen.width, o2 = window.screen.height, i = t2 / (n2 = window.devicePixelRatio || 1), a = o2 / n2, c = Math.min(i, a), r = Math.max(i, a), !!(l = this.matchIPhoneDevice(c, r, 2))) && (console.log("[SafeAreaHelper] Web notch device detected: " + l.name + " (" + c + "x" + r + ")"), true));
      } catch (e3) {
        return console.error("[SafeAreaHelper] Error in isIPhoneNotchDeviceWeb:", e3), false;
      }
    };
    n.getOffsetTop = function() {
      if (!this.isNotchScreen())
        return 0;
      try {
        var e2;
        return cc.sys.os === cc.sys.OS_IOS ? (e2 = cc.view.getFrameSize(), this.isDynamicIsland(e2) || this.checkIOSNotch()) : this.isDynamicIsland(), 70;
      } catch (e3) {
        return 70;
      }
    };
    n.isDynamicIsland = function(e2) {
      try {
        var t2, o2, n2, i, a, c, r, l, s = void 0, p = void 0;
        if (e2 && "number" == typeof e2.width)
          s = Math.min(e2.width, e2.height), p = Math.max(e2.width, e2.height);
        else if ("undefined" != typeof cc && cc.view && cc.view.getFrameSize)
          try {
            var u = cc.view.getFrameSize();
            u && "number" == typeof u.width && (s = Math.min(u.width, u.height), p = Math.max(u.width, u.height));
          } catch (e3) {
          }
        if (s && p || "undefined" == typeof navigator || (t2 = navigator.userAgent.toLowerCase(), /iphone/i.test(t2) && (n2 = (o2 = t2.match(/iphone\s*os\s*(\d+)/i)) ? parseInt(o2[1]) : 0, i = window.screen.width, a = window.screen.height, r = i / (c = window.devicePixelRatio || 1), l = a / c, s = Math.min(r, l), p = Math.max(r, l), console.log("[SafeAreaHelper] Web platform: iPhone OS " + n2 + ", screen " + i + "x" + a + ", dpr " + c + ", logical " + s + "x" + p))), "number" == typeof s && "number" == typeof p && this.isDeviceInDynamicIslandList(s, p))
          return console.log("[SafeAreaHelper] Detected dynamic island device: " + s + "x" + p), true;
        if ("undefined" != typeof navigator && /iPhone/i.test(navigator.userAgent)) {
          var d = this.getSafeAreaInsetTop();
          if (0 < d && 48 <= d)
            return console.log("[SafeAreaHelper] Detected dynamic island by safe-area threshold: " + d + "px"), true;
        }
        return false;
      } catch (e3) {
        return console.error("[SafeAreaHelper] Error in isDynamicIsland:", e3), false;
      }
    };
    n.isDeviceInDynamicIslandList = function(e2, t2) {
      for (var o2 = 0, n2 = this.DYNAMIC_ISLAND_DEVICES; o2 < n2.length; o2++) {
        var i = n2[o2];
        if (Math.abs(e2 - i.w) <= 1 && Math.abs(t2 - i.h) <= 1)
          return console.log("[SafeAreaHelper] Matched dynamic island device: " + i.name), true;
      }
      return false;
    };
    n.getSafeAreaInsetTop = function() {
      var e2, t2;
      return CSS.supports("padding-top: env(safe-area-inset-top)") ? ((e2 = document.createElement("div")).style.paddingTop = "env(safe-area-inset-top)", document.body.appendChild(e2), t2 = window.getComputedStyle(e2), t2 = parseFloat(t2.paddingTop), document.body.removeChild(e2), t2) : 0;
    };
    n.getViewportFit = function() {
      var e2 = document.querySelector('meta[name="viewport"]');
      if (e2) {
        var e2 = e2.getAttribute("content");
        if (e2 && e2.includes("viewport-fit"))
          return (e2 = e2.match(/viewport-fit=([^,]+)/)) ? e2[1] : "";
      }
      return "";
    };
    n.isTallAspectRatio = function() {
      return window.screen.width / window.screen.height < 0.56;
    };
    n.getSafeArea = function() {
      return { top: this.getCSSSafeAreaValue("safe-area-inset-top"), bottom: this.getCSSSafeAreaValue("safe-area-inset-bottom"), left: this.getCSSSafeAreaValue("safe-area-inset-left"), right: this.getCSSSafeAreaValue("safe-area-inset-right") };
    };
    n.getCSSSafeAreaValue = function(e2) {
      var t2;
      return CSS.supports("padding-top: env(" + e2 + ")") ? ((t2 = document.createElement("div")).style.paddingTop = "env(" + e2 + ")", document.body.appendChild(t2), e2 = window.getComputedStyle(t2), e2 = parseFloat(e2.paddingTop), document.body.removeChild(t2), e2) : 0;
    };
    n.checkNativeNotch = function() {
      return cc.sys.os === cc.sys.OS_IOS ? this.checkIOSNotch() : cc.sys.os === cc.sys.OS_ANDROID && this.checkAndroidNotch();
    };
    n.checkIOSNotch = function() {
      var e2 = cc.view.getFrameSize(), t2 = Math.min(e2.width, e2.height), e2 = Math.max(e2.width, e2.height), t2 = this.matchIPhoneDevice(t2, e2, 1);
      return !!t2 && (console.log("[SafeAreaHelper] Native iOS notch device matched: " + t2.name), true);
    };
    n.checkAndroidNotch = function() {
      var e2 = cc.view.getFrameSize();
      return e2.width / e2.height < 0.56;
    };
    n.getNativeSafeArea = function() {
      return { top: 0, bottom: 0, left: 0, right: 0 };
    };
    n.IPHONE_NOTCH_DEVICES = [{ w: 440, h: 956, name: "iPhone17 Pro Max" }, { w: 402, h: 874, name: "iPhone17 Pro" }, { w: 440, h: 956, name: "iPhone17 Plus" }, { w: 402, h: 874, name: "iPhone17" }, { w: 440, h: 956, name: "iPhone16 Pro Max" }, { w: 402, h: 874, name: "iPhone16 Pro" }, { w: 430, h: 932, name: "iPhone16 Plus" }, { w: 393, h: 852, name: "iPhone16" }, { w: 430, h: 932, name: "iPhone 15 Pro Max" }, { w: 393, h: 852, name: "iPhone 15 Pro" }, { w: 430, h: 932, name: "iPhone 15 Plus" }, { w: 393, h: 852, name: "iPhone 15" }, { w: 430, h: 932, name: "iPhone 14 Pro Max" }, { w: 393, h: 852, name: "iPhone 14 Pro" }, { w: 428, h: 926, name: "iPhone 14 Plus" }, { w: 390, h: 844, name: "iPhone 14" }, { w: 428, h: 926, name: "iPhone 13 Pro Max" }, { w: 390, h: 844, name: "iPhone 13 Pro" }, { w: 390, h: 844, name: "iPhone 13" }, { w: 375, h: 812, name: "iPhone 13 mini" }, { w: 428, h: 926, name: "iPhone 12 Pro Max" }, { w: 390, h: 844, name: "iPhone 12 Pro" }, { w: 390, h: 844, name: "iPhone 12" }, { w: 375, h: 812, name: "iPhone 12 mini" }, { w: 414, h: 896, name: "iPhone 11 Pro Max" }, { w: 375, h: 812, name: "iPhone 11 Pro" }, { w: 414, h: 896, name: "iPhone 11" }, { w: 414, h: 896, name: "iPhone XS Max" }, { w: 375, h: 812, name: "iPhone XS" }, { w: 414, h: 896, name: "iPhone XR" }, { w: 375, h: 812, name: "iPhone X" }];
    n.DYNAMIC_ISLAND_DEVICES = [{ w: 440, h: 956, name: "iPhone17 Pro Max" }, { w: 402, h: 874, name: "iPhone17 Pro" }, { w: 440, h: 956, name: "iPhone17 Plus" }, { w: 402, h: 874, name: "iPhone17" }, { w: 440, h: 956, name: "iPhone16 Pro Max" }, { w: 402, h: 874, name: "iPhone16 Pro" }, { w: 430, h: 932, name: "iPhone16 Plus" }, { w: 393, h: 852, name: "iPhone16" }, { w: 430, h: 932, name: "iPhone 15 Pro Max" }, { w: 393, h: 852, name: "iPhone 15 Pro" }, { w: 430, h: 932, name: "iPhone 15 Plus" }, { w: 393, h: 852, name: "iPhone 15" }, { w: 430, h: 932, name: "iPhone 14 Pro Max" }, { w: 393, h: 852, name: "iPhone 14 Pro" }];
    o.SafeAreaHelper = n;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/SetLabel.ts
  function SetLabel_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "96d26gt5H9LzZoDjGVJviix", "SetLabel");
    var n, i, t = this && this.__extends || (n = function(e2, t2) {
      return (n = Object.setPrototypeOf || ({ __proto__: [] } instanceof Array ? function(e3, t3) {
        e3.__proto__ = t3;
      } : function(e3, t3) {
        for (var o2 in t3)
          Object.prototype.hasOwnProperty.call(t3, o2) && (e3[o2] = t3[o2]);
      }))(e2, t2);
    }, function(e2, t2) {
      function o2() {
        this.constructor = e2;
      }
      n(e2, t2);
      e2.prototype = null === t2 ? Object.create(t2) : (o2.prototype = t2.prototype, new o2());
    }), a = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c2 = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c2 = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r2 = e2.length - 1; 0 <= r2; r2--)
          (i2 = e2[r2]) && (c2 = (a2 < 3 ? i2(c2) : 3 < a2 ? i2(t2, o2, c2) : i2(t2, o2)) || c2);
      return 3 < a2 && c2 && Object.defineProperty(t2, o2, c2), c2;
    }, c = (Object.defineProperty(o, "__esModule", { value: true }), e("./Manager/GameManager")), r = e("./Tool/Utils"), e = cc._decorator, l = e.ccclass, e = (e.property, i = cc.Component, t(s, i), s.prototype.onLoad = function() {
      c.GameManager.isMultilingual && (c.GameManager.curLanguage = cc.sys.languageCode.slice(0, 2));
      this.node.getComponent(cc.Label) ? r.default.setLabelString(this.node, this.node.name) : this.node.getComponent(cc.Sprite) && r.default.setSpriteFrame(this.node, this.node.name + "-" + c.GameManager.curLanguage);
    }, s.prototype.start = function() {
    }, a([l], s));
    function s() {
      return null !== i && i.apply(this, arguments) || this;
    }
    o.default = e;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/SoundManager.ts
  function SoundManager_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "a4e8die0IRN1qx2GFIiTCWx", "SoundManager");
    Object.defineProperty(o, "__esModule", { value: true });
    o.SoundManager = void 0;
    var a = e("../Data/ConstValue"), p = e("./GameManager"), t = (n.getInstance = function() {
      return null === this.instance && (this.instance = new n()), this.instance;
    }, n.prototype.preLoadResAudioClip = function(o2) {
      var n2 = this, e2 = a.ConstValue.AUDIO_DIR;
      cc.loader.loadResDir(e2, cc.AudioClip, function(e3, t2) {
        e3 ? (cc.error(e3), o2(false)) : (t2.forEach(function(e4) {
          cc.log("\u7F13\u5B58\u5B8C\u6BD5\uFF01value.name == " + e4.name);
          n2.audioClipMap.set(e4.name, e4);
          n2.referenceList.set(e4.name, 0);
        }), o2(true));
      });
    }, n.prototype.preLoadAllAudioClips = function(t2) {
      this.preLoadResAudioClip(function(e2) {
        e2 && cc.log("\u7F13\u5B58\u5B8C\u6BD5\uFF01preLoadResAudioClip");
        t2(true);
      });
    }, n.prototype.preLoadAudioClip = function(o2, n2) {
      var i = this, e2 = a.ConstValue.AUDIO_DIR + o2;
      cc.loader.loadRes(e2, cc.AudioClip, function(e3, t2) {
        e3 ? cc.error(e3) : (i.audioClipMap.set(o2, t2), i.referenceList.set(o2, 0), cc.log("\u7F13\u5B58\u5B8C\u6BD5\uFF01audioClip.name == " + t2.name), n2());
      });
    }, n.prototype.getAudioClip = function(e2) {
      return this.audioClipMap.has(e2) ? this.audioClipMap.get(e2) : (cc.log("\u672A\u7F13\u5B58\u7684\u97F3\u9891\u8D44\u6E90: " + e2), null);
    }, n.prototype.playAudio = function(e2, t2, o2, n2, i, a2) {
      var c = this;
      if (void 0 === n2 && (n2 = false), void 0 === i && (i = 1), void 0 === a2 && (a2 = null), e2 && !p.GameManager.isMute) {
        o2 && this.stopAllAudio();
        n2 && this.stopAllEffect();
        var r = null;
        if ("string" == typeof e2) {
          if (null == (r = this.getAudioClip(e2)))
            return void this.preLoadAudioClip(e2, function() {
              r = c.audioClipMap.get(e2);
              c.playAudio(r, t2, o2, n2, i, a2);
            });
        } else
          r = e2;
        var l = cc.audioEngine.play(r, t2, i), s = (this.audioList.set(r.name, l), this.referenceList.get(r.name));
        this.referenceList.set(r.name, +s);
        cc.audioEngine.setFinishCallback(l, function() {
          var e3 = c.referenceList.get(r.name);
          e3-- < 0 && c.stopSoundByName(r.name);
          c.referenceList.set(r.name, e3 < 0 ? 0 : e3);
          setTimeout(function() {
            a2 && a2();
          }, 100);
        });
      }
    }, n.prototype.playEffect = function(e2, t2, o2, n2, i, a2) {
      var c = this;
      if (void 0 === n2 && (n2 = false), void 0 === i && (i = 1), void 0 === a2 && (a2 = null), e2 && !p.GameManager.isMute) {
        o2 && this.stopAllEffect();
        n2 && this.stopAllAudio();
        var r = null;
        if ("string" == typeof e2) {
          if (null == (r = this.getAudioClip(e2)))
            return void this.preLoadAudioClip(e2, function() {
              r = c.audioClipMap.get(e2);
              c.playEffect(r, t2, o2, n2, i, a2);
            });
        } else
          r = e2;
        var l = cc.audioEngine.playEffect(r, t2), s = (cc.audioEngine.setVolume(l, i), this.effectList.set(r.name, l), this.referenceList.get(r.name));
        this.referenceList.set(r.name, +s);
        cc.audioEngine.setFinishCallback(l, function() {
          var e3 = c.referenceList.get(r.name);
          e3-- < 0 && c.stopSoundByName(r.name);
          c.referenceList.set(r.name, e3 < 0 ? 0 : e3);
          setTimeout(function() {
            a2 && a2();
          }, 100);
        });
      }
    }, n.prototype.stopAllAudio = function() {
      var n2 = this;
      this.audioList.forEach(function(e2, t2) {
        n2.referenceList.set(t2, 0);
        for (var o2 = 0; o2 <= e2; o2++)
          cc.audioEngine.stop(o2);
      });
      this.audioList = /* @__PURE__ */ new Map();
    }, n.prototype.stopAllEffect = function() {
      var n2 = this;
      this.effectList.forEach(function(e2, t2) {
        n2.referenceList.set(t2, 0);
        for (var o2 = 0; o2 <= e2; o2++)
          cc.audioEngine.stopEffect(o2);
      });
      this.effectList = /* @__PURE__ */ new Map();
    }, n.prototype.stopAll = function() {
      this.stopAllAudio();
      this.stopAllEffect();
      cc.audioEngine.stopAll();
    }, n.prototype.stopSoundByName = function(e2) {
      this.referenceList.set(e2, 0);
      var t2 = this.audioList.get(e2);
      null != t2 && -1 != t2 && (cc.audioEngine.stop(t2), this.audioList.delete(e2));
      null != (t2 = this.effectList.get(e2)) && -1 != t2 && (cc.audioEngine.stop(t2), this.effectList.delete(e2));
    }, n.prototype.isPlaying = function(e2) {
      var t2 = this.audioList.get(e2);
      return null != t2 && -1 != t2 || null != (t2 = this.effectList.get(e2)) && -1 != t2;
    }, n.instance = null, n);
    function n() {
      this.audioClipMap = /* @__PURE__ */ new Map();
      this.audioList = /* @__PURE__ */ new Map();
      this.effectList = /* @__PURE__ */ new Map();
      this.referenceList = /* @__PURE__ */ new Map();
    }
    o.SoundManager = t.getInstance();
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/SyncPostion.ts
  function SyncPostion_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "f0b6ad4qMJNGYSJSHk0imbD", "SyncPostion");
    var n, i, t = this && this.__extends || (n = function(e2, t2) {
      return (n = Object.setPrototypeOf || ({ __proto__: [] } instanceof Array ? function(e3, t3) {
        e3.__proto__ = t3;
      } : function(e3, t3) {
        for (var o2 in t3)
          Object.prototype.hasOwnProperty.call(t3, o2) && (e3[o2] = t3[o2]);
      }))(e2, t2);
    }, function(e2, t2) {
      function o2() {
        this.constructor = e2;
      }
      n(e2, t2);
      e2.prototype = null === t2 ? Object.create(t2) : (o2.prototype = t2.prototype, new o2());
    }), a = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c2 = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c2 = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r2 = e2.length - 1; 0 <= r2; r2--)
          (i2 = e2[r2]) && (c2 = (a2 < 3 ? i2(c2) : 3 < a2 ? i2(t2, o2, c2) : i2(t2, o2)) || c2);
      return 3 < a2 && c2 && Object.defineProperty(t2, o2, c2), c2;
    }, c = (Object.defineProperty(o, "__esModule", { value: true }), cc._decorator), r = c.ccclass, c = c.property, t = (i = cc.Component, t(l, i), l.prototype.start = function() {
      this.isPos && (this.customPos = this.node.position);
      this.isAngle && (this.customAngle = this.node.angle);
    }, l.prototype.update = function() {
      this.node.getComponent(cc.RigidBody) && this.node.getComponent(cc.RigidBody).syncPosition(true);
      this.isPos && (this.node.position = this.customPos);
      this.isAngle && (this.node.angle = this.customAngle);
    }, a([c(cc.Boolean)], l.prototype, "isPos", void 0), a([c(cc.Boolean)], l.prototype, "isAngle", void 0), a([r], l));
    function l() {
      var e2 = null !== i && i.apply(this, arguments) || this;
      return e2.isPos = false, e2.isAngle = false, e2.initNodeScale = 1, e2.customPos = null, e2.customAngle = 0, e2;
    }
    o.default = t;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/gameplay/DrinkToolComponent.ts
  var requireNode = (node, name) => {
    if (!node) throw Error("Missing drink scene node: " + name);
    return node;
  };
  var child2 = (node, name) => requireNode(node.getChildByName(name), name);
  var component2 = (node, kind) => node.getComponent(kind);
  function createDrinkToolComponent(engine, ports) {
    const reserved = /* @__PURE__ */ new WeakSet();
    class DrinkTool extends engine.Component {
      canvas = null;
      coin = null;
      coinUI = null;
      coinUI2 = null;
      hongxian = null;
      fruitNumber = 0;
      returnNumber = false;
      getNumberTime = 0;
      isFly = false;
      isTool = false;
      isEnd = false;
      down = false;
      isOnce = false;
      soundPlaying = false;
      game() {
        return component2(requireNode(this.canvas, "canvas"), ports.gameKind());
      }
      removeTracked(node) {
        const index = ports.data.ToolArray.indexOf(node);
        if (index >= 0) ports.data.ToolArray.splice(index, 1);
      }
      start() {
      }
      getNumber() {
        this.returnNumber = true;
        return this.getNumberTime++;
      }
      updateZindex() {
        const children = this.game().itemParent.children;
        if (ports.data.ToolArray.length < children.length) ports.data.ToolArray = children.slice(0, -1);
        const nodes = ports.data.ToolArray;
        nodes.sort((a, b) => a.y - b.y);
        nodes.forEach((node, index) => {
          node.zIndex = nodes.length - index;
        });
      }
      update() {
        const collider = component2(this.node, engine.PhysicsPolygonCollider);
        if (this.down) {
          this.updateZindex();
          if (this.node.active && !collider.enabled) collider.enabled = true;
        }
        const line = ports.position(requireNode(this.hongxian, "failure line"), this.node.parent);
        if (this.down && this.node.y <= line.y && this.game().isEnd) return;
        if (crossesFailureLine(this.node.y, line.y, this.down, this.game().isEnd)) {
          this.isEnd = true;
          ports.completed();
          this.game().EndStep();
          const light = child2(this.node, "light");
          light.color = engine.Color.RED;
          engine.tween(light).to(0.5, { opacity: 255 }).start();
        }
        const velocity = component2(this.node, engine.RigidBody).linearVelocity;
        if (velocity.x === 0 && velocity.y === 0 && this.isTool) this.isFly = true;
      }
      onBeginContact(_contact, self, other) {
        const sound = contactSound(self.node.name, other.node.name);
        if (!sound) return;
        this.down = true;
        if (!this.isOnce) {
          this.isOnce = true;
          ports.sound(sound, 1);
        }
        const merge = drinkMerge({ name: self.node.name, tier: this.fruitNumber, y: self.node.y }, other.node);
        if (!merge || this.getNumber() !== 0 || this.isEnd || reserved.has(self.node) || reserved.has(other.node)) return;
        reserved.add(self.node);
        reserved.add(other.node);
        self.enabled = false;
        other.enabled = false;
        ports.sound(merge.sound, 1);
        if (merge.coins) this.createCoin(merge.coins);
        const x = other.node.x, y = other.node.y, first = self.node.name, second = other.node.name;
        engine.tween(self.node).to(0.1, { x, y, scale: 0 }).call(() => {
          self.node.active = false;
          other.node.active = false;
          other.node.removeFromParent();
          self.node.removeFromParent();
          this.removeTracked(self.node);
          this.removeTracked(other.node);
          this.game().createTool2(merge.tier, engine.v2(x, y), first, second);
        }).start();
      }
      onEndContact() {
      }
      onPreSolve() {
      }
      onPostSolve() {
      }
      createCoin(amount) {
        ports.sound("coinPop", 1);
        const parent = requireNode(ports.data.setLV === 0 ? this.coinUI2 : this.coinUI, "coin UI");
        for (let count = 0; count < amount / 100; count++) {
          const coin = engine.instantiate(requireNode(this.coin, "coin template")), point = ports.position(this.node, parent);
          coin.setParent(parent);
          coin.x = point.x;
          coin.y = point.y;
          coin.active = true;
          engine.tween(coin).to(0.1, { scale: 0.8, x: point.x - 100 + 200 * Math.random(), y: point.y - 100 + 200 * Math.random() }).delay(0.2).to(0.8, { x: 0, y: 0 }).to(0.1, { opacity: 0 }).start();
        }
        ports.data.last_Coin_Num = ports.data.all_Coin_Num;
        ports.data.all_Coin_Num += amount;
        this.createlabel();
      }
      createlabel() {
        const value = { a: ports.data.last_Coin_Num }, parent = requireNode(ports.data.setLV === 0 ? this.coinUI2 : this.coinUI, "coin UI"), label = component2(child2(parent, "New Label"), engine.Label);
        engine.tween(value).delay(1.1).call(() => ports.sound("coinNum", 1)).to(1, { a: ports.data.all_Coin_Num }, { progress: (start, end, _current, fraction) => {
          const next = start + (end - start) * fraction;
          label.string = String(Math.round(next));
          return next;
        } }).start();
      }
    }
    for (const name of ["canvas", "coin", "coinUI", "coinUI2", "hongxian"]) engine._decorator.property(engine.Node)(DrinkTool.prototype, name);
    engine._decorator.property()(DrinkTool.prototype, "fruitNumber");
    return engine._decorator.ccclass(DrinkTool);
  }
  function registerDrinkTool(require2, module, exports) {
    const engine = globalThis.cc;
    const data = require2("./DataScript").default, game = require2("./GameScript");
    const sound = require2("./Manager/SoundManager").SoundManager;
    const mark = require2("./MarkUtil");
    const utils = require2("./Tool/Utils").default;
    engine._RF.push(module, "0d40enhE7FJ5aAi6Z42k/YK", "ToolScript");
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = createDrinkToolComponent(engine, { data, gameKind: () => game.default, position: (node, parent) => utils.getNodePos(node, parent), sound: (name, volume) => sound.playEffect(name, false, false, false, volume), completed: () => mark.MarkUtil.report(mark.ReportEvents.COMPLETED) });
    engine._RF.pop();
  }

  // projects/tasty-travels/src/components/Tool.ts
  function Tool_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "0c6f1yzpetAc7DMR28wVgPK", "Tool");
    Object.defineProperty(o, "__esModule", { value: true });
    var i = e("./DiaLogScript");
    function a() {
    }
    a.emit = function(e2, t2) {
      this.dispatcher.emit(this._getType(e2), t2);
    };
    a.on = function(e2, t2, o2) {
      this.dispatcher.on(this._getType(e2), t2, o2);
    };
    a._getType = function(e2) {
      return e2;
    };
    a.off = function(e2, t2, o2) {
      this.dispatcher.off(this._getType(e2), t2, o2);
    };
    a.Find_ChildrenObj = function(e2, t2) {
      if (e2) {
        if (e2.name == t2)
          return e2;
        for (var o2, n = 0; n < e2.children.length; n++)
          if (o2 = a.Find_ChildrenObj(e2.getChildAt(n), t2))
            return o2;
      }
    };
    a.randomInSection = function(e2, t2) {
      return e2 + Math.floor(Math.random() * (t2 - e2 + 1));
    };
    a.distanceTwo = function(e2, t2) {
      var o2 = e2.x - t2.x, e2 = e2.y - t2.y;
      return Math.sqrt(o2 * o2 + e2 * e2);
    };
    a.addDialog = function(e2, o2) {
      var n = e2;
      cc.loader.loadRes("prefab/dialog.prefab", function(e3, t2) {
        t2 = cc.instantiate(t2);
        o2.addChild(t2);
        t2.getComponent(i.default).tweenDialog(n);
      });
    };
    a.getAngle = function(e2, t2) {
      var o2 = t2.x - e2.x, t2 = t2.y - e2.y;
      return 180 * Math.atan2(t2, o2) / Math.PI;
    };
    a.playQAnim3D = function(e2, t2, o2) {
      t2.setScale(0);
      cc.tween(t2).to(0.1, { scaleX: e2 + 0.1, scaleY: e2 + 0.15, scaleZ: e2 + 0.15 }).to(0.1, { scaleX: e2 - 0.1, scaleY: e2 - 0.15, scaleZ: e2 - 0.15 }).to(0.1, { scaleX: e2, scaleY: e2, scaleZ: e2 }).call(function() {
        o2 && o2();
      }).start();
    };
    a.numToTime = function(e2) {
      return Math.floor(e2 / 3600) + ":" + Math.floor(e2 % 3600 / 60);
    };
    a.dispatcher = new cc.EventTarget();
    o.default = a;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/Utils.ts
  function Utils_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "8b471/TLxJLB5TC1pD6Jbwj", "Utils");
    var t = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a = arguments.length, c = a < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r = e2.length - 1; 0 <= r; r--)
          (i2 = e2[r]) && (c = (a < 3 ? i2(c) : 3 < a ? i2(t2, o2, c) : i2(t2, o2)) || c);
      return 3 < a && c && Object.defineProperty(t2, o2, c), c;
    }, s = (Object.defineProperty(o, "__esModule", { value: true }), e("../Data/ConstValue")), p = e("../Manager/GameManager"), e = cc._decorator, n = e.ccclass, e = (e.property, i.setSpriteFrame = function(o2, n2) {
      if (o2 && isDrinkSkinOwned(o2)) return;
      var i2, e2, a, c = this;
      o2 && n2 ? (i2 = o2.getComponent(cc.Sprite)) ? (e2 = this.spriteFrameCache.get(n2)) ? i2.spriteFrame = e2 : (a = "images/" + n2, cc.loader.loadRes(a, cc.SpriteFrame, function(e3, t2) {
        e3 ? console.error("Failed to load sprite frame: " + a, e3) : (c.spriteFrameCache.set(n2, t2), o2 && o2.isValid && i2 && !isDrinkSkinOwned(o2) && (i2.spriteFrame = t2));
      })) : console.warn("setSpriteFrame: Node does not have Sprite component") : console.warn("setSpriteFrame: Invalid node or name");
    }, i.setLabelString = function(o2, n2) {
      var i2, a, c, r, e2, l = this;
      o2 && n2 ? (i2 = o2.getComponent(cc.Label)) ? (a = s.ConstValue.JSON_DIR + "LanguageData", c = p.GameManager.isMultilingual ? cc.sys.languageCode.slice(0, 2) : "en", (e2 = this.languageCache.get(r = a + "_" + c)) ? this.applyLanguageText(i2, e2, c, n2) : cc.loader.loadRes(a, cc.JsonAsset, function(e3, t2) {
        e3 ? console.error("Failed to load language data: " + a, e3) : (l.languageCache.set(r, t2), o2 && o2.isValid && i2 && l.applyLanguageText(i2, t2, c, n2));
      })) : console.warn("setLabelString: Node does not have Label component") : console.warn("setLabelString: Invalid node or labelName");
    }, i.applyLanguageText = function(e2, t2, o2, n2) {
      var i2;
      try {
        var a = null == (i2 = t2.json[o2]) ? void 0 : i2[n2];
        void 0 !== a ? e2.string = a : console.warn("Language text not found: " + o2 + "." + n2);
      } catch (e3) {
        console.error("Error applying language text:", e3);
      }
    }, i.changeParent = function(e2, t2) {
      var o2 = e2.convertToWorldSpaceAR(cc.v3(0, 0, 0)), o2 = t2.convertToNodeSpaceAR(o2);
      e2.setPosition(o2);
      e2.parent = t2;
    }, i.getNodePos = function(e2, t2) {
      e2 = e2.parent.convertToWorldSpaceAR(e2.position);
      return t2.convertToNodeSpaceAR(e2);
    }, i.setMaterial2D = function(e2, t2) {
      e2.getComponent(cc.Sprite).setMaterial(0, t2);
    }, i.getDisVe2 = function(e2, t2) {
      return cc.Vec2.distance(e2, t2);
    }, i.getDisVe3 = function(e2, t2) {
      return cc.Vec3.distance(e2, t2);
    }, i.getAngle = function(e2) {
      return Math.atan2(e2.x, e2.z) * (180 / Math.PI);
    }, i.playQAnim2D = function(e2, t2, o2) {
      t2.setScale(0);
      cc.tween(t2).to(0.1, { scaleX: e2 + 0.1, scaleY: e2 + 0.1 }).to(0.1, { scaleX: e2 - 0.1, scaleY: e2 - 0.1 }).to(0.1, { scaleX: e2 + 0.2, scaleY: e2 + 0.2 }).to(0.1, { scaleX: e2 - 0.2, scaleY: e2 - 0.2 }).to(0.1, { scaleX: e2, scaleY: e2 }).call(function() {
        o2 && o2();
      }).start();
    }, i.playQAnim3D = function(e2, t2, o2) {
      t2.setScale(0);
      cc.tween(t2).to(0.1, { scaleX: e2 + 0.1, scaleY: e2 + 0.15, scaleZ: e2 + 0.15 }).to(0.1, { scaleX: e2 - 0.1, scaleY: e2 - 0.15, scaleZ: e2 - 0.15 }).to(0.1, { scaleX: e2, scaleY: e2, scaleZ: e2 }).call(function() {
        o2 && o2();
      }).start();
    }, i.playSpine = function(e2, t2, o2, n2) {
      void 0 === o2 && (o2 = true);
      void 0 === n2 && (n2 = null);
      e2 = e2.getComponent(sp.Skeleton);
      e2.setAnimation(0, t2, o2) && e2.setCompleteListener(function(e3) {
        (e3.animation ? e3.animation.name : "") === t2 && n2 && null != n2 && n2();
      });
    }, i.bezierTo = function(e2, t2, o2, n2, i2) {
      var a = cc.v2(t2.x, t2.y), t2 = (t2.z, cc.v2(o2.x, o2.y)), o2 = (o2.z, cc.v2(n2.x, n2.y)), n2 = n2.z;
      cc.tween(e2).then(cc.bezierTo(i2, [a, t2, o2]).easing(cc.easeSineOut())).start();
      cc.tween(e2).to(i2, { z: n2 }).start();
    }, i.spriteFrameCache = /* @__PURE__ */ new Map(), i.languageCache = /* @__PURE__ */ new Map(), t([n], i));
    function i() {
    }
    o.default = e;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/YuGouScript.ts
  function YuGouScript_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "47df8JPtm5HVZLw4SwHA/dn", "YuGouScript");
    var n, i, t = this && this.__extends || (n = function(e2, t2) {
      return (n = Object.setPrototypeOf || ({ __proto__: [] } instanceof Array ? function(e3, t3) {
        e3.__proto__ = t3;
      } : function(e3, t3) {
        for (var o2 in t3)
          Object.prototype.hasOwnProperty.call(t3, o2) && (e3[o2] = t3[o2]);
      }))(e2, t2);
    }, function(e2, t2) {
      function o2() {
        this.constructor = e2;
      }
      n(e2, t2);
      e2.prototype = null === t2 ? Object.create(t2) : (o2.prototype = t2.prototype, new o2());
    }), a = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c2 = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c2 = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r2 = e2.length - 1; 0 <= r2; r2--)
          (i2 = e2[r2]) && (c2 = (a2 < 3 ? i2(c2) : 3 < a2 ? i2(t2, o2, c2) : i2(t2, o2)) || c2);
      return 3 < a2 && c2 && Object.defineProperty(t2, o2, c2), c2;
    }, c = (Object.defineProperty(o, "__esModule", { value: true }), cc._decorator), r = c.ccclass, c = c.property, t = (i = cc.Component, t(l, i), l.prototype.onLoad = function() {
    }, l.prototype.update = function() {
      this.cube.y = -this.node.height;
    }, l.prototype.onCollisionEnter = function() {
    }, l.prototype.onCollisionStay = function() {
    }, l.prototype.onCollisionExit = function() {
      console.log("on collision exit");
    }, a([c(cc.Node)], l.prototype, "tiankong", void 0), a([c(cc.Node)], l.prototype, "cube", void 0), a([r], l));
    function l() {
      var e2 = null !== i && i.apply(this, arguments) || this;
      return e2.tiankong = null, e2.cube = null, e2;
    }
    o.default = t;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/YuanScript.ts
  function YuanScript_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "842a6BU1k1H6bC9O6H8h9I/", "YuanScript");
    var n, i, t = this && this.__extends || (n = function(e2, t2) {
      return (n = Object.setPrototypeOf || ({ __proto__: [] } instanceof Array ? function(e3, t3) {
        e3.__proto__ = t3;
      } : function(e3, t3) {
        for (var o2 in t3)
          Object.prototype.hasOwnProperty.call(t3, o2) && (e3[o2] = t3[o2]);
      }))(e2, t2);
    }, function(e2, t2) {
      function o2() {
        this.constructor = e2;
      }
      n(e2, t2);
      e2.prototype = null === t2 ? Object.create(t2) : (o2.prototype = t2.prototype, new o2());
    }), a = this && this.__decorate || function(e2, t2, o2, n2) {
      var i2, a2 = arguments.length, c2 = a2 < 3 ? t2 : null === n2 ? n2 = Object.getOwnPropertyDescriptor(t2, o2) : n2;
      if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c2 = Reflect.decorate(e2, t2, o2, n2);
      else
        for (var r2 = e2.length - 1; 0 <= r2; r2--)
          (i2 = e2[r2]) && (c2 = (a2 < 3 ? i2(c2) : 3 < a2 ? i2(t2, o2, c2) : i2(t2, o2)) || c2);
      return 3 < a2 && c2 && Object.defineProperty(t2, o2, c2), c2;
    }, c = (Object.defineProperty(o, "__esModule", { value: true }), e("./Tool/EventString")), r = e("./Tool/Tool"), e = cc._decorator, l = e.ccclass, e = (e.property, i = cc.Component, t(s, i), s.prototype.start = function() {
      r.default.on(c.EventName.changeState, this.changeState.bind(this));
      r.default.on(c.EventName.clearSha, this.clearSha.bind(this));
      "yuan1" != this.node.name && "yuan20" != this.node.name && "yuan19" != this.node.name && "yuan12" != this.node.name && "yuan17" != this.node.name && "yuan13" != this.node.name && "yuan15" != this.node.name || (this.state = 0);
      "yuan6" != this.node.name && "yuan7" != this.node.name && "yuan9" != this.node.name && "yuan8" != this.node.name || (this.state = 2);
    }, s.prototype.update = function() {
    }, s.prototype.changeState = function(e2) {
      for (var t2 = 0; t2 < e2.length; t2++)
        e2[t2] == this.node.name && (this.state = 1);
    }, s.prototype.changeRed = function() {
      var e2 = this.node.getChildByName("red");
      cc.tween(e2).to(0.3, { opacity: 255 }).to(0.3, { opacity: 0 }).start();
    }, s.prototype.clearSha = function(e2) {
      var t2 = this;
      this.node.name == e2 && ((e2 = this.node.getChildByName("boom")).active = true, e2.getComponent(cc.Animation).stop(), e2.getComponent(cc.Animation).play(), setTimeout(function() {
        t2.node.getChildByName("shazi_" + t2.step).active = false;
        (1 == t2.step ? (t2.node.parent.getChildByName("shazidi_" + t2.node.name).active = false, t2.state = 0, t2.node.parent.parent.parent.parent.parent.getChildByName("audioHC_2")) : t2.node.parent.parent.parent.parent.parent.getChildByName("audioHC_1")).getComponent(cc.AudioSource).play();
        t2.step--;
      }, 100));
    }, a([l], s));
    function s() {
      var e2 = null !== i && i.apply(this, arguments) || this;
      return e2.state = 1, e2.step = 2, e2;
    }
    o.default = e;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/super_html_playable.ts
  function super_html_playable_default(e, t, o) {
    "use strict";
    cc._RF.push(t, "f6709xciFRMwKDpe/y5usDQ", "super_html_playable");
    Object.defineProperty(o, "__esModule", { value: true });
    o.super_html_playable = void 0;
    var n = e("./MarkUtil"), t = (i.prototype.download = function() {
    }, i.prototype.game_end = function() {
      window.super_html && super_html.game_end();
      n.MarkUtil.reportChallengeSolved();
    }, i.prototype.is_hide_download = function() {
      return !(!window.super_html || !super_html.is_hide_download) && super_html.is_hide_download();
    }, i.prototype.set_google_play_url = function(e2) {
      window.super_html && (super_html.google_play_url = e2);
    }, i.prototype.set_app_store_url = function(e2) {
      window.super_html && (super_html.appstore_url = e2);
    }, i);
    function i() {
    }
    o.super_html_playable = t;
    o.default = new t();
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components.ts
  var components = { "AudioManager": [AudioManager_default, {}], "BaoZhaScript": [BaoZhaScript_default, {}], "BtnAnim": [BtnAnim_default, {}], "ConstValue": [ConstValue_default, {}], "DataScript": [DataScript_default, {}], "Decorator": [Decorator_default, {}], "DiaLogScript": [DiaLogScript_default, {}], "EventString": [EventString_default, {}], "GameManager": [GameManager_default, {}], "GameScript": [GameScript_default, { "./DataScript": "DataScript", "./Manager/GameManager": "GameManager", "./Manager/SoundManager": "SoundManager", "./MarkUtil": "MarkUtil", "./SaveAreaHelper": "SaveAreaHelper", "./Tool/EventString": "EventString", "./Tool/LanguageCfg": "LanguageCfg", "./Tool/Tool": "Tool", "./Tool/Utils": "Utils", "./ToolScript": "ToolScript", "./super_html_playable": "super_html_playable" }], "LangScript": [LangScript_default, {}], "LanguageCfg": [LanguageCfg_default, {}], "LoseScript": [LoseScript_default, { "./Tool/EventString": "EventString", "./Tool/Tool": "Tool" }], "MarkUtil": [MarkUtil_default, { "./Decorator": "Decorator" }], "NpcScript": [NpcScript_default, { "./DataScript": "DataScript", "./Tool/EventString": "EventString", "./Tool/Tool": "Tool" }], "OtherScript": [OtherScript_default, {}], "SaveAreaHelper": [SaveAreaHelper_default, {}], "SetLabel": [SetLabel_default, { "./Manager/GameManager": "GameManager", "./Tool/Utils": "Utils" }], "SoundManager": [SoundManager_default, { "../Data/ConstValue": "ConstValue", "./GameManager": "GameManager" }], "SyncPostion": [SyncPostion_default, {}], "ToolScript": [registerDrinkTool, { "./DataScript": "DataScript", "./GameScript": "GameScript", "./Manager/SoundManager": "SoundManager", "./MarkUtil": "MarkUtil", "./Tool/Utils": "Utils" }], "Tool": [Tool_default, { "./DiaLogScript": "DiaLogScript" }], "Utils": [Utils_default, { "../Data/ConstValue": "ConstValue", "../Manager/GameManager": "GameManager" }], "YuGouScript": [YuGouScript_default, {}], "YuanScript": [YuanScript_default, { "./Tool/EventString": "EventString", "./Tool/Tool": "Tool" }], "super_html_playable": [super_html_playable_default, { "./MarkUtil": "MarkUtil" }] };

  // projects/tasty-travels/src/module-loader.ts
  function registerComponents(factories, entries) {
    const cache = /* @__PURE__ */ new Map();
    const previous = window.__require;
    function require2(name) {
      const short = name.split("/").pop(), resolved = factories[name] ? name : short;
      if (!factories[resolved]) {
        if (previous) return previous(name);
        throw Error(`Missing source component: ${name}`);
      }
      const found = cache.get(resolved);
      if (found) return found.exports;
      const module = { exports: {} };
      cache.set(resolved, module);
      const [factory, aliases] = factories[resolved];
      factory.call(module.exports, (dependency) => require2(aliases[dependency] ?? dependency), module, module.exports);
      return module.exports;
    }
    window.__require = require2;
    for (const name of entries) require2(name);
    return require2;
  }

  // projects/tasty-travels/src/main.ts
  registerComponents(components, Object.keys(components));
})();
