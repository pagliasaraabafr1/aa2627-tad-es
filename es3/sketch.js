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
// - ogni spirale parte con un clic; dopo la pausa, un clic fa ripartire il cerchio.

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
const dimensioneTesto = 24;
const raggioTesto = 150;
const durataRotazioneParola = 800;
const intervalloLettera = 300;
const scalaMassimaLettera = 1.8;
const durataCrescita = 90;
const durataRientro = 200;
const durataDissolvenzaVortice = 600;
const durataDissolvenzaFinale = 1500;
const durataSchermoVuoto = 3000;
const durataRotazioneSpirale = 10000;
const velocitaMinimaSpirale = 0.7;
const velocitaMassimaSpirale = 1.3;
const frequenzaVariazioneVelocita = 0.00003;
const intervalloLetteraSpirale = 80;
const spazioTraLettereSpirale = 3;
const fattoreRaggioSpirale = 0.992;
const scalaMinimaSpirale = 0.103;
const numeroMassimoCaratteriSpirale = Math.ceil(
  Math.log(scalaMinimaSpirale) / Math.log(fattoreRaggioSpirale)
) + 1;
const coloreSfondo = "#ccecff";
const coloreCaratteri = "#003366";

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
let inizioDissolvenzaRitorno = null;
let inizioComparsaCerchio = null;
let avanzamentoSpirale = 0;
let ultimoTempoSpirale = 0;
let attesaClickRipartenza = false;
let richiestaRipartenza = false;
let angoliCerchio = [];
let angoliSpirale = [];
let raggiSpirale = [];
let scaleSpirale = [];

async function setup() {
  createCanvas(600, 600);
  noCursor();
  font = await loadFont(nomeFont);
  textFont(font);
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
  calcolaPosizioniSpirale();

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
  if (attesaClickRipartenza) {
    const tempoRitorno = millis() - inizioDissolvenzaRitorno;
    const finePausaVuota =
      durataDissolvenzaFinale + durataSchermoVuoto;

    if (tempoRitorno >= finePausaVuota) {
      attesaClickRipartenza = false;
      inizioComparsaCerchio = millis();
    } else {
      richiestaRipartenza = true;
    }

    return;
  }

  if (
    inizioSpirale === null &&
    millis() - inizioCiclo >= durataCiclo
  ) {
    inizioSpirale = millis();
  }
}

function disegnaCursore() {
  if (attesaClickRipartenza) {
    cursor(HAND);
    return;
  }

  const animazioneCerchioTerminata =
    millis() - inizioCiclo >= durataCiclo;

  if (animazioneCerchioTerminata && inizioSpirale === null) {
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
  if (tempo < durataDissolvenzaVortice) {
    const progressoDissolvenza = tempo / durataDissolvenzaVortice;
    const opacitaFrase = 255 * (1 - progressoDissolvenza);
    disegnaCerchioEsterno(opacitaFrase);
    return;
  }

  const tempoAvanzamento = tempo - durataDissolvenzaVortice;
  const deltaTempo = Math.max(0, tempoAvanzamento - ultimoTempoSpirale);
  const variazioneVelocita =
    velocitaMinimaSpirale +
    (velocitaMassimaSpirale - velocitaMinimaSpirale) *
      noise(tempoAvanzamento * frequenzaVariazioneVelocita);
  avanzamentoSpirale +=
    (deltaTempo * variazioneVelocita) / intervalloLetteraSpirale;
  ultimoTempoSpirale = tempoAvanzamento;

  const numeroPassi = Math.floor(avanzamentoSpirale);
  const progressoPasso = avanzamentoSpirale - numeroPassi;
  const spiraleCompleta =
    numeroPassi >= numeroMassimoCaratteriSpirale;
  const ultimaPosizione = Math.min(
    numeroMassimoCaratteriSpirale - 1,
    numeroPassi
  );
  if (spiraleCompleta && inizioDissolvenzaRitorno === null) {
    inizioDissolvenzaRitorno = millis();
  }

  let opacitaSpirale = 255;
  let opacitaCerchio = 0;
  let dissolvenzaRitornoCompletata = false;
  if (inizioDissolvenzaRitorno !== null) {
    const tempoRitorno = millis() - inizioDissolvenzaRitorno;
    const finePausaVuota =
      durataDissolvenzaFinale + durataSchermoVuoto;

    if (tempoRitorno < durataDissolvenzaFinale) {
      opacitaSpirale =
        255 * (1 - tempoRitorno / durataDissolvenzaFinale);
    } else if (inizioComparsaCerchio === null) {
      opacitaSpirale = 0;
      if (tempoRitorno >= durataDissolvenzaFinale) {
        attesaClickRipartenza = true;
      }

      if (tempoRitorno >= finePausaVuota) {
        if (richiestaRipartenza) {
          attesaClickRipartenza = false;
          inizioComparsaCerchio = millis();
        }
      }
    } else if (
      millis() - inizioComparsaCerchio <
      durataDissolvenzaFinale
    ) {
      opacitaSpirale = 0;
      opacitaCerchio =
        (255 * (millis() - inizioComparsaCerchio)) /
        durataDissolvenzaFinale;
    } else {
      opacitaSpirale = 0;
      opacitaCerchio = 255;
      dissolvenzaRitornoCompletata = true;
    }

    if (opacitaCerchio > 0) {
      disegnaCerchioEsterno(opacitaCerchio);
    }
  }

  const deltaTempoRotazione = Math.max(
    0,
    tempoAvanzamento - ultimoTempoRotazioneSpirale
  );
  rotazioneSpirale +=
    (deltaTempoRotazione * TWO_PI) / durataRotazioneSpirale;
  ultimoTempoRotazioneSpirale = tempoAvanzamento;
  if (opacitaSpirale > 0) {
    disegnaCaratteriSpirale(
      ultimaPosizione,
      progressoPasso,
      rotazioneSpirale,
      opacitaSpirale
    );
  }

  if (dissolvenzaRitornoCompletata) {
    inizioCiclo = millis();
    inizioSpirale = null;
    inizioDissolvenzaRitorno = null;
    inizioComparsaCerchio = null;
    avanzamentoSpirale = 0;
    ultimoTempoSpirale = 0;
    rotazioneSpirale = 0;
    ultimoTempoRotazioneSpirale = 0;
    attesaClickRipartenza = false;
    richiestaRipartenza = false;
  }
}

function disegnaCaratteriSpirale(
  ultimaPosizione,
  progressoPasso,
  rotazione,
  opacitaGenerale
) {
  const tempoRotazioneG =
    inizioSpirale === null
      ? Math.max(0, millis() - inizioCiclo - durataCiclo)
      : 0;
  const coloreInizio = color(coloreCaratteri);
  const coloreCentro = color(coloreSfondo);

  for (let posizione = 0; posizione <= ultimaPosizione; posizione++) {
    const indiceCarattere =
      (indiceParolaIniziale + posizione) % testoInSpirale.length;
    const carattere = testoInSpirale[indiceCarattere];
    const angolo = -HALF_PI + rotazione + angoliSpirale[posizione];
    const raggio = raggiSpirale[posizione];
    const x = cos(angolo) * raggio;
    const y = sin(angolo) * raggio;
    const opacita =
      posizione > 0 &&
      posizione === ultimaPosizione &&
      ultimaPosizione < numeroMassimoCaratteriSpirale - 1
        ? progressoPasso * 255
        : 255;
    const rotazioneG =
      posizione === 0
        ? (TWO_PI * tempoRotazioneG) / durataRotazioneCursore
        : 0;
    const progressoBase =
      posizione / (numeroMassimoCaratteriSpirale - 1);
    const progressoColore = Math.pow(progressoBase, 0.45);
    const coloreCarattere = lerpColor(
      coloreInizio,
      coloreCentro,
      progressoColore
    );

    push();
    translate(x, y);
    rotate(angolo + HALF_PI + rotazioneG);
    fill(
      red(coloreCarattere),
      green(coloreCarattere),
      blue(coloreCarattere),
      (opacita * opacitaGenerale) / 255
    );
    scale(scaleSpirale[posizione]);
    textSize(dimensioneTesto);
    text(carattere, 0, 0);
    pop();
  }
}

function disegnaCerchioEsterno(opacita) {
  push();
  drawingContext.globalAlpha = opacita / 255;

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
    text(testoInCerchio[i], 0, 0);
    pop();
  }

  disegnaParola(parolaIniziale, indiceParolaIniziale, 0);
  disegnaParola(secondaParola, indiceSecondaParola, 0);
  pop();
}

function calcolaPosizioniSpirale() {
  let angolo = 0;
  angoliSpirale[0] = 0;
  raggiSpirale[0] = raggioTesto;
  scaleSpirale[0] = 1;

  for (
    let posizione = 1;
    posizione < numeroMassimoCaratteriSpirale;
    posizione++
  ) {
    const indicePrecedente =
      (indiceParolaIniziale + posizione - 1) % testoInSpirale.length;
    const indiceAttuale =
      (indiceParolaIniziale + posizione) % testoInSpirale.length;
    const scalaPrecedente = Math.pow(fattoreRaggioSpirale, posizione - 1);
    const scalaAttuale = Math.pow(fattoreRaggioSpirale, posizione);
    const larghezzaPrecedente =
      fontWidth(testoInSpirale[indicePrecedente]) * scalaPrecedente;
    const larghezzaAttuale =
      fontWidth(testoInSpirale[indiceAttuale]) * scalaAttuale;
    const distanzaTraCaratteri =
      (larghezzaPrecedente + larghezzaAttuale) / 2 +
      spazioTraLettereSpirale * ((scalaPrecedente + scalaAttuale) / 2);
    const raggioPrecedente = raggiSpirale[posizione - 1];
    const raggioAttuale = raggioTesto * scalaAttuale;
    const raggioMedio = (raggioPrecedente + raggioAttuale) / 2;

    angolo += distanzaTraCaratteri / raggioMedio;
    angoliSpirale[posizione] = angolo;
    raggiSpirale[posizione] = raggioAttuale;
    scaleSpirale[posizione] = scalaAttuale;
  }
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
