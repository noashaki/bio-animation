/**
 * BioAnim Studio — Keyframe Interpolation & Animation Engine
 */
(function (global) {
  "use strict";

  const EASINGS = {
    linear: function (t) {
      return t;
    },
    easeInOut: function (t) {
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    },
    easeOut: function (t) {
      return 1 - Math.pow(1 - t, 3);
    },
    easeIn: function (t) {
      return t * t * t;
    },
    bounce: function (t) {
      var c1 = 1.70158;
      var c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    step: function (t) {
      return t >= 1 ? 1 : 0;
    }
  };

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function roundTime(t) {
    return Math.round(t * 10) / 10;
  }

  function sortKeyframes(keyframes) {
    return keyframes.sort(function (a, b) {
      return a.t - b.t;
    });
  }

  /**
   * Evaluate a sprite object's interpolated transform at time `timeSec`.
   * Includes optional ambient micro-motion (float, pulse, wiggle, spin).
   */
  function evaluateObject(obj, timeSec, includeAmbient) {
    var kfs = obj.keyframes || [];
    if (kfs.length === 0) {
      return { x: 480, y: 270, scale: 1, rotation: 0, opacity: 1 };
    }

    var base;
    if (kfs.length === 1 || timeSec <= kfs[0].t) {
      base = Object.assign({}, kfs[0]);
    } else if (timeSec >= kfs[kfs.length - 1].t) {
      base = Object.assign({}, kfs[kfs.length - 1]);
    } else {
      var prev = kfs[0];
      var next = kfs[kfs.length - 1];
      for (var i = 0; i < kfs.length - 1; i++) {
        if (timeSec >= kfs[i].t && timeSec <= kfs[i + 1].t) {
          prev = kfs[i];
          next = kfs[i + 1];
          break;
        }
      }
      var span = Math.max(0.0001, next.t - prev.t);
      var rawProgress = Math.max(0, Math.min(1, (timeSec - prev.t) / span));
      var easeFn = EASINGS[next.easing || prev.easing || "easeInOut"] || EASINGS.easeInOut;
      var p = easeFn(rawProgress);

      base = {
        x: lerp(prev.x, next.x, p),
        y: lerp(prev.y, next.y, p),
        scale: lerp(prev.scale, next.scale, p),
        rotation: lerp(prev.rotation, next.rotation, p),
        opacity: Math.max(0, Math.min(1, lerp(prev.opacity, next.opacity, p)))
      };
    }

    if (includeAmbient !== false && obj.motion && obj.motion !== "none") {
      var phase = timeSec * Math.PI * 2;
      if (obj.motion === "float") {
        base.y += Math.sin(phase * 0.5) * 6;
      } else if (obj.motion === "pulse") {
        base.scale *= 1 + Math.sin(phase * 0.9) * 0.065;
      } else if (obj.motion === "wiggle") {
        base.rotation += Math.sin(phase * 1.6) * 7;
        base.x += Math.cos(phase * 1.1) * 2.5;
      } else if (obj.motion === "spin") {
        base.rotation += timeSec * 45;
      }
    }

    return base;
  }

  /**
   * Find exact keyframe at time `t` within tolerance `eps` (default 0.06s).
   */
  function findKeyframeAt(obj, t, eps) {
    var tol = eps || 0.06;
    var kfs = obj.keyframes || [];
    for (var i = 0; i < kfs.length; i++) {
      if (Math.abs(kfs[i].t - t) <= tol) {
        return { index: i, keyframe: kfs[i] };
      }
    }
    return null;
  }

  /**
   * Insert or update a keyframe on `obj` at time `t`.
   */
  function upsertKeyframe(obj, t, patch) {
    var snapped = roundTime(Math.max(0, t));
    var existing = findKeyframeAt(obj, snapped, 0.06);
    if (existing) {
      Object.assign(existing.keyframe, patch);
      existing.keyframe.t = snapped;
      sortKeyframes(obj.keyframes);
      return existing.keyframe;
    }
    var current = evaluateObject(obj, snapped, false);
    var kf = {
      t: snapped,
      x: Math.round(current.x),
      y: Math.round(current.y),
      scale: Number(current.scale.toFixed(2)),
      rotation: Math.round(current.rotation),
      opacity: Number(current.opacity.toFixed(2)),
      easing: "easeInOut"
    };
    Object.assign(kf, patch);
    kf.t = snapped;
    obj.keyframes.push(kf);
    sortKeyframes(obj.keyframes);
    return kf;
  }

  /**
   * Get active caption(s) at `timeSec`.
   */
  function getActiveCaption(project, timeSec) {
    var caps = project.captions || [];
    for (var i = 0; i < caps.length; i++) {
      if (timeSec >= caps[i].start && timeSec <= caps[i].end) {
        return caps[i];
      }
    }
    return null;
  }

  /**
   * Sample SVG path points for a sprite's motion trajectory.
   */
  function getMotionPathPoints(obj) {
    var kfs = obj.keyframes || [];
    if (kfs.length < 2) return [];
    var pts = [];
    for (var i = 0; i < kfs.length - 1; i++) {
      var a = kfs[i];
      var b = kfs[i + 1];
      var steps = 16;
      for (var s = 0; s <= steps; s++) {
        if (i > 0 && s === 0) continue;
        var t = a.t + ((b.t - a.t) * s) / steps;
        var st = evaluateObject(obj, t, false);
        pts.push({ x: st.x, y: st.y });
      }
    }
    return pts;
  }

  global.BioEngine = {
    EASINGS: EASINGS,
    roundTime: roundTime,
    sortKeyframes: sortKeyframes,
    evaluateObject: evaluateObject,
    findKeyframeAt: findKeyframeAt,
    upsertKeyframe: upsertKeyframe,
    getActiveCaption: getActiveCaption,
    getMotionPathPoints: getMotionPathPoints
  };
})(window);
