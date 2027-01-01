// The words of the learning mode in all six languages, the easiest first. One line is one meaning:
// English (British, as taught at school) | Hungarian | Spanish | German | French | Italian.
// A note in brackets is shown in the question only, to tell apart meanings that look alike.
import { ALPHABETS } from '../alphabet.js';
import { keysOf } from '../engine.js';

const ORDER = ['en', 'hu', 'es', 'de', 'fr', 'it'];

const table = (text) => text.trim().split('\n').map((line) => {
  const words = line.split('|').map((word) => word.trim());
  return Object.fromEntries(ORDER.map((language, i) => [language, words[i]]));
});

const TOPICS = {
  animals: table(`
    cat | macska | gato | Katze | chat | gatto
    dog | kutya | perro | Hund | chien | cane
    pig | disznó | cerdo | Schwein | cochon | maiale
    fish (animal) | hal (állat) | pez | Fisch (Tier) | poisson (animal) | pesce (animale)
    bird | madár | pájaro | Vogel | oiseau | uccello
    cow | tehén | vaca | Kuh | vache | mucca
    duck | kacsa | pato | Ente | canard | anatra
    bear | medve | oso | Bär | ours | orso
    lion | oroszlán | león | Löwe | lion | leone
    frog | béka | rana | Frosch | grenouille | rana
    horse | ló | caballo | Pferd | cheval | cavallo
    mouse | egér | ratón | Maus | souris | topo
    sheep | birka | oveja | Schaf | mouton | pecora
    snake | kígyó | serpiente | Schlange | serpent | serpente
    tiger | tigris | tigre | Tiger | tigre | tigre
    zebra | zebra | cebra | Zebra | zèbre | zebra
    rabbit | nyúl | conejo | Kaninchen | lapin | coniglio
    monkey | majom | mono | Affe | singe | scimmia
    giraffe | zsiráf | jirafa | Giraffe | girafe | giraffa
    elephant | elefánt | elefante | Elefant | éléphant | elefante`),
  food: table(`
    milk | tej | leche | Milch | lait | latte
    cake (birthday) | torta | tarta | Torte | gâteau (de fête) | torta
    apple | alma | manzana | Apfel | pomme | mela
    bread | kenyér | pan | Brot | pain | pane
    water | víz | agua | Wasser | eau | acqua
    soup | leves | sopa | Suppe | soupe | zuppa
    rice | rizs | arroz | Reis | riz | riso
    pear | körte | pera | Birne | poire | pera
    lemon | citrom | limón | Zitrone | citron | limone
    honey | méz | miel | Honig | miel | miele
    juice | gyümölcslé | zumo | Saft | jus | succo
    sugar | cukor | azúcar | Zucker | sucre | zucchero
    cheese | sajt | queso | Käse | fromage | formaggio
    banana | banán | plátano | Banane | banane | banana
    butter | vaj | mantequilla | Butter | beurre | burro
    orange (fruit) | narancs | naranja (fruta) | Orange | orange (fruit) | arancia
    carrot | répa | zanahoria | Karotte | carotte | carota
    potato | krumpli | patata | Kartoffel | pomme de terre | patata
    tomato | paradicsom | tomate | Tomate | tomate | pomodoro
    sandwich | szendvics | sándwich | Sandwich | sandwich | panino (imbottito)`),
  colors: table(`
    red | piros | rojo | rot | rouge | rosso
    blue | kék | azul | blau | bleu | blu
    green | zöld | verde | grün | vert | verde
    pink | rózsaszín | rosa (color) | rosa | rose (couleur) | rosa (colore)
    black | fekete | negro | schwarz | noir | nero
    white | fehér | blanco | weiß | blanc | bianco
    brown | barna | marrón | braun | marron (couleur) | marrone
    grey | szürke | gris | grau | gris | grigio
    gold (colour) | arany (szín) | dorado | golden | doré | dorato
    yellow | sárga | amarillo | gelb | jaune | giallo
    purple | lila | morado | lila | violet | viola (colore)
    silver (colour) | ezüst (szín) | plateado | silbern | argenté | argentato`),
  numbers: table(`
    one (1) | egy (1) | uno (1) | eins (1) | un (1) | uno (1)
    two (2) | kettő (2) | dos (2) | zwei (2) | deux (2) | due (2)
    six (6) | hat (6) | seis (6) | sechs (6) | six (6) | sei (6)
    ten (10) | tíz (10) | diez (10) | zehn (10) | dix (10) | dieci (10)
    four (4) | négy (4) | cuatro (4) | vier (4) | quatre (4) | quattro (4)
    five (5) | öt (5) | cinco (5) | fünf (5) | cinq (5) | cinque (5)
    nine (9) | kilenc (9) | nueve (9) | neun (9) | neuf (9) | nove (9)
    three (3) | három (3) | tres (3) | drei (3) | trois (3) | tre (3)
    seven (7) | hét (7) | siete (7) | sieben (7) | sept (7) | sette (7)
    eight (8) | nyolc (8) | ocho (8) | acht (8) | huit (8) | otto (8)
    eleven (11) | tizenegy (11) | once (11) | elf (11) | onze (11) | undici (11)
    twelve (12) | tizenkettő (12) | doce (12) | zwölf (12) | douze (12) | dodici (12)
    twenty (20) | húsz (20) | veinte (20) | zwanzig (20) | vingt (20) | venti (20)
    hundred (100) | száz (100) | cien (100) | hundert (100) | cent (100) | cento (100)`),
  family: table(`
    boy | fiú | chico | Junge | garçon | ragazzo
    girl | lány | chica | Mädchen | fille (et garçon) | ragazza
    man | férfi | hombre | Mann | homme | uomo
    baby | kisbaba | bebé | Baby | bébé | bebè
    name | név | nombre | Name | nom | nome
    mother | anya | madre | Mutter | mère | madre
    father | apa | padre | Vater | père | padre
    family | család | familia | Familie | famille | famiglia
    friend | barát | amigo | Freund | ami | amico
    woman | nő | mujer | Frau | femme | donna
    child | gyerek | niño (o niña) | Kind | enfant | bambino (o bambina)
    aunt | nagynéni | tía | Tante | tante | zia
    uncle | nagybácsi | tío | Onkel | oncle | zio
    sister | lánytestvér | hermana | Schwester | sœur | sorella
    brother | fiútestvér | hermano | Bruder | frère | fratello
    grandma | nagymama | abuela | Oma | mamie | nonna
    grandpa | nagypapa | abuelo | Opa | papy | nonno
    cousin | unokatestvér | primo | Cousin | cousin | cugino
    parents | szülők | padres | Eltern | parents | genitori`),
  body: table(`
    head | fej | cabeza | Kopf | tête | testa
    hand | kéz | mano | Hand | main | mano
    leg | láb (nem lábfej) | pierna | Bein | jambe | gamba
    arm | kar | brazo | Arm | bras | braccio
    nose | orr | nariz | Nase | nez | naso
    ear | fül | oreja | Ohr | oreille | orecchio
    hair | haj | pelo (de la cabeza) | Haare | cheveux | capelli
    face | arc | cara | Gesicht | visage | viso
    back (body) | hát | espalda | Rücken | dos | schiena
    neck | nyak | cuello | Hals | cou | collo
    foot | lábfej | pie | Fuß | pied | piede
    tooth | fog (a szájban) | diente | Zahn | dent | dente
    knee | térd | rodilla | Knie | genou | ginocchio
    mouth | száj | boca | Mund | bouche | bocca
    heart | szív | corazón | Herz | cœur | cuore
    finger | ujj (a kézen) | dedo (de la mano) | Finger | doigt | dito (della mano)
    tummy | has (pocak) | barriga | Bauch | ventre | pancia
    tongue | nyelv (a szájban) | lengua (de la boca) | Zunge | langue (bouche) | lingua (in bocca)
    shoulder | váll | hombro | Schulter | épaule | spalla`),
  clothes: table(`
    bag (handbag) | táska (kézi) | bolso | Tasche (Handtasche) | sac (à main) | borsa
    hat | kalap | sombrero | Hut | chapeau | cappello
    cap (with a peak) | sapka (ellenzős) | gorra | Kappe | casquette | berretto (visiera)
    shoe | cipő | zapato | Schuh | chaussure | scarpa
    sock | zokni | calcetín | Socke | chaussette | calzino
    coat | kabát (hosszú) | abrigo | Mantel | manteau | cappotto
    shirt | ing | camisa | Hemd | chemise | camicia
    skirt | szoknya | falda | Rock | jupe | gonna
    belt | öv | cinturón | Gürtel | ceinture | cintura (di cuoio)
    boots | csizma (egy pár) | botas | Stiefel (ein Paar) | bottes | stivali
    dress | ruha (női) | vestido | Kleid | robe | vestito (da donna)
    scarf (for winter) | sál | bufanda | Schal | écharpe | sciarpa
    jeans | farmer (nadrág) | vaqueros (pantalón) | Jeans | jean | jeans
    gloves | kesztyű (egy pár) | guantes | Handschuhe | gants | guanti
    jacket | dzseki | chaqueta | Jacke | veste | giacca
    button | gomb | botón | Knopf | bouton | bottone
    pocket | zseb | bolsillo | Hosentasche | poche | tasca
    jumper | pulóver | jersey | Pullover | pull | maglione
    trousers | nadrág | pantalón | Hose | pantalon | pantaloni
    pyjamas | pizsama | pijama | Pyjama | pyjama | pigiama
    umbrella | esernyő | paraguas | Schirm | parapluie | ombrello`),
  school: table(`
    pen | toll (íráshoz) | bolígrafo | Kuli | stylo | penna (per scrivere)
    book | könyv | libro | Buch | livre | libro
    map | térkép | mapa | Landkarte | carte (du monde) | mappa
    desk (school) | iskolapad | pupitre | Schulbank | pupitre | banco (di scuola)
    chair | szék | silla | Stuhl | chaise | sedia
    word | szó | palabra | Wort | mot | parola
    paper | papír | papel | Papier | papier | carta (da scrivere)
    board (school) | tábla (iskolai) | pizarra | Tafel | tableau (de classe) | lavagna
    clock (on the wall) | falióra | reloj (de pared) | Uhr (an der Wand) | horloge | orologio (da muro)
    pencil | ceruza | lápiz | Bleistift | crayon | matita
    ruler (to measure) | vonalzó | regla (para medir) | Lineal | règle (pour mesurer) | righello
    school | iskola | escuela | Schule | école | scuola
    teacher (primary) | tanító | maestro | Lehrer (Klasse 1–4) | maître (d’école) | maestro
    rubber (school) | radír | goma (de borrar) | Radierer | gomme (à effacer) | gomma (scuola)
    letter (A, B, C) | betű | letra | Buchstabe | lettre (A, B, C) | lettera (A, B, C)
    lesson (one hour) | tanóra | clase (una hora) | Stunde (Schule) | cours (à l’école) | lezione (un’ora)
    glue | ragasztó | pegamento | Kleber | colle | colla
    picture (in a book) | kép | imagen | Bild | image | immagine
    scissors | olló | tijeras | Schere | ciseaux | forbici
    computer | számítógép | ordenador | Computer | ordinateur | computer`),
};

export const LESSON_TOPICS = ['mixed', ...Object.keys(TOPICS)];

const withoutNote = (word) => word.replace(/ \(.*/, '');
const plain = (word) => word.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

// A word can be asked if it fits the screen, builds a ladder, and the question does not already spell it.
function isPlayable(answer, question, language) {
  const keys = keysOf(answer.toUpperCase(), language);
  return keys.length >= 3 && keys.length <= 8 && new Set(keys).size >= 3
    && keys.every((key) => ALPHABETS[language].includes(key)) && plain(answer) !== plain(question);
}

// One word from each topic in turn, so that a mix is mixed from the start and still begins with the easiest.
function mix(topics) {
  const longest = Math.max(...topics.map((words) => words.length));
  return Array.from({ length: longest }, (_, i) => topics.flatMap((words) => words.slice(i, i + 1))).flat();
}

const made = {};

// { topic: [{ id, question, answer }] } for a child who speaks one language and learns another.
export function lessonsFor(spoken, learned) {
  const pair = `${spoken}-${learned}`;
  if (!made[pair]) {
    const lessons = Object.entries(TOPICS).map(([topic, rows]) => [topic, rows
      .map((row) => ({ id: withoutNote(row.en), question: row[spoken], answer: withoutNote(row[learned]) }))
      .filter(({ question, answer }) => isPlayable(answer, withoutNote(question), learned))]);
    made[pair] = { mixed: mix(lessons.map(([, words]) => words)), ...Object.fromEntries(lessons) };
  }
  return made[pair];
}
