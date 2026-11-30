let puntosTu = 0, puntosCompu = 0, ronda = 1, rachaTu = 0, rachaCompu = 0;
let historialJugadas = [];
let sonidoActivo = true;
let stats = JSON.parse(localStorage.getItem('ppt_stats')) || { victorias: 0, derrotas: 0, empates: 0 };

const emojis = { piedra: '✊', papel: '✋', tijera: '✌️' };
const nombres = { piedra: 'Piedra', papel: 'Papel', tijera: 'Tijera' };

function jugar(miEleccion) {
    let modo = parseInt(document.getElementById('modo').value);
    let meta = Math.ceil(modo / 2);
    if (puntosTu >= meta || puntosCompu >= meta) return;

    let dificultad = document.getElementById('dificultad').value;
    let eleccionCompu = elegirCompu(dificultad, miEleccion);
    historialJugadas.push(miEleccion);

    let manoTu = document.getElementById('mano-tu');
    let manoCompu = document.getElementById('mano-compu');
    manoTu.textContent = emojis[miEleccion];
    manoCompu.textContent = emojis[eleccionCompu];
    manoTu.classList.remove('animar'); void manoTu.offsetWidth; manoTu.classList.add('animar');
    manoCompu.classList.remove('animar'); void manoCompu.offsetWidth; manoCompu.classList.add('animar');

    document.getElementById('eleccion-tu').textContent = 'Tú: ' + nombres[miEleccion];
    document.getElementById('eleccion-compu').textContent = 'Compu: ' + nombres[eleccionCompu];

    let resultadoEl = document.getElementById('resultado');
    let resultadoTexto = '';

    if (miEleccion === eleccionCompu) {
        resultadoTexto = '¡Empate! 🤝';
        resultadoEl.className = 'resultado empate';
        stats.empates++; rachaTu = 0; rachaCompu = 0;
        reproducirSonido(300);
    } else if (
        (miEleccion === 'piedra' && eleccionCompu === 'tijera') ||
        (miEleccion === 'papel' && eleccionCompu === 'piedra') ||
        (miEleccion === 'tijera' && eleccionCompu === 'papel')
    ) {
        puntosTu++; rachaTu++; rachaCompu = 0;
        resultadoTexto = '¡Ganaste la ronda! 🎉';
        resultadoEl.className = 'resultado ganaste';
        reproducirSonido(600);
    } else {
        puntosCompu++; rachaCompu++; rachaTu = 0;
        resultadoTexto = 'Perdiste la ronda 😅';
        resultadoEl.className = 'resultado perdiste';
        reproducirSonido(150);
    }

    agregarHistorial(miEleccion, eleccionCompu, resultadoTexto);
    actualizarPantalla();

    if (puntosTu >= meta || puntosCompu >= meta) {
        if (puntosTu >= meta) {
            resultadoTexto = '🏆 ¡GANASTE LA PARTIDA! 🏆';
            stats.victorias++;
            mostrarPremio(true);
            reproducirSonido(800);
        } else {
            resultadoTexto = '🤖 La compu ganó la partida';
            stats.derrotas++;
        }
        resultadoEl.textContent = resultadoTexto;
        guardarStats();
        document.querySelectorAll('.botones button').forEach(b => b.disabled = true);
    } else {
        resultadoEl.textContent = resultadoTexto;
        ronda++;
    }
    guardarStats();
}

function elegirCompu(dificultad, miEleccionActual) {
    const opciones = ['piedra', 'papel', 'tijera'];
    if (dificultad === 'facil') {
        return opciones[Math.floor(Math.random() * 3)];
    }
    if (dificultad === 'dificil') {
        if (historialJugadas.length >= 2) {
            let conteo = { piedra: 0, papel: 0, tijera: 0 };
            historialJugadas.forEach(j => conteo[j]++);
            let masUsada = Object.keys(conteo).reduce((a, b) => conteo[a] > conteo[b] ? a : b);
            if (masUsada === 'piedra') return 'papel';
            if (masUsada === 'papel') return 'tijera';
            if (masUsada === 'tijera') return 'piedra';
        }
        return opciones[Math.floor(Math.random() * 3)];
    }
    if (historialJugadas.length > 0 && Math.random() < 0.3) {
        let ultima = historialJugadas[historialJugadas.length - 1];
        if (ultima === 'piedra') return 'papel';
        if (ultima === 'papel') return 'tijera';
        if (ultima === 'tijera') return 'piedra';
    }
    return opciones[Math.floor(Math.random() * 3)];
}

function actualizarPantalla() {
    document.getElementById('puntos-tu').textContent = puntosTu;
    document.getElementById('puntos-compu').textContent = puntosCompu;
    document.getElementById('racha-tu').textContent = 'Racha: ' + rachaTu;
    document.getElementById('racha-compu').textContent = 'Racha: ' + rachaCompu;
    document.getElementById('ronda').textContent = 'Ronda ' + ronda;
    document.getElementById('stat-victorias').textContent = stats.victorias;
    document.getElementById('stat-derrotas').textContent = stats.derrotas;
    document.getElementById('stat-empates').textContent = stats.empates;
    let total = stats.victorias + stats.derrotas;
    let porc = total === 0 ? 0 : Math.round((stats.victorias / total) * 100);
    document.getElementById('stat-porcentaje').textContent = porc + '%';
    document.getElementById('barra-progreso').style.width = porc + '%';
}

function agregarHistorial(tu, compu, res) {
    let lista = document.getElementById('lista-historial');
    let vacio = lista.querySelector('.vacio');
    if (vacio) vacio.remove();
    let li = document.createElement('li');
    li.textContent = `Ronda ${ronda}: Tú ${emojis[tu]} vs ${emojis[compu]} Compu - ${res}`;
    lista.prepend(li);
}

function limpiarHistorial() {
    document.getElementById('lista-historial').innerHTML = '<li class="vacio">Aún no hay jugadas...</li>';
}

function reiniciarPartida() {
    puntosTu = 0; puntosCompu = 0; ronda = 1; rachaTu = 0; rachaCompu = 0; historialJugadas = [];
    mostrarPremio(false);
    document.getElementById('resultado').textContent = 'Elige tu jugada 👇';
    document.getElementById('resultado').className = 'resultado';
    document.getElementById('mano-tu').textContent = '❓';
    document.getElementById('mano-compu').textContent = '❓';
    document.querySelectorAll('.botones button').forEach(b => b.disabled = false);
    limpiarHistorial();
    actualizarPantalla();
}

function cambiarConfig() { reiniciarPartida(); }
function guardarStats() { localStorage.setItem('ppt_stats', JSON.stringify(stats)); actualizarPantalla(); }
function borrarEstadisticas() {
    stats = { victorias: 0, derrotas: 0, empates: 0 };
    localStorage.removeItem('ppt_stats');
    actualizarPantalla();
    alert('Estadísticas borradas');
}
function toggleSonido() {
    sonidoActivo = !sonidoActivo;
    document.getElementById('btn-sonido').textContent = sonidoActivo ? '🔊 Sonido: ON' : '🔇 Sonido: OFF';
}
function reproducirSonido(freq) {
    if (!sonidoActivo) return;
    try {
        let ctx = new (window.AudioContext || window.webkitAudioContext)();
        let osc = ctx.createOscillator();
        osc.frequency.value = freq;
        osc.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.15);
    } catch(e) {}
}
function mostrarPremio(mostrar) {
    let img = document.getElementById('img-premio');
    if (img && img.getAttribute('src') && img.getAttribute('src') !== "") {
        img.style.display = mostrar ? 'block' : 'none';
    }
}
actualizarPantalla();