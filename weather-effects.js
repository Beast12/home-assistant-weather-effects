const weatherEntity = "weather.forecast_home";
const toggleEntity = "input_boolean.weather_effects";

const effects = new Map([
  ["sunny", "sun"],
  ["clear-night", "stars"],
  ["partlycloudy", "partly-cloudy"],
  ["cloudy", "clouds"],
  ["fog", "fog"],
  ["rainy", "rain"],
  ["pouring", "downpour"],
  ["lightning", "storm"],
  ["lightning-rainy", "storm-rain"],
  ["snowy", "snow"],
  ["snowy-rainy", "sleet"],
  ["hail", "hail"],
  ["windy", "wind"],
  ["windy-variant", "wind-clouds"],
]);

const layers = {
  sun: ["sun"],
  stars: ["stars"],
  "partly-cloudy": ["sun", "clouds"],
  "partly-cloudy-night": ["stars", "clouds"],
  clouds: ["clouds", "clouds distant"],
  fog: ["fog", "fog distant"],
  rain: ["rain-haze"],
  downpour: ["storm", "rain-haze"],
  storm: ["storm"],
  "storm-rain": ["storm", "rain-haze"],
  "wind-clouds": ["clouds"],
};

const particles = {
  rain: { rain: 52 },
  downpour: { rain: 94 },
  "storm-rain": { rain: 78 },
  snow: { snow: 32 },
  sleet: { rain: 22, snow: 16 },
  hail: { hail: 28 },
  wind: { wind: 18 },
  "wind-clouds": { wind: 18 },
};

// Size and travel time vary together so closer particles look bigger and faster.
const particleRanges = {
  rain: { size: [10, 36], duration: [1.5, 0.65] },
  snow: { size: [2, 7], duration: [15, 7] },
  hail: { size: [2, 5], duration: [1.65, 0.8] },
  wind: { size: [32, 115], duration: [3.3, 1.2] },
};

const speedToKmh = { "km/h": 1, mph: 1.609344, "m/s": 3.6, kn: 1.852, "ft/s": 1.09728 };

const styles = `
  :host {
    position: fixed;
    inset: 0;
    z-index: 1000;
    overflow: hidden;
    pointer-events: none;
  }
  @media (prefers-reduced-motion: reduce) {
    :host { display: none; }
  }
  .layer { position: absolute; inset: 0; }
  .sun {
    background: radial-gradient(ellipse at 96% 0%, #fff4bd49, #ffc76524 23%, transparent 58%);
  }
  .stars {
    background:
      radial-gradient(circle at 74% 8%, #dce8ff99 0 1px, transparent 2px),
      radial-gradient(circle at 90% 15%, #dce8ff88 0 1px, transparent 2px),
      radial-gradient(circle at 55% 9%, #dce8ff77 0 1px, transparent 2px),
      radial-gradient(circle at 84% 24%, #dce8ff88 0 1px, transparent 2px),
      radial-gradient(ellipse at 88% 0%, #5976aa32, transparent 43%);
  }
  .clouds, .storm, .fog {
    inset: -14%;
    background: radial-gradient(ellipse 32% 21% at 20% 19%, #a7b3c453, transparent 98%),
      radial-gradient(ellipse 37% 18% at 53% 10%, #bac5d34a, transparent 98%),
      radial-gradient(ellipse 27% 21% at 84% 20%, #8e9eb23d, transparent 98%);
    animation: drift 28s ease-in-out infinite alternate;
  }
  .distant {
    opacity: 0.55;
    animation: distant-drift 43s ease-in-out -17s infinite alternate;
  }
  .storm {
    background: radial-gradient(ellipse at 80% 0%, #38496775, transparent 54%),
      radial-gradient(ellipse at 20% 0%, #53607869, transparent 47%);
  }
  .rain-haze {
    background: linear-gradient(180deg, #6c849923, transparent 45%, #7d98af1a);
  }
  .fog {
    background: radial-gradient(ellipse 66% 16% at 15% 72%, #d9e3ea63, transparent 99%),
      radial-gradient(ellipse 63% 14% at 87% 90%, #cbd9e775, transparent 99%),
      radial-gradient(ellipse 60% 10% at 49% 62%, #d8e5ee3d, transparent 98%);
  }
  .particle {
    position: absolute;
    top: -44px;
    left: var(--start);
    opacity: var(--opacity);
    animation: fall var(--duration) linear var(--delay) infinite;
  }
  .rain {
    width: var(--width);
    height: var(--size);
  }
  .rain::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 100%;
    background: linear-gradient(transparent, #83adda 67%, #c6e4ff);
    rotate: var(--rain-angle);
  }
  .snow, .hail {
    width: var(--size);
    height: var(--size);
    border-radius: 50%;
  }
  .snow {
    background: radial-gradient(circle, #f8fbff 24%, #dbecff 47%, #c1d9fa66 70%, transparent 75%);
    animation-name: fall, sway;
    animation-duration: var(--duration), var(--sway-time);
    animation-timing-function: linear, ease-in-out;
    animation-direction: normal, alternate;
  }
  .hail {
    background: radial-gradient(circle at 30% 26%, #f5fbff, #90bbdc 72%, #678caf);
  }
  .wind {
    left: -120px;
    top: var(--start);
    width: var(--size);
    height: var(--width);
    border-radius: 50%;
    background: linear-gradient(90deg, transparent 10%, #9fb6c9 80%, transparent);
    animation-name: gust;
  }
  @keyframes fall {
    to { transform: translate(calc(var(--lean) * 1dvh), calc(100dvh + 85px)); }
  }
  @keyframes sway {
    from { translate: calc(-1 * var(--sway)) 0; }
    to { translate: var(--sway) 0; }
  }
  @keyframes gust {
    0% { opacity: 0; }
    16%, 76% { opacity: var(--opacity); }
    100% { opacity: 0; transform: translate(calc(100vw + 125px), var(--sway)); }
  }
  @keyframes drift {
    to { transform: translate(10%, 1%); }
  }
  @keyframes distant-drift {
    from { transform: translate(9%, 5%); }
    to { transform: translate(-8%, -2%); }
  }
`;

function makeParticle(kind) {
  const particle = document.createElement("span");
  particle.className = `particle ${kind}`;
  const { size, duration: time } = particleRanges[kind];
  const depth = Math.random();
  const duration = time[0] + depth * (time[1] - time[0]);
  const start = kind === "wind" ? Math.random() * 100 : Math.random() * 140 - 37;
  particle.style.setProperty("--start", `${start}%`);
  particle.style.setProperty("--duration", `${duration}s`);
  particle.style.setProperty("--delay", `${-Math.random() * duration}s`);
  particle.style.setProperty("--size", `${size[0] + depth * (size[1] - size[0])}px`);
  particle.style.setProperty("--width", `${0.75 + depth * 1.25}px`);
  particle.style.setProperty("--opacity", 0.35 + depth * 0.5);
  particle.style.setProperty("--sway", `${8 + Math.random() * 25}px`);
  particle.style.setProperty("--sway-time", `${1.5 + Math.random() * 2.5}s`);
  return particle;
}

if (!document.getElementById("ha-weather-effects")) {
  const overlay = document.createElement("div");
  overlay.id = "ha-weather-effects";
  overlay.setAttribute("aria-hidden", "true");
  const shadow = overlay.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = styles;
  const scene = document.createElement("div");
  shadow.append(style, scene);
  document.documentElement.append(overlay);

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let currentEffect;
  let currentLean;
  let timer;

  function updateWeather() {
    const app = document.querySelector("home-assistant");
    const states = app?.hass?.connection?.connected ? app.hass.states : undefined;
    const enabled = states?.[toggleEntity]?.state === "on";
    const weather = states?.[weatherEntity];
    let effect = enabled && !reducedMotion.matches && !document.hidden
      ? effects.get(weather?.state)
      : undefined;
    if (effect === "partly-cloudy" && states?.["sun.sun"]?.state === "below_horizon") {
      effect = "partly-cloudy-night";
    }

    if (effect) {
      const { wind_speed: speed, wind_speed_unit: unit } = weather.attributes ?? {};
      const kmh = unit && Object.hasOwn(speedToKmh, unit) ? speed * speedToKmh[unit] : NaN;
      const lean = Number.isFinite(kmh) && speed != null ? Math.min(34, Math.max(0, kmh * 0.65)) : 8;
      if (lean !== currentLean) {
        scene.style.setProperty("--lean", lean);
        scene.style.setProperty("--rain-angle", `${-Math.atan(lean / 100) * 180 / Math.PI}deg`);
        currentLean = lean;
      }
    }
    if (effect === currentEffect) return;
    currentEffect = effect;
    scene.replaceChildren();
    if (!effect) return;

    for (const kind of layers[effect] ?? []) {
      const layer = document.createElement("div");
      layer.className = `layer ${kind}`;
      scene.append(layer);
    }

    const density = innerWidth < 600 ? 0.55 : 1;
    for (const [kind, count] of Object.entries(particles[effect] ?? {})) {
      for (let i = 0; i < Math.round(count * density); i++) {
        scene.append(makeParticle(kind));
      }
    }
  }

  function updatePolling() {
    clearInterval(timer);
    updateWeather();
    if (!document.hidden && !reducedMotion.matches) {
      timer = setInterval(updateWeather, 2000);
    }
  }

  reducedMotion.addEventListener("change", updatePolling);
  document.addEventListener("visibilitychange", updatePolling);
  updatePolling();
}
