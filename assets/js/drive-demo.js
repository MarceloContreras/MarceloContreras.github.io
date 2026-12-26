/*
 * Toy visual odometry in traffic, for a car and then a drone.
 *
 * Both see landmarks: building corners and walls, trees, and points on moving
 * vehicles. The car looks all around. The drone looks down through a camera, so
 * it sees less area but also picks up the texture of the ground.
 *
 * At every step each one aligns what it sees now with what it saw a moment ago
 * to work out how it moved, then chains those motions into a path. It solves for
 * position and heading; roll and pitch are taken as known, as an IMU would give.
 *
 *   naive:  least-squares alignment over every point it sees
 *   robust: RANSAC first, so points that move on their own are thrown out
 *
 * Both run on the same noisy measurements. Neither is given the true path.
 * The 3D view is a small perspective projection drawn on a 2D canvas.
 */
(function () {
  "use strict";
  var root = document.getElementById("drive-demo");
  if (!root) return;

  var canvas = root.querySelector("canvas");
  var ctx = canvas.getContext("2d");
  var slider = root.querySelector("#traffic");
  var playButton = root.querySelector("[data-toggle]");
  var outRobust = root.querySelector('[data-out="robust"]');
  var outNaive = root.querySelector('[data-out="naive"]');

  var W = 100,
    H = 70; // metres
  var DT = 0.1,
    SPEED = 8,
    RANGE = 26,
    NOISE = 0.04,
    INLIER = 0.2;
  var ALTITUDE = 22,
    BLEND = 2.6; // drone height in metres, camera move in seconds
  var COLORS = {
    ground: "#e7eef5",
    road: "#c3cfdc",
    lane: "#f7fafc",
    edge: "#b4c2d1",
    ink: "#1d2530",
    robust: "#6a1b4d",
    naive: "#b3541e",
  };
  var WHITE = { roof: "#ffffff", light: "#dbe4ed", dark: "#c6d2de", edge: "#b4c2d1" };
  var YELLOW = { roof: "#f5b800", light: "#d99f00", dark: "#b98700" };
  var BLACK = { roof: "#1d2530", light: "#3a4554", dark: "#10161d" };

  // Small seeded generator, so every visit starts from the same scene.
  var seed = 7;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function gauss() {
    return Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand());
  }

  // Road centreline: a rounded rectangle, parameterised by distance.
  var road = { x0: 17, y0: 15, x1: 83, y1: 55, r: 11 };
  var LX = road.x1 - road.x0 - 2 * road.r,
    LY = road.y1 - road.y0 - 2 * road.r;
  var ARC = (Math.PI / 2) * road.r;
  var LOOP = 2 * LX + 2 * LY + 4 * ARC;

  function onRoad(s, offset) {
    s = ((s % LOOP) + LOOP) % LOOP;
    var sides = [
      [road.x0 + road.r, road.y0, 0, LX, road.x1 - road.r, road.y0 + road.r],
      [road.x1, road.y0 + road.r, Math.PI / 2, LY, road.x1 - road.r, road.y1 - road.r],
      [road.x1 - road.r, road.y1, Math.PI, LX, road.x0 + road.r, road.y1 - road.r],
      [road.x0, road.y1 - road.r, -Math.PI / 2, LY, road.x0 + road.r, road.y0 + road.r],
    ];
    for (var i = 0; i < 4; i++) {
      var q = sides[i],
        h = q[2];
      if (s < q[3]) {
        return { x: q[0] + Math.cos(h) * s - Math.sin(h) * offset, y: q[1] + Math.sin(h) * s + Math.cos(h) * offset, h: h };
      }
      s -= q[3];
      if (s < ARC) {
        var a = s / road.r;
        return { x: q[4] + Math.sin(h + a) * (road.r - offset), y: q[5] - Math.cos(h + a) * (road.r - offset), h: h + a };
      }
      s -= ARC;
    }
    return onRoad(0, offset);
  }

  // Drone survey: three passes joined by half-circle turns.
  var survey = { x0: 25, x1: 75, y0: 12, r: 11.5 };
  var PASS = survey.x1 - survey.x0,
    TURN = Math.PI * survey.r;

  function onSurvey(s) {
    var leg = Math.min(2, Math.floor(s / (PASS + TURN))),
      d = s - leg * (PASS + TURN);
    var y = survey.y0 + 2 * survey.r * leg,
      east = leg % 2 === 0;
    var z = ALTITUDE + 2.5 * Math.sin(s / 17);
    if (d <= PASS) return { x: east ? survey.x0 + d : survey.x1 - d, y: y, z: z, h: east ? 0 : Math.PI };
    var a = (d - PASS) / survey.r;
    return {
      x: east ? survey.x1 + Math.sin(a) * survey.r : survey.x0 - Math.sin(a) * survey.r,
      y: y + survey.r - Math.cos(a) * survey.r,
      z: z,
      h: east ? a : Math.PI - a,
    };
  }

  // [x, y, width, depth, height]
  var buildings = [
    [28, 26, 15, 9, 7],
    [28, 38, 10, 7, 11],
    [48, 25, 11, 12, 13],
    [64, 27, 9, 8, 8],
    [46, 41, 14, 5, 5],
    [65, 39, 8, 7, 10],
    [3, 4, 8, 12, 6],
    [3, 25, 6, 14, 9],
    [4, 48, 7, 16, 5],
    [22, 2, 16, 5, 7],
    [46, 2, 10, 5, 10],
    [66, 2, 14, 5, 6],
    [90, 6, 7, 13, 8],
    [92, 28, 6, 12, 6],
    [90, 47, 7, 15, 9],
    [20, 63, 12, 5, 4],
    [42, 63, 17, 5, 5],
    [68, 63, 11, 5, 4],
  ];
  var trees = [
    [25, 23],
    [45.5, 30],
    [61.5, 24],
    [75, 32],
    [42, 47],
    [62, 47],
    [25, 33],
    [12, 20],
    [11, 43],
    [41, 6],
    [61, 5],
    [86, 4],
    [88, 24],
    [89, 43],
    [36, 65],
    [63, 65],
    [82, 64],
    [15, 62],
  ];
  var TREE = 3;
  var statics = trees.map(function (p) {
    return [p[0], p[1], TREE];
  });
  buildings.forEach(function (b) {
    var x = b[0],
      y = b[1],
      w = b[2],
      d = b[3],
      z = b[4];
    statics.push([x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]);
    statics.push([x + w / 2, y, z], [x + w, y + d / 2, z], [x + w / 2, y + d, z], [x, y + d / 2, z]);
  });

  // Ground texture (paint, cracks, grass) that only a downward camera picks up:
  // a grid with each point nudged off its spot.
  var texture = [];
  for (var gx = 2; gx < W; gx += 4.5) {
    for (var gy = 2; gy < H; gy += 4.5) {
      texture.push([gx + 1.6 * Math.sin(gx * 12.9 + gy * 78.2), gy + 1.6 * Math.sin(gx * 39.3 + gy * 11.1), 0]);
    }
  }

  // Same-direction traffic keeps pace with the car, which is the hard case:
  // from the inside, it looks like nothing is moving at all.
  var SLOTS = [
    { gap: 9, dir: 1 },
    { gap: -9, dir: 1 },
    { gap: 18, dir: 1 },
    { gap: 40, dir: -1 },
    { gap: -18, dir: 1 },
    { gap: 110, dir: -1 },
    { gap: 27, dir: 1 },
    { gap: 160, dir: -1 },
  ];
  var LANE = 2.1,
    CAR_HEIGHT = 1.6;
  var SHAPE = [
    [2.1, 0.95],
    [2.1, -0.95],
    [-2.1, -0.95],
    [-2.1, 0.95],
    [0, 0],
  ];

  function carPose(time) {
    var p = onRoad(SPEED * time, LANE);
    return { x: p.x, y: p.y, z: 0, h: p.h };
  }
  function vehiclePose(slot, time) {
    if (slot.dir > 0) return onRoad(SPEED * time + slot.gap, LANE);
    var p = onRoad(slot.gap - SPEED * 0.8 * time, -LANE);
    return { x: p.x, y: p.y, h: p.h + Math.PI };
  }
  function traffic(time) {
    return SLOTS.slice(0, Number(slider.value)).map(function (slot) {
      return vehiclePose(slot, time);
    });
  }

  /* ---------- Estimation ---------- */

  // Best motion taking points b onto points a: heading and x, y in closed form,
  // height as the mean difference.
  function align(pairs) {
    var n = pairs.length,
      ax = 0,
      ay = 0,
      bx = 0,
      by = 0,
      z = 0,
      s = 0,
      c = 0,
      i,
      p;
    for (i = 0; i < n; i++) {
      p = pairs[i];
      ax += p.a[0];
      ay += p.a[1];
      bx += p.b[0];
      by += p.b[1];
      z += p.a[2] - p.b[2];
    }
    ax /= n;
    ay /= n;
    bx /= n;
    by /= n;
    for (i = 0; i < n; i++) {
      p = pairs[i];
      var ux = p.b[0] - bx,
        uy = p.b[1] - by,
        vx = p.a[0] - ax,
        vy = p.a[1] - ay;
      c += ux * vx + uy * vy;
      s += ux * vy - uy * vx;
    }
    var h = Math.atan2(s, c),
      ch = Math.cos(h),
      sh = Math.sin(h);
    return { h: h, x: ax - ch * bx + sh * by, y: ay - sh * bx - ch * by, z: z / n };
  }
  function residual(T, p) {
    var c = Math.cos(T.h),
      s = Math.sin(T.h);
    return Math.hypot(c * p.b[0] - s * p.b[1] + T.x - p.a[0], s * p.b[0] + c * p.b[1] + T.y - p.a[1], p.b[2] + T.z - p.a[2]);
  }
  function ransac(pairs) {
    var best = [];
    for (var k = 0; k < 40; k++) {
      var i = Math.floor(rand() * pairs.length),
        j = Math.floor(rand() * pairs.length);
      if (i === j) continue;
      var T = align([pairs[i], pairs[j]]);
      var inliers = pairs.filter(function (p) {
        return residual(T, p) < INLIER;
      });
      if (inliers.length > best.length) best = inliers;
    }
    return best.length > 2 ? best : pairs;
  }
  function compose(P, T) {
    var c = Math.cos(P.h),
      s = Math.sin(P.h);
    return { x: P.x + c * T.x - s * T.y, y: P.y + s * T.x + c * T.y, z: P.z + T.z, h: P.h + T.h };
  }
  function copy(p) {
    return { x: p.x, y: p.y, z: p.z, h: p.h };
  }

  var VIEW = { ahead: 15, side: 11 }; // half-size of the drone's view of the ground at ALTITUDE
  var MODES = {
    car: {
      duration: 15,
      pose: function (track, t) {
        return carPose(track.start + t);
      },
      sees: function (x, y) {
        return x * x + y * y < RANGE * RANGE;
      },
    },
    drone: {
      duration: 20,
      // Mirrored so the survey starts on the car's side of town, heading its way.
      pose: function (track, t) {
        var p = onSurvey(Math.min(t / 20, 1) * (3 * PASS + 2 * TURN)),
          ego = carPose(track.start);
        if (Math.cos(ego.h) < 0) {
          p.x = W - p.x;
          p.h = Math.PI - p.h;
        }
        if (ego.y > H / 2) {
          p.y = H - p.y;
          p.h = -p.h;
        }
        return p;
      },
      sees: function (x, y, below) {
        var k = below / ALTITUDE; // the view narrows towards the camera
        return Math.abs(x) < VIEW.ahead * k && Math.abs(y) < VIEW.side * k;
      },
    },
  };

  // One vehicle's run: where it really is, and where each estimate thinks it is.
  function Track(mode, start) {
    this.mode = mode;
    this.start = start;
    this.t = 0;
    this.truth = MODES[mode].pose(this, 0);
    this.robust = copy(this.truth);
    this.naive = copy(this.truth);
    this.robustPath = [this.robust];
    this.naivePath = [this.naive];
    this.previous = this.observe();
    this.seen = [];
  }
  Track.prototype.observe = function () {
    var me = this.truth,
      c = Math.cos(me.h),
      s = Math.sin(me.h),
      view = {},
      mode = this.mode;
    function look(id, x, y, z) {
      var dx = x - me.x,
        dy = y - me.y,
        ahead = c * dx + s * dy,
        side = -s * dx + c * dy;
      if (!MODES[mode].sees(ahead, side, me.z - z)) return;
      view[id] = {
        local: [ahead + NOISE * gauss(), side + NOISE * gauss(), z - me.z + NOISE * gauss()],
        world: { x: x, y: y, z: z },
      };
    }
    function lookAll(prefix, points) {
      points.forEach(function (p, i) {
        look(prefix + i, p[0], p[1], p[2]);
      });
    }
    lookAll("s", statics);
    var moving = traffic(this.start + this.t);
    if (mode === "drone") {
      lookAll("g", texture);
      moving.push(carPose(this.start + this.t));
    }
    moving.forEach(function (v, i) {
      var vc = Math.cos(v.h),
        vs = Math.sin(v.h);
      lookAll(
        "v" + i + "_",
        SHAPE.map(function (q) {
          return [v.x + vc * q[0] - vs * q[1], v.y + vs * q[0] + vc * q[1], CAR_HEIGHT];
        })
      );
    });
    return view;
  };
  Track.prototype.step = function () {
    this.t += DT;
    this.truth = MODES[this.mode].pose(this, this.t);
    var now = this.observe(),
      previous = this.previous,
      pairs = [];
    Object.keys(now).forEach(function (id) {
      if (previous[id]) pairs.push({ a: previous[id].local, b: now[id].local, world: now[id].world });
    });
    if (pairs.length > 2) {
      var kept = ransac(pairs);
      this.robust = compose(this.robust, align(kept));
      this.naive = compose(this.naive, align(pairs));
      this.seen = kept.map(function (p) {
        return p.world;
      });
    }
    this.robustPath.push(this.robust);
    this.naivePath.push(this.naive);
    this.previous = now;
  };
  function error(track, estimate) {
    return Math.hypot(estimate.x - track.truth.x, estimate.y - track.truth.y, estimate.z - track.truth.z);
  }

  /* ---------- Sequence: car, tilt up, drone, settle back, repeat ---------- */

  var clock = 0,
    active,
    leaving = null,
    tilt = 0; // tilt: 0 is the flat map, 1 is the 3D view

  function advance() {
    clock += DT;
    active.step();
    if (leaving) leaving.step();
    var goal = active.mode === "drone" ? 1 : 0,
      move = DT / BLEND;
    tilt = goal > tilt ? Math.min(goal, tilt + move) : Math.max(goal, tilt - move);
    if (tilt === goal) leaving = null;
    if (active.t >= MODES[active.mode].duration - (active.mode === "drone" ? BLEND : 0)) {
      leaving = active;
      active = new Track(active.mode === "car" ? "drone" : "car", clock);
    }
  }
  function ease(x) {
    return x * x * (3 - 2 * x);
  }

  /* ---------- Drawing ---------- */

  var view = {};
  function aim(b, time) {
    var pitch = 0.92 * b,
      yaw = b * (-0.3 + 0.14 * Math.sin(time * 0.17));
    view = {
      cp: Math.cos(pitch),
      sp: Math.sin(pitch),
      cy: Math.cos(yaw),
      sy: Math.sin(yaw),
      rise: b,
      zoom: 1 - 0.18 * b,
      drop: 3 * b,
      far: 150,
    };
  }
  // World to canvas. Flat on the ground with b = 0, this is the plain 2D map.
  function project(x, y, z) {
    var dx = x - W / 2,
      dy = y - H / 2,
      up = (z || 0) * view.rise;
    var rx = view.cy * dx - view.sy * dy,
      ry = view.sy * dx + view.cy * dy;
    var near = ry * view.sp + up * view.cp;
    var k = (view.zoom * view.far) / (view.far - near);
    return { x: W / 2 + rx * k, y: H / 2 + view.drop + (ry * view.cp - up * view.sp) * k, k: k, near: ry };
  }
  function trace(points, close) {
    ctx.beginPath();
    points.forEach(function (p, i) {
      var q = project(p.x, p.y, p.z);
      if (i) ctx.lineTo(q.x, q.y);
      else ctx.moveTo(q.x, q.y);
    });
    if (close) ctx.closePath();
  }
  function line(points, color, width) {
    trace(points);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.stroke();
  }
  function fill(points, color, edge) {
    trace(points, true);
    ctx.fillStyle = color;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = 0.22;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
  }
  function dot(p, radius, color) {
    var q = project(p.x, p.y, p.z);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(q.x, q.y, radius * q.k, 0, 7);
    ctx.fill();
  }

  // A solid with a flat outline: only the walls facing the camera, then the roof.
  function prism(outline, height, colors) {
    for (var i = 0; i < outline.length; i++) {
      var p = outline[i],
        q = outline[(i + 1) % outline.length];
      var a = project(p.x, p.y, 0),
        b = project(q.x, q.y, 0),
        c = project(q.x, q.y, height);
      if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) <= 0) continue;
      var lit = Math.abs(q.x - p.x) > Math.abs(q.y - p.y);
      fill(
        [
          { x: p.x, y: p.y, z: 0 },
          { x: q.x, y: q.y, z: 0 },
          { x: q.x, y: q.y, z: height },
          { x: p.x, y: p.y, z: height },
        ],
        lit ? colors.light : colors.dark,
        colors.edge
      );
    }
    fill(
      outline.map(function (p) {
        return { x: p.x, y: p.y, z: height };
      }),
      colors.roof,
      colors.edge
    );
  }
  function place(pose, points, z) {
    var c = Math.cos(pose.h),
      s = Math.sin(pose.h);
    return points.map(function (p) {
      return { x: pose.x + c * p[0] - s * p[1], y: pose.y + s * p[0] + c * p[1], z: z };
    });
  }
  var BODY = [
    [-1.8, -1.05],
    [1.7, -1.05],
    [2.1, -0.85],
    [2.25, -0.4],
    [2.25, 0.4],
    [2.1, 0.85],
    [1.7, 1.05],
    [-1.8, 1.05],
    [-2.15, 0.75],
    [-2.15, -0.75],
  ];
  function car(pose, colors) {
    prism(place(pose, BODY, 0), CAR_HEIGHT, colors);
    fill(
      place(
        pose,
        [
          [0.4, -0.75],
          [1.2, -0.75],
          [1.2, 0.75],
          [0.4, 0.75],
        ],
        CAR_HEIGHT
      ),
      "rgba(255,255,255,0.65)"
    );
  }
  function tree(p) {
    if (view.rise > 0.05)
      line(
        [
          { x: p[0], y: p[1], z: 0 },
          { x: p[0], y: p[1], z: TREE },
        ],
        COLORS.edge,
        0.4
      );
    var q = project(p[0], p[1], TREE);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = COLORS.edge;
    ctx.lineWidth = 0.25;
    ctx.beginPath();
    ctx.arc(q.x, q.y, (1 + 0.5 * view.rise) * q.k, 0, 7);
    ctx.fill();
    ctx.stroke();
  }

  function ring(offset) {
    var pts = [];
    for (var s = 0; s < LOOP; s += 1) pts.push(onRoad(s, offset));
    return pts;
  }
  var kerbs = [ring(-4.5), ring(4.5)];
  var dashes = [];
  for (var ds = 0; ds < LOOP - 2; ds += 4) dashes.push([onRoad(ds, 0), onRoad(ds + 1.6, 0)]);

  var circle = [];
  for (var ci = 0; ci < 20; ci++) circle.push([Math.cos((ci * Math.PI) / 10), Math.sin((ci * Math.PI) / 10)]);
  function disc(cx, cy, r) {
    return circle.map(function (p) {
      return [cx + r * p[0], cy + r * p[1]];
    });
  }

  function footprint(pose) {
    var k = pose.z / ALTITUDE,
      a = VIEW.ahead * k,
      b = VIEW.side * k;
    return place(
      pose,
      [
        [-a, -b],
        [a, -b],
        [a, b],
        [-a, b],
      ],
      0
    );
  }
  function drone(pose) {
    var arms = [
      [-2.3, -2.3],
      [2.3, 2.3],
      [-2.3, 2.3],
      [2.3, -2.3],
    ];
    line(place(pose, arms.slice(0, 2), pose.z), COLORS.ink, 0.6);
    line(place(pose, arms.slice(2), pose.z), COLORS.ink, 0.6);
    arms.forEach(function (p) {
      fill(place(pose, disc(p[0], p[1], 1.6), pose.z + 0.5), "rgba(255,255,255,0.85)", COLORS.ink);
    });
    fill(place(pose, disc(0, 0, 1.3), pose.z + 0.3), COLORS.ink);
    line(
      place(
        pose,
        [
          [0, 0],
          [2.2, 0],
        ],
        pose.z + 0.3
      ),
      COLORS.robust,
      0.7
    );
  }

  function between(a, b, f) {
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f };
  }
  // The path so far, with its last segment partly drawn so it moves smoothly.
  function partial(path, f) {
    var n = path.length;
    return n < 2 ? path : path.slice(0, n - 1).concat([between(path[n - 2], path[n - 1], f)]);
  }

  function drawTrack(track, alpha, f) {
    var pose = MODES[track.mode].pose(track, Math.max(0, track.t - DT + f * DT));
    var flying = track.mode === "drone";
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha * (flying ? 0.22 : 0.28);
    track.seen.forEach(function (p) {
      line([pose, p], COLORS.robust, 0.14);
    });
    ctx.globalAlpha = alpha;
    track.seen.forEach(function (p) {
      dot(p, flying ? 0.36 : 0.45, COLORS.robust);
    });
    if (flying) {
      ctx.globalAlpha = alpha * 0.7;
      footprint(pose).forEach(function (corner) {
        line([pose, corner], COLORS.robust, 0.18);
      });
      ctx.globalAlpha = alpha;
    }
    var naive = partial(track.naivePath, f);
    line(naive, COLORS.naive, 0.75);
    line(partial(track.robustPath, f), COLORS.robust, 0.75);
    dot(naive[naive.length - 1], 1.1, COLORS.naive);
    if (flying) drone(pose);
    ctx.globalAlpha = 1;
  }

  // f: how far we are between the last two simulation steps, 0 to 1.
  function draw(f) {
    var time = clock - DT + f * DT,
      goal = active.mode === "drone" ? 1 : 0;
    var b = ease(Math.max(0, Math.min(1, tilt + (tilt === goal ? 0 : ((goal ? 1 : -1) * ((f - 1) * DT)) / BLEND))));
    var k = canvas.width / W;
    aim(b, time);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, 0, W, H);

    fill(kerbs[0], COLORS.road);
    fill(kerbs[1], COLORS.ground);
    dashes.forEach(function (d) {
      line(d, COLORS.lane, 0.3);
    });

    [active, leaving].forEach(function (track) {
      if (!track || track.mode !== "drone") return;
      var pose = MODES.drone.pose(track, Math.max(0, track.t - DT + f * DT));
      ctx.globalAlpha = b;
      fill(footprint(pose), "rgba(106,27,77,0.1)", COLORS.robust);
      fill(place(pose, disc(0, 0, 2.4), 0), "rgba(29,37,48,0.25)");
      ctx.globalAlpha = 1;
    });

    // Far things first, so near ones cover them.
    var things = [];
    function add(x, y, paint) {
      things.push({ near: project(x, y, 0).near, paint: paint });
    }
    buildings.forEach(function (q) {
      var x = q[0],
        y = q[1],
        w = q[2],
        d = q[3];
      add(x + w / 2, y + d / 2, function () {
        prism(
          [
            { x: x, y: y },
            { x: x + w, y: y },
            { x: x + w, y: y + d },
            { x: x, y: y + d },
          ],
          q[4],
          WHITE
        );
      });
    });
    trees.forEach(function (p) {
      add(p[0], p[1], function () {
        tree(p);
      });
    });
    traffic(time).forEach(function (v) {
      add(v.x, v.y, function () {
        car(v, YELLOW);
      });
    });
    var ego = carPose(time);
    add(ego.x, ego.y, function () {
      car(ego, BLACK);
    });
    things
      .sort(function (p, q) {
        return p.near - q.near;
      })
      .forEach(function (o) {
        o.paint();
      });

    [leaving, active].forEach(function (track) {
      if (track) drawTrack(track, track.mode === "drone" ? b : 1 - b, f);
    });
    if (b < 1) {
      ctx.globalAlpha = 1 - b;
      car(ego, BLACK);
      ctx.globalAlpha = 1;
    }

    outRobust.textContent = error(active, active.robust).toFixed(1) + " m";
    outNaive.textContent = error(active, active.naive).toFixed(1) + " m";
  }

  /* ---------- Page wiring ---------- */

  var owed = 0;
  function redraw() {
    draw(owed / DT);
  }
  function resize() {
    var width = canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width);
    canvas.height = Math.round((width * H) / W);
    redraw();
  }

  var playing = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var visible = true,
    last = 0;
  function frame(time) {
    if (!playing || !visible) {
      last = 0;
      return;
    }
    owed += Math.max(0, Math.min(time - last, 200)) / 1000;
    last = time;
    while (owed >= DT) {
      advance();
      owed -= DT;
    }
    redraw();
    requestAnimationFrame(frame);
  }
  function kick() {
    if (playing && visible && !last) {
      last = performance.now();
      requestAnimationFrame(frame);
    }
  }
  function setPlaying(on) {
    playing = on;
    playButton.textContent = on ? root.dataset.pause : root.dataset.play;
    kick();
  }

  playButton.addEventListener("click", function () {
    setPlaying(!playing);
  });
  slider.addEventListener("input", function () {
    slider.setAttribute("aria-valuetext", slider.value + " " + (slider.value === "1" ? root.dataset.vehicle : root.dataset.vehicles));
    // Replay this run with the new traffic, so the difference shows at once.
    var steps = Math.round(active.t / DT);
    active = new Track(active.mode, active.start);
    while (steps-- > 0) active.step();
    redraw();
  });
  new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    kick();
  }).observe(canvas);
  window.addEventListener("resize", resize);

  active = new Track("car", clock);
  while (clock < 9) advance(); // open with some path already drawn
  resize();
  setPlaying(playing);
})();
