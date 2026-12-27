// ---------- pozdrav a přepínání stránek ----------
const hellos = [
    "Hello handsome",
    "Hi beautiful",
    "I miss you",
    "<3",
    "Hey baby"
];

const mixinit = Math.floor(Math.random() * hellos.length);
document.getElementById("hellooos").textContent = hellos[mixinit];

function zobrazStranku(id) {
    document.querySelectorAll(".stranka").forEach(div => div.style.display = "none");
    document.getElementById(id).style.display = "flex";
}

// ---------- databáze ----------
const db = supabase.createClient(
    "https://vugrsblwlkyncxildgre.supabase.co",
    "sb_publishable_UVt_eSbxPZvNN5ZxOl7bYQ_jKSK30xj"
);

async function stahniRandicka() {
    const { data, error } = await db.from("randicka").select("*").order("id");
    if (error) {
        console.error(error);
        alert("Nepovedlo se načíst :c");
        return null;
    }
    return data;
}

// ---------- ukládání ----------
const formular = document.getElementById("formular");

formular.addEventListener("submit", async (event) => {
    event.preventDefault();
    const randicko = {
        nazev: document.getElementById("nazev").value,
        misto: document.querySelector("input[name='misto']:checked").value,
        cena: document.querySelector("input[name='cena']:checked").value,
        poznamka: document.getElementById("poznamka").value,
        podpis: document.getElementById("podpis").value
    };
    const { error } = await db.from("randicka").insert(randicko);
    if (error) {
        console.error(error);
        alert("Nepovedlo se uložit :c");
        return;
    }
    formular.reset();
    alert("Uloženo <3");
});

// ---------- kartička (pro list i kolo) ----------
function vytvorKartu(r, poZmene) {
    const karta = document.createElement("div");
    karta.className = "karta";

    [r.nazev, r.misto + " · " + r.cena, r.poznamka, r.podpis ? "~ " + r.podpis : ""].forEach((text, i) => {
        const radek = document.createElement(i === 0 ? "h3" : "p");
        radek.textContent = text;
        karta.append(radek);
    });

    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = r.hotovo;
    box.addEventListener("change", async () => {
        const { error } = await db.from("randicka")
            .update({ hotovo: box.checked })
            .eq("id", r.id);
        if (error) {
            console.error(error);
            box.checked = !box.checked;
            alert("Nepovedlo se změnit :c");
            return;
        }
        r.hotovo = box.checked;
        if (poZmene) poZmene();
    });
    label.append(box, " Been there, done that");
    karta.append(label);
    return karta;
}

// ---------- list ----------
async function nactiSeznam() {
    const data = await stahniRandicka();
    if (!data) return;

    const seznam = document.getElementById("seznam");
    seznam.textContent = "";

    data.forEach(r => {
        const karta = vytvorKartu(r, () => {
            karta.dataset.hotovo = r.hotovo;
            filtruj();
        });
        karta.dataset.misto = r.misto;
        karta.dataset.cena = r.cena;
        karta.dataset.hotovo = r.hotovo;
        seznam.append(karta);
    });
    filtruj();
}

function filtruj() {
    const misto = document.getElementById("filtrMisto").value;
    const cena = document.getElementById("filtrCena").value;
    const hotovo = document.getElementById("filtrHotovo").value;

    document.querySelectorAll("#seznam .karta").forEach(karta => {
        const sedi =
            (!misto || karta.dataset.misto === misto) &&
            (!cena || karta.dataset.cena === cena) &&
            (!hotovo || karta.dataset.hotovo === hotovo);
        karta.hidden = !sedi;
    });
}

// ---------- kolo ----------
let vsechna = [];
let naKole = [];
let tocime = false;

async function nactiKolo() {
    const data = await stahniRandicka();
    if (!data) return;
    vsechna = data;
    pripravKolo();
}

function pripravKolo() {
    if (tocime) return;
    const misto = document.getElementById("koloMisto").value;
    const cena = document.getElementById("koloCena").value;
    const hotovo = document.getElementById("koloHotovo").value;

    naKole = vsechna.filter(r =>
        (!misto || r.misto === misto) &&
        (!cena || r.cena === cena) &&
        (!hotovo || String(r.hotovo) === hotovo)
    );
    document.getElementById("vysledek").hidden = true;
    nakresliKolo(0);
}

function nakresliKolo(uhel) {
    const ctx = document.getElementById("kolo").getContext("2d");
    const barvy = ["#d8e2dc", "#ffe5d9", "#ffcad4", "#f4acb7", "#9d8189", "#fe938c", "#e6b89c", "#ead2ac", "#9cafb7", "#fec196", "#ffa686", "#aa767c", "#1a936f", "#88d498", "#c6dabf", "#f3e9d2"];
    ctx.clearRect(0, 0, 400, 400);

    if (naKole.length === 0) {
        ctx.fillStyle = "white";
        ctx.fillRect(60, 175, 280, 50);
        ctx.fillStyle = "#e0457b";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 16px JetBrains Mono, monospace";
        ctx.fillText("Nic tu není :c", 200, 200);
        return;
    }

    const vysec = (2 * Math.PI) / naKole.length;
    naKole.forEach((r, index) => {
        const start = uhel + index * vysec;
        ctx.beginPath();
        ctx.moveTo(200, 200);
        ctx.arc(200, 200, 190, start, start + vysec);
        ctx.closePath();
        ctx.fillStyle = barvy[index % barvy.length];
        ctx.fill();
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.translate(200, 200);
        ctx.rotate(start + vysec / 2);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#0d1117";
        // zmenšuje písmo, dokud se název nevejde do výseče
        for (let velikost = 16; velikost >= 8; velikost--) {
            ctx.font = `bold ${velikost}px JetBrains Mono, monospace`;
            const vnitrniKraj = 165 - ctx.measureText(r.nazev).width;
            if (vnitrniKraj < 30) continue;
            const misto = 2 * vnitrniKraj * Math.sin(Math.min(vysec, Math.PI) / 2);
            if (velikost <= misto * 0.9) {
                ctx.fillText(r.nazev, 165, 0);
                break;
            }
        }
        ctx.restore();
    });

    // šipka
    ctx.beginPath();
    ctx.moveTo(370, 200);
    ctx.lineTo(399, 188);
    ctx.lineTo(399, 212);
    ctx.closePath();
    ctx.fillStyle = "#e0457b";
    ctx.fill();
}

function tocitKolo() {
    if (tocime) return;
    pripravKolo();
    if (naKole.length === 0) return;
    tocime = true;

    const celkovyUhel = Math.random() * 2 * Math.PI + 8 * Math.PI;
    const start = performance.now();

    function animace(cas) {
        const progress = Math.max(0, Math.min((cas - start) / 4000, 1));
        const uhel = (1 - Math.pow(1 - progress, 3)) * celkovyUhel;
        nakresliKolo(uhel);

        if (progress < 1) {
            requestAnimationFrame(animace);
        } else {
            tocime = false;
            const vysec = (2 * Math.PI) / naKole.length;
            const zbytek = uhel % (2 * Math.PI);
            const index = Math.floor((2 * Math.PI - zbytek) / vysec) % naKole.length;
            ukazVysledek(naKole[index]);
        }
    }
    requestAnimationFrame(animace);
}

function ukazVysledek(r) {
    const vysledek = document.getElementById("vysledek");
    vysledek.textContent = "";

    const znovu = document.createElement("button");
    znovu.textContent = "Točit znovu";
    znovu.onclick = tocitKolo;

    vysledek.append(vytvorKartu(r), znovu);
    vysledek.hidden = false;
}

zobrazStranku("home");