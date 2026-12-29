(() => {
  let prev = -1,
    i = 0,
    start = 0,
    last = 0;
  const down = (k) =>
    window.dispatchEvent(new KeyboardEvent("keydown", { code: k }));
  const up = (k) =>
    window.dispatchEvent(new KeyboardEvent("keyup", { code: k }));
  const tap = (k) => {
    down(k);
    up(k);
  };
  const R = "ArrowRight",
    L = "ArrowLeft",
    J = "Space";
  function bot() {
    const { p, h, level: l, roomTime: t, falls, keys } = qa();
    if (l !== prev) {
      console.log("BOT room", l, "falls", falls);
      prev = l;
      i = 0;
      start = t;
      up(R);
      up(L);
    }
    if (l === 5 || l === 6) return;
    const x = h.x,
      ground = h.body.blocked.down;
    const seq = [
      ["r", 170, "j", 362, "j"],
      ["e", "r", 150, "j", 340, "j"],
      ["q", "r", 141, "stop", "q", "ready", "r", 170, "j", 362, "j"],
      [
        "e",
        "q",
        "r",
        150,
        "j",
        291,
        "stop",
        "q",
        "ready",
        "r",
        149,
        "j",
        341,
        "j",
      ],
      ["r", 168, "j", "board", "stop", "f", "arrived", "r", 419, "j"],
      [],
      [],
      ["r", 138, "j", 202, "j", 371, "j", 435, "j"],
      [
        "r",
        166,
        "j",
        309,
        "stop",
        "l",
        -265,
        "j",
        -98,
        "stop",
        "r",
        166,
        "j",
        356,
        "j",
      ],
      [
        "r",
        143,
        "stop",
        "green0",
        "r",
        282,
        "stop",
        "green1",
        "r",
        431,
        "stop",
        "green2",
        "r",
      ],
      ["r", 128, "j", 184, "x", 361, "j", 418, "x"],
      ["r", 141, "j", 211, "j", 350, "stop", "green0", "r", 368, "j", 419, "x"],
    ][l];
    const action = seq[i];
    if (t - last > 3000) {
      console.log("BOT state", l, i, x, h.y, action);
      last = t;
    }
    if (t - start > 180 && action !== undefined) {
      let ok = true;
      if (typeof action === "number")
        ok = action > 0 ? x >= action : x <= -action;
      else if (action === "r") down(R);
      else if (action === "l") down(L);
      else if (action === "stop") {
        up(R);
        up(L);
      } else if (action === "ready") ok = p.ready;
      else if (action === "board") ok = p.bridgeTime >= 0;
      else if (action === "arrived") ok = p.tiles[1].x >= 344;
      else if (action.startsWith("green")) {
        let period = l === 9 ? 3000 : 3900;
        const phase = (t + period - Number(action.at(-1)) * 840) % period;
        ok = phase > period * 0.49 && phase < period * 0.57;
      } else tap(action === "j" ? J : "Key" + action.toUpperCase());
      if (ok) i++;
    }
    requestAnimationFrame(bot);
  }
  requestAnimationFrame(bot);
})();
