import fs from 'node:fs';
import path from 'node:path';
import type { ArtistPool, DecadeFilter, GenreId } from '@musickrillion/shared';

export interface CuratedArtistSeed {
  id: string;
  name: string;
  searchQuery?: string;
  aliases: string[];
  pool: ArtistPool;
  genres: GenreId[];
  decades: DecadeFilter[];
}

interface NormalizationRule {
  canonical: string;
  searchQuery?: string;
  aliases?: string[];
  genres?: GenreId[];
  decades?: DecadeFilter[];
  skip?: boolean;
}

function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normKey(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

// Comprehensive curation map for parents' list typos, aliases, canonical names, genres, and classic decades
const ARTIST_RULES: Record<string, NormalizationRule> = {
  // Skipped / merged duplicates
  'the reaching': { canonical: '', skip: true },
  'medina': { canonical: 'Jorge Medina' },
  'the creator': { canonical: '', skip: true },
  'tyler': {
    canonical: 'Tyler, The Creator',
    aliases: ['Tyler the Creator', 'Tyler'],
    genres: ['hiphop_rap', 'rnb_indie_electronica'],
    decades: ['2010s', '2020s'],
  },
  'ye': {
    canonical: 'Kanye West',
    aliases: ['Ye', 'Yeezy'],
    genres: ['hiphop_rap'],
    decades: ['2000s', '2010s', '2020s'],
  },
  'kanye west': {
    canonical: 'Kanye West',
    aliases: ['Ye', 'Yeezy'],
    genres: ['hiphop_rap'],
    decades: ['2000s', '2010s', '2020s'],
  },
  '¥$': {
    canonical: '¥$',
    searchQuery: 'Kanye West Ty Dolla Sign',
    aliases: ['Vultures', 'Ye and Ty Dolla Sign'],
    genres: ['hiphop_rap'],
    decades: ['2020s'],
  },

  // --- REGIONAL MEXICANO (Ranchera, Banda, Norteño, Corridos) ---
  'vicente fernandez': {
    canonical: 'Vicente Fernández',
    aliases: ['Chente', 'El Charro de Huentitán'],
    genres: ['regional_mexicano'],
    decades: ['70s', '80s', '90s', '2000s'],
  },
  'perdro infabnte': {
    canonical: 'Pedro Infante',
    genres: ['regional_mexicano'],
    decades: ['50s-60s'],
  },
  'jorge negrete': {
    canonical: 'Jorge Negrete',
    genres: ['regional_mexicano'],
    decades: ['50s-60s'],
  },
  'luis aguilar': {
    canonical: 'Luis Aguilar',
    aliases: ['El Gallo Giro'],
    genres: ['regional_mexicano'],
    decades: ['50s-60s'],
  },
  'lola beltran': {
    canonical: 'Lola Beltrán',
    aliases: ['Lola La Grande'],
    genres: ['regional_mexicano'],
    decades: ['50s-60s', '70s'],
  },
  'alejandro fernandez': {
    canonical: 'Alejandro Fernández',
    aliases: ['El Potrillo'],
    genres: ['regional_mexicano', 'pop_balada_es'],
    decades: ['90s', '2000s', '2010s'],
  },
  'pepe aguilar': {
    canonical: 'Pepe Aguilar',
    genres: ['regional_mexicano'],
    decades: ['90s', '2000s', '2010s'],
  },
  'rocio durcal': {
    canonical: 'Rocío Dúrcal',
    aliases: ['La Española Más Mexicana'],
    genres: ['regional_mexicano', 'pop_balada_es'],
    decades: ['70s', '80s', '90s'],
  },
  'juan gabriel': {
    canonical: 'Juan Gabriel',
    aliases: ['Juanga', 'El Divo de Juárez'],
    genres: ['regional_mexicano', 'pop_balada_es'],
    decades: ['70s', '80s', '90s', '2000s'],
  },
  'joan sebastian': {
    canonical: 'Joan Sebastian',
    aliases: ['El Poeta del Pueblo', 'El Rey del Jaripeo'],
    genres: ['regional_mexicano'],
    decades: ['80s', '90s', '2000s'],
  },
  'paquita la del barrio': {
    canonical: 'Paquita la del Barrio',
    aliases: ['Paquita'],
    genres: ['regional_mexicano'],
    decades: ['80s', '90s', '2000s'],
  },
  'carin leon': {
    canonical: 'Carin León',
    genres: ['regional_mexicano'],
    decades: ['2020s'],
  },
  'christian nodal': {
    canonical: 'Christian Nodal',
    aliases: ['Nodal'],
    genres: ['regional_mexicano'],
    decades: ['2010s', '2020s'],
  },
  'carlos y jose': {
    canonical: 'Carlos y José',
    genres: ['regional_mexicano'],
    decades: ['70s', '80s', '90s'],
  },
  'ramon ayala': {
    canonical: 'Ramón Ayala',
    aliases: ['Ramón Ayala y Sus Bravos del Norte'],
    genres: ['regional_mexicano'],
    decades: ['70s', '80s', '90s'],
  },
  'valentin elizalde': {
    canonical: 'Valentín Elizalde',
    aliases: ['El Gallo de Oro'],
    genres: ['regional_mexicano'],
    decades: ['2000s'],
  },
  'el chapo de sinaloa (es un artista????)': {
    canonical: 'El Chapo de Sinaloa',
    genres: ['regional_mexicano'],
    decades: ['2000s', '2010s'],
  },
  'chalino sanchez': {
    canonical: 'Chalino Sánchez',
    genres: ['regional_mexicano'],
    decades: ['90s'],
  },
  'alicia villareal': {
    canonical: 'Alicia Villarreal',
    aliases: ['La Güerita Consentida'],
    genres: ['regional_mexicano'],
    decades: ['90s', '2000s'],
  },
  'grupo limite': {
    canonical: 'Grupo Límite',
    aliases: ['Límite'],
    genres: ['regional_mexicano'],
    decades: ['90s', '2000s'],
  },
  'jenny rivera': {
    canonical: 'Jenni Rivera',
    aliases: ['La Diva de la Banda'],
    genres: ['regional_mexicano'],
    decades: ['2000s', '2010s'],
  },
  'eden munos': {
    canonical: 'Edén Muñoz',
    genres: ['regional_mexicano'],
    decades: ['2020s'],
  },
  'eden munon': {
    canonical: 'Edén Muñoz',
    genres: ['regional_mexicano'],
    decades: ['2020s'],
  },
  'calibre 50': {
    canonical: 'Calibre 50',
    genres: ['regional_mexicano'],
    decades: ['2010s', '2020s'],
  },
  'la arrolladora': {
    canonical: 'La Arrolladora Banda El Limón',
    aliases: ['La Arrolladora'],
    genres: ['regional_mexicano'],
    decades: ['2000s', '2010s'],
  },
  'banda machos': {
    canonical: 'Banda Machos',
    genres: ['regional_mexicano'],
    decades: ['90s', '2000s'],
  },
  'banda maguey': {
    canonical: 'Banda Maguey',
    genres: ['regional_mexicano'],
    decades: ['90s', '2000s'],
  },
  'banda limon': {
    canonical: 'La Original Banda El Limón',
    aliases: ['Banda El Limón', 'Banda Limón'],
    genres: ['regional_mexicano'],
    decades: ['90s', '2000s', '2010s'],
  },
  'quisillos': {
    canonical: 'Banda Cuisillos',
    aliases: ['Cuisillos'],
    genres: ['regional_mexicano'],
    decades: ['90s', '2000s'],
  },
  'jorge medina': {
    canonical: 'Jorge Medina',
    genres: ['regional_mexicano'],
    decades: ['2010s', '2020s'],
  },
  'banda ms': {
    canonical: 'Banda MS',
    aliases: ['Banda MS de Sergio Lizárraga'],
    genres: ['regional_mexicano'],
    decades: ['2010s', '2020s'],
  },
  'banda el recodo': {
    canonical: 'Banda El Recodo',
    aliases: ['El Recodo', 'La Madre de Todas las Bandas'],
    genres: ['regional_mexicano'],
    decades: ['90s', '2000s', '2010s'],
  },
  'los recoditos': {
    canonical: 'Banda Los Recoditos',
    aliases: ['Los Recoditos'],
    genres: ['regional_mexicano'],
    decades: ['2000s', '2010s'],
  },
  'la trakalosa': {
    canonical: 'La Trakalosa de Monterrey',
    searchQuery: 'Edwin Luna y La Trakalosa de Monterrey',
    aliases: ['La Trakalosa', 'Edwin Luna y La Trakalosa de Monterrey'],
    genres: ['regional_mexicano'],
    decades: ['2010s', '2020s'],
  },
  'grupo firme': {
    canonical: 'Grupo Firme',
    genres: ['regional_mexicano'],
    decades: ['2020s'],
  },
  'grupo frontera': {
    canonical: 'Grupo Frontera',
    genres: ['regional_mexicano'],
    decades: ['2020s'],
  },
  'los tigres del norte': {
    canonical: 'Los Tigres del Norte',
    aliases: ['Tigres del Norte'],
    genres: ['regional_mexicano'],
    decades: ['70s', '80s', '90s', '2000s'],
  },
  'los cardenales': {
    canonical: 'Los Cardenales de Nuevo León',
    aliases: ['Los Cardenales'],
    genres: ['regional_mexicano'],
    decades: ['80s', '90s', '2000s'],
  },
  'los invasores': {
    canonical: 'Los Invasores de Nuevo León',
    aliases: ['Los Invasores'],
    genres: ['regional_mexicano'],
    decades: ['80s', '90s', '2000s'],
  },
  'lalo mora': {
    canonical: 'Lalo Mora',
    genres: ['regional_mexicano'],
    decades: ['90s', '2000s'],
  },
  'julion alvarez': {
    canonical: 'Julión Álvarez',
    searchQuery: 'Julion Alvarez y su Norteno Banda',
    aliases: ['Julión Álvarez y Su Norteño Banda'],
    genres: ['regional_mexicano'],
    decades: ['2000s', '2010s', '2020s'],
  },
  'bobby pulido': {
    canonical: 'Bobby Pulido',
    genres: ['regional_mexicano'],
    decades: ['90s', '2000s'],
  },
  'selena quintainlla': {
    canonical: 'Selena',
    aliases: ['Selena Quintanilla', 'La Reina del Tex-Mex'],
    genres: ['regional_mexicano', 'salsa_tropical'],
    decades: ['90s'],
  },
  'los bukis': {
    canonical: 'Los Bukis',
    genres: ['regional_mexicano', 'pop_balada_es'],
    decades: ['70s', '80s', '90s'],
  },
  'marco antonio solis': {
    canonical: 'Marco Antonio Solís',
    aliases: ['El Buki'],
    genres: ['regional_mexicano', 'pop_balada_es'],
    decades: ['80s', '90s', '2000s'],
  },
  'conjunto primavera': {
    canonical: 'Conjunto Primavera',
    genres: ['regional_mexicano'],
    decades: ['90s', '2000s'],
  },
  'jos favela': {
    canonical: 'Joss Favela',
    genres: ['regional_mexicano'],
    decades: ['2010s', '2020s'],
  },
  'banda el mexicano': {
    canonical: 'Mi Banda El Mexicano',
    aliases: ['Banda El Mexicano'],
    genres: ['regional_mexicano', 'salsa_tropical'],
    decades: ['90s'],
  },
  'los acosta': {
    canonical: 'Los Acosta',
    genres: ['regional_mexicano', 'pop_balada_es'],
    decades: ['80s', '90s'],
  },
  'intocable': {
    canonical: 'Intocable',
    genres: ['regional_mexicano'],
    decades: ['90s', '2000s', '2010s'],
  },
  'huracanado': {
    canonical: 'Los Huracanes del Norte',
    aliases: ['Huracanes del Norte'],
    genres: ['regional_mexicano'],
    decades: ['80s', '90s', '2000s'],
  },
  'los tucanes': {
    canonical: 'Los Tucanes de Tijuana',
    aliases: ['Los Tucanes'],
    genres: ['regional_mexicano'],
    decades: ['90s', '2000s'],
  },
  'palomo': {
    canonical: 'Grupo Palomo',
    aliases: ['Palomo'],
    genres: ['regional_mexicano'],
    decades: ['2000s'],
  },
  'peso pluma': {
    canonical: 'Peso Pluma',
    aliases: ['Doble P'],
    genres: ['regional_mexicano'],
    decades: ['2020s'],
  },
  'natanael cano': {
    canonical: 'Natanael Cano',
    aliases: ['Nata'],
    genres: ['regional_mexicano'],
    decades: ['2020s'],
  },
  'junior h': {
    canonical: 'Junior H',
    genres: ['regional_mexicano'],
    decades: ['2020s'],
  },
  'tito double p': {
    canonical: 'Tito Double P',
    genres: ['regional_mexicano'],
    decades: ['2020s'],
  },

  // --- SALSA, CUMBIA Y TROPICAL ---
  'luis enrique': {
    canonical: 'Luis Enrique',
    aliases: ['El Príncipe de la Salsa'],
    genres: ['salsa_tropical'],
    decades: ['80s', '90s', '2000s'],
  },
  'gilberto santa rosa': {
    canonical: 'Gilberto Santa Rosa',
    aliases: ['El Caballero de la Salsa'],
    genres: ['salsa_tropical'],
    decades: ['80s', '90s', '2000s'],
  },
  'marc anthony': {
    canonical: 'Marc Anthony',
    genres: ['salsa_tropical', 'pop_balada_es'],
    decades: ['90s', '2000s', '2010s'],
  },
  'juan luis guerra': {
    canonical: 'Juan Luis Guerra',
    aliases: ['Juan Luis Guerra 4.40'],
    genres: ['salsa_tropical'],
    decades: ['80s', '90s', '2000s'],
  },
  'los angeles azules': {
    canonical: 'Los Ángeles Azules',
    aliases: ['Ángeles Azules'],
    genres: ['salsa_tropical'],
    decades: ['90s', '2010s', '2020s'],
  },
  'angeles azules': {
    canonical: 'Los Ángeles Azules',
    aliases: ['Ángeles Azules'],
    genres: ['salsa_tropical'],
    decades: ['90s', '2010s', '2020s'],
  },
  'frankie ruiz': {
    canonical: 'Frankie Ruiz',
    aliases: ['El Papá de la Salsa'],
    genres: ['salsa_tropical'],
    decades: ['80s', '90s'],
  },
  'david pavon': {
    canonical: 'David Pabón',
    genres: ['salsa_tropical'],
    decades: ['80s', '90s'],
  },
  'eddie santiago': {
    canonical: 'Eddie Santiago',
    genres: ['salsa_tropical'],
    decades: ['80s', '90s'],
  },
  'willie colon': {
    canonical: 'Willie Colón',
    genres: ['salsa_tropical'],
    decades: ['70s', '80s', '90s'],
  },
  'willie gonzales': {
    canonical: 'Willie González',
    genres: ['salsa_tropical'],
    decades: ['80s', '90s'],
  },
  'isaac delgado': {
    canonical: 'Issac Delgado',
    aliases: ['Isaac Delgado'],
    genres: ['salsa_tropical'],
    decades: ['90s', '2000s'],
  },
  'carlos vives': {
    canonical: 'Carlos Vives',
    genres: ['salsa_tropical', 'pop_balada_es'],
    decades: ['90s', '2000s', '2010s'],
  },
  'lalo rodriguez': {
    canonical: 'Lalo Rodríguez',
    genres: ['salsa_tropical'],
    decades: ['80s', '90s'],
  },
  'polo montanez': {
    canonical: 'Polo Montañez',
    genres: ['salsa_tropical'],
    decades: ['2000s'],
  },
  'ruben blades': {
    canonical: 'Rubén Blades',
    genres: ['salsa_tropical'],
    decades: ['70s', '80s', '90s'],
  },
  'grupo niche': {
    canonical: 'Grupo Niche',
    genres: ['salsa_tropical'],
    decades: ['80s', '90s'],
  },
  'adolescents orquesta': {
    canonical: "Adolescent's Orquesta",
    aliases: ['Adolescentes Orquesta', 'Los Adolescentes'],
    genres: ['salsa_tropical'],
    decades: ['90s', '2000s'],
  },
  'maelo ruiz': {
    canonical: 'Maelo Ruiz',
    genres: ['salsa_tropical'],
    decades: ['90s', '2000s'],
  },
  'victor manuel': {
    canonical: 'Víctor Manuelle',
    aliases: ['Victor Manuel'],
    genres: ['salsa_tropical'],
    decades: ['90s', '2000s', '2010s'],
  },
  'rey ruiz': {
    canonical: 'Rey Ruiz',
    genres: ['salsa_tropical'],
    decades: ['90s', '2000s'],
  },
  'galy galeano': {
    canonical: 'Galy Galiano',
    genres: ['salsa_tropical', 'pop_balada_es'],
    decades: ['80s', '90s'],
  },
  'tito nieves': {
    canonical: 'Tito Nieves',
    aliases: ['El Pavarotti de la Salsa'],
    genres: ['salsa_tropical'],
    decades: ['80s', '90s', '2000s'],
  },
  'orquesta guayacana': {
    canonical: 'Guayacán Orquesta',
    aliases: ['Orquesta Guayacán'],
    genres: ['salsa_tropical'],
    decades: ['80s', '90s'],
  },
  'sonora dinamita': {
    canonical: 'La Sonora Dinamita',
    aliases: ['Sonora Dinamita'],
    genres: ['salsa_tropical'],
    decades: ['80s', '90s'],
  },
  'proyecto 1': {
    canonical: 'Proyecto Uno',
    aliases: ['Proyecto 1'],
    genres: ['salsa_tropical'],
    decades: ['90s'],
  },
  'elvis crespo': {
    canonical: 'Elvis Crespo',
    genres: ['salsa_tropical'],
    decades: ['90s', '2000s'],
  },
  'romeo santos': {
    canonical: 'Romeo Santos',
    aliases: ['El Rey de la Bachata'],
    genres: ['salsa_tropical'],
    decades: ['2000s', '2010s', '2020s'],
  },
  'cumbia pedregal': {
    canonical: 'Cumbia Pedregal',
    genres: ['salsa_tropical'],
    decades: ['2020s'],
  },
  'cumbia kings': {
    canonical: 'Kumbia Kings',
    aliases: ['Cumbia Kings'],
    genres: ['salsa_tropical'],
    decades: ['2000s'],
  },
  'laura leon': {
    canonical: 'Laura León',
    aliases: ['La Tesorito'],
    genres: ['salsa_tropical', 'pop_balada_es'],
    decades: ['80s', '90s'],
  },
  'merengue glass': {
    canonical: 'Merenglass',
    aliases: ['Merengue Glass'],
    genres: ['salsa_tropical'],
    decades: ['90s', '2000s'],
  },
  'grupo canaveral': {
    canonical: 'Grupo Cañaveral',
    aliases: ['Cañaveral'],
    genres: ['salsa_tropical'],
    decades: ['90s', '2000s', '2010s'],
  },
  'bob marley': {
    canonical: 'Bob Marley & The Wailers',
    aliases: ['Bob Marley'],
    genres: ['salsa_tropical', 'rock_metal_clasico'],
    decades: ['70s'],
  },
  'charly saa': {
    canonical: 'Charlie Zaa',
    genres: ['salsa_tropical', 'pop_balada_es'],
    decades: ['90s', '2000s'],
  },

  // --- POP & BALADA EN ESPAÑOL ---
  'cristian castro': {
    canonical: 'Cristian Castro',
    genres: ['pop_balada_es'],
    decades: ['90s', '2000s'],
  },
  'luis miguel': {
    canonical: 'Luis Miguel',
    aliases: ['El Sol', 'Luismi', 'El Sol de México'],
    genres: ['pop_balada_es'],
    decades: ['80s', '90s', '2000s'],
  },
  'yuridia': {
    canonical: 'Yuridia',
    genres: ['pop_balada_es', 'regional_mexicano'],
    decades: ['2000s', '2010s', '2020s'],
  },
  'alejandro sans': {
    canonical: 'Alejandro Sanz',
    genres: ['pop_balada_es'],
    decades: ['90s', '2000s', '2010s'],
  },
  'maria jose': {
    canonical: 'María José',
    aliases: ['La Josa'],
    genres: ['pop_balada_es'],
    decades: ['2000s', '2010s'],
  },
  'sandoval': {
    canonical: 'Sandoval',
    genres: ['pop_balada_es'],
    decades: ['2000s', '2010s'],
  },
  'paty cantu': {
    canonical: 'Paty Cantú',
    genres: ['pop_balada_es'],
    decades: ['2000s', '2010s'],
  },
  'belanoba': {
    canonical: 'Belanova',
    genres: ['pop_balada_es'],
    decades: ['2000s', '2010s'],
  },
  'miguel bose': {
    canonical: 'Miguel Bosé',
    genres: ['pop_balada_es'],
    decades: ['80s', '90s', '2000s'],
  },
  'timbiriche': {
    canonical: 'Timbiriche',
    genres: ['pop_balada_es'],
    decades: ['80s', '90s'],
  },
  'mosedades': {
    canonical: 'Mocedades',
    genres: ['pop_balada_es'],
    decades: ['70s', '80s'],
  },
  'pimpinela': {
    canonical: 'Pimpinela',
    genres: ['pop_balada_es'],
    decades: ['80s', '90s'],
  },
  'diego vergaduer': {
    canonical: 'Diego Verdaguer',
    genres: ['pop_balada_es'],
    decades: ['70s', '80s', '90s'],
  },
  'amanda miguel': {
    canonical: 'Amanda Miguel',
    genres: ['pop_balada_es'],
    decades: ['80s', '90s'],
  },
  'roberto carlos': {
    canonical: 'Roberto Carlos',
    genres: ['pop_balada_es'],
    decades: ['70s', '80s', '90s'],
  },
  'napoleon': {
    canonical: 'José María Napoleón',
    aliases: ['Napoleón'],
    genres: ['pop_balada_es'],
    decades: ['70s', '80s'],
  },
  'jose jose': {
    canonical: 'José José',
    aliases: ['El Príncipe de la Canción'],
    genres: ['pop_balada_es'],
    decades: ['70s', '80s', '90s'],
  },
  'los basilos': {
    canonical: 'Bacilos',
    aliases: ['Los Bacilos'],
    genres: ['pop_balada_es'],
    decades: ['2000s'],
  },
  'paolina rubio': {
    canonical: 'Paulina Rubio',
    aliases: ['La Chica Dorada'],
    genres: ['pop_balada_es'],
    decades: ['90s', '2000s'],
  },
  'edith marquez': {
    canonical: 'Edith Márquez',
    genres: ['pop_balada_es'],
    decades: ['90s', '2000s'],
  },
  'shakira': {
    canonical: 'Shakira',
    genres: ['pop_balada_es', 'reggaeton_urbano'],
    decades: ['90s', '2000s', '2010s', '2020s'],
  },
  'danna paola': {
    canonical: 'Danna Paola',
    aliases: ['Danna'],
    genres: ['pop_balada_es'],
    decades: ['2010s', '2020s'],
  },
  'la oreja de van gogh': {
    canonical: 'La Oreja de Van Gogh',
    aliases: ['LODVG'],
    genres: ['pop_balada_es'],
    decades: ['90s', '2000s', '2010s'],
  },
  'kavah': {
    canonical: 'Kabah',
    genres: ['pop_balada_es'],
    decades: ['90s', '2000s'],
  },
  'rbd': {
    canonical: 'RBD',
    genres: ['pop_balada_es'],
    decades: ['2000s'],
  },
  'lasso': {
    canonical: 'Lasso',
    genres: ['pop_balada_es'],
    decades: ['2010s', '2020s'],
  },
  'pablo alboran': {
    canonical: 'Pablo Alborán',
    genres: ['pop_balada_es'],
    decades: ['2010s', '2020s'],
  },
  'natalia lafourcade': {
    canonical: 'Natalia Lafourcade',
    genres: ['pop_balada_es', 'rnb_indie_electronica'],
    decades: ['2000s', '2010s', '2020s'],
  },
  'carlos cuevas': {
    canonical: 'Carlos Cuevas',
    genres: ['pop_balada_es'],
    decades: ['90s', '2000s'],
  },
  'juanes': {
    canonical: 'Juanes',
    genres: ['pop_balada_es', 'rock_es'],
    decades: ['2000s', '2010s'],
  },
  'haash': {
    canonical: 'Ha*Ash',
    aliases: ['Ha Ash', 'Haash'],
    genres: ['pop_balada_es'],
    decades: ['2000s', '2010s', '2020s'],
  },
  'rio roma': {
    canonical: 'Río Roma',
    genres: ['pop_balada_es'],
    decades: ['2010s'],
  },
  'emanuel': {
    canonical: 'Emmanuel',
    genres: ['pop_balada_es'],
    decades: ['80s', '90s'],
  },
  'sin bandera': {
    canonical: 'Sin Bandera',
    genres: ['pop_balada_es'],
    decades: ['2000s', '2010s'],
  },
  'sebastian yatra': {
    canonical: 'Sebastián Yatra',
    genres: ['pop_balada_es', 'reggaeton_urbano'],
    decades: ['2010s', '2020s'],
  },
  'gianluca grignani': {
    canonical: 'Gianluca Grignani',
    genres: ['pop_balada_es'],
    decades: ['90s'],
  },
  'chayanne': {
    canonical: 'Chayanne',
    genres: ['pop_balada_es'],
    decades: ['80s', '90s', '2000s'],
  },
  'arjona': {
    canonical: 'Ricardo Arjona',
    aliases: ['Arjona'],
    genres: ['pop_balada_es'],
    decades: ['90s', '2000s', '2010s'],
  },
  'franco de virta': {
    canonical: 'Franco De Vita',
    genres: ['pop_balada_es'],
    decades: ['80s', '90s', '2000s'],
  },
  'sonbyfour': {
    canonical: 'Son By Four',
    aliases: ['Son by 4'],
    genres: ['pop_balada_es', 'salsa_tropical'],
    decades: ['2000s'],
  },
  'railey barba': {
    canonical: 'Reyli Barba',
    aliases: ['Reyli'],
    genres: ['pop_balada_es'],
    decades: ['2000s', '2010s'],
  },
  'mijares': {
    canonical: 'Mijares',
    aliases: ['Manuel Mijares'],
    genres: ['pop_balada_es'],
    decades: ['80s', '90s'],
  },
  'laura pausini': {
    canonical: 'Laura Pausini',
    genres: ['pop_balada_es'],
    decades: ['90s', '2000s', '2010s'],
  },
  'enrique iglesias': {
    canonical: 'Enrique Iglesias',
    genres: ['pop_balada_es'],
    decades: ['90s', '2000s', '2010s'],
  },
  'la quinta estacion': {
    canonical: 'La Quinta Estación',
    aliases: ['La 5a Estación'],
    genres: ['pop_balada_es'],
    decades: ['2000s'],
  },
  'camila': {
    canonical: 'Camila',
    genres: ['pop_balada_es'],
    decades: ['2000s', '2010s'],
  },
  'reik': {
    canonical: 'Reik',
    genres: ['pop_balada_es'],
    decades: ['2000s', '2010s', '2020s'],
  },
  'cafe quijano': {
    canonical: 'Café Quijano',
    genres: ['pop_balada_es', 'rock_es'],
    decades: ['90s', '2000s'],
  },
  'john cecada': {
    canonical: 'Jon Secada',
    genres: ['pop_balada_es', 'pop_disco_clasico'],
    decades: ['90s'],
  },
  'mecano': {
    canonical: 'Mecano',
    genres: ['pop_balada_es', 'rock_es'],
    decades: ['80s', '90s'],
  },
  'victor garcia': {
    canonical: 'Víctor García',
    genres: ['pop_balada_es'],
    decades: ['2000s'],
  },
  'nicho inojosa': {
    canonical: 'Nicho Hinojosa',
    genres: ['pop_balada_es'],
    decades: ['2000s'],
  },
  'amaury gutierrez': {
    canonical: 'Amaury Gutiérrez',
    genres: ['pop_balada_es'],
    decades: ['2000s'],
  },
  'matise': {
    canonical: 'Matisse',
    genres: ['pop_balada_es'],
    decades: ['2010s', '2020s'],
  },
  'yuri': {
    canonical: 'Yuri',
    genres: ['pop_balada_es'],
    decades: ['80s', '90s'],
  },
  'marta sanchez': {
    canonical: 'Marta Sánchez',
    genres: ['pop_balada_es'],
    decades: ['80s', '90s'],
  },
  'maria conchita alonso': {
    canonical: 'María Conchita Alonso',
    genres: ['pop_balada_es'],
    decades: ['80s'],
  },
  'alberto vazquez': {
    canonical: 'Alberto Vázquez',
    genres: ['pop_balada_es'],
    decades: ['50s-60s', '70s'],
  },
  'maricelda': {
    canonical: 'Marisela',
    aliases: ['La Dama de Hierro'],
    genres: ['pop_balada_es'],
    decades: ['80s', '90s'],
  },
  'tatiana': {
    canonical: 'Tatiana',
    genres: ['pop_balada_es'],
    decades: ['80s', '90s'],
  },
  'jose luis perales': {
    canonical: 'José Luis Perales',
    genres: ['pop_balada_es'],
    decades: ['70s', '80s', '90s'],
  },
  'camilo sexto': {
    canonical: 'Camilo Sesto',
    genres: ['pop_balada_es'],
    decades: ['70s', '80s'],
  },
  'luis fonsi': {
    canonical: 'Luis Fonsi',
    genres: ['pop_balada_es', 'reggaeton_urbano'],
    decades: ['2000s', '2010s'],
  },
  'alex syntec': {
    canonical: 'Aleks Syntek',
    genres: ['pop_balada_es', 'rock_es'],
    decades: ['90s', '2000s'],
  },
  'matute': {
    canonical: 'Matute',
    genres: ['pop_balada_es'],
    decades: ['2010s', '2020s'],
  },
  'ricky martin': {
    canonical: 'Ricky Martin',
    genres: ['pop_balada_es'],
    decades: ['90s', '2000s', '2010s'],
  },
  'vicky carr': {
    canonical: 'Vikki Carr',
    aliases: ['Vicky Carr'],
    genres: ['pop_balada_es'],
    decades: ['70s', '80s'],
  },
  'alejandra avalos': {
    canonical: 'Alejandra Ávalos',
    genres: ['pop_balada_es'],
    decades: ['80s', '90s'],
  },
  'manuela torres': {
    canonical: 'Manoella Torres',
    aliases: ['Manuela Torres'],
    genres: ['pop_balada_es'],
    decades: ['70s', '80s'],
  },
  'rafael': {
    canonical: 'Raphael',
    aliases: ['Rafael'],
    genres: ['pop_balada_es'],
    decades: ['50s-60s', '70s', '80s'],
  },
  'jose luis rodriguez': {
    canonical: 'José Luis Rodríguez',
    aliases: ['El Puma'],
    genres: ['pop_balada_es'],
    decades: ['70s', '80s', '90s'],
  },
  'daniela romo': {
    canonical: 'Daniela Romo',
    genres: ['pop_balada_es'],
    decades: ['80s', '90s'],
  },

  // --- ROCK EN ESPAÑOL ---
  'la union': {
    canonical: 'La Unión',
    genres: ['rock_es'],
    decades: ['80s', '90s'],
  },
  'vilma palmas y vampiros': {
    canonical: 'Vilma Palma e Vampiros',
    aliases: ['Vilma Palma', 'Vilma Palma y Vampiros'],
    genres: ['rock_es'],
    decades: ['90s'],
  },
  'fobia': {
    canonical: 'Fobia',
    genres: ['rock_es'],
    decades: ['90s', '2000s'],
  },
  'soda estereo': {
    canonical: 'Soda Stereo',
    genres: ['rock_es'],
    decades: ['80s', '90s'],
  },
  'el tri': {
    canonical: 'El Tri',
    aliases: ['Álex Lora', 'Three Souls in My Mind'],
    genres: ['rock_es'],
    decades: ['70s', '80s', '90s'],
  },
  'alejandra gusman': {
    canonical: 'Alejandra Guzmán',
    aliases: ['La Guzmán'],
    genres: ['rock_es', 'pop_balada_es'],
    decades: ['80s', '90s', '2000s'],
  },
  'moenia': {
    canonical: 'Moenia',
    genres: ['rock_es', 'rnb_indie_electronica'],
    decades: ['90s', '2000s'],
  },
  'zoe': {
    canonical: 'Zoé',
    genres: ['rock_es', 'rnb_indie_electronica'],
    decades: ['2000s', '2010s'],
  },
  'leon larregui': {
    canonical: 'León Larregui',
    genres: ['rock_es', 'rnb_indie_electronica'],
    decades: ['2010s', '2020s'],
  },
  'elefante': {
    canonical: 'Elefante',
    genres: ['rock_es', 'pop_balada_es'],
    decades: ['2000s'],
  },
  'enanitos verdes': {
    canonical: 'Enanitos Verdes',
    aliases: ['Los Enanitos Verdes'],
    genres: ['rock_es'],
    decades: ['80s', '90s', '2000s'],
  },
  'hombres g': {
    canonical: 'Hombres G',
    genres: ['rock_es'],
    decades: ['80s', '90s'],
  },
  'panteon rococo': {
    canonical: 'Panteón Rococó',
    genres: ['rock_es'],
    decades: ['2000s', '2010s'],
  },
  'brujeria': {
    canonical: 'Brujeria',
    genres: ['rock_es', 'rock_metal_clasico'],
    decades: ['90s', '2000s'],
  },
  'transmetal': {
    canonical: 'Transmetal',
    genres: ['rock_es', 'rock_metal_clasico'],
    decades: ['80s', '90s'],
  },

  // --- ROCK & METAL CLÁSICO ---
  'u2': { canonical: 'U2', genres: ['rock_metal_clasico'], decades: ['80s', '90s', '2000s'] },
  'queen': { canonical: 'Queen', genres: ['rock_metal_clasico'], decades: ['70s', '80s'] },
  'pink floyd': { canonical: 'Pink Floyd', genres: ['rock_metal_clasico'], decades: ['70s', '80s'] },
  'kiss': { canonical: 'KISS', genres: ['rock_metal_clasico'], decades: ['70s', '80s'] },
  'creedance and revival': {
    canonical: 'Creedence Clearwater Revival',
    aliases: ['CCR', 'Creedence'],
    genres: ['rock_metal_clasico'],
    decades: ['50s-60s', '70s'],
  },
  'metallica': { canonical: 'Metallica', genres: ['rock_metal_clasico'], decades: ['80s', '90s', '2000s'] },
  'guns n roses': {
    canonical: "Guns N' Roses",
    aliases: ['Guns N Roses', 'GNR'],
    genres: ['rock_metal_clasico'],
    decades: ['80s', '90s'],
  },
  'bon jovi': { canonical: 'Bon Jovi', genres: ['rock_metal_clasico'], decades: ['80s', '90s', '2000s'] },
  'fools garden': { canonical: 'Fools Garden', genres: ['rock_metal_clasico', 'pop_disco_clasico'], decades: ['90s'] },
  'marlyn mason': { canonical: 'Marilyn Manson', genres: ['rock_metal_clasico'], decades: ['90s', '2000s'] },
  'bryan adams': { canonical: 'Bryan Adams', genres: ['rock_metal_clasico'], decades: ['80s', '90s'] },
  'acdc': { canonical: 'AC/DC', aliases: ['ACDC'], genres: ['rock_metal_clasico'], decades: ['70s', '80s', '90s'] },
  'scorpions': { canonical: 'Scorpions', genres: ['rock_metal_clasico'], decades: ['80s', '90s'] },
  'the outfield': { canonical: 'The Outfield', genres: ['rock_metal_clasico'], decades: ['80s'] },
  'ozzie osborn': { canonical: 'Ozzy Osbourne', genres: ['rock_metal_clasico'], decades: ['80s', '90s'] },
  'black sabbath': { canonical: 'Black Sabbath', genres: ['rock_metal_clasico'], decades: ['70s', '80s'] },
  'chicago': { canonical: 'Chicago', genres: ['rock_metal_clasico', 'pop_disco_clasico'], decades: ['70s', '80s'] },
  'john lenon': { canonical: 'John Lennon', genres: ['rock_metal_clasico'], decades: ['70s'] },
  'the beetles': {
    canonical: 'The Beatles',
    aliases: ['Beatles'],
    genres: ['rock_metal_clasico'],
    decades: ['50s-60s'],
  },
  'kansas': { canonical: 'Kansas', genres: ['rock_metal_clasico'], decades: ['70s'] },
  'the doors': { canonical: 'The Doors', genres: ['rock_metal_clasico'], decades: ['50s-60s', '70s'] },
  'king diamond': { canonical: 'King Diamond', genres: ['rock_metal_clasico'], decades: ['80s', '90s'] },
  'pantera': { canonical: 'Pantera', genres: ['rock_metal_clasico'], decades: ['90s'] },
  'rod stewart': { canonical: 'Rod Stewart', genres: ['rock_metal_clasico', 'pop_disco_clasico'], decades: ['70s', '80s'] },
  'santana': { canonical: 'Santana', aliases: ['Carlos Santana'], genres: ['rock_metal_clasico'], decades: ['70s', '90s', '2000s'] },
  'the police': { canonical: 'The Police', genres: ['rock_metal_clasico'], decades: ['80s'] },
  'no doubt': { canonical: 'No Doubt', genres: ['rock_metal_clasico'], decades: ['90s', '2000s'] },
  'oasis': { canonical: 'Oasis', genres: ['rock_metal_clasico'], decades: ['90s', '2000s'] },
  'hoovas stank': { canonical: 'Hoobastank', genres: ['rock_metal_clasico'], decades: ['2000s'] },
  'the cranberries': {
    canonical: 'The Cranberries',
    aliases: ['Cranberries'],
    genres: ['rock_metal_clasico'],
    decades: ['90s'],
  },
  'alanis morrisete': { canonical: 'Alanis Morissette', genres: ['rock_metal_clasico'], decades: ['90s'] },
  'deftones': { canonical: 'Deftones', genres: ['rock_metal_clasico'], decades: ['90s', '2000s', '2010s'] },
  'radiohead': { canonical: 'Radiohead', genres: ['rock_metal_clasico', 'rnb_indie_electronica'], decades: ['90s', '2000s'] },
  'arctic monkeys': { canonical: 'Arctic Monkeys', genres: ['rock_metal_clasico', 'rnb_indie_electronica'], decades: ['2000s', '2010s', '2020s'] },
  'the strokes': { canonical: 'The Strokes', genres: ['rock_metal_clasico', 'rnb_indie_electronica'], decades: ['2000s', '2010s', '2020s'] },
  'twenty one pilots': { canonical: 'Twenty One Pilots', genres: ['rock_metal_clasico', 'rnb_indie_electronica'], decades: ['2010s', '2020s'] },

  // --- POP & DISCO CLÁSICO ---
  'maria carey': { canonical: 'Mariah Carey', genres: ['pop_disco_clasico'], decades: ['90s', '2000s'] },
  'withey houston': { canonical: 'Whitney Houston', genres: ['pop_disco_clasico'], decades: ['80s', '90s'] },
  'gloria trainor': { canonical: 'Gloria Gaynor', genres: ['pop_disco_clasico'], decades: ['70s', '80s'] },
  'michael jackson': {
    canonical: 'Michael Jackson',
    aliases: ['MJ', 'El Rey del Pop'],
    genres: ['pop_disco_clasico'],
    decades: ['70s', '80s', '90s'],
  },
  'duran duran': { canonical: 'Duran Duran', genres: ['pop_disco_clasico'], decades: ['80s', '90s'] },
  'britney spears': { canonical: 'Britney Spears', genres: ['pop_disco_clasico'], decades: ['90s', '2000s', '2010s'] },
  'west life': { canonical: 'Westlife', genres: ['pop_disco_clasico'], decades: ['90s', '2000s'] },
  'marroon five': { canonical: 'Maroon 5', aliases: ['Maroon Five'], genres: ['pop_disco_clasico'], decades: ['2000s', '2010s'] },
  'five': { canonical: 'Five', aliases: ['5ive'], genres: ['pop_disco_clasico'], decades: ['90s', '2000s'] },
  'tina turner': { canonical: 'Tina Turner', genres: ['pop_disco_clasico', 'rock_metal_clasico'], decades: ['70s', '80s', '90s'] },
  'backstreet boys': { canonical: 'Backstreet Boys', aliases: ['BSB'], genres: ['pop_disco_clasico'], decades: ['90s', '2000s'] },
  'new kids on the block': { canonical: 'New Kids on the Block', aliases: ['NKOTB'], genres: ['pop_disco_clasico'], decades: ['80s', '90s'] },
  'nsync': { canonical: '*NSYNC', aliases: ['NSYNC', 'N Sync'], genres: ['pop_disco_clasico'], decades: ['90s', '2000s'] },
  'cristina aguilera': { canonical: 'Christina Aguilera', genres: ['pop_disco_clasico'], decades: ['90s', '2000s'] },
  'bruno mars': { canonical: 'Bruno Mars', genres: ['pop_disco_clasico', 'rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'prince': { canonical: 'Prince', genres: ['pop_disco_clasico'], decades: ['80s', '90s'] },
  'rihanna': { canonical: 'Rihanna', genres: ['pop_disco_clasico', 'rnb_indie_electronica'], decades: ['2000s', '2010s'] },
  'gilbert o sullivan': { canonical: "Gilbert O'Sullivan", genres: ['pop_disco_clasico'], decades: ['70s'] },
  'lady gaga': { canonical: 'Lady Gaga', genres: ['pop_disco_clasico'], decades: ['2000s', '2010s', '2020s'] },
  'maddona': { canonical: 'Madonna', genres: ['pop_disco_clasico'], decades: ['80s', '90s', '2000s'] },
  'barbara streisand': { canonical: 'Barbra Streisand', aliases: ['Barbara Streisand'], genres: ['pop_disco_clasico'], decades: ['50s-60s', '70s', '80s'] },
  'mailey cirus': { canonical: 'Miley Cyrus', genres: ['pop_disco_clasico'], decades: ['2000s', '2010s', '2020s'] },
  'bee gees': { canonical: 'Bee Gees', genres: ['pop_disco_clasico'], decades: ['70s', '80s'] },
  'josh michael': { canonical: 'George Michael', genres: ['pop_disco_clasico'], decades: ['80s', '90s'] },
  'cindy lauper': { canonical: 'Cyndi Lauper', genres: ['pop_disco_clasico'], decades: ['80s'] },
  'laura bonegan': { canonical: 'Laura Branigan', genres: ['pop_disco_clasico'], decades: ['80s'] },
  'abba': { canonical: 'ABBA', genres: ['pop_disco_clasico'], decades: ['70s', '80s'] },
  'olivia newton john': { canonical: 'Olivia Newton-John', genres: ['pop_disco_clasico'], decades: ['70s', '80s'] },
  'donna summer': { canonical: 'Donna Summer', genres: ['pop_disco_clasico'], decades: ['70s', '80s'] },
  'ariana grande': { canonical: 'Ariana Grande', genres: ['pop_disco_clasico', 'rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'billie eilish': { canonical: 'Billie Eilish', genres: ['pop_disco_clasico', 'rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'lana del rey': { canonical: 'Lana Del Rey', genres: ['pop_disco_clasico', 'rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'theweekend': { canonical: 'The Weeknd', aliases: ['Abel Tesfaye'], genres: ['rnb_indie_electronica', 'pop_disco_clasico'], decades: ['2010s', '2020s'] },
  'the weeknd': { canonical: 'The Weeknd', aliases: ['Abel Tesfaye'], genres: ['rnb_indie_electronica', 'pop_disco_clasico'], decades: ['2010s', '2020s'] },

  // --- REGGAETÓN & URBANO ---
  'pitbull': { canonical: 'Pitbull', aliases: ['Mr. Worldwide'], genres: ['reggaeton_urbano'], decades: ['2000s', '2010s'] },
  'ozuna': { canonical: 'Ozuna', genres: ['reggaeton_urbano'], decades: ['2010s', '2020s'] },
  'don omar': { canonical: 'Don Omar', genres: ['reggaeton_urbano'], decades: ['2000s', '2010s'] },
  'daddy yankee': { canonical: 'Daddy Yankee', aliases: ['El Cangri', 'DY'], genres: ['reggaeton_urbano'], decades: ['2000s', '2010s', '2020s'] },
  'wisin y yandel': { canonical: 'Wisin & Yandel', aliases: ['Wisin y Yandel'], genres: ['reggaeton_urbano'], decades: ['2000s', '2010s'] },
  'bad bunny': { canonical: 'Bad Bunny', aliases: ['Benito', 'El Conejo Malo'], genres: ['reggaeton_urbano'], decades: ['2010s', '2020s'] },
  'rauw alejandro': { canonical: 'Rauw Alejandro', genres: ['reggaeton_urbano'], decades: ['2020s'] },
  'maluma': { canonical: 'Maluma', genres: ['reggaeton_urbano'], decades: ['2010s', '2020s'] },
  'karol g': { canonical: 'KAROL G', aliases: ['La Bichota'], genres: ['reggaeton_urbano'], decades: ['2010s', '2020s'] },
  'manuel turizo': { canonical: 'Manuel Turizo', genres: ['reggaeton_urbano', 'pop_balada_es'], decades: ['2010s', '2020s'] },
  'la factoria': { canonical: 'La Factoría', genres: ['reggaeton_urbano'], decades: ['2000s'] },
  'chino y nacho': { canonical: 'Chino & Nacho', aliases: ['Chino y Nacho'], genres: ['reggaeton_urbano', 'salsa_tropical'], decades: ['2010s'] },
  'nigga': { canonical: 'Flex', searchQuery: 'Nigga Flex', aliases: ['Nigga'], genres: ['reggaeton_urbano'], decades: ['2000s'] },
  'alvaro diaz': { canonical: 'Alvaro Diaz', genres: ['reggaeton_urbano'], decades: ['2020s'] },
  'arcangel': { canonical: 'Arcángel', genres: ['reggaeton_urbano'], decades: ['2000s', '2010s', '2020s'] },
  'c. tangana': { canonical: 'C. Tangana', aliases: ['El Madrileño'], genres: ['reggaeton_urbano', 'pop_balada_es'], decades: ['2010s', '2020s'] },
  'eladio carrion': { canonical: 'Eladio Carrion', genres: ['reggaeton_urbano', 'hiphop_rap'], decades: ['2020s'] },
  'feid': { canonical: 'Feid', aliases: ['Ferxxo'], genres: ['reggaeton_urbano'], decades: ['2020s'] },
  'jhayco': { canonical: 'JHAYCO', aliases: ['Jhay Cortez'], genres: ['reggaeton_urbano'], decades: ['2010s', '2020s'] },
  'jowell & randy': { canonical: 'Jowell & Randy', genres: ['reggaeton_urbano'], decades: ['2000s', '2010s', '2020s'] },
  'mora': { canonical: 'Mora', genres: ['reggaeton_urbano'], decades: ['2020s'] },
  'myke towers': { canonical: 'Myke Towers', genres: ['reggaeton_urbano'], decades: ['2010s', '2020s'] },
  'nsqk': { canonical: 'Nsqk', genres: ['reggaeton_urbano', 'rnb_indie_electronica'], decades: ['2020s'] },
  'omar courtz': { canonical: 'Omar Courtz', genres: ['reggaeton_urbano'], decades: ['2020s'] },
  'sky rompiendo': { canonical: 'Sky Rompiendo', genres: ['reggaeton_urbano'], decades: ['2010s', '2020s'] },
  'tainy': { canonical: 'Tainy', genres: ['reggaeton_urbano'], decades: ['2010s', '2020s'] },
  'young miko': { canonical: 'Young Miko', genres: ['reggaeton_urbano'], decades: ['2020s'] },
  'nengo flow': { canonical: 'Ñengo Flow', genres: ['reggaeton_urbano'], decades: ['2010s', '2020s'] },

  // --- HIP-HOP / RAP (Parents + Notable Leo) ---
  'eminem': { canonical: 'Eminem', aliases: ['Slim Shady', 'Marshall Mathers'], genres: ['hiphop_rap'], decades: ['90s', '2000s', '2010s', '2020s'] },
  'snoop dogg': { canonical: 'Snoop Dogg', aliases: ['Snoop'], genres: ['hiphop_rap'], decades: ['90s', '2000s', '2010s'] },
  'will smith': { canonical: 'Will Smith', aliases: ['The Fresh Prince'], genres: ['hiphop_rap', 'pop_disco_clasico'], decades: ['90s', '2000s'] },
  'babo': { canonical: 'Cartel de Santa', aliases: ['Babo'], genres: ['hiphop_rap'], decades: ['2000s', '2010s', '2020s'] },
  'santa fe klan': { canonical: 'Santa Fe Klan', genres: ['hiphop_rap', 'regional_mexicano'], decades: ['2020s'] },
  'kendrick lamar': { canonical: 'Kendrick Lamar', aliases: ['KDot', 'K.Dot'], genres: ['hiphop_rap'], decades: ['2010s', '2020s'] },
  'drake': { canonical: 'Drake', aliases: ['Drizzy', 'Champagne Papi'], genres: ['hiphop_rap', 'rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'travis scott': { canonical: 'Travis Scott', aliases: ['La Flame'], genres: ['hiphop_rap'], decades: ['2010s', '2020s'] },
  'jay-z': { canonical: 'JAY-Z', aliases: ['Jay Z', 'Hov'], genres: ['hiphop_rap'], decades: ['90s', '2000s', '2010s'] },
  'nas': { canonical: 'Nas', genres: ['hiphop_rap'], decades: ['90s', '2000s', '2010s', '2020s'] },
  'lil wayne': { canonical: 'Lil Wayne', aliases: ['Weezy'], genres: ['hiphop_rap'], decades: ['2000s', '2010s'] },
  'andre 3000': { canonical: 'André 3000', aliases: ['Andre 3000'], genres: ['hiphop_rap'], decades: ['90s', '2000s'] },

  // --- R&B, INDIE & ELECTRÓNICA ---
  'daft punk': { canonical: 'Daft Punk', genres: ['rnb_indie_electronica'], decades: ['90s', '2000s', '2010s'] },
  'gorillaz': { canonical: 'Gorillaz', genres: ['rnb_indie_electronica', 'rock_metal_clasico'], decades: ['2000s', '2010s', '2020s'] },
  'frank ocean': { canonical: 'Frank Ocean', genres: ['rnb_indie_electronica'], decades: ['2010s'] },
  'sza': { canonical: 'SZA', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'kali uchis': { canonical: 'Kali Uchis', genres: ['rnb_indie_electronica', 'pop_balada_es'], decades: ['2010s', '2020s'] },
  'tame impala': { canonical: 'Tame Impala', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'the marias': { canonical: 'The Marías', genres: ['rnb_indie_electronica'], decades: ['2020s'] },
  'clairo': { canonical: 'Clairo', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'cigarettes after sex': { canonical: 'Cigarettes After Sex', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'beach house': { canonical: 'Beach House', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'mac demarco': { canonical: 'Mac DeMarco', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'men i trust': { canonical: 'Men I Trust', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'laufey': { canonical: 'Laufey', genres: ['rnb_indie_electronica'], decades: ['2020s'] },
  'joji': { canonical: 'Joji', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'steve lacy': { canonical: 'Steve Lacy', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'daniel caesar': { canonical: 'Daniel Caesar', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'brent faiyaz': { canonical: 'Brent Faiyaz', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'giveon': { canonical: 'GIVĒON', aliases: ['Giveon'], genres: ['rnb_indie_electronica'], decades: ['2020s'] },
  'sampha': { canonical: 'Sampha', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'james blake': { canonical: 'James Blake', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'kaytranada': { canonical: 'KAYTRANADA', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'tems': { canonical: 'Tems', genres: ['rnb_indie_electronica'], decades: ['2020s'] },
  'partynextdoor': { canonical: 'PARTYNEXTDOOR', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'chris brown': { canonical: 'Chris Brown', genres: ['rnb_indie_electronica'], decades: ['2000s', '2010s', '2020s'] },
  'calvin harris': { canonical: 'Calvin Harris', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'david guetta': { canonical: 'David Guetta', genres: ['rnb_indie_electronica'], decades: ['2000s', '2010s', '2020s'] },
  'martin garrix': { canonical: 'Martin Garrix', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'hardwell': { canonical: 'Hardwell', genres: ['rnb_indie_electronica'], decades: ['2010s'] },
  'skrillex': { canonical: 'Skrillex', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'tiesto': { canonical: 'Tiësto', aliases: ['Tiesto'], genres: ['rnb_indie_electronica'], decades: ['2000s', '2010s', '2020s'] },
  'diplo': { canonical: 'Diplo', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'don diablo': { canonical: 'Don Diablo', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'kshmr': { canonical: 'KSHMR', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'r3hab': { canonical: 'R3HAB', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'timmy trumpet': { canonical: 'Timmy Trumpet', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'bassjackers': { canonical: 'Bassjackers', genres: ['rnb_indie_electronica'], decades: ['2010s'] },
  'brooks': { canonical: 'Brooks', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'marnik': { canonical: 'Marnik', genres: ['rnb_indie_electronica'], decades: ['2010s'] },
  'justice': { canonical: 'Justice', genres: ['rnb_indie_electronica'], decades: ['2000s', '2010s', '2020s'] },
  'rex orange county': { canonical: 'Rex Orange County', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'julian casablancas': { canonical: 'Julian Casablancas', genres: ['rnb_indie_electronica', 'rock_metal_clasico'], decades: ['2000s', '2010s'] },
  'foushee': { canonical: 'Fousheé', genres: ['rnb_indie_electronica'], decades: ['2020s'] },
  'yebba': { canonical: 'Yebba', genres: ['rnb_indie_electronica'], decades: ['2020s'] },
  'willow': { canonical: 'WILLOW', genres: ['rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'doja cat': { canonical: 'Doja Cat', genres: ['rnb_indie_electronica', 'hiphop_rap'], decades: ['2010s', '2020s'] },
  'idealism': { canonical: 'Idealism', genres: ['rnb_indie_electronica'], decades: ['2010s'] },
  'mustafa': { canonical: 'Mustafa', genres: ['rnb_indie_electronica'], decades: ['2020s'] },
  'benny blanco': { canonical: 'benny blanco', genres: ['rnb_indie_electronica', 'pop_disco_clasico'], decades: ['2010s', '2020s'] },
  'pharrell williams': { canonical: 'Pharrell Williams', aliases: ['Pharrell'], genres: ['rnb_indie_electronica', 'hiphop_rap'], decades: ['2000s', '2010s'] },
  'anderson .paak': { canonical: 'Anderson .Paak', genres: ['rnb_indie_electronica', 'hiphop_rap'], decades: ['2010s', '2020s'] },
  'bilal': { canonical: 'Bilal', genres: ['rnb_indie_electronica'], decades: ['2000s', '2010s'] },
  'anna wise': { canonical: 'Anna Wise', genres: ['rnb_indie_electronica'], decades: ['2010s'] },
  'diana gordon': { canonical: 'Diana Gordon', genres: ['rnb_indie_electronica'], decades: ['2010s'] },
  'the-dream': { canonical: 'The-Dream', genres: ['rnb_indie_electronica'], decades: ['2000s', '2010s'] },
  'tory lanez': { canonical: 'Tory Lanez', genres: ['rnb_indie_electronica', 'hiphop_rap'], decades: ['2010s', '2020s'] },
  '6lack': { canonical: '6LACK', genres: ['rnb_indie_electronica', 'hiphop_rap'], decades: ['2010s', '2020s'] },
  'post malone': { canonical: 'Post Malone', genres: ['hiphop_rap', 'rnb_indie_electronica'], decades: ['2010s', '2020s'] },
  'the kid laroi': { canonical: 'The Kid LAROI', genres: ['rnb_indie_electronica', 'hiphop_rap'], decades: ['2020s'] },
  'travis barker': { canonical: 'Travis Barker', genres: ['rock_metal_clasico', 'hiphop_rap'], decades: ['2000s', '2010s', '2020s'] },
};

function defaultGenresForLeoArtist(_name: string): GenreId[] {
  // Most remaining unmapped entries in Leo's list are modern Hip-Hop / Trap / Rap artists
  return ['hiphop_rap'];
}

function defaultDecadesForLeoArtist(): DecadeFilter[] {
  return ['2010s', '2020s'];
}

function curate(): void {
  const rootDir = path.resolve(process.cwd());
  const rawDir = path.join(rootDir, 'apps/backend/src/data/raw');
  const leoPath = path.join(rawDir, 'artistas-leo-filtrado.txt');
  const papasPath = path.join(rawDir, 'lista_artistas_papas.txt');

  const leoRaw = fs
    .readFileSync(leoPath, 'utf-8')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const papasLines = fs
    .readFileSync(papasPath, 'utf-8')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const papasRaw: string[] = [];
  for (const line of papasLines.slice(1)) {
    for (const part of line.split(',')) {
      const cleaned = part.trim();
      if (cleaned) papasRaw.push(cleaned);
    }
  }

  const bySlug = new Map<string, CuratedArtistSeed>();

  function upsert(rawName: string, sourcePool: 'leo' | 'papas') {
    const key = normKey(rawName);
    const rule = ARTIST_RULES[key];
    if (rule?.skip) return;

    const canonical = rule?.canonical || rawName;
    const id = slugify(canonical);
    if (!id) return;

    const existing = bySlug.get(id);
    if (existing) {
      if (existing.pool !== sourcePool) {
        existing.pool = 'ambos';
      }
      if (rule?.aliases) {
        for (const a of rule.aliases) {
          if (!existing.aliases.includes(a)) existing.aliases.push(a);
        }
      }
      return;
    }

    const genres: GenreId[] =
      rule?.genres ?? (sourcePool === 'leo' ? defaultGenresForLeoArtist(canonical) : ['pop_balada_es']);
    const decades: DecadeFilter[] =
      rule?.decades ?? (sourcePool === 'leo' ? defaultDecadesForLeoArtist() : ['90s', '2000s']);

    bySlug.set(id, {
      id,
      name: canonical,
      searchQuery: rule?.searchQuery,
      aliases: rule?.aliases ? [...rule.aliases] : [],
      pool: sourcePool,
      genres,
      decades,
    });
  }

  for (const raw of papasRaw) upsert(raw, 'papas');
  for (const raw of leoRaw) upsert(raw, 'leo');

  const result = Array.from(bySlug.values()).sort((a, b) => a.name.localeCompare(b.name, 'es'));

  const outPath = path.join(rootDir, 'apps/backend/src/data/artists-seed.json');
  fs.writeFileSync(outPath, JSON.stringify(result, null, 2), 'utf-8');

  const counts = {
    total: result.length,
    papas: result.filter((a) => a.pool === 'papas').length,
    leo: result.filter((a) => a.pool === 'leo').length,
    ambos: result.filter((a) => a.pool === 'ambos').length,
  };
  console.log('Curated artists-seed.json:', counts);
  console.log(
    'Crossover artists:',
    result.filter((a) => a.pool === 'ambos').map((a) => a.name)
  );
}

curate();
