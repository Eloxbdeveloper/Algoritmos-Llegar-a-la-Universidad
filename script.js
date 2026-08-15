const codeLines = [
    [1, '<span class="kw">function</span> <span class="fn">rutina</span>() {'],
    [2, '  <span class="kw">let</span> <span class="var">hora</span> = <span class="var">"05:05"</span>;'],
    [3, '  <span class="kw">if</span> (<span class="var">alarmaSuena</span>) {'],
    [4, '    <span class="fn">despertar</span>();'],
    [5, '  } <span class="kw">else</span> {'],
    [6, '    <span class="fn">despertarTarde</span>();'],
    [7, '  }'],
    [8, '  <span class="fn">desayunar</span>();'],
    [9, '  <span class="fn">banarse</span>();'],
    [10, '  <span class="fn">vestirse</span>();'],
    [11, '  <span class="fn">empacar</span>();'],
    [12, '  <span class="kw">if</span> (<span class="var">mochilaCompleta</span>) {'],
    [13, '    <span class="fn">salir</span>();'],
    [14, '  } <span class="kw">else</span> {'],
    [15, '    <span class="fn">mostrarError</span>();'],
    [16, '  }'],
    [17, '  <span class="fn">bajarAscensor</span>();'],
    [18, '  <span class="kw">if</span> (<span class="var">llueve</span> && !<span class="var">llevaParaguas</span>) {'],
    [19, '    <span class="fn">regresarPorParaguas</span>();'],
    [20, '  }'],
    [21, '  <span class="fn">esperarBus</span>();'],
    [22, '  <span class="kw">if</span> (<span class="var">busLlegaRapido</span>) {'],
    [23, '    <span class="fn">llegar</span>(<span class="var">"05:55"</span>);'],
    [24, '  } <span class="kw">else</span> {'],
    [25, '    <span class="fn">llegar</span>(<span class="var">"06:05"</span>);'],
    [26, '  }'],
    [27, '}']
];

// Para la consola de logs:
const logsContainer = document.getElementById('logs');
logsContainer.scrollTop = logsContainer.scrollHeight;

// Para el contenedor de código (si tu clase se llama .code o similar):
const codeContainer = document.querySelector('.code');
codeContainer.scrollTop = codeContainer.scrollHeight;

const steps = [
    {
        title: "Despertar",
        art: "⏰",
        line: 3
    },
    {
        title: "Desayuno",
        art: "☕",
        line: 8
    },
    {
        title: "Baño",
        art: "🚿",
        line: 9
    },
    {
        title: "Vestirse",
        art: "👕",
        line: 10
    },
    {
        title: "Empacar mochila",
        art: "🎒",
        line: 11
    },
    {
        title: "Salir de casa",
        art: "🚪",
        line: 13
    },
    {
        title: "Camino a la salida",
        art: "⬇️",
        line: 17
    },
    {
        title: "Verificar clima",
        art: "🌤️",
        line: 18
    },
    {
        title: "Esperar el bus",
        art: "🚌",
        line: 21
    },
    {
        title: "Llegar a la universidad",
        art: "🏫",
        line: 23
    }
];

const $ = id => document.getElementById(id);

let index = 0;
let minutes = 305; // 05:05 AM en minutos

let decisions = 0;
let actions = 0;

let alarmSnoozes = 0;
let packed = [];

let weather = null;
let busFast = null;

let late = false;
let alarmSounded = null;

const requiredItems = [
    "Llaves",
    "Tarjeta SIT",
    "Dinero",
    "Cuaderno",
    "Lapiceros"
];

const optionalItems = [
    "Computador",
    "Cargador",
    "Audífonos",
    "Botella de agua",
    "Paraguas",
    "Snack",
    "Carné"
];

const allItems = [
    ["🔑", "Llaves", true],
    ["💳", "Tarjeta SIT", true],
    ["💵", "Dinero", true],
    ["📓", "Cuaderno", true],
    ["🖊️", "Lapiceros", true],

    ["💻", "Computador", false],
    ["🔌", "Cargador", false],
    ["🎧", "Audífonos", false],
    ["💧", "Botella de agua", false],
    ["☂️", "Paraguas", false],
    ["🍪", "Snack", false],
    ["🎫", "Carné", false]
];

function renderCode() {
    $("code").innerHTML = codeLines.map(([n, s]) => `
        <div class="line" data-line="${n}">
            <span class="lineNum">${String(n).padStart(2, "0")}</span>
            <span class="source">${s}</span>
        </div>
    `).join("");
}

function highlight(n) {
    document.querySelectorAll(".line").forEach(x => {
        x.classList.toggle("active", +x.dataset.line === n);
    });

    $("line").textContent = `Línea ${n}`;
}

function log(text, type = "") {
    const element = document.createElement("div");

    element.className = `log ${type}`;
    element.textContent = "> " + text;

    $("logs").appendChild(element);
    $("logs").scrollTop = $("logs").scrollHeight;
}

function clockString() {
    const h = Math.floor(minutes / 60) % 24;
    const m = minutes % 60;
    const period = h >= 12 ? "PM" : "AM";
    const displayH = h % 12 === 0 ? 12 : h % 12;

    return `${String(displayH).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
}

function advanceMinutes(amount) {
    minutes += amount;

    if (minutes >= 360) { // 06:00 AM
        late = true;
    }
}

function setScene(scene) {
    $("time").textContent = clockString();
    $("art").textContent = scene.art;
    $("title").textContent = scene.title;

    $("desc").textContent =
        scene.desc || "Procesando la siguiente instrucción...";

    $("state").textContent =
        scene.input ? "WAITING INPUT" : "EXECUTING";

    highlight(scene.line);

    $("step").textContent =
        `${Math.min(index + 1, steps.length)}/${steps.length}`;

    const percentage =
        Math.round((index / steps.length) * 100);

    $("bar").style.width = `${percentage}%`;
    $("percent").textContent = `${percentage}%`;
}

function button(text, sub, fn, icon = "") {
    const b = document.createElement("button");

    b.className = "action";

    b.innerHTML = `
        <b>${icon} ${text}</b>
        <small>${sub}</small>
    `;

    b.onclick = fn;

    return b;
}

function start() {
    $("startScreen").classList.add("hidden");
    $("finish").classList.add("hidden");
    $("game").classList.remove("hidden");

    index = 0;
    minutes = 305;

    decisions = 0;
    actions = 0;

    alarmSnoozes = 0;
    packed = [];

    weather = null;
    busFast = null;

    late = false;
    alarmSounded = null;

    $("logs").innerHTML = "";

    $("status").textContent = "RUNNING";
    $("badge").textContent = "RUNNING";

    renderCode();

    log("rutina.js iniciado", "ok");
    log("hora = 05:05", "ok");

    showStep(0);
}

function showStep(i) {
    index = i;

    const scene = steps[i];

    setScene(scene);

    $("interaction").innerHTML = "";

    if (i === 0) {
        alarmUI();
    } else if (i === 1) {
        breakfastUI();
    } else if (i === 2) {
        showerUI();
    } else if (i === 3) {
        clothesUI();
    } else if (i === 4) {
        backpackUI();
    } else if (i === 5) {
        exitUI();
    } else if (i === 6) {
        elevatorUI();
    } else if (i === 7) {
        weatherUI();
    } else if (i === 8) {
        busUI();
    } else if (i === 9) {
        finish();
    }
}

function next() {
    actions++;

    log(
        `Ejecutando ${steps[index].title.toLowerCase()}()`,
        "ok"
    );

    if (index < steps.length - 1) {
        index++;
        showStep(index);
    } else {
        finish();
    }
}

/* =========================
   ALARMA
========================= */

function alarmUI() {
    $("desc").textContent =
        "Son las 05:05 AM. ¿La alarma cumplió su función?";

    const box = document.createElement("div");

    box.className = "actions";

    box.append(
        button(
            "Sí, sonó",
            "Te levantas inmediatamente",
            () => {
                alarmSounded = true;

                decisions++;
                actions++;

                log("alarmaSuena = true", "ok");
                log("despertar()", "ok");

                next();
            },
            "🔔"
        )
    );

    box.append(
        button(
            "No sonó",
            "Te despiertas más tarde (+15 min)",
            () => {
                alarmSounded = false;

                decisions++;
                actions++;

                advanceMinutes(15);

                log("alarmaSuena = false", "warn");
                log("despertarTarde()", "warn");
                log(`hora = ${clockString()}`, "warn");

                next();
            },
            "😴"
        )
    );

    $("interaction").append(box);
}

/* =========================
   DESAYUNO
========================= */

function breakfastUI() {
    $("desc").textContent =
        alarmSounded
            ? "La alarma sonó. Puedes preparar el desayuno con calma."
            : "La alarma no sonó. Vas tarde y necesitas un desayuno rápido.";

    const box = document.createElement("div");

    box.className = "actions";

    box.append(
        button(
            "Pan + café",
            "Desayuno rápido · 10 minutos",
            () => {
                decisions++;
                actions++;

                advanceMinutes(10);

                log("desayuno = pan + café (+10m)", "ok");

                next();
            },
            "☕"
        )
    );

    box.append(
        button(
            "Desayuno completo",
            "Toma más tiempo · 20 minutos",
            () => {
                decisions++;
                actions++;

                advanceMinutes(20);

                log("desayuno completo() (+20m)", "ok");

                next();
            },
            "🍳"
        )
    );

    if (alarmSounded) {
        box.append(
            button(
                "No desayunar",
                "Sales directamente · 0 minutos",
                () => {
                    decisions++;
                    actions++;

                    log("desayuno = false", "warn");

                    next();
                },
                "❌"
            )
        );
    }

    $("interaction").append(box);
}

/* =========================
   BAÑO
========================= */

function showerUI() {
    $("desc").textContent =
        "Es momento de bañarte. Completa la actividad para continuar.";

    const box = document.createElement("div");

    box.className = "actions";

    box.append(
        button(
            "Entrar a la ducha",
            "Baño normal · 10 minutos",
            () => {
                actions++;

                advanceMinutes(10);

                log("banarse() (+10m)", "ok");

                next();
            },
            "🚿"
        )
    );

    $("interaction").append(box);
}

/* =========================
   VESTIRSE
========================= */

function clothesUI() {
    $("desc").textContent =
        "Selecciona las prendas necesarias para salir.";

    const clothes = [
        ["👕", "Camiseta"],
        ["👖", "Pantalón"],
        ["🧦", "Medias"],
        ["👟", "Zapatos"]
    ];

    const selected = [];

    const container = document.createElement("div");

    container.className = "inventory";

    container.innerHTML = `
        <h4>CHECKLIST DE VESTUARIO</h4>
    `;

    clothes.forEach(([icon, name]) => {
        const label = document.createElement("label");

        label.style.display = "flex";
        label.style.alignItems = "center";
        label.style.gap = "8px";
        label.style.padding = "8px";
        label.style.cursor = "pointer";

        label.innerHTML = `
            <input type="checkbox">
            <span>${icon} ${name}</span>
        `;

        const checkbox = label.querySelector("input");

        checkbox.onchange = () => {
            if (checkbox.checked) {
                selected.push(name);
            } else {
                const position = selected.indexOf(name);

                if (position !== -1) {
                    selected.splice(position, 1);
                }
            }

            if (selected.length === clothes.length) {
                continueButton.disabled = false;
                continueButton.style.opacity = "1";
            } else {
                continueButton.disabled = true;
                continueButton.style.opacity = ".45";
            }
        };

        container.appendChild(label);
    });

    const continueButton = button(
        "Terminar de vestirse",
        "Toma 5 minutos",
        () => {
            actions++;

            advanceMinutes(5);

            log("vestirse() (+5m)", "ok");

            next();
        },
        "👕"
    );

    continueButton.disabled = true;
    continueButton.style.opacity = ".45";

    $("interaction").append(container);
    $("interaction").append(continueButton);
}

/* =========================
   MOCHILA
========================= */

function backpackUI() {
    $("desc").textContent =
        "Prepara tu mochila. Puedes arrastrar los objetos o marcarlos con los checkbox.";

    const area = document.createElement("div");

    area.className = "packArea";

    const inventory = document.createElement("div");

    inventory.className = "inventory";

    inventory.innerHTML = `
        <h4>OBJETOS DISPONIBLES</h4>
        <div class="items"></div>
    `;

    const bag = document.createElement("div");

    bag.className = "backpack";

    bag.innerHTML = `
        <h4>🎒 MOCHILA</h4>
        <div class="packed"></div>
        <div class="dropHint">Arrastra objetos aquí</div>
    `;

    area.append(inventory, bag);

    $("interaction").append(area);

    const itemsContainer =
        inventory.querySelector(".items");

    allItems.forEach(([icon, name, required]) => {
        const wrapper = document.createElement("div");

        wrapper.className = "item";

        wrapper.draggable = true;

        wrapper.dataset.name = name;

        wrapper.innerHTML = `
            ${icon}
            <small>${name}</small>
            ${required ? `<small style="color:var(--yellow)">OBLIGATORIO</small>` : ""}
        `;

        wrapper.addEventListener("dragstart", event => {
            event.dataTransfer.setData(
                "name",
                name
            );
        });

        wrapper.onclick = () => {
            packItem(name, wrapper);
        };

        itemsContainer.appendChild(wrapper);
    });

    bag.addEventListener("dragover", event => {
        event.preventDefault();

        bag.classList.add("over");
    });

    bag.addEventListener("dragleave", () => {
        bag.classList.remove("over");
    });

    bag.addEventListener("drop", event => {
        event.preventDefault();

        bag.classList.remove("over");

        const name =
            event.dataTransfer.getData("name");

        const element =
            [...itemsContainer.children]
                .find(item =>
                    item.dataset.name === name
                );

        if (element) {
            packItem(name, element);
        }
    });

    const status = document.createElement("div");

    status.id = "packStatus";

    status.style.marginTop = "10px";
    status.style.font = "10px var(--mono)";
    status.style.color = "var(--muted)";

    $("interaction").append(status);

    updatePackStatus();

    const continueButton = button(
        "Revisar mochila",
        "Toma 3 minutos",
        () => validateBackpack(),
        "✓"
    );

    continueButton.id = "packContinue";

    continueButton.disabled = true;
    continueButton.style.opacity = ".45";

    $("interaction").append(continueButton);
}

function packItem(name, element) {
    if (packed.includes(name)) {
        return;
    }

    packed.push(name);

    element.remove();

    const packedContainer =
        $("interaction").querySelector(".packed");

    const item = document.createElement("div");

    item.className = "item";

    item.textContent = name;

    item.style.fontSize = "10px";

    packedContainer.appendChild(item);

    actions++;

    log(`${name} → mochila`, "ok");

    updatePackStatus();
}

function updatePackStatus() {
    const missing =
        requiredItems.filter(
            item => !packed.includes(item)
        );

    const status = $("packStatus");

    if (!status) {
        return;
    }

    if (missing.length === 0) {
        status.textContent =
            "✓ Todos los objetos obligatorios están empacados.";

        status.style.color = "var(--green)";

        const button =
            $("packContinue");

        if (button) {
            button.disabled = false;
            button.style.opacity = "1";
        }
    } else {
        status.textContent =
            `⚠ Faltan: ${missing.join(", ")}`;

        status.style.color = "var(--yellow)";
    }
}

function validateBackpack() {
    const missing =
        requiredItems.filter(
            item => !packed.includes(item)
        );

    decisions++;

    if (missing.length > 0) {
        log(
            `ERROR: faltan ${missing.join(", ")}`,
            "err"
        );

        $("desc").textContent =
            `No puedes salir todavía. Faltan: ${missing.join(", ")}.`;

        const status =
            $("packStatus");

        status.textContent =
            `ERROR → Faltan ${missing.join(", ")}`;

        status.style.color = "var(--red)";

        return;
    }

    advanceMinutes(3);

    log(
        "mochilaCompleta = true",
        "ok"
    );

    log(
        "Condición verdadera → salir()",
        "ok"
    );

    next();
}

/* =========================
   SALIR DE CASA
========================= */

function exitUI() {
    $("desc").textContent =
        "Estás listo para salir del apartamento.";

    const box = document.createElement("div");

    box.className = "actions";

    box.append(
        button(
            "Salir al pasillo",
            "Abrir puerta principal",
            () => {
                actions++;
                log("salir()", "ok");
                next();
            },
            "🚪"
        )
    );

    $("interaction").append(box);
}

/* =========================
   ASCENSOR / ESCALERAS
========================= */

function elevatorUI() {
    $("desc").textContent =
        "Bajaste al piso principal. ¿Usas el ascensor o las escaleras?";

    const box = document.createElement("div");

    box.className = "actions";

    box.append(
        button(
            "Ascensor",
            "2 minutos",
            () => {
                decisions++;
                actions++;

                advanceMinutes(2);

                log(
                    "bajarAscensor() (+2m)",
                    "ok"
                );

                next();
            },
            "⬇️"
        )
    );

    box.append(
        button(
            "Escaleras",
            "4 minutos",
            () => {
                decisions++;
                actions++;

                advanceMinutes(4);

                log(
                    "bajarPorEscaleras() (+4m)",
                    "warn"
                );

                next();
            },
            "⬇️"
        )
    );

    $("interaction").append(box);
}

/* =========================
   CLIMA (Elegir condición)
========================= */

function weatherUI() {
    $("desc").textContent =
        "Llegaste abajo. Elige las condiciones del clima actuales:";

    const box = document.createElement("div");

    box.className = "actions";

    box.append(
        button(
            "Está lloviendo",
            "Definir llueve = true",
            () => evaluateWeather(true),
            "🌧️"
        )
    );

    box.append(
        button(
            "No está lloviendo",
            "Definir llueve = false",
            () => evaluateWeather(false),
            "☀️"
        )
    );

    $("interaction").append(box);
}

function evaluateWeather(isRaining) {
    decisions++;
    actions++;

    weather = isRaining;

    log(
        `llueve = ${weather}`,
        weather ? "warn" : "ok"
    );

    const hasUmbrella = packed.includes("Paraguas");

    if (weather && !hasUmbrella) {
        log(
            "ERROR: llueve && !llevaParaguas",
            "err"
        );

        log(
            "regresarPorParaguas()",
            "warn"
        );

        $("desc").textContent =
            "⚠ Está lloviendo y no llevas el paraguas en la mochila. Debes regresar por él (+4 min).";

        const box = document.createElement("div");

        box.className = "actions";

        box.append(
            button(
                "Regresar por paraguas",
                "Penalización de +4 minutos",
                () => {
                    actions++;

                    advanceMinutes(4);

                    packed.push("Paraguas");

                    log(
                        "Paraguas agregado a la mochila (+4m)",
                        "ok"
                    );

                    log(
                        `hora actual = ${clockString()}`,
                        "warn"
                    );

                    log(
                        "Continuando algoritmo hacia la parada del bus...",
                        "ok"
                    );

                    next();
                },
                "☂️"
            )
        );

        $("interaction").innerHTML = "";

        $("interaction").append(box);

        return;
    }

    if (weather && hasUmbrella) {
        log(
            "llueve && llevaParaguas → condición segura",
            "ok"
        );
        $("desc").textContent = "Está lloviendo, pero llevas tu paraguas en la mochila. ¡Todo en orden!";
    } else {
        log(
            "No llueve → paraguas no necesario",
            "ok"
        );
        $("desc").textContent = "No está lloviendo. Puedes continuar sin problemas.";
    }

    const box = document.createElement("div");

    box.className = "actions";

    box.append(
        button(
            "Continuar camino",
            "Ir a la parada del bus",
            () => {
                actions++;
                next();
            },
            "🚌"
        )
    );

    $("interaction").innerHTML = "";

    $("interaction").append(box);
}

/* =========================
   BUS
========================= */

function busUI() {
    $("desc").textContent =
        "Estás esperando el bus. ¿Llega rápidamente o debes esperar?";

    const box = document.createElement("div");

    box.className = "actions";

    box.append(
        button(
            "Llega rápido",
            "Trayecto corto · +10 minutos",
            () => {
                decisions++;
                actions++;

                busFast = true;

                advanceMinutes(10);

                log(
                    "busLlegaRapido = true",
                    "ok"
                );

                log(
                    `llegar(${clockString()})`,
                    "ok"
                );

                next();
            },
            "🚌"
        )
    );

    box.append(
        button(
            "Se demora",
            "Tráfico pesado · +25 minutos",
            () => {
                decisions++;
                actions++;

                busFast = false;

                advanceMinutes(25);

                log(
                    "busLlegaRapido = false",
                    "warn"
                );

                log(
                    `llegar(${clockString()})`,
                    "warn"
                );

                next();
            },
            "⏳"
        )
    );

    $("interaction").append(box);
}

/* =========================
   FINAL
========================= */

function finish() {
    $("game").classList.add("hidden");
    $("finish").classList.remove("hidden");

    $("status").textContent = "COMPLETE";
    $("badge").textContent = "COMPLETE";

    const finalTime = clockString();

    $("fTime").textContent = finalTime;

    $("fDecisions").textContent = decisions;

    $("fActions").textContent = actions;

    $("finishText").textContent =
        `Llegaste a la universidad a las ${finalTime}. El algoritmo terminó correctamente.`;

    $("finalLogs").innerHTML = `
        > rutina.js finalizado<br>
        > ✓ variables evaluadas<br>
        > ✓ ${decisions} decisiones tomadas<br>
        > ✓ ${actions} acciones ejecutadas<br>
        > ✓ mochila validada<br>
        > ✓ descenso procesado<br>
        > ✓ condiciones climáticas evaluadas<br>
        > ✓ transporte procesado<br>
        > ✓ universidad() → destino alcanzado a las ${finalTime}<br>
        > PROCESS EXIT: 0
    `;
}

/* =========================
   EVENTOS
========================= */

$("start").onclick = start;

$("restart").onclick = start;

$("clear").onclick = () => {
    $("logs").innerHTML = "";
};

/* =========================
   RELOJ REAL
========================= */

function realClock() {
    $("realClock").textContent =
        new Date().toLocaleTimeString(
            "es-CO",
            {
                hour12: false
            }
        );
}

realClock();

setInterval(
    realClock,
    1000
);

renderCode();