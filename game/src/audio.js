// Petalbrook Vale — tiny synthesised garden sounds, no audio files.
(function () {
  "use strict";
  var PB = (window.PB = window.PB || {});
  var ctx = null;

  function ensureContext() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch (e) { ctx = null; }
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo) {
    var ac = ensureContext();
    if (!ac) return;
    if (ac.state === "suspended") ac.resume();
    var osc = ac.createOscillator();
    var amp = ac.createGain();
    var now = ac.currentTime;
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    amp.gain.setValueAtTime(gain || 0.08, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  PB.sound = {
    plant: function () { tone(320, 0.14, "triangle", 0.09, 520); },
    water: function () { tone(880, 0.22, "sine", 0.05, 420); tone(1240, 0.16, "sine", 0.03, 640); },
    harvest: function () { tone(660, 0.12, "triangle", 0.09); setTimeout(function () { tone(990, 0.16, "triangle", 0.09); }, 70); },
    coin: function () { tone(1320, 0.1, "square", 0.04); setTimeout(function () { tone(1760, 0.14, "square", 0.04); }, 60); },
    error: function () { tone(180, 0.16, "sawtooth", 0.04, 130); },
    day: function () { tone(523, 0.16, "triangle", 0.07); setTimeout(function () { tone(784, 0.2, "triangle", 0.07); }, 110); },
    win: function () {
      [523, 659, 784, 1046].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.28, "triangle", 0.09); }, i * 130);
      });
    }
  };
})();
