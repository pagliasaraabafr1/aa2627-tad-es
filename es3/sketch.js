// Obiettivo: creare una composizione tipografica animata che cambia
// mantenendo la coerenza con il significato del testo.
// Testo di partenza: "Gira il mondo gira nello spazio senza fine"
// Font: Helvetica.ttf
//
// Vincoli:
// - canvas da 600x600 pixel;
// - solo caratteri tipografici disegnati con text();
// - testo di partenza scritto nel codice;
// - font TTF/OTF salvato nella cartella e caricato con await loadFont();
// - le parole "Gira" e "gira" ruotano una volta;
// - le altre lettere si ingrandiscono in sequenza;
// - il cerchio parte da solo e la spirale parte con un clic;
// - un clic durante la spirale riporta al cerchio e fa ripartire il ciclo;
// - il raggio arriva a zero: al centro non resta il cerchietto vuoto;
// - la scritta continua a comparire e la spirale gira senza dissolvenze;
// - i caratteri della spirale sono disegnati una volta in un buffer e ruotati insieme.

const testo = "Gira il mondo gira nello spazio senza fine";
const parolaIniziale = "Gira";
const sequenzaIlMondo = "il mondo";
const secondaParola = "gira";
const sequenzaSpazio = "nello spazio senza fine";
const indiceParolaIniziale = testo.indexOf(parolaIniziale);
const indiceSecondaParola = testo.indexOf(secondaParola);
const dimensioneCursore = 24;
const durataRotazioneCursore = 1200;
const spaziTraFineEInizio = 1;
const testoInCerchio = testo + " ".repeat(spaziTraFineEInizio);
const testoInSpirale = testo + " ";
const nomeFont = "Helvetica.ttf";
const dimensioneTesto = 30;
const raggioTesto = 150;
const raggioSpirale = 165;
const durataRotazioneParola = 800;
const intervalloLettera = 300;
const scalaMassimaLettera = 1.8;
const durataCrescita = 90;
const durataRientro = 200;
const durataRotazioneSpirale = 10000;
const velocitaMinimaSpirale = 0.7;
const velocitaMassimaSpirale = 1.3;
const frequenzaVariazioneVelocita = 0.00003;
const intervalloLetteraSpirale = 80;
const spazioTraLettereSpirale = 3;
const latoBufferSpirale = 400;
// raggio e lettere si riducono insieme: le spire arrivano al centro
const fattoreRaggioSpirale = 0.995;
const fattoreScalaSpirale = 0.995;
const scalaMinimaSpirale = 0;
const raggioMinimoSpirale = 0;
const coloreSfondo = "#ccecff";
const coloreCaratteri = "#003366";
const massimoGradienteColore = 0.6;

let font;
let rotazioneIniziale;
let indiciIlMondo = [];
let indiciSpazio = [];
let rotazioneSpirale = 0;
let ultimoTempoRotazioneSpirale = 0;
let inizioSecondaRotazione = 0;
let inizioIngrandimentoSpazio = 0;
let durataCiclo = 0;
let inizioCiclo = 0;
let inizioSpirale = null;
let avanzamentoSpirale = 0;
let ultimoTempoSpirale = 0;
let angoliCerchio = [];
let spiraleGrafica;
let ultimoCarattereMemorizzato = -1;
let angoloSpiraleCorrente = 0;
let raggioPrecedente = raggioSpirale;
let scalaPrecedente = 1;
let coloreInizioSpirale;
let coloreCentroSpirale;

async function setup() {
  createCanvas(600, 600);
  noCursor();
  font = await loadFont(nomeFont);
  textFont(font);
  textStyle(BOLD);
  textSize(dimensioneTesto);
  textAlign(CENTER, CENTER);
  calcolaPosizioniCerchio();
  const ultimoCarattereIniziale =
    indiceParolaIniziale + parolaIniziale.length - 1;
  const centroParolaIniziale =
    (angoliCerchio[indiceParolaIniziale] +
      angoliCerchio[ultimoCarattereIniziale]) /
    2;
  rotazioneIniziale = -HALF_PI - centroParolaIniziale;
  coloreInizioSpirale = color(coloreCaratteri);
  coloreCentroSpirale = color(coloreSfondo);
  spiraleGrafica = createGraphics(latoBufferSpirale, latoBufferSpirale);
  preparaBufferSpirale();

  indiciIlMondo = trovaIndiciLettere(sequenzaIlMondo);
  indiciSpazio = trovaIndiciLettere(sequenzaSpazio);

  inizioSecondaRotazione =
    durataRotazioneParola + indiciIlMondo.length * intervalloLettera;
  inizioIngrandimentoSpazio =
    inizioSecondaRotazione + durataRotazioneParola;
  durataCiclo =
    inizioIngrandimentoSpazio + indiciSpazio.length * intervalloLettera;
  inizioCiclo = millis();
}

function draw() {
  background(coloreSfondo);
  translate(width / 2, height / 2);

  const tempoTotale = millis() - inizioCiclo;
  const tempoCiclo = min(tempoTotale, durataCiclo);

  if (inizioSpirale !== null) {
    disegnaSpirale(millis() - inizioSpirale);
  } else {
    let rotazioneInizialeAttiva = 0;
    let rotazioneSecondaAttiva = 0;
    let indiceLetteraAttiva = -1;
    let inizioIngrandimento = 0;

    if (tempoCiclo < durataRotazioneParola) {
      rotazioneInizialeAttiva =
        (TWO_PI * tempoCiclo) / durataRotazioneParola;
    } else if (tempoCiclo < inizioSecondaRotazione) {
      const tempoSequenza = tempoCiclo - durataRotazioneParola;
      const numeroLettera = Math.floor(tempoSequenza / intervalloLettera);
      indiceLetteraAttiva = indiciIlMondo[numeroLettera];
      inizioIngrandimento =
        durataRotazioneParola + numeroLettera * intervalloLettera;
    } else if (tempoCiclo < inizioIngrandimentoSpazio) {
      const tempoRotazione = tempoCiclo - inizioSecondaRotazione;
      rotazioneSecondaAttiva =
        (TWO_PI * tempoRotazione) / durataRotazioneParola;
    } else if (tempoCiclo < durataCiclo) {
      const tempoSequenza = tempoCiclo - inizioIngrandimentoSpazio;
      const numeroLettera = Math.floor(tempoSequenza / intervalloLettera);
      indiceLetteraAttiva = indiciSpazio[numeroLettera];
      inizioIngrandimento =
        inizioIngrandimentoSpazio + numeroLettera * intervalloLettera;
    }

    const tempoDopoIngrandimento = tempoCiclo - inizioIngrandimento;
    const crescita = min(1, tempoDopoIngrandimento / durataCrescita);
    const rientro = max(
      0,
      1 -
        max(0, tempoDopoIngrandimento - durataCrescita) / durataRientro
    );
    const scalaLettera =
      1 + (scalaMassimaLettera - 1) * min(crescita, rientro);

    for (let i = 0; i < testoInCerchio.length; i++) {
      if (eLetteraDiUnaParolaCheRuota(i)) {
        continue;
      }

      const angolo = rotazioneIniziale + angoliCerchio[i];
      const x = cos(angolo) * raggioTesto;
      const y = sin(angolo) * raggioTesto;

      push();
      translate(x, y);
      rotate(angolo + HALF_PI);
      fill(coloreCaratteri);
      scale(i === indiceLetteraAttiva ? scalaLettera : 1);
      text(testoInCerchio[i], 0, 0);
      pop();
    }

    disegnaParola(
      parolaIniziale,
      indiceParolaIniziale,
      rotazioneInizialeAttiva
    );
    disegnaParola(
      secondaParola,
      indiceSecondaParola,
      rotazioneSecondaAttiva
    );
  }

  disegnaCursore();
}

function mousePressed() {
  if (inizioSpirale !== null) {
    // si torna all'animazione principale e si azzera anche la spirale
    inizioSpirale = null;
    inizioCiclo = millis();
    avanzamentoSpirale = 0;
    ultimoTempoSpirale = 0;
    ultimoTempoRotazioneSpirale = 0;
    rotazioneSpirale = 0;
    preparaBufferSpirale();
    return;
  }

  if (millis() - inizioCiclo >= durataCiclo) {
    inizioSpirale = millis();
  }
}

function disegnaCursore() {
  if (
    inizioSpirale !== null ||
    millis() - inizioCiclo >= durataCiclo
  ) {
    cursor(HAND);
    return;
  }

  noCursor();
  const mouseDentroTela =
    mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height;

  if (!mouseDentroTela) {
    return;
  }

  const x = mouseX - width / 2;
  const y = mouseY - height / 2;

  push();
  translate(x, y);
  noStroke();
  fill(coloreCaratteri);
  textSize(dimensioneCursore);
  rotate((TWO_PI * millis()) / durataRotazioneCursore);
  text("G", 0, 0);
  pop();
}

function trovaIndiciLettere(sequenza) {
  const inizio = testo.indexOf(sequenza);
  const indici = [];

  for (let i = 0; i < sequenza.length; i++) {
    if (sequenza[i] !== " ") {
      indici.push(inizio + i);
    }
  }

  return indici;
}

function eLetteraDiUnaParolaCheRuota(indice) {
  const eNellaPrima =
    indice >= indiceParolaIniziale &&
    indice < indiceParolaIniziale + parolaIniziale.length;
  const eNellaSeconda =
    indice >= indiceSecondaParola &&
    indice < indiceSecondaParola + secondaParola.length;

  return eNellaPrima || eNellaSeconda;
}

function disegnaSpirale(tempo) {
  const deltaTempo = Math.max(0, tempo - ultimoTempoSpirale);
  // il rumore campiona il tempo assoluto, così ogni giro è diverso
  const variazioneVelocita =
    velocitaMinimaSpirale +
    (velocitaMassimaSpirale - velocitaMinimaSpirale) *
      noise(millis() * frequenzaVariazioneVelocita);
  avanzamentoSpirale +=
    (deltaTempo * variazioneVelocita) / intervalloLetteraSpirale;
  ultimoTempoSpirale = tempo;

  const deltaTempoRotazione = Math.max(
    0,
    tempo - ultimoTempoRotazioneSpirale
  );
  rotazioneSpirale -=
    (deltaTempoRotazione * TWO_PI) / durataRotazioneSpirale;
  ultimoTempoRotazioneSpirale = tempo;

  // i caratteri non finiscono: il raggio si avvicina al centro senza azzerarsi
  const numeroPassi = Math.floor(avanzamentoSpirale);
  const progressoPasso = avanzamentoSpirale - numeroPassi;

  disegnaCaratteriSpirale(numeroPassi, progressoPasso, rotazioneSpirale);
}

function calcolaDatiCarattere(posizione) {
  // raggio e lettere calano insieme: il centro si riempie senza sovrapposizioni
  const fattoreScala = Math.pow(fattoreScalaSpirale, posizione);
  const fattoreRaggio = Math.pow(fattoreRaggioSpirale, posizione);
  const scala = scalaMinimaSpirale + (1 - scalaMinimaSpirale) * fattoreScala;
  const raggio =
    raggioMinimoSpirale +
    (raggioSpirale - raggioMinimoSpirale) * fattoreRaggio;
  let angolo = angoloSpiraleCorrente;

  if (posizione > 0) {
    const indicePrecedente =
      (indiceParolaIniziale + posizione - 1) % testoInSpirale.length;
    const indiceAttuale =
      (indiceParolaIniziale + posizione) % testoInSpirale.length;
    const larghezzaPrecedente =
      fontWidth(testoInSpirale[indicePrecedente]) * scalaPrecedente;
    const larghezzaAttuale =
      fontWidth(testoInSpirale[indiceAttuale]) * scala;
    const distanzaTraCaratteri =
      (larghezzaPrecedente + larghezzaAttuale) / 2 +
      spazioTraLettereSpirale * ((scalaPrecedente + scala) / 2);
    const raggioMedio = (raggioPrecedente + raggio) / 2;

    angolo += distanzaTraCaratteri / raggioMedio;
  }

  return { angolo, raggio, scala };
}

function coloreCarattereSpirale(raggio) {
  // il colore dipende dal raggio: verso il centro resta leggibile
  const progressoColore =
    massimoGradienteColore * (1 - raggio / raggioSpirale);
  return lerpColor(
    coloreInizioSpirale,
    coloreCentroSpirale,
    progressoColore
  );
}

function preparaBufferSpirale() {
  spiraleGrafica.clear();
  spiraleGrafica.resetMatrix();
  spiraleGrafica.textFont(font);
  spiraleGrafica.textStyle(BOLD);
  spiraleGrafica.textSize(dimensioneTesto);
  spiraleGrafica.textAlign(CENTER, CENTER);
  spiraleGrafica.noStroke();
  spiraleGrafica.translate(latoBufferSpirale / 2, latoBufferSpirale / 2);
  ultimoCarattereMemorizzato = -1;
  angoloSpiraleCorrente = 0;
  raggioPrecedente = raggioSpirale;
  scalaPrecedente = 1;
}

function disegnaCarattereNelBuffer(posizione) {
  const indiceCarattere =
    (indiceParolaIniziale + posizione) % testoInSpirale.length;
  const { angolo, raggio, scala } = calcolaDatiCarattere(posizione);
  const colore = coloreCarattereSpirale(raggio);

  spiraleGrafica.push();
  spiraleGrafica.translate(cos(angolo) * raggio, sin(angolo) * raggio);
  spiraleGrafica.rotate(angolo + HALF_PI);
  spiraleGrafica.fill(colore);
  spiraleGrafica.scale(scala);
  spiraleGrafica.text(testoInSpirale[indiceCarattere], 0, 0);
  spiraleGrafica.pop();

  angoloSpiraleCorrente = angolo;
  raggioPrecedente = raggio;
  scalaPrecedente = scala;
}

function disegnaCaratteriSpirale(
  numeroPassi,
  progressoPasso,
  rotazione
) {
  // ogni carattere entra nel buffer una volta sola, quando è comparso del tutto
  while (ultimoCarattereMemorizzato < numeroPassi - 1) {
    ultimoCarattereMemorizzato++;
    disegnaCarattereNelBuffer(ultimoCarattereMemorizzato);
  }

  push();
  rotate(rotazione);
  image(spiraleGrafica, -latoBufferSpirale / 2, -latoBufferSpirale / 2);
  pop();

  // l'ultimo carattere compare gradualmente, quindi resta dal vivo
  const posizioneViva = ultimoCarattereMemorizzato + 1;
  const indiceCarattere =
    (indiceParolaIniziale + posizioneViva) % testoInSpirale.length;
  const { angolo, raggio, scala } = calcolaDatiCarattere(posizioneViva);
  const colore = coloreCarattereSpirale(raggio);
  const opacita = posizioneViva === 0 ? 255 : progressoPasso * 255;

  push();
  rotate(rotazione);
  translate(cos(angolo) * raggio, sin(angolo) * raggio);
  rotate(angolo + HALF_PI);
  fill(red(colore), green(colore), blue(colore), opacita);
  scale(scala);
  text(testoInSpirale[indiceCarattere], 0, 0);
  pop();
}

function calcolaPosizioniCerchio() {
  const larghezze = [];
  let larghezzaTotale = 0;

  for (let i = 0; i < testoInCerchio.length; i++) {
    const larghezza = fontWidth(testoInCerchio[i]);
    larghezze.push(larghezza);
    larghezzaTotale += larghezza;
  }

  const spazioTraCaratteri =
    (TWO_PI * raggioTesto - larghezzaTotale) / testoInCerchio.length;
  angoliCerchio[0] = 0;

  for (let i = 1; i < testoInCerchio.length; i++) {
    const distanzaTraCaratteri =
      (larghezze[i - 1] + larghezze[i]) / 2 + spazioTraCaratteri;
    angoliCerchio[i] =
      angoliCerchio[i - 1] + distanzaTraCaratteri / raggioTesto;
  }
}

function disegnaParola(
  parola,
  indiceInizio,
  rotazione,
  opacita = 255
) {
  const primoAngolo = rotazioneIniziale;
  const indiceFine = indiceInizio + parola.length - 1;
  const angoloCentro =
    primoAngolo + (angoliCerchio[indiceInizio] + angoliCerchio[indiceFine]) / 2;
  const xCentro = cos(angoloCentro) * raggioTesto;
  const yCentro = sin(angoloCentro) * raggioTesto;
  const cosRotazione = cos(rotazione);
  const sinRotazione = sin(rotazione);
  const tempoRotazioneG =
    inizioSpirale === null
      ? Math.max(0, millis() - inizioCiclo - durataCiclo)
      : 0;

  for (let i = 0; i < parola.length; i++) {
    const angoloCarattere = primoAngolo + angoliCerchio[indiceInizio + i];
    const xBase = cos(angoloCarattere) * raggioTesto;
    const yBase = sin(angoloCarattere) * raggioTesto;
    const distanzaX = xBase - xCentro;
    const distanzaY = yBase - yCentro;
    const x = xCentro + distanzaX * cosRotazione - distanzaY * sinRotazione;
    const y = yCentro + distanzaX * sinRotazione + distanzaY * cosRotazione;
    const rotazioneGIniziale =
      indiceInizio === indiceParolaIniziale && i === 0
        ? (TWO_PI * tempoRotazioneG) / durataRotazioneCursore
        : 0;

    push();
    translate(x, y);
    rotate(angoloCarattere + HALF_PI + rotazione + rotazioneGIniziale);
    fill(coloreCaratteri, opacita);
    text(parola[i], 0, 0);
    pop();
  }
}
