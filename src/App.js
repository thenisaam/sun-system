import React, { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  useDraggable,
  useDroppable,
  closestCenter,
} from "@dnd-kit/core";
import "./App.css";
/* =======================
   YILDIZ ÜRETİCİ (Helper)
======================= */
// Rastgele koordinatlarda (x, y) beyaz noktalar (box-shadow) oluşturur
const generateSpaceShadow = (n) => {
  let value = `${Math.floor(Math.random() * 2000)}px ${Math.floor(
    Math.random() * 2000
  )}px #FFF`;
  
  for (let i = 2; i <= n; i++) {
    value += `, ${Math.floor(Math.random() * 2000)}px ${Math.floor(
      Math.random() * 2000
    )}px #FFF`;
  }
  return value;
};

/* =======================
   VERİLER
======================= */
const PLANETS = [
  {
    id: "mercury",
    name: "Merkür",
    orbitId: "orbit-1",
    size: 22,
    info: {
      diameter: "4.879 km",
      composition: "Metalik çekirdek, kaya yüzey",
      distance: "58 milyon km",
      moons: "0 uydu",
    },
  },
  {
    id: "venus",
    name: "Venüs",
    orbitId: "orbit-2",
    size: 30,
    info: {
      diameter: "12.104 km",
      composition: "Kalın CO₂ atmosferi, kaya",
      distance: "108 milyon km",
      moons: "0 uydu",
    },
  },
  {
    id: "earth",
    name: "Dünya",
    orbitId: "orbit-3",
    size: 32,
    info: {
      diameter: "12.742 km",
      composition: "Kaya ve demir çekirdek",
      distance: "150 milyon km",
      moons: "1 uydu",
    },
  },
  {
    id: "mars",
    name: "Mars",
    orbitId: "orbit-4",
    size: 26,
    info: {
      diameter: "6.779 km",
      composition: "Demir oksitli kaya yüzey",
      distance: "228 milyon km",
      moons: "2 uydu",
    },
  },
  {
    id: "jupiter",
    name: "Jüpiter",
    orbitId: "orbit-5",
    size: 50,
    info: {
      diameter: "139.820 km",
      composition: "Gaz devi (H/He)",
      distance: "778 milyon km",
      moons: "79+ uydu",
    },
  },
  {
    id: "saturn",
    name: "Satürn",
    orbitId: "orbit-6",
    size: 44,
    info: {
      diameter: "116.460 km",
      composition: "Gaz devi, buz halkalar",
      distance: "1.4 milyar km",
      moons: "80+ uydu",
    },
  },
  {
    id: "uranus",
    name: "Uranüs",
    orbitId: "orbit-7",
    size: 30,
    info: {
      diameter: "50.724 km",
      composition: "Buz devi (H/He/CH₄)",
      distance: "2.9 milyar km",
      moons: "27 uydu",
    },
  },
  {
    id: "neptune",
    name: "Neptün",
    orbitId: "orbit-8",
    size: 34,
    info: {
      diameter: "49.244 km",
      composition: "Buz devi, metan bulutları",
      distance: "4.5 milyar km",
      moons: "14 uydu",
    },
  },
];

const ORBITS = [
  { id: "orbit-1" },
  { id: "orbit-2" },
  { id: "orbit-3" },
  { id: "orbit-4" },
  { id: "orbit-5" },
  { id: "orbit-6" },
  { id: "orbit-7" },
  { id: "orbit-8" },
];

const LEVELS = {
  1: {
    title: "Level 1",
    description: "Gezegenleri doğru yörüngelere yerleştir.",
  },
  2: {
    title: "Level 2",
    description: "Görevleri sırayla tamamla.",
  },
  3: {
    title: "Level 3",
    description: "Yörüngelerin renklerini çöz ve gezegenleri bul.",
  },
};

const LEVEL_FLOW = [1, 2, 3];

const THEME_OPTIONS = [
  {
    id: "dark",
    title: "Koyu Uzay",
    description: "Klasik yıldızlı gece.",
  },
  {
    id: "kids",
    title: "Renkli Çocuk",
    description: "Parlak ve neşeli renkler.",
  },
  {
    id: "nasa",
    title: "NASA Fotoğrafları",
    description: "Gerçekçi uzay tonları.",
  },
];

const LEVEL_4_TASKS = [
  { planetId: "mars", description: "Mars'ı doğru yörüngeye yerleştir" },
  { planetId: "jupiter", description: "Jüpiter'i seç ve bırak" },
  { planetId: "venus", description: "Venüs'ü doğru yörüngeye yerleştir" },
  { planetId: "saturn", description: "Satürn'ü halkasıyla birlikte bırak" },
  { planetId: "neptune", description: "Neptün'ü doğru yörüngeye taşı" },
];

const LEVEL3_HINTS = [
  { planetId: "mercury", hint: "Güneşe en yakın gezegendir." },
  { planetId: "jupiter", hint: "En büyük gezegendir." },
  { planetId: "earth", hint: "Yaşam bulunan gezegendir." },
  { planetId: "mars", hint: "Kızıl gezegen olarak da adlandırılır." },
];

/* =======================
   TABBAR'DAKİ GEZEGEN
======================= */
function DraggablePlanet({ planet, onPlanetClick }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: planet.id,
    });

  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    width: planet.size,
    height: planet.size,
  };

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`planet-icon ${isDragging ? "planet-dragging" : ""}`}
      style={style}
      onPointerUpCapture={() => {
        if (!isDragging && onPlanetClick) {
          onPlanetClick(planet.id);
        }
      }}
    >
      <img
        src={`/planets/${planet.id}.jpg`}
        alt={planet.name}
        className="planet-image"
      />
    </div>
  );
}

/* =======================
   YÖRÜNGE (DROP ZONE)
======================= */
function Orbit({ orbit, children, color }) {
  const { setNodeRef, isOver } = useDroppable({
    id: orbit.id,
  });

  const style = color
    ? {
        borderColor: color,
        boxShadow: isOver ? `0 0 12px ${color}` : undefined,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      className={`orbit ${orbit.id} ${isOver ? "orbit-active" : ""}`}
      style={style}
    >
      {children}
    </div>
  );
}

/* =======================
   ANA BİLEŞEN
======================= */
function App() {
  // planetId -> orbitId
  const [placements, setPlacements] = useState({});
  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [levelNotice, setLevelNotice] = useState("");
  const [gameCompleted, setGameCompleted] = useState(false);
  const [selectedPlanetId, setSelectedPlanetId] = useState(null);
  const [isDraggingPlanet, setIsDraggingPlanet] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("space-builder-theme") || "dark";
    }
    return "dark";
  });
  const [level3HintIndex, setLevel3HintIndex] = useState(null);
  const starLayers = useMemo(
    () => ({
      small: generateSpaceShadow(700),
      medium: generateSpaceShadow(350),
      large: generateSpaceShadow(120),
    }),
    []
  );
  const orbitColors = useMemo(() => {
    const colors = {};
    ORBITS.forEach((orbit) => {
      const hue = Math.floor(Math.random() * 360);
      colors[orbit.id] = `hsla(${hue}, 70%, 60%, 0.9)`;
    });
    return colors;
  }, []);
  const currentLevelData = LEVELS[currentLevel] || LEVELS[1];

  const selectedPlanet =
    PLANETS.find((planet) => planet.id === selectedPlanetId) || null;
  const appClassName = `app theme-${theme}`;

  const handlePlanetClick = (planetId) => {
    if (isDraggingPlanet) return;
    setSelectedPlanetId(planetId);
  };

  const closeInfoCard = () => {
    setSelectedPlanetId(null);
  };

  const getNextLevel = (level) => {
    const idx = LEVEL_FLOW.indexOf(level);
    if (idx === -1 || idx === LEVEL_FLOW.length - 1) return null;
    return LEVEL_FLOW[idx + 1];
  };

  const goToLevel = (level) => {
    if (!LEVELS[level]) return;
    setPlacements({});
    setCurrentTaskIndex(0);
    setCurrentLevel(level);
    setLevelNotice(`${LEVELS[level].title}: ${LEVELS[level].description}`);
    setGameCompleted(false);
    setLevel3HintIndex(level === 3 ? 0 : null);
  };

  const handleStartGame = () => {
    setScore(0);
    setPlacements({});
    setCurrentTaskIndex(0);
    setGameCompleted(false);
    setSelectedPlanetId(null);
    setLevel3HintIndex(null);
    setGameStarted(true);
    goToLevel(1);
  };

  const handleRestartGame = () => {
    setScore(0);
    setPlacements({});
    setCurrentTaskIndex(0);
    setSelectedPlanetId(null);
    setGameCompleted(false);
    goToLevel(1);
  };

  const handleDragMove = () => {
    if (!isDraggingPlanet) {
      setIsDraggingPlanet(true);
    }
    setSelectedPlanetId(null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setTimeout(() => setIsDraggingPlanet(false), 0);

    // Hiçbir yörüngeye bırakılmadı
    if (!over) return;

    const planetId = active.id;
    const orbitId = over.id;

    const planet = PLANETS.find((p) => p.id === planetId);
    if (!planet) return;

    if (currentLevel === 2) {
      const currentTask = LEVEL_4_TASKS[currentTaskIndex];
      if (currentTask && currentTask.planetId !== planetId) {
        setLevelNotice(`Önce ${currentTask.description}`);
        return;
      }
    } else if (currentLevel === 3) {
      const currentHint =
        typeof level3HintIndex === "number"
          ? LEVEL3_HINTS[level3HintIndex]
          : null;
      if (currentHint && currentHint.planetId !== planetId) {
        setLevelNotice("Bu ipucuna göre doğru gezegeni bul!");
        return;
      }
    }

    // Doğru yörünge ise yerleştir
    if (planet.orbitId === orbitId) {
      const alreadyPlaced = placements[planetId];
      setScore((prev) => (alreadyPlaced ? prev : prev + 10));
      setPlacements((prev) => ({
        ...prev,
        [planetId]: orbitId,
      }));
      if (currentLevel === 2) {
        const currentTask = LEVEL_4_TASKS[currentTaskIndex];
        if (currentTask && currentTask.planetId === planetId) {
          setCurrentTaskIndex((prev) => prev + 1);
        }
      } else if (currentLevel === 3) {
        const currentHint =
          typeof level3HintIndex === "number"
            ? LEVEL3_HINTS[level3HintIndex]
            : null;
        if (currentHint && currentHint.planetId === planetId) {
          setLevel3HintIndex((prev) => {
            const nextIndex =
              typeof prev === "number" ? prev + 1 : LEVEL3_HINTS.length;
            if (nextIndex >= LEVEL3_HINTS.length) {
              if (!gameCompleted) {
                setGameCompleted(true);
                setLevelNotice("Oyunu tamamladınız, tebrikler!");
              }
              return null;
            }
            return nextIndex;
          });
        }
      }
    } else {
      // Yanlışsa tabbara geri dön
      setPlacements((prev) => {
        const copy = { ...prev };
        delete copy[planetId];
        return copy;
      });
    }
  };

  const handleDragCancel = () => {
    setSelectedPlanetId(null);
    setTimeout(() => setIsDraggingPlanet(false), 0);
  };

  const handleThemeSelect = (themeId) => {
    setTheme(themeId);
  };

  useEffect(() => {
    if (typeof window !== "undefined" && theme) {
      localStorage.setItem("space-builder-theme", theme);
    }
  }, [theme]);

  const isPlaced = (planetId) => placements[planetId];
  useEffect(() => {
    if (!gameStarted) return;
    if (currentLevel === 1) {
      const allPlaced = PLANETS.every((p) => placements[p.id]);
      if (allPlaced) {
        const nextLevel = getNextLevel(currentLevel);
        if (nextLevel) {
          goToLevel(nextLevel);
        }
      }
    } else if (currentLevel === 2) {
      if (currentTaskIndex >= LEVEL_4_TASKS.length) {
        const nextLevel = getNextLevel(currentLevel);
        if (nextLevel) {
          goToLevel(nextLevel);
        } else if (!gameCompleted) {
          setGameCompleted(true);
          setLevelNotice("Tüm seviyeleri tamamladın!");
        }
      }
    }
  }, [placements, currentLevel, gameStarted, currentTaskIndex, gameCompleted]);

  useEffect(() => {
    if (!levelNotice) return;
    const timer = setTimeout(() => setLevelNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [levelNotice]);

  return (
    <div className={appClassName}>
      <div className="star-background">
        <div className="space-nebula space-nebula-left"></div>
        <div className="space-nebula space-nebula-right"></div>
        <div
          className="star-layer stars-small"
          style={{ boxShadow: starLayers.small }}
        ></div>
        <div
          className="star-layer stars-medium"
          style={{ boxShadow: starLayers.medium }}
        ></div>
        <div
          className="star-layer stars-large"
          style={{ boxShadow: starLayers.large }}
        ></div>
      </div>
      {!gameStarted && (
        <div className="intro-screen">
          <div className="intro-card">
            <h1 className="intro-title">Güneş Sistemini Kur</h1>
            <p className="intro-text">
              Yıldızlarla dolu uzayda gezegenleri doğru yörüngelerine yerleştir.
            </p>
            <div className="theme-selector">
              <p className="theme-selector-title">Temanı seç</p>
              <div className="theme-options">
                {THEME_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`theme-option ${
                      theme === option.id ? "selected" : ""
                    }`}
                    onClick={() => handleThemeSelect(option.id)}
                  >
                    <span
                      className={`theme-preview preview-${option.id}`}
                      aria-hidden="true"
                    ></span>
                    <span className="theme-labels">
                      <strong>{option.title}</strong>
                      <small>{option.description}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              className="intro-button"
              onClick={handleStartGame}
            >
              Oyuna Başla
            </button>
          </div>
        </div>
      )}

      {levelNotice && <div className="level-toast">{levelNotice}</div>}

      {gameStarted && (
        <>
          <div className="level-indicator">
            <span>{currentLevelData.title}</span>
            <p>{currentLevelData.description}</p>
          </div>

          <div className="score-board">
            <span>Puan</span>
            <strong>{score}</strong>
          </div>

          {currentLevel === 3 && level3HintIndex !== null && (
            <div className="hint-panel">
              <p className="hint-title">
                İpucu {level3HintIndex + 1}/{LEVEL3_HINTS.length}
              </p>
              <div className="hint-card">
                {LEVEL3_HINTS[level3HintIndex]?.hint}
              </div>
            </div>
          )}

          {currentLevel === 2 && (
            <div className="mission-panel">
              <div className="mission-title">Görevler</div>
              <ul>
                {LEVEL_4_TASKS.map((task, index) => {
                  const status =
                    index < currentTaskIndex
                      ? "done"
                      : index === currentTaskIndex
                      ? "active"
                      : "";
                  return (
                    <li key={task.planetId} className={status}>
                      {task.description}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {gameCompleted && (
            <div className="completion-banner">
              Oyunu tamamladınız, tebrikler! 🎉
              <button
                type="button"
                className="play-again-button"
                onClick={handleRestartGame}
              >
                Oyunu tekrar oyna
              </button>
            </div>
          )}

          <div className="title">Güneş Sistemi Oluşturucu</div>

          <DndContext
            collisionDetection={closestCenter}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          >
            <div className="system">
              {/* Güneş */}
              <div className="sun">
                <img
                  src="/planets/sun.jpg"
                  alt="Güneş"
                  className="sun-image"
                />
              </div>

              {/* Yörüngeler + yerleştirilmiş gezegenler */}
              {ORBITS.map((orbit) => {
                const orbitPlanets = PLANETS.filter(
                  (p) => placements[p.id] === orbit.id
                );

                return (
                  <Orbit
                    key={orbit.id}
                    orbit={orbit}
                    color={currentLevel === 3 ? orbitColors[orbit.id] : undefined}
                  >
                    {orbitPlanets.map((planet, index) => (
                      <div
                        key={planet.id}
                        className={`orbit-planet orbit-planet-${planet.id}`}
                        style={{
                          "--planet-size": `${planet.size}px`,
                          "--orbit-delay": `${index * -2}s`,
                        }}
                        onClick={() => handlePlanetClick(planet.id)}
                      >
                        <img
                          src={`/planets/${planet.id}.jpg`}
                          alt={planet.name}
                          className="planet-image"
                        />
                      </div>
                    ))}
                  </Orbit>
                );
              })}
            </div>

            {/* Alt tabbar: henüz yerleştirilmemiş gezegenler */}
            <div className="planet-tabbar">
              {PLANETS.filter((p) => !isPlaced(p.id)).map((planet) => (
                <div key={planet.id} className="tabbar-item">
                  <DraggablePlanet
                    planet={planet}
                    onPlanetClick={handlePlanetClick}
                  />
                  <span className="tabbar-label">{planet.name}</span>
                </div>
              ))}
            </div>
          </DndContext>
        </>
      )}

      {selectedPlanet && (
        <div className="planet-info-card">
          <button
            type="button"
            className="info-close-button"
            onClick={closeInfoCard}
            aria-label="Bilgi kartını kapat"
          >
            ×
          </button>
          <div className="planet-info-header">
            <h3>{selectedPlanet.name}</h3>
            <p>{selectedPlanet.info?.composition ?? ""}</p>
          </div>
          <div className="planet-info-body">
            <div className="info-row">
              <span>Çapı</span>
              <strong>{selectedPlanet.info?.diameter ?? "-"}</strong>
            </div>
            <div className="info-row">
              <span>Güneşe uzaklık</span>
              <strong>{selectedPlanet.info?.distance ?? "-"}</strong>
            </div>
            <div className="info-row">
              <span>Uydu sayısı</span>
              <strong>{selectedPlanet.info?.moons ?? "-"}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
