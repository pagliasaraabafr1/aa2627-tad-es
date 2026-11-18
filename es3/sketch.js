// Obiettivo: creare una composizione tipografica animata che cambia
// mantenendo la coerenza con il significato del testo.
// Testo di partenza: "Gira il mondo gira nello spazio senza fine"
// Font: Helvetica.ttf
//
// Vincoli:
// - canvas da 800x600 pixel;
// - solo caratteri tipografici disegnati con text();
// - testo di partenza scritto nel codice;
// - font TTF/OTF salvato nella cartella e caricato con await loadFont();
// - le parole "Gira" e "gira" ruotano una volta;
// - le altre lettere si ingrandiscono in sequenza;
// - dopo l'animazione, la frase scompare e ricompare da "Gira" in una spirale
//   verso il centro, una lettera alla volta.

const testo = "Gira il mondo gira nello spazio senza fine";
const parolaIniziale = "Gira";
const sequenzaIlMondo = "il mondo";
const secondaParola = "gira";
const fraseRotante = testo;
const sequenzaSpazio = "nello spazio senza fine";
const indiceParolaIniziale = testo.indexOf(parolaIniziale);
const indiceSecondaParola = testo.indexOf(secondaParola);
const numeroCopieFrase = 4;
const scalaCopia = 0.35;
const margineCerchiEsterni = 80;
const dimensioneCursore = 24;
const opacitaBagliore = 180;
const scalaBagliore = 2;
const spaziTraFineEInizio = 1;
const testoInCerchio = testo + " ".repeat(spaziTraFineEInizio);
const testoInSpirale = testo + " ";
const nomeFont = "Helvetica.ttf";
const dimensioneTesto = 24;
const raggioTesto = 150;
const durataDissolvenzaVortice = 600;
const durataDissolvenzaCopie = 900;
const durataRotazioneParola = 800;
const intervalloLettera = 300;
const scalaMassimaLettera = 1.8;
const durataCrescita = 90;
const durataRientro = 200;
const durataRotazioneSpirale = 16000;
const velocitaMinimaSpirale = 0.7;
const velocitaMassimaSpirale = 1.3;
const frequenzaVariazioneVelocita = 0.00003;
const intervalloLetteraSpirale = 120;
const spazioTraLettereSpirale = 3;
const fattoreRaggioSpirale = 0.995;
const scalaMinimaSpirale = 0.05;
const numeroMassimoCaratteriSpirale = Math.ceil(
  Math.log(scalaMinimaSpirale) / Math.log(fattoreRaggioSpirale)
) + 1;
const coloreSfondo = "#ccecff";
const coloreCaratteri = "#003366";

let font;
let rotazioneIniziale;
let indiciIlMondo = [];
let indiciSpazio = [];
let copieFrase = [];
let rotazioneSpirale = 0;
let ultimoTempoRotazioneSpirale = 0;
let rotazioneSpiraliPiccole = 0;
let ultimoTempoRotazioneSpiraliPiccole = 0;
let versoRotazioneSpirale = 1;
let versoRotazioneCopie = -1;
let inizioSecondaRotazione = 0;
let inizioIngrandimentoSpazio = 0;
let inizioComparsaCopie = 0;
let inizioDissolvenzaCopie = 0;
let inizioVortice = 0;
let durataCiclo = 0;
let inizioCiclo = 0;
let avanzamentoSpirale = 0;
let ultimoTempoSpirale = 0;
let angoliCerchio = [];
let angoliFraseRotante = [];
let angoliSpirale = [];
let raggiSpirale = [];
let scaleSpirale = [];

async function setup() {
  createCanvas(800, 600);
  noCursor();
  font = await loadFont(nomeFont);
  textFont(font);
  textSize(dimensioneTesto);
  textAlign(CENTER, CENTER);
  calcolaPosizioniCerchio();
  calcolaPosizioniFraseRotante();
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
  const indiceInizioParolaSpazio = sequenzaSpazio.indexOf("spazio");
  const numeroLetterePrimaDiSpazio = trovaIndiciLettere(
    sequenzaSpazio.slice(0, indiceInizioParolaSpazio)
  ).length;
  inizioComparsaCopie =
    inizioIngrandimentoSpazio +
    numeroLetterePrimaDiSpazio * intervalloLettera;
  durataCiclo =
    inizioIngrandimentoSpazio + indiciSpazio.length * intervalloLettera;
  inizioDissolvenzaCopie = durataCiclo - durataDissolvenzaCopie;
  inizioVortice = durataCiclo;
  inizioCiclo = millis();
}

function draw() {
  background(coloreSfondo);
  translate(width / 2, height / 2);

  const tempoTotale = millis() - inizioCiclo;
  const vorticeAttivo = tempoTotale >= inizioVortice;
  const tempoVortice = vorticeAttivo ? tempoTotale - inizioVortice : 0;
  const tempoCiclo = min(tempoTotale, durataCiclo);
  if (tempoCiclo >= inizioComparsaCopie && copieFrase.length === 0) {
    creaCopieFraseRotante();
  }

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
    const tempoRotazione =
      tempoCiclo - inizioSecondaRotazione;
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
  const scalaLettera = 1 + (scalaMassimaLettera - 1) * min(crescita, rientro);

  if (vorticeAttivo) {
    disegnaSpirale(tempoVortice);
  } else {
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

  if (copieFrase.length > 0) {
    disegnaCopieFraseRotante(tempoTotale - inizioIngrandimentoSpazio);
  }

  disegnaCursore(copieFrase.length > 0);
}

function mousePressed() {
  versoRotazioneSpirale *= -1;
  versoRotazioneCopie *= -1;
}

function disegnaCursore(mostraBagliore) {
  const mouseDentroTela =
    mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height;

  if (!mouseDentroTela) {
    return;
  }

  const x = mouseX - width / 2;
  const y = mouseY - height / 2;

  if (mostraBagliore) {
    const dimensioneBagliore = dimensioneCursore * scalaBagliore;

    push();
    noStroke();
    fill(0, 45, 160, opacitaBagliore * 0.25);
    textSize(dimensioneBagliore * 2);
    text("●", x, y);
    fill(0, 45, 160, opacitaBagliore * 0.5);
    textSize(dimensioneBagliore * 1.4);
    text("●", x, y);
    fill(0, 45, 160, opacitaBagliore);
    textSize(dimensioneBagliore);
    text("●", x, y);
    pop();
  }

  push();
  noStroke();
  fill(mouseIsPressed ? 255 : 0);
  textSize(dimensioneCursore);
  text(mouseIsPressed ? "●" : "○", x, y);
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
  // Il rumore di Perlin varia la velocità senza scatti.
  const variazioneVelocita =
    velocitaMinimaSpirale +
    (velocitaMassimaSpirale - velocitaMinimaSpirale) *
      noise(tempoAvanzamento * frequenzaVariazioneVelocita);
  avanzamentoSpirale +=
    (deltaTempo * variazioneVelocita) / intervalloLetteraSpirale;
  ultimoTempoSpirale = tempoAvanzamento;

  const numeroPassi = Math.floor(avanzamentoSpirale);
  const progressoPasso = avanzamentoSpirale - numeroPassi;
  const ultimaPosizione = Math.min(
    numeroMassimoCaratteriSpirale - 1,
    numeroPassi
  );
  const deltaTempoRotazione = Math.max(
    0,
    tempoAvanzamento - ultimoTempoRotazioneSpirale
  );
  rotazioneSpirale +=
    (deltaTempoRotazione * TWO_PI * versoRotazioneSpirale) /
    durataRotazioneSpirale;
  ultimoTempoRotazioneSpirale = tempoAvanzamento;
  disegnaCaratteriSpirale(
    0,
    0,
    1,
    rotazioneSpirale,
    ultimaPosizione,
    progressoPasso
  );
}

function disegnaCaratteriSpirale(
  xCentro,
  yCentro,
  scala,
  rotazione,
  ultimaPosizione,
  progressoPasso
) {
  for (let posizione = 0; posizione <= ultimaPosizione; posizione++) {
    const indiceCarattere =
      (indiceParolaIniziale + posizione) % testoInSpirale.length;
    const carattere = testoInSpirale[indiceCarattere];
    const angolo = -HALF_PI + rotazione + angoliSpirale[posizione];
    const raggio = raggiSpirale[posizione] * scala;
    const scalaCarattere = scaleSpirale[posizione];
    const x = xCentro + cos(angolo) * raggio;
    const y = yCentro + sin(angolo) * raggio;

    const opacita =
      posizione > 0 &&
      posizione === ultimaPosizione &&
      ultimaPosizione < numeroMassimoCaratteriSpirale - 1
        ? progressoPasso * 255
        : 255;

    push();
    translate(x, y);
    rotate(angolo + HALF_PI);
    fill(coloreCaratteri, opacita);
    scale(scalaCarattere);
    textSize(dimensioneTesto * scala);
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

  disegnaParola(
    parolaIniziale,
    indiceParolaIniziale,
    0
  );
  disegnaParola(
    secondaParola,
    indiceSecondaParola,
    0
  );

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
    // Le larghezze reali del font mantengono separati i caratteri.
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

function calcolaPosizioniFraseRotante() {
  const larghezze = [];
  let larghezzaTotale = 0;

  for (let i = 0; i < fraseRotante.length; i++) {
    const larghezza = fontWidth(fraseRotante[i]);
    larghezze.push(larghezza);
    larghezzaTotale += larghezza;
  }

  const spazioTraCaratteri =
    (TWO_PI * raggioTesto - larghezzaTotale) / fraseRotante.length;
  angoliFraseRotante[0] = 0;

  for (let i = 1; i < fraseRotante.length; i++) {
    const distanzaTraCaratteri =
      (larghezze[i - 1] + larghezze[i]) / 2 + spazioTraCaratteri;
    angoliFraseRotante[i] =
      angoliFraseRotante[i - 1] + distanzaTraCaratteri / raggioTesto;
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

  for (let i = 0; i < parola.length; i++) {
    const angoloCarattere = primoAngolo + angoliCerchio[indiceInizio + i];
    const xBase = cos(angoloCarattere) * raggioTesto;
    const yBase = sin(angoloCarattere) * raggioTesto;
    const distanzaX = xBase - xCentro;
    const distanzaY = yBase - yCentro;
    const x = xCentro + distanzaX * cosRotazione - distanzaY * sinRotazione;
    const y = yCentro + distanzaX * sinRotazione + distanzaY * cosRotazione;

    push();
    translate(x, y);
    rotate(angoloCarattere + HALF_PI + rotazione);
    fill(coloreCaratteri, opacita);
    text(parola[i], 0, 0);
    pop();
  }
}

function creaCopieFraseRotante() {
  const raggioCopia = raggioTesto * scalaCopia;
  const raggioDisposizione =
    raggioTesto + raggioCopia + margineCerchiEsterni;

  for (let i = 0; i < numeroCopieFrase; i++) {
    const angoloCentro = (-3 * PI) / 4 + (TWO_PI * i) / numeroCopieFrase;
    const x = cos(angoloCentro) * raggioDisposizione;
    const y = sin(angoloCentro) * raggioDisposizione;

    copieFrase.push({
      scala: scalaCopia,
      x,
      y,
      rotazione: 0,
      ultimoTempo: 0,
    });
  }
}

function disegnaCopieFraseRotante(tempoSpazio) {
  const durataAnimazioneSpazio = durataCiclo - inizioIngrandimentoSpazio;
  const tempoInizioDissolvenza =
    inizioDissolvenzaCopie - inizioIngrandimentoSpazio;
  const inizioSpiraleCentrale =
    durataAnimazioneSpazio + durataDissolvenzaVortice;
  const angoloPrimaParola =
    (angoliFraseRotante[0] + angoliFraseRotante[parolaIniziale.length - 1]) / 2;
  const orientamentoIniziale = -HALF_PI - angoloPrimaParola;

  for (let indiceCopia = 0; indiceCopia < copieFrase.length; indiceCopia++) {
    const copia = copieFrase[indiceCopia];
    if (tempoSpazio >= inizioSpiraleCentrale) {
      const ultimaPosizione = Math.min(
        numeroMassimoCaratteriSpirale - 1,
        Math.floor(avanzamentoSpirale)
      );
      const progressoPasso =
        avanzamentoSpirale - Math.floor(avanzamentoSpirale);
      const tempoAvanzamento = tempoSpazio - inizioSpiraleCentrale;
      const deltaTempoRotazione = Math.max(
        0,
        tempoAvanzamento - ultimoTempoRotazioneSpiraliPiccole
      );

      rotazioneSpiraliPiccole +=
        (deltaTempoRotazione * TWO_PI * versoRotazioneCopie) /
        durataRotazioneSpirale;
      ultimoTempoRotazioneSpiraliPiccole = tempoAvanzamento;

      disegnaCaratteriSpirale(
        copia.x,
        copia.y,
        copia.scala,
        rotazioneSpiraliPiccole,
        ultimaPosizione,
        progressoPasso
      );
      continue;
    }

    const tempoRotazione = Math.min(
      tempoSpazio,
      tempoInizioDissolvenza + durataDissolvenzaCopie
    );
    const deltaTempo = Math.max(0, tempoRotazione - copia.ultimoTempo);
    copia.rotazione +=
      (deltaTempo * TWO_PI * versoRotazioneCopie) / durataAnimazioneSpazio;
    copia.ultimoTempo = tempoRotazione;
    const tempoDopoInizioDissolvenza =
      tempoSpazio - tempoInizioDissolvenza;
    const opacita =
      tempoDopoInizioDissolvenza > 0
        ? 255 *
          (1 -
            Math.min(
              1,
              tempoDopoInizioDissolvenza / durataDissolvenzaCopie
            ))
        : 255;
    const raggioFrase = raggioTesto * copia.scala;

    push();
    textSize(dimensioneTesto * copia.scala);

    for (
      let indiceCarattere = 0;
      indiceCarattere < fraseRotante.length;
      indiceCarattere++
    ) {
      const angolo =
        orientamentoIniziale +
        angoliFraseRotante[indiceCarattere] +
        copia.rotazione;
      const x = copia.x + cos(angolo) * raggioFrase;
      const y = copia.y + sin(angolo) * raggioFrase;

      push();
      translate(x, y);
      rotate(angolo + HALF_PI);
      fill(coloreCaratteri, opacita);
      text(fraseRotante[indiceCarattere], 0, 0);
      pop();
    }

    pop();
  }
}
