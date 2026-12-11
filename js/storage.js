/**
 * BioAnim Studio — Storage (localStorage Library + JSON / PNG / WebM Export)
 */
(function (global) {
  "use strict";

  const LIBRARY_KEY = "bioanim_studio_library_v1";
  const DRAFT_KEY = "bioanim_studio_draft_v1";

  function readLibrary() {
    try {
      var raw = localStorage.getItem(LIBRARY_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeLibrary(list) {
    try {
      localStorage.setItem(LIBRARY_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      console.error("Failed to save library:", e);
      return false;
    }
  }

  function saveToLibrary(project) {
    var list = readLibrary();
    var copy = JSON.parse(JSON.stringify(project));
    if (!copy.id || copy.id.indexOf("tpl-") === 0) {
      copy.id = "anim-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
    }
    copy.updatedAt = Date.now();

    var idx = list.findIndex(function (item) {
      return item.id === copy.id;
    });
    if (idx >= 0) {
      list[idx] = copy;
    } else {
      list.unshift(copy);
    }
    writeLibrary(list);
    return copy;
  }

  function deleteFromLibrary(id) {
    var list = readLibrary().filter(function (item) {
      return item.id !== id;
    });
    writeLibrary(list);
    return list;
  }

  function saveDraft(project) {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(project));
    } catch (e) {
      // Ignore storage quota issues for auto-draft
    }
  }

  function loadDraft() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.objects)) {
        return parsed;
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  function slugify(name) {
    return (
      String(name || "bio-animation")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "bio-animation"
    );
  }

  function triggerDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 200);
  }

  function exportProjectJSON(project) {
    var payload = JSON.stringify(project, null, 2);
    var blob = new Blob([payload], { type: "application/json" });
    triggerDownload(blob, slugify(project.title) + ".bioanim.json");
  }

  function parseImportedJSON(text) {
    var data = JSON.parse(text);
    if (!data || typeof data !== "object" || !Array.isArray(data.objects)) {
      throw new Error("Invalid BioAnim JSON file.");
    }
    data.id = "anim-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
    data.title = data.title || "Imported Animation";
    data.duration = Math.max(2, Math.min(60, Number(data.duration) || 8));
    data.backdrop = data.backdrop || "lab";
    data.captions = Array.isArray(data.captions) ? data.captions : [];
    data.updatedAt = Date.now();
    return data;
  }

  /**
   * Render a clean SVG string (without selection gizmos) onto an HTML5 Canvas.
   */
  function svgElementToCanvas(svgEl, canvas, hideOverlayIds) {
    return new Promise(function (resolve, reject) {
      var clone = svgEl.cloneNode(true);
      clone.setAttribute("width", "960");
      clone.setAttribute("height", "540");
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");

      (hideOverlayIds || []).forEach(function (id) {
        var node = clone.querySelector("#" + id);
        if (node) node.remove();
      });

      var serializer = new XMLSerializer();
      var svgString = serializer.serializeToString(clone);
      var blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var img = new Image();
      img.onload = function () {
        var ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve();
      };
      img.onerror = function (err) {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  function exportCurrentFramePNG(svgEl, title) {
    var canvas = document.createElement("canvas");
    canvas.width = 1920;
    canvas.height = 1080;
    return svgElementToCanvas(svgEl, canvas, [
      "stage-overlay-layer",
      "stage-paths-layer",
      "stage-onion-layer"
    ]).then(function () {
      return new Promise(function (resolve) {
        canvas.toBlob(function (blob) {
          if (blob) {
            triggerDownload(blob, slugify(title) + "-frame.png");
          }
          resolve();
        }, "image/png");
      });
    });
  }

  function formatDate(ts) {
    if (!ts) return "";
    try {
      return new Date(ts).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (e) {
      return "";
    }
  }

  global.BioStorage = {
    readLibrary: readLibrary,
    saveToLibrary: saveToLibrary,
    deleteFromLibrary: deleteFromLibrary,
    saveDraft: saveDraft,
    loadDraft: loadDraft,
    exportProjectJSON: exportProjectJSON,
    parseImportedJSON: parseImportedJSON,
    svgElementToCanvas: svgElementToCanvas,
    exportCurrentFramePNG: exportCurrentFramePNG,
    triggerDownload: triggerDownload,
    slugify: slugify,
    formatDate: formatDate
  };
})(window);
