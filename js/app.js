/**
 * BioAnim Studio — Main Interactive Editor Controller
 */
(function (global) {
  "use strict";

  const STAGE_W = 960;
  const STAGE_H = 540;
  const TRACK_LABEL_WIDTH = 205;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const state = {
    project: null,
    currentTime: 0,
    isPlaying: false,
    loop: true,
    speed: 1,
    autoKey: true,
    showGrid: true,
    showPaths: true,
    showOnion: false,
    selectedObjectId: null,
    selectedCaptionId: null,
    categoryFilter: "all",
    searchQuery: "",
    undoStack: [],
    redoStack: [],
    unsaved: false,
    rafId: null,
    lastFrameTs: 0,
    dragAction: null,
    isRecording: false
  };

  // DOM Cache
  const els = {};

  function $(id) {
    return document.getElementById(id);
  }

  function cacheElements() {
    [
      "project-title",
      "save-status",
      "btn-undo",
      "btn-redo",
      "btn-grid-toggle",
      "btn-paths-toggle",
      "btn-onion-toggle",
      "btn-autokey-toggle",
      "btn-ai-generate",
      "btn-library",
      "saved-count-badge",
      "btn-save",
      "btn-export",
      "btn-help",
      "sprite-search",
      "sprite-categories",
      "sprite-grid",
      "tip-banner",
      "btn-dismiss-tip",
      "stage-viewport",
      "stage-frame",
      "stage-svg",
      "stage-bg-rect",
      "stage-grid-rect",
      "stage-grid-pattern",
      "stage-onion-layer",
      "stage-paths-layer",
      "stage-sprites-layer",
      "stage-caption-layer",
      "stage-overlay-layer",
      "stage-backdrop-select",
      "btn-add-caption",
      "stage-coords",
      "stage-object-count",
      "inspector-empty",
      "inspector-sprite",
      "inspector-caption",
      "scene-duration",
      "scene-description",
      "insp-sprite-type",
      "btn-duplicate-sprite",
      "btn-delete-sprite",
      "insp-name",
      "insp-label",
      "insp-color",
      "btn-reset-color",
      "insp-motion",
      "insp-time-readout",
      "btn-add-keyframe",
      "insp-x",
      "insp-y",
      "insp-scale",
      "insp-rot",
      "insp-opacity",
      "insp-opacity-val",
      "insp-easing",
      "btn-layer-down",
      "btn-layer-up",
      "insp-flipx",
      "btn-delete-keyframe",
      "insp-caption-text",
      "insp-caption-start",
      "insp-caption-end",
      "btn-delete-caption",
      "btn-skip-start",
      "btn-play",
      "icon-play",
      "icon-pause",
      "btn-loop",
      "playback-speed",
      "time-current",
      "time-duration",
      "btn-timeline-add-kf",
      "timeline-duration-input",
      "timeline-ruler-wrap",
      "timeline-ruler",
      "playhead-handle",
      "timeline-tracks-scroll",
      "timeline-tracks-inner",
      "playhead-line",
      "modal-library",
      "btn-new-blank",
      "btn-import-json-trigger",
      "import-json-input",
      "library-saved-list",
      "library-templates-list",
      "modal-export",
      "btn-export-json",
      "btn-export-webm",
      "btn-export-png",
      "export-video-progress",
      "modal-help",
      "modal-ai",
      "ai-prompt-input",
      "ai-level-select",
      "ai-duration-select",
      "ai-suggestion-chips",
      "ai-autoplay-checkbox",
      "btn-ai-run",
      "toast"
    ].forEach(function (id) {
      els[id] = $(id);
    });
  }

  // ==================== UTILITIES ====================
  var toastTimer = null;
  function showToast(msg) {
    els["toast"].textContent = msg;
    els["toast"].classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els["toast"].classList.add("hidden");
    }, 2600);
  }

  function createSvgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, attrs[k]);
      });
    }
    return el;
  }

  function getSelectedObject() {
    if (!state.selectedObjectId || !state.project) return null;
    return (
      state.project.objects.find(function (o) {
        return o.id === state.selectedObjectId;
      }) || null
    );
  }

  function getSelectedCaption() {
    if (!state.selectedCaptionId || !state.project) return null;
    return (
      state.project.captions.find(function (c) {
        return c.id === state.selectedCaptionId;
      }) || null
    );
  }

  function clientToStageCoords(clientX, clientY) {
    var rect = els["stage-svg"].getBoundingClientRect();
    var x = ((clientX - rect.left) / rect.width) * STAGE_W;
    var y = ((clientY - rect.top) / rect.height) * STAGE_H;
    return {
      x: Math.round(Math.max(0, Math.min(STAGE_W, x))),
      y: Math.round(Math.max(0, Math.min(STAGE_H, y)))
    };
  }

  // ==================== UNDO / REDO & PERSISTENCE ====================
  function pushUndo() {
    if (!state.project) return;
    state.undoStack.push(JSON.stringify(state.project));
    if (state.undoStack.length > 50) state.undoStack.shift();
    state.redoStack = [];
    updateUndoButtons();
  }

  function undo() {
    if (state.undoStack.length === 0) return;
    state.redoStack.push(JSON.stringify(state.project));
    state.project = JSON.parse(state.undoStack.pop());
    markDirty(false);
    renderAll();
    updateUndoButtons();
    showToast("Undid last change");
  }

  function redo() {
    if (state.redoStack.length === 0) return;
    state.undoStack.push(JSON.stringify(state.project));
    state.project = JSON.parse(state.redoStack.pop());
    markDirty(false);
    renderAll();
    updateUndoButtons();
    showToast("Redid change");
  }

  function updateUndoButtons() {
    els["btn-undo"].disabled = state.undoStack.length === 0;
    els["btn-redo"].disabled = state.redoStack.length === 0;
  }

  function markDirty(isUnsaved) {
    state.unsaved = isUnsaved !== false;
    BioStorage.saveDraft(state.project);
    els["save-status"].textContent = state.unsaved ? "Unsaved" : "Saved";
    els["save-status"].classList.toggle("unsaved", state.unsaved);
  }

  function updateSavedCountBadge() {
    var count = BioStorage.readLibrary().length;
    els["saved-count-badge"].textContent = String(count);
  }

  function saveCurrentProject() {
    var saved = BioStorage.saveToLibrary(state.project);
    state.project.id = saved.id;
    state.project.updatedAt = saved.updatedAt;
    markDirty(false);
    updateSavedCountBadge();
    showToast('Saved "' + state.project.title + '" to Library');
  }

  function loadProject(proj, toastMsg) {
    stopPlayback();
    state.project = BioPresets.cloneProject(proj);
    state.currentTime = 0;
    state.selectedObjectId = state.project.objects[0] ? state.project.objects[0].id : null;
    state.selectedCaptionId = null;
    state.undoStack = [];
    state.redoStack = [];
    updateUndoButtons();
    markDirty(false);
    renderAll();
    if (toastMsg) showToast(toastMsg);
  }

  // ==================== SPRITE LIBRARY UI ====================
  function renderSpriteLibrary() {
    var q = state.searchQuery.trim().toLowerCase();
    var cat = state.categoryFilter;

    var filtered = BioSprites.SPRITES.filter(function (s) {
      if (cat !== "all" && s.category !== cat) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().indexOf(q) !== -1 ||
        s.keywords.toLowerCase().indexOf(q) !== -1 ||
        s.category.toLowerCase().indexOf(q) !== -1
      );
    });

    els["sprite-grid"].innerHTML = "";
    filtered.forEach(function (sprite) {
      var card = document.createElement("div");
      card.className = "sprite-card";
      card.draggable = true;
      card.title = "Click or drag to add " + sprite.name;

      var thumb = document.createElement("div");
      thumb.className = "sprite-thumb";
      thumb.innerHTML =
        '<svg viewBox="-68 -56 136 112" xmlns="http://www.w3.org/2000/svg">' +
        sprite.render(sprite.defaultColor, sprite.isTextSprite ? sprite.name : "") +
        "</svg>";

      var nameEl = document.createElement("div");
      nameEl.className = "sprite-card-name";
      nameEl.textContent = sprite.name;

      card.appendChild(thumb);
      card.appendChild(nameEl);

      card.addEventListener("click", function () {
        var jitterX = Math.round((Math.random() - 0.5) * 100);
        var jitterY = Math.round((Math.random() - 0.5) * 70);
        addSpriteToStage(sprite.id, STAGE_W / 2 + jitterX, STAGE_H / 2 + jitterY);
      });

      card.addEventListener("dragstart", function (e) {
        e.dataTransfer.setData("text/bio-sprite", sprite.id);
        e.dataTransfer.effectAllowed = "copy";
      });

      els["sprite-grid"].appendChild(card);
    });
  }

  function addSpriteToStage(spriteId, x, y) {
    var def = BioSprites.getSpriteDef(spriteId);
    pushUndo();
    var count = state.project.objects.filter(function (o) {
      return o.spriteId === spriteId;
    }).length;

    var obj = {
      id: "obj-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      spriteId: def.id,
      name: count > 0 ? def.name + " " + (count + 1) : def.name,
      label: def.isTextSprite ? (def.id === "speech-bubble" ? "Explain here!" : "Biology Label") : def.name,
      color: def.defaultColor,
      motion: "none",
      flipX: false,
      hidden: false,
      locked: false,
      keyframes: [
        {
          t: BioEngine.roundTime(state.currentTime),
          x: Math.round(x),
          y: Math.round(y),
          scale: def.defaultScale || 1,
          rotation: 0,
          opacity: 1,
          easing: "easeInOut"
        }
      ]
    };

    state.project.objects.push(obj);
    state.selectedObjectId = obj.id;
    state.selectedCaptionId = null;
    markDirty(true);
    renderAll();
    showToast("Added " + def.name);
  }

  // ==================== STAGE RENDERING ====================
  function renderBackdrop() {
    var bd = BioSprites.BACKDROPS[state.project.backdrop] || BioSprites.BACKDROPS.lab;
    els["stage-bg-rect"].setAttribute("fill", bd.fill);
    var gridPath = els["stage-grid-pattern"].querySelector("path");
    if (gridPath) gridPath.setAttribute("stroke", bd.gridStroke);
    els["stage-grid-rect"].style.display = state.showGrid ? "" : "none";
    els["stage-backdrop-select"].value = state.project.backdrop || "lab";
  }

  function renderStage() {
    if (!state.project) return;
    renderBackdrop();

    var bd = BioSprites.BACKDROPS[state.project.backdrop] || BioSprites.BACKDROPS.lab;
    var t = state.currentTime;

    // 1. Onion Skinning (for selected object when paused)
    els["stage-onion-layer"].innerHTML = "";
    var selObj = getSelectedObject();
    if (state.showOnion && !state.isPlaying && selObj && !selObj.hidden && selObj.keyframes.length > 1) {
      selObj.keyframes.forEach(function (kf) {
        if (Math.abs(kf.t - t) < 0.06) return;
        var g = createSvgEl("g", {
          opacity: "0.24",
          transform:
            "translate(" +
            kf.x +
            "," +
            kf.y +
            ") rotate(" +
            kf.rotation +
            ") scale(" +
            (selObj.flipX ? -kf.scale : kf.scale) +
            "," +
            kf.scale +
            ")"
        });
        g.innerHTML = BioSprites.renderSpriteMarkup(selObj.spriteId, selObj.color, "", bd.labelColor);
        els["stage-onion-layer"].appendChild(g);
      });
    }

    // 2. Motion Path for selected object
    els["stage-paths-layer"].innerHTML = "";
    if (state.showPaths && !state.isPlaying && selObj && !selObj.hidden && selObj.keyframes.length > 1) {
      var pts = BioEngine.getMotionPathPoints(selObj);
      if (pts.length > 1) {
        var d = pts
          .map(function (p, idx) {
            return (idx === 0 ? "M" : "L") + p.x.toFixed(1) + "," + p.y.toFixed(1);
          })
          .join(" ");
        els["stage-paths-layer"].appendChild(
          createSvgEl("path", {
            d: d,
            fill: "none",
            stroke: "#10b981",
            "stroke-width": "2.4",
            "stroke-dasharray": "7 5",
            "stroke-opacity": "0.8"
          })
        );
        selObj.keyframes.forEach(function (kf) {
          els["stage-paths-layer"].appendChild(
            createSvgEl("circle", {
              cx: kf.x,
              cy: kf.y,
              r: "5",
              fill: Math.abs(kf.t - t) < 0.06 ? "#f59e0b" : "#10b981",
              stroke: "#ffffff",
              "stroke-width": "1.6"
            })
          );
        });
      }
    }

    // 3. Sprites
    els["stage-sprites-layer"].innerHTML = "";
    state.project.objects.forEach(function (obj) {
      if (obj.hidden) return;
      var def = BioSprites.getSpriteDef(obj.spriteId);
      var st = BioEngine.evaluateObject(obj, t, true);
      var sx = obj.flipX ? -st.scale : st.scale;

      var wrapper = createSvgEl("g", {
        class: "stage-sprite-group" + (obj.locked ? " locked" : ""),
        "data-id": obj.id,
        opacity: String(st.opacity),
        transform: "translate(" + st.x.toFixed(2) + "," + st.y.toFixed(2) + ")"
      });

      var graphic = createSvgEl("g", {
        filter: "url(#sprite-shadow)",
        transform:
          "rotate(" +
          st.rotation.toFixed(2) +
          ") scale(" +
          sx.toFixed(3) +
          "," +
          st.scale.toFixed(3) +
          ")"
      });
      graphic.innerHTML = BioSprites.renderSpriteMarkup(
        obj.spriteId,
        obj.color,
        obj.label,
        bd.labelColor,
        false
      );
      wrapper.appendChild(graphic);

      // Keep under-sprite label upright even when the sprite spins or flips!
      if (!def.isTextSprite && obj.label && obj.label.trim()) {
        var labelY = (def.radius || 42) * st.scale + 18;
        var lblEl = createSvgEl("text", {
          x: "0",
          y: labelY.toFixed(1),
          "text-anchor": "middle",
          "font-size": "13.5",
          "font-weight": "700",
          fill: bd.labelColor,
          "font-family": "Inter, -apple-system, sans-serif"
        });
        lblEl.textContent = obj.label.trim();
        wrapper.appendChild(lblEl);
      }

      wrapper.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        selectObject(obj.id);
        if (obj.locked) return;
        startStageDrag("move", obj, e);
      });

      wrapper.addEventListener("dblclick", function (e) {
        e.stopPropagation();
        selectObject(obj.id);
        els["insp-label"].focus();
        els["insp-label"].select();
      });

      els["stage-sprites-layer"].appendChild(wrapper);
    });

    // 4. Active Caption Bar inside SVG
    els["stage-caption-layer"].innerHTML = "";
    var activeCap = BioEngine.getActiveCaption(state.project, t);
    if (activeCap && activeCap.text && activeCap.text.trim()) {
      var capText = activeCap.text.trim();
      var boxW = Math.min(880, Math.max(360, capText.length * 9.2 + 54));
      var boxX = (STAGE_W - boxW) / 2;
      var capGroup = createSvgEl("g");
      capGroup.appendChild(
        createSvgEl("rect", {
          x: boxX,
          y: STAGE_H - 64,
          width: boxW,
          height: 44,
          rx: 12,
          fill: bd.captionBg,
          stroke: "rgba(56,189,248,0.45)",
          "stroke-width": "1.5"
        })
      );
      var textEl = createSvgEl("text", {
        x: STAGE_W / 2,
        y: STAGE_H - 37,
        "text-anchor": "middle",
        "font-size": "16",
        "font-weight": "600",
        fill: bd.captionText,
        "font-family": "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
      });
      textEl.textContent = capText;
      capGroup.appendChild(textEl);
      els["stage-caption-layer"].appendChild(capGroup);
    }

    // 5. Selection Bounding Box & Transform Gizmos (when paused & not recording)
    els["stage-overlay-layer"].innerHTML = "";
    if (!state.isPlaying && !state.isRecording && selObj && !selObj.hidden) {
      var selState = BioEngine.evaluateObject(selObj, t, true);
      var def = BioSprites.getSpriteDef(selObj.spriteId);
      var half = (def.radius || 44) * selState.scale + 10;

      var gizmo = createSvgEl("g", {
        transform:
          "translate(" +
          selState.x.toFixed(1) +
          "," +
          selState.y.toFixed(1) +
          ") rotate(" +
          selState.rotation.toFixed(1) +
          ")"
      });

      // Selection box
      gizmo.appendChild(
        createSvgEl("rect", {
          x: -half,
          y: -half,
          width: half * 2,
          height: half * 2,
          rx: 8,
          fill: "none",
          stroke: "#10b981",
          "stroke-width": "1.8",
          "stroke-dasharray": "5 4",
          "pointer-events": "none"
        })
      );

      if (!selObj.locked) {
        // Rotate stem & handle at top
        gizmo.appendChild(
          createSvgEl("line", {
            x1: 0,
            y1: -half,
            x2: 0,
            y2: -half - 24,
            stroke: "#10b981",
            "stroke-width": "1.8"
          })
        );
        var rotHandle = createSvgEl("circle", {
          cx: 0,
          cy: -half - 26,
          r: 7,
          fill: "#10b981",
          stroke: "#ffffff",
          "stroke-width": "2",
          class: "gizmo-rotate-handle"
        });
        rotHandle.addEventListener("mousedown", function (e) {
          e.stopPropagation();
          startStageDrag("rotate", selObj, e);
        });
        gizmo.appendChild(rotHandle);

        // Scale handle at bottom-right
        var scaleHandle = createSvgEl("rect", {
          x: half - 6,
          y: half - 6,
          width: 12,
          height: 12,
          rx: 3,
          fill: "#38bdf8",
          stroke: "#ffffff",
          "stroke-width": "2",
          class: "gizmo-handle"
        });
        scaleHandle.addEventListener("mousedown", function (e) {
          e.stopPropagation();
          startStageDrag("scale", selObj, e);
        });
        gizmo.appendChild(scaleHandle);
      }

      els["stage-overlay-layer"].appendChild(gizmo);
    }

    els["stage-object-count"].textContent =
      state.project.objects.length + (state.project.objects.length === 1 ? " sprite" : " sprites");
  }

  // ==================== DIRECT STAGE MANIPULATION ====================
  function applyTransformChange(obj, patch) {
    if (state.autoKey) {
      BioEngine.upsertKeyframe(obj, state.currentTime, patch);
    } else {
      var existing = BioEngine.findKeyframeAt(obj, state.currentTime, 0.06);
      if (existing) {
        Object.assign(existing.keyframe, patch);
      } else {
        // Update nearest preceding keyframe (or first)
        var targetKf = obj.keyframes[0];
        for (var i = 0; i < obj.keyframes.length; i++) {
          if (obj.keyframes[i].t <= state.currentTime) targetKf = obj.keyframes[i];
        }
        if (targetKf) Object.assign(targetKf, patch);
      }
    }
  }

  function startStageDrag(mode, obj, mouseEvent) {
    stopPlayback();
    var startPt = clientToStageCoords(mouseEvent.clientX, mouseEvent.clientY);
    var curState = BioEngine.evaluateObject(obj, state.currentTime, false);
    var startDist = Math.max(10, Math.hypot(startPt.x - curState.x, startPt.y - curState.y));
    var startAngle = (Math.atan2(startPt.y - curState.y, startPt.x - curState.x) * 180) / Math.PI;

    pushUndo();
    state.dragAction = {
      mode: mode,
      obj: obj,
      startPt: startPt,
      orig: curState,
      startDist: startDist,
      startAngle: startAngle,
      moved: false
    };
  }

  function handleWindowMouseMove(e) {
    // Update cursor coordinates on stage
    var stageRect = els["stage-svg"].getBoundingClientRect();
    if (
      e.clientX >= stageRect.left &&
      e.clientX <= stageRect.right &&
      e.clientY >= stageRect.top &&
      e.clientY <= stageRect.bottom
    ) {
      var pt = clientToStageCoords(e.clientX, e.clientY);
      els["stage-coords"].textContent = "x: " + pt.x + ", y: " + pt.y;
    }

    if (!state.dragAction) return;
    var act = state.dragAction;

    if (act.mode === "scrub") {
      scrubFromClientX(e.clientX);
      return;
    }

    if (act.mode === "drag-keyframe") {
      var laneRect = act.laneEl.getBoundingClientRect();
      var ratio = Math.max(0, Math.min(1, (e.clientX - laneRect.left) / laneRect.width));
      var newTime = BioEngine.roundTime(ratio * state.project.duration);
      act.kf.t = newTime;
      BioEngine.sortKeyframes(act.obj.keyframes);
      state.currentTime = newTime;
      markDirty(true);
      renderStage();
      renderTimeline();
      renderInspector();
      return;
    }

    var curPt = clientToStageCoords(e.clientX, e.clientY);
    act.moved = true;

    if (act.mode === "move") {
      var dx = curPt.x - act.startPt.x;
      var dy = curPt.y - act.startPt.y;
      var nx = Math.round(Math.max(10, Math.min(STAGE_W - 10, act.orig.x + dx)));
      var ny = Math.round(Math.max(10, Math.min(STAGE_H - 10, act.orig.y + dy)));
      applyTransformChange(act.obj, { x: nx, y: ny });
    } else if (act.mode === "scale") {
      var curDist = Math.max(8, Math.hypot(curPt.x - act.orig.x, curPt.y - act.orig.y));
      var factor = curDist / act.startDist;
      var newScale = Math.max(0.2, Math.min(4, Number((act.orig.scale * factor).toFixed(2))));
      applyTransformChange(act.obj, { scale: newScale });
    } else if (act.mode === "rotate") {
      var curAngle = (Math.atan2(curPt.y - act.orig.y, curPt.x - act.orig.x) * 180) / Math.PI;
      var newRot = Math.round(act.orig.rotation + (curAngle - act.startAngle));
      applyTransformChange(act.obj, { rotation: newRot });
    }

    markDirty(true);
    renderStage();
    renderInspector();
    renderTimeline();
  }

  function handleWindowMouseUp() {
    if (!state.dragAction) return;
    // If clicked without moving on stage, discard empty undo snapshot
    if (
      (state.dragAction.mode === "move" ||
        state.dragAction.mode === "scale" ||
        state.dragAction.mode === "rotate") &&
      !state.dragAction.moved
    ) {
      state.undoStack.pop();
      updateUndoButtons();
    }
    state.dragAction = null;
  }

  // ==================== INSPECTOR ====================
  function selectObject(id) {
    state.selectedObjectId = id;
    state.selectedCaptionId = null;
    renderStage();
    renderInspector();
    renderTimeline();
  }

  function selectCaption(id) {
    state.selectedCaptionId = id;
    state.selectedObjectId = null;
    renderStage();
    renderInspector();
    renderTimeline();
  }

  function renderInspector() {
    if (!state.project) return;
    els["project-title"].value = state.project.title;
    els["scene-duration"].value = state.project.duration;
    els["timeline-duration-input"].value = state.project.duration;
    els["scene-description"].value = state.project.description || "";
    els["time-duration"].textContent = Number(state.project.duration).toFixed(1) + "s";

    var obj = getSelectedObject();
    var cap = getSelectedCaption();

    els["inspector-empty"].classList.toggle("hidden", !!(obj || cap));
    els["inspector-sprite"].classList.toggle("hidden", !obj);
    els["inspector-caption"].classList.toggle("hidden", !cap);

    if (obj) {
      var def = BioSprites.getSpriteDef(obj.spriteId);
      var st = BioEngine.evaluateObject(obj, state.currentTime, false);
      var kfHit = BioEngine.findKeyframeAt(obj, state.currentTime, 0.06);

      els["insp-sprite-type"].textContent = def.name;
      els["insp-name"].value = obj.name || "";
      els["insp-label"].value = obj.label || "";
      els["insp-color"].value = obj.color || def.defaultColor;
      els["insp-motion"].value = obj.motion || "none";
      els["insp-time-readout"].textContent = state.currentTime.toFixed(1) + "s";

      els["insp-x"].value = Math.round(st.x);
      els["insp-y"].value = Math.round(st.y);
      els["insp-scale"].value = Number(st.scale.toFixed(2));
      els["insp-rot"].value = Math.round(st.rotation);
      els["insp-opacity"].value = Number(st.opacity.toFixed(2));
      els["insp-opacity-val"].textContent = Math.round(st.opacity * 100) + "%";
      els["insp-flipx"].checked = !!obj.flipX;

      var activeEasing = kfHit ? kfHit.keyframe.easing || "easeInOut" : "easeInOut";
      els["insp-easing"].value = activeEasing;

      els["btn-delete-keyframe"].classList.toggle("hidden", !(kfHit && obj.keyframes.length > 1));
    } else if (cap) {
      els["insp-caption-text"].value = cap.text || "";
      els["insp-caption-start"].value = cap.start;
      els["insp-caption-end"].value = cap.end;
    }
  }

  // ==================== TIMELINE ====================
  function renderTimelineRuler() {
    var dur = state.project.duration;
    els["timeline-ruler"].innerHTML = "";
    var step = dur <= 12 ? 1 : dur <= 30 ? 2 : 5;
    for (var s = 0; s <= dur; s += 0.5) {
      var pct = (s / dur) * 100;
      var isMajor = Math.abs(s % step) < 0.01;
      var tick = document.createElement("div");
      tick.className = "ruler-tick " + (isMajor ? "major" : "minor");
      tick.style.left = pct + "%";
      els["timeline-ruler"].appendChild(tick);

      if (isMajor && s < dur) {
        var lbl = document.createElement("div");
        lbl.className = "ruler-label";
        if (s === 0) {
          lbl.style.left = "4px";
          lbl.style.transform = "none";
        } else {
          lbl.style.left = pct + "%";
        }
        lbl.textContent = s + "s";
        els["timeline-ruler"].appendChild(lbl);
      }
    }
  }

  function updatePlayheadUI() {
    var dur = Math.max(0.1, state.project.duration);
    var ratio = Math.max(0, Math.min(1, state.currentTime / dur));
    var labelW = window.innerWidth <= 1180 ? 175 : TRACK_LABEL_WIDTH;
    els["playhead-handle"].style.left = ratio * 100 + "%";
    els["playhead-line"].style.left =
      "calc(" + labelW + "px + (100% - " + labelW + "px) * " + ratio + ")";
    els["time-current"].textContent = state.currentTime.toFixed(1) + "s";
  }

  function renderTimeline() {
    if (!state.project) return;
    renderTimelineRuler();
    updatePlayheadUI();

    var dur = state.project.duration;
    var container = els["timeline-tracks-inner"];
    container.innerHTML = "";

    // 1. Captions / Narration Track
    var capRow = document.createElement("div");
    capRow.className = "track-row caption-track";

    var capLabel = document.createElement("div");
    capLabel.className = "track-label";
    capLabel.innerHTML =
      '<div class="track-label-main"><span class="track-mini-icon">💬</span><span class="track-name">Captions / Narration</span></div>' +
      '<div class="track-actions"><button class="track-icon-btn" title="Add caption at current time">+</button></div>';
    capLabel.querySelector("button").addEventListener("click", function (e) {
      e.stopPropagation();
      addCaptionAtCurrentTime();
    });

    var capLane = document.createElement("div");
    capLane.className = "track-lane";
    capLane.addEventListener("click", function (e) {
      if (e.target !== capLane) return;
      var rect = capLane.getBoundingClientRect();
      var r = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      setCurrentTime(BioEngine.roundTime(r * dur));
    });

    (state.project.captions || []).forEach(function (cap) {
      var clip = document.createElement("div");
      clip.className = "caption-clip" + (state.selectedCaptionId === cap.id ? " selected" : "");
      var leftPct = (Math.max(0, cap.start) / dur) * 100;
      var widthPct = Math.max(3, ((Math.min(dur, cap.end) - Math.max(0, cap.start)) / dur) * 100);
      clip.style.left = leftPct + "%";
      clip.style.width = widthPct + "%";
      clip.textContent = cap.text || "Caption";
      clip.title = cap.text;
      clip.addEventListener("click", function (e) {
        e.stopPropagation();
        state.currentTime = cap.start;
        selectCaption(cap.id);
      });
      capLane.appendChild(clip);
    });

    capRow.appendChild(capLabel);
    capRow.appendChild(capLane);
    container.appendChild(capRow);

    // 2. Sprite Tracks
    if (state.project.objects.length === 0) {
      var empty = document.createElement("div");
      empty.className = "timeline-empty-msg";
      empty.textContent = "No sprites on stage yet — click or drag biology sprites from the left panel to begin!";
      container.appendChild(empty);
      return;
    }

    state.project.objects.forEach(function (obj) {
      var def = BioSprites.getSpriteDef(obj.spriteId);
      var row = document.createElement("div");
      row.className = "track-row" + (state.selectedObjectId === obj.id ? " selected" : "");

      var label = document.createElement("div");
      label.className = "track-label";
      label.innerHTML =
        '<div class="track-label-main">' +
        '<span class="track-mini-icon"><svg viewBox="-65 -55 130 110" width="18" height="18">' +
        def.render(obj.color || def.defaultColor, "") +
        "</svg></span>" +
        '<span class="track-name"></span>' +
        "</div>" +
        '<div class="track-actions">' +
        '<button class="track-icon-btn btn-eye' +
        (obj.hidden ? " active" : "") +
        '" title="Toggle visibility">' +
        (obj.hidden ? "🚫" : "👁") +
        "</button>" +
        '<button class="track-icon-btn btn-lock' +
        (obj.locked ? " active" : "") +
        '" title="Lock/Unlock sprite">' +
        (obj.locked ? "🔒" : "🔓") +
        "</button>" +
        "</div>";
      label.querySelector(".track-name").textContent = obj.name || def.name;

      label.addEventListener("click", function () {
        selectObject(obj.id);
      });

      label.querySelector(".btn-eye").addEventListener("click", function (e) {
        e.stopPropagation();
        pushUndo();
        obj.hidden = !obj.hidden;
        markDirty(true);
        renderAll();
      });

      label.querySelector(".btn-lock").addEventListener("click", function (e) {
        e.stopPropagation();
        pushUndo();
        obj.locked = !obj.locked;
        markDirty(true);
        renderAll();
      });

      var lane = document.createElement("div");
      lane.className = "track-lane";
      lane.addEventListener("click", function (e) {
        if (e.target !== lane) return;
        selectObject(obj.id);
        var rect = lane.getBoundingClientRect();
        var r = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        setCurrentTime(BioEngine.roundTime(r * dur));
      });

      // Span bar connecting first & last keyframe
      if (obj.keyframes.length >= 2) {
        var firstT = obj.keyframes[0].t;
        var lastT = obj.keyframes[obj.keyframes.length - 1].t;
        var spanBar = document.createElement("div");
        spanBar.className = "track-span-bar";
        spanBar.style.left = (firstT / dur) * 100 + "%";
        spanBar.style.width = Math.max(0.5, ((lastT - firstT) / dur) * 100) + "%";
        lane.appendChild(spanBar);
      }

      // Keyframe diamonds
      obj.keyframes.forEach(function (kf) {
        var diamond = document.createElement("div");
        var isCurrent =
          state.selectedObjectId === obj.id && Math.abs(kf.t - state.currentTime) < 0.06;
        diamond.className = "keyframe-diamond" + (isCurrent ? " active" : "");
        diamond.style.left = (kf.t / dur) * 100 + "%";
        diamond.title = "Keyframe at " + kf.t.toFixed(1) + "s (drag to re-time)";

        diamond.addEventListener("mousedown", function (e) {
          e.stopPropagation();
          stopPlayback();
          selectObject(obj.id);
          setCurrentTime(kf.t);
          pushUndo();
          state.dragAction = {
            mode: "drag-keyframe",
            obj: obj,
            kf: kf,
            laneEl: lane
          };
        });

        lane.appendChild(diamond);
      });

      row.appendChild(label);
      row.appendChild(lane);
      container.appendChild(row);
    });
  }

  function scrubFromClientX(clientX) {
    var rect = els["timeline-ruler-wrap"].getBoundingClientRect();
    var ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setCurrentTime(BioEngine.roundTime(ratio * state.project.duration));
  }

  function setCurrentTime(t) {
    state.currentTime = Math.max(0, Math.min(state.project.duration, t));
    updatePlayheadUI();
    renderStage();
    renderInspector();
    // Highlight active keyframe diamond
    var diamonds = els["timeline-tracks-inner"].querySelectorAll(".keyframe-diamond");
    if (diamonds.length > 0) renderTimeline();
  }

  // ==================== PLAYBACK ====================
  function startPlayback() {
    if (state.isPlaying) return;
    if (state.currentTime >= state.project.duration - 0.02) {
      state.currentTime = 0;
    }
    state.isPlaying = true;
    state.lastFrameTs = performance.now();
    els["icon-play"].classList.add("hidden");
    els["icon-pause"].classList.remove("hidden");
    state.rafId = requestAnimationFrame(tickPlayback);
  }

  function stopPlayback() {
    if (!state.isPlaying) return;
    state.isPlaying = false;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = null;
    els["icon-play"].classList.remove("hidden");
    els["icon-pause"].classList.add("hidden");
    renderStage();
    renderInspector();
    renderTimeline();
  }

  function togglePlayback() {
    if (state.isPlaying) stopPlayback();
    else startPlayback();
  }

  function tickPlayback(now) {
    if (!state.isPlaying) return;
    var dt = ((now - state.lastFrameTs) / 1000) * state.speed;
    state.lastFrameTs = now;
    state.currentTime += dt;

    if (state.currentTime >= state.project.duration) {
      if (state.loop) {
        state.currentTime = 0;
      } else {
        state.currentTime = state.project.duration;
        updatePlayheadUI();
        renderStage();
        stopPlayback();
        return;
      }
    }

    updatePlayheadUI();
    renderStage();
    state.rafId = requestAnimationFrame(tickPlayback);
  }

  // ==================== CAPTIONS & OBJECT ACTIONS ====================
  function addCaptionAtCurrentTime() {
    pushUndo();
    var start = BioEngine.roundTime(state.currentTime);
    var end = BioEngine.roundTime(Math.min(state.project.duration, start + 2.5));
    if (end <= start) {
      start = Math.max(0, state.project.duration - 2);
      end = state.project.duration;
    }
    var cap = {
      id: "cap-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
      start: start,
      end: end,
      text: "Explain this biology step here..."
    };
    state.project.captions.push(cap);
    state.project.captions.sort(function (a, b) {
      return a.start - b.start;
    });
    selectCaption(cap.id);
    markDirty(true);
    els["insp-caption-text"].focus();
    els["insp-caption-text"].select();
    showToast("Added caption at " + start.toFixed(1) + "s");
  }

  function duplicateSelectedObject() {
    var obj = getSelectedObject();
    if (!obj) return;
    pushUndo();
    var copy = JSON.parse(JSON.stringify(obj));
    copy.id = "obj-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
    copy.name = (obj.name || "Sprite") + " Copy";
    copy.keyframes.forEach(function (kf) {
      kf.x = Math.min(STAGE_W - 20, kf.x + 35);
      kf.y = Math.min(STAGE_H - 20, kf.y + 25);
    });
    state.project.objects.push(copy);
    selectObject(copy.id);
    markDirty(true);
    showToast("Duplicated " + obj.name);
  }

  function deleteSelectedObject() {
    var obj = getSelectedObject();
    if (!obj) return;
    pushUndo();
    state.project.objects = state.project.objects.filter(function (o) {
      return o.id !== obj.id;
    });
    state.selectedObjectId = null;
    markDirty(true);
    renderAll();
    showToast("Removed " + obj.name);
  }

  function moveLayer(delta) {
    var obj = getSelectedObject();
    if (!obj) return;
    var idx = state.project.objects.indexOf(obj);
    var target = idx + delta;
    if (target < 0 || target >= state.project.objects.length) return;
    pushUndo();
    state.project.objects.splice(idx, 1);
    state.project.objects.splice(target, 0, obj);
    markDirty(true);
    renderAll();
  }

  // ==================== AI GENERATOR MODAL ====================
  function renderAISuggestions() {
    if (!els["ai-suggestion-chips"] || !global.BioAI) return;
    els["ai-suggestion-chips"].innerHTML = "";
    BioAI.PROMPT_SUGGESTIONS.forEach(function (text) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "ai-chip";
      chip.textContent = text;
      chip.addEventListener("click", function () {
        els["ai-prompt-input"].value = text;
        els["ai-prompt-input"].focus();
      });
      els["ai-suggestion-chips"].appendChild(chip);
    });
  }

  function runAIGenerator() {
    var prompt = els["ai-prompt-input"].value.trim();
    if (!prompt) {
      showToast("Describe a biology concept first (or click an example!)");
      els["ai-prompt-input"].focus();
      return;
    }
    try {
      var result = BioAI.generateFromPrompt(prompt, {
        level: els["ai-level-select"].value,
        duration: els["ai-duration-select"].value
      });
      loadProject(
        result.project,
        'Generated "' +
          result.project.title +
          '" (' +
          result.spriteCount +
          " sprites, " +
          result.captionCount +
          " captions)"
      );
      markDirty(true);
      closeModal("modal-ai");
      if (els["ai-autoplay-checkbox"].checked) {
        startPlayback();
      }
    } catch (err) {
      showToast(err.message || "Could not generate animation");
    }
  }

  // ==================== LIBRARY MODAL ====================
  function openModal(id) {
    stopPlayback();
    els[id].classList.remove("hidden");
  }

  function closeModal(id) {
    els[id].classList.add("hidden");
  }

  function renderLibraryModal() {
    // 1. Saved animations
    var savedList = BioStorage.readLibrary();
    els["library-saved-list"].innerHTML = "";

    if (savedList.length === 0) {
      els["library-saved-list"].innerHTML =
        '<div class="library-empty">' +
        "<p><strong>No saved animations yet.</strong></p>" +
        '<p style="margin-top:6px;">Click <strong>Save</strong> in the top bar to store your current animation in this browser, or start from a Biology Starter Template!</p>' +
        "</div>";
    } else {
      savedList.forEach(function (anim) {
        var card = document.createElement("div");
        card.className = "library-card";
        card.innerHTML =
          '<div class="library-card-title"></div>' +
          '<div class="library-card-desc"></div>' +
          '<div class="library-card-meta"><span></span><span></span></div>' +
          '<div class="library-card-actions">' +
          '<button class="btn-mini btn-accent btn-open">Open</button>' +
          '<button class="btn-mini btn-dup">Duplicate</button>' +
          '<button class="btn-mini btn-danger btn-del">Delete</button>' +
          "</div>";
        card.querySelector(".library-card-title").textContent = anim.title || "Untitled";
        card.querySelector(".library-card-desc").textContent =
          anim.description || (anim.objects ? anim.objects.length + " biology sprites" : "Saved animation");
        var metas = card.querySelectorAll(".library-card-meta span");
        metas[0].textContent = (anim.duration || 8) + "s • " + (anim.objects ? anim.objects.length : 0) + " sprites";
        metas[1].textContent = BioStorage.formatDate(anim.updatedAt);

        card.querySelector(".btn-open").addEventListener("click", function () {
          loadProject(anim, 'Loaded "' + anim.title + '"');
          closeModal("modal-library");
        });
        card.querySelector(".btn-dup").addEventListener("click", function () {
          var dup = BioPresets.cloneProject(anim);
          dup.id = "anim-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
          dup.title = (anim.title || "Animation") + " (Copy)";
          BioStorage.saveToLibrary(dup);
          updateSavedCountBadge();
          renderLibraryModal();
          showToast("Duplicated animation");
        });
        card.querySelector(".btn-del").addEventListener("click", function () {
          BioStorage.deleteFromLibrary(anim.id);
          updateSavedCountBadge();
          renderLibraryModal();
          showToast("Deleted saved animation");
        });

        els["library-saved-list"].appendChild(card);
      });
    }

    // 2. Starter Templates
    els["library-templates-list"].innerHTML = "";
    BioPresets.TEMPLATES.forEach(function (tpl) {
      var card = document.createElement("div");
      card.className = "library-card";
      card.innerHTML =
        '<div class="library-card-title"></div>' +
        '<div class="library-card-desc"></div>' +
        '<div class="library-card-meta"><span></span><span>Template</span></div>' +
        '<div class="library-card-actions">' +
        '<button class="btn-mini btn-accent btn-use">Open &amp; Edit</button>' +
        "</div>";
      card.querySelector(".library-card-title").textContent = tpl.title;
      card.querySelector(".library-card-desc").textContent = tpl.description;
      card.querySelector(".library-card-meta span").textContent =
        tpl.duration + "s • " + tpl.objects.length + " sprites";

      card.querySelector(".btn-use").addEventListener("click", function () {
        var copy = BioPresets.cloneProject(tpl);
        copy.id = "anim-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
        loadProject(copy, 'Opened template "' + tpl.title + '"');
        closeModal("modal-library");
      });

      els["library-templates-list"].appendChild(card);
    });
  }

  // ==================== VIDEO (WebM) EXPORT ====================
  async function exportWebMVideo() {
    if (state.isRecording) return;
    if (typeof MediaRecorder === "undefined") {
      showToast("Video recording is not supported in this browser. Try JSON or PNG export.");
      return;
    }

    state.isRecording = true;
    stopPlayback();
    var btn = els["btn-export-webm"];
    var progressEl = els["export-video-progress"];
    btn.disabled = true;
    progressEl.classList.remove("hidden");
    progressEl.textContent = "Preparing recorder...";

    try {
      var canvas = document.createElement("canvas");
      canvas.width = 1280;
      canvas.height = 720;

      var stream = canvas.captureStream(24);
      var mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      var recorder = new MediaRecorder(stream, { mimeType: mime });
      var chunks = [];
      recorder.ondataavailable = function (e) {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      var stopped = new Promise(function (resolve) {
        recorder.onstop = resolve;
      });

      recorder.start();

      var fps = 24;
      var totalFrames = Math.ceil(state.project.duration * fps);
      var savedTime = state.currentTime;

      for (var f = 0; f <= totalFrames; f++) {
        state.currentTime = Math.min(state.project.duration, f / fps);
        renderStage();
        await BioStorage.svgElementToCanvas(els["stage-svg"], canvas, [
          "stage-overlay-layer",
          "stage-paths-layer",
          "stage-onion-layer"
        ]);
        var pct = Math.round((f / totalFrames) * 100);
        progressEl.textContent = "Recording video... " + pct + "%";
        await new Promise(function (r) {
          setTimeout(r, Math.round(1000 / fps));
        });
      }

      recorder.stop();
      await stopped;

      var blob = new Blob(chunks, { type: "video/webm" });
      BioStorage.triggerDownload(blob, BioStorage.slugify(state.project.title) + ".webm");
      state.currentTime = savedTime;
      showToast("Downloaded WebM video!");
    } catch (err) {
      console.error(err);
      showToast("Video export failed: " + err.message);
    } finally {
      state.isRecording = false;
      btn.disabled = false;
      progressEl.classList.add("hidden");
      renderAll();
    }
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    // Topbar
    els["project-title"].addEventListener("input", function () {
      state.project.title = els["project-title"].value;
      markDirty(true);
    });

    els["btn-undo"].addEventListener("click", undo);
    els["btn-redo"].addEventListener("click", redo);

    els["btn-grid-toggle"].addEventListener("click", function () {
      state.showGrid = !state.showGrid;
      els["btn-grid-toggle"].classList.toggle("active", state.showGrid);
      renderStage();
    });

    els["btn-paths-toggle"].addEventListener("click", function () {
      state.showPaths = !state.showPaths;
      els["btn-paths-toggle"].classList.toggle("active", state.showPaths);
      renderStage();
    });

    els["btn-onion-toggle"].addEventListener("click", function () {
      state.showOnion = !state.showOnion;
      els["btn-onion-toggle"].classList.toggle("active", state.showOnion);
      renderStage();
    });

    els["btn-autokey-toggle"].addEventListener("click", function () {
      state.autoKey = !state.autoKey;
      els["btn-autokey-toggle"].classList.toggle("active", state.autoKey);
      showToast(state.autoKey ? "Auto-Key ON: edits auto-create keyframes" : "Auto-Key OFF: manual keyframes");
    });

    els["btn-save"].addEventListener("click", saveCurrentProject);

    els["btn-ai-generate"].addEventListener("click", function () {
      openModal("modal-ai");
      els["ai-prompt-input"].focus();
    });

    els["btn-ai-run"].addEventListener("click", runAIGenerator);

    els["ai-prompt-input"].addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        runAIGenerator();
      }
    });

    els["btn-library"].addEventListener("click", function () {
      renderLibraryModal();
      openModal("modal-library");
    });

    els["btn-export"].addEventListener("click", function () {
      openModal("modal-export");
    });

    els["btn-help"].addEventListener("click", function () {
      openModal("modal-help");
    });

    els["btn-dismiss-tip"].addEventListener("click", function () {
      els["tip-banner"].classList.add("hidden");
    });

    // Sprite library filtering
    els["sprite-search"].addEventListener("input", function () {
      state.searchQuery = els["sprite-search"].value;
      renderSpriteLibrary();
    });

    els["sprite-categories"].addEventListener("click", function (e) {
      var btn = e.target.closest(".cat-tab");
      if (!btn) return;
      els["sprite-categories"].querySelectorAll(".cat-tab").forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");
      state.categoryFilter = btn.getAttribute("data-category");
      renderSpriteLibrary();
    });

    // Stage drag & drop from library
    els["stage-frame"].addEventListener("dragover", function (e) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      els["stage-frame"].classList.add("drag-over");
    });

    els["stage-frame"].addEventListener("dragleave", function () {
      els["stage-frame"].classList.remove("drag-over");
    });

    els["stage-frame"].addEventListener("drop", function (e) {
      e.preventDefault();
      els["stage-frame"].classList.remove("drag-over");
      var spriteId = e.dataTransfer.getData("text/bio-sprite");
      if (!spriteId) return;
      var pt = clientToStageCoords(e.clientX, e.clientY);
      addSpriteToStage(spriteId, pt.x, pt.y);
    });

    // Clicking empty stage deselects
    els["stage-svg"].addEventListener("mousedown", function (e) {
      if (e.target === els["stage-svg"] || e.target === els["stage-bg-rect"] || e.target === els["stage-grid-rect"]) {
        state.selectedObjectId = null;
        state.selectedCaptionId = null;
        renderStage();
        renderInspector();
        renderTimeline();
      }
    });

    // Stage quick bar
    els["stage-backdrop-select"].addEventListener("change", function () {
      pushUndo();
      state.project.backdrop = els["stage-backdrop-select"].value;
      markDirty(true);
      renderStage();
    });

    els["btn-add-caption"].addEventListener("click", addCaptionAtCurrentTime);

    // Scene Inspector
    function updateDuration(val) {
      var dur = Math.max(2, Math.min(60, Number(val) || 8));
      pushUndo();
      state.project.duration = dur;
      if (state.currentTime > dur) state.currentTime = dur;
      markDirty(true);
      renderAll();
    }

    els["scene-duration"].addEventListener("change", function () {
      updateDuration(els["scene-duration"].value);
    });
    els["timeline-duration-input"].addEventListener("change", function () {
      updateDuration(els["timeline-duration-input"].value);
    });

    els["scene-description"].addEventListener("input", function () {
      state.project.description = els["scene-description"].value;
      markDirty(true);
    });

    // Sprite Inspector
    els["btn-duplicate-sprite"].addEventListener("click", duplicateSelectedObject);
    els["btn-delete-sprite"].addEventListener("click", deleteSelectedObject);

    els["insp-name"].addEventListener("input", function () {
      var obj = getSelectedObject();
      if (!obj) return;
      obj.name = els["insp-name"].value;
      markDirty(true);
      renderTimeline();
    });

    els["insp-label"].addEventListener("input", function () {
      var obj = getSelectedObject();
      if (!obj) return;
      obj.label = els["insp-label"].value;
      markDirty(true);
      renderStage();
    });

    els["insp-color"].addEventListener("input", function () {
      var obj = getSelectedObject();
      if (!obj) return;
      obj.color = els["insp-color"].value;
      markDirty(true);
      renderStage();
      renderTimeline();
    });

    els["btn-reset-color"].addEventListener("click", function () {
      var obj = getSelectedObject();
      if (!obj) return;
      pushUndo();
      obj.color = BioSprites.getSpriteDef(obj.spriteId).defaultColor;
      markDirty(true);
      renderAll();
    });

    els["insp-motion"].addEventListener("change", function () {
      var obj = getSelectedObject();
      if (!obj) return;
      pushUndo();
      obj.motion = els["insp-motion"].value;
      markDirty(true);
      renderStage();
    });

    function bindTransformInput(elId, key, parser) {
      els[elId].addEventListener("change", function () {
        var obj = getSelectedObject();
        if (!obj) return;
        pushUndo();
        var patch = {};
        patch[key] = parser(els[elId].value);
        applyTransformChange(obj, patch);
        markDirty(true);
        renderStage();
        renderInspector();
        renderTimeline();
      });
    }

    bindTransformInput("insp-x", "x", function (v) {
      return Math.round(Number(v) || 0);
    });
    bindTransformInput("insp-y", "y", function (v) {
      return Math.round(Number(v) || 0);
    });
    bindTransformInput("insp-scale", "scale", function (v) {
      return Math.max(0.15, Math.min(4, Number(v) || 1));
    });
    bindTransformInput("insp-rot", "rotation", function (v) {
      return Math.round(Number(v) || 0);
    });

    els["insp-opacity"].addEventListener("input", function () {
      var obj = getSelectedObject();
      if (!obj) return;
      var val = Number(els["insp-opacity"].value);
      els["insp-opacity-val"].textContent = Math.round(val * 100) + "%";
      applyTransformChange(obj, { opacity: val });
      markDirty(true);
      renderStage();
      renderTimeline();
    });

    els["insp-easing"].addEventListener("change", function () {
      var obj = getSelectedObject();
      if (!obj) return;
      pushUndo();
      BioEngine.upsertKeyframe(obj, state.currentTime, { easing: els["insp-easing"].value });
      markDirty(true);
      renderTimeline();
    });

    els["insp-flipx"].addEventListener("change", function () {
      var obj = getSelectedObject();
      if (!obj) return;
      pushUndo();
      obj.flipX = els["insp-flipx"].checked;
      markDirty(true);
      renderStage();
    });

    els["btn-layer-down"].addEventListener("click", function () {
      moveLayer(-1);
    });
    els["btn-layer-up"].addEventListener("click", function () {
      moveLayer(1);
    });

    function insertManualKeyframe() {
      var obj = getSelectedObject();
      if (!obj) {
        showToast("Select a sprite first to add a keyframe");
        return;
      }
      pushUndo();
      BioEngine.upsertKeyframe(obj, state.currentTime, {});
      markDirty(true);
      renderAll();
      showToast("Keyframe set at " + state.currentTime.toFixed(1) + "s");
    }

    els["btn-add-keyframe"].addEventListener("click", insertManualKeyframe);
    els["btn-timeline-add-kf"].addEventListener("click", insertManualKeyframe);

    els["btn-delete-keyframe"].addEventListener("click", function () {
      var obj = getSelectedObject();
      if (!obj || obj.keyframes.length <= 1) return;
      var hit = BioEngine.findKeyframeAt(obj, state.currentTime, 0.06);
      if (!hit) return;
      pushUndo();
      obj.keyframes.splice(hit.index, 1);
      markDirty(true);
      renderAll();
      showToast("Removed keyframe");
    });

    // Caption Inspector
    els["insp-caption-text"].addEventListener("input", function () {
      var cap = getSelectedCaption();
      if (!cap) return;
      cap.text = els["insp-caption-text"].value;
      markDirty(true);
      renderStage();
      renderTimeline();
    });

    els["insp-caption-start"].addEventListener("change", function () {
      var cap = getSelectedCaption();
      if (!cap) return;
      pushUndo();
      cap.start = Math.max(0, Math.min(state.project.duration - 0.2, Number(els["insp-caption-start"].value) || 0));
      if (cap.end <= cap.start) cap.end = Math.min(state.project.duration, cap.start + 0.5);
      markDirty(true);
      renderAll();
    });

    els["insp-caption-end"].addEventListener("change", function () {
      var cap = getSelectedCaption();
      if (!cap) return;
      pushUndo();
      cap.end = Math.max(cap.start + 0.2, Math.min(state.project.duration, Number(els["insp-caption-end"].value) || cap.start + 1));
      markDirty(true);
      renderAll();
    });

    els["btn-delete-caption"].addEventListener("click", function () {
      var cap = getSelectedCaption();
      if (!cap) return;
      pushUndo();
      state.project.captions = state.project.captions.filter(function (c) {
        return c.id !== cap.id;
      });
      state.selectedCaptionId = null;
      markDirty(true);
      renderAll();
      showToast("Deleted caption");
    });

    // Timeline playback & scrubbing
    els["btn-play"].addEventListener("click", togglePlayback);
    els["btn-skip-start"].addEventListener("click", function () {
      stopPlayback();
      setCurrentTime(0);
    });
    els["btn-loop"].addEventListener("click", function () {
      state.loop = !state.loop;
      els["btn-loop"].classList.toggle("active", state.loop);
    });
    els["playback-speed"].addEventListener("change", function () {
      state.speed = Number(els["playback-speed"].value) || 1;
    });

    els["timeline-ruler-wrap"].addEventListener("mousedown", function (e) {
      stopPlayback();
      scrubFromClientX(e.clientX);
      state.dragAction = { mode: "scrub" };
    });

    // Global mouse listeners
    window.addEventListener("mousemove", handleWindowMouseMove);
    window.addEventListener("mouseup", handleWindowMouseUp);
    window.addEventListener("resize", updatePlayheadUI);

    // Modals close buttons & backdrop clicks
    document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        closeModal(btn.getAttribute("data-close-modal"));
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
      backdrop.addEventListener("click", function (e) {
        if (e.target === backdrop) backdrop.classList.add("hidden");
      });
    });

    // Library tabs & actions
    document.querySelectorAll(".modal-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        document.querySelectorAll(".modal-tab").forEach(function (t) {
          t.classList.remove("active");
        });
        tab.classList.add("active");
        var which = tab.getAttribute("data-lib-tab");
        els["library-saved-list"].classList.toggle("hidden", which !== "saved");
        els["library-templates-list"].classList.toggle("hidden", which !== "templates");
      });
    });

    els["btn-new-blank"].addEventListener("click", function () {
      loadProject(BioPresets.createBlankProject(), "Created new blank animation");
      closeModal("modal-library");
    });

    els["btn-import-json-trigger"].addEventListener("click", function () {
      els["import-json-input"].click();
    });

    els["import-json-input"].addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var imported = BioStorage.parseImportedJSON(reader.result);
          BioStorage.saveToLibrary(imported);
          updateSavedCountBadge();
          loadProject(imported, 'Imported "' + imported.title + '"');
          closeModal("modal-library");
        } catch (err) {
          showToast("Could not import file: " + err.message);
        }
      };
      reader.readAsText(file);
      els["import-json-input"].value = "";
    });

    // Export modal actions
    els["btn-export-json"].addEventListener("click", function () {
      BioStorage.exportProjectJSON(state.project);
      showToast("Downloaded .bioanim.json file");
    });

    els["btn-export-png"].addEventListener("click", function () {
      BioStorage.exportCurrentFramePNG(els["stage-svg"], state.project.title).then(function () {
        showToast("Saved current frame as PNG");
      });
    });

    els["btn-export-webm"].addEventListener("click", exportWebMVideo);

    // Keyboard shortcuts
    window.addEventListener("keydown", function (e) {
      var tag = (e.target && e.target.tagName) || "";
      var isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openModal("modal-ai");
        els["ai-prompt-input"].focus();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveCurrentProject();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        if (isTyping) return;
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "d") {
        if (isTyping) return;
        e.preventDefault();
        duplicateSelectedObject();
        return;
      }
      if (isTyping) return;

      if (e.code === "Space") {
        e.preventDefault();
        togglePlayback();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (state.selectedObjectId) {
          e.preventDefault();
          deleteSelectedObject();
        } else if (state.selectedCaptionId) {
          e.preventDefault();
          els["btn-delete-caption"].click();
        }
      } else if (
        state.selectedObjectId &&
        (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowRight")
      ) {
        var obj = getSelectedObject();
        if (!obj || obj.locked) return;
        e.preventDefault();
        var step = e.shiftKey ? 15 : 4;
        var st = BioEngine.evaluateObject(obj, state.currentTime, false);
        var dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        var dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        pushUndo();
        applyTransformChange(obj, { x: Math.round(st.x + dx), y: Math.round(st.y + dy) });
        markDirty(true);
        renderStage();
        renderInspector();
        renderTimeline();
      } else if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop").forEach(function (m) {
          m.classList.add("hidden");
        });
      }
    });
  }

  function renderAll() {
    renderStage();
    renderInspector();
    renderTimeline();
  }

  function init() {
    cacheElements();
    renderSpriteLibrary();
    renderAISuggestions();
    bindEvents();
    updateSavedCountBadge();

    var draft = BioStorage.loadDraft();
    if (draft) {
      loadProject(draft);
    } else {
      // Load Photosynthesis starter template so user can press Play right away
      var starter = BioPresets.cloneProject(BioPresets.TEMPLATES[0]);
      starter.id = "anim-starter-" + Date.now();
      loadProject(starter);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
