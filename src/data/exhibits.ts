export type RoomId = 'main-salon' | 'adjoining-room';

export interface ExhibitItem {
  id: string;
  indexLabel: string;
  shortTitle: string;
  title: string;
  artist: string;
  year: string;
  medium: string;
  category: string;
  description: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  room: RoomId;
}

export const ROOM_DIMENSIONS = {
  width: 13.4,
  depth: 10.6,
  height: 4.6,
  halfW: 6.7,
  halfD: 5.3,
  // Adjoining room (Hall II: Nikoloz Baratashvili Hologram & Memorial Hall)
  room2Width: 9.6,
  room2Depth: 9.0,
  doorWidth: 1.88,
  doorHeight: 3.12,
  doorCenterZ: 0,
};

export const MAIN_SALON_START = {
  pos: [0.6, 1.76, 1.85] as [number, number, number],
  target: [-0.8, 1.65, -4.6] as [number, number, number],
};

export const ADJOINING_ROOM_START = {
  pos: [7.85, 1.72, 0.0] as [number, number, number],
  target: [14.2, 1.68, 0.0] as [number, number, number],
};

export const EXHIBITS: ExhibitItem[] = [
  // =========================================================================
  // HALL I — LITERARY & MUSIC SALON
  // =========================================================================
  {
    id: 'weinbach-piano',
    indexLabel: '01',
    shortTitle: 'I. Weinbach Piano',
    title: 'Weinbach Grand Piano & Floral Vase',
    artist: 'Musical Salon Centerpiece',
    year: 'c. 1895',
    medium: 'Polished Mahogany, Brass Pedals & Cut-Glass Vase',
    category: 'Musical Instrument',
    description:
      'Anchored at the left of the emerald salon wall, this polished mahogany Weinbach baby grand piano features an open lid propped on its mahogany stick, full 88-key ivory and ebony keyboard, open chamber score on the music desk, leather bench, and a cut-glass vase of white and cream garden roses.',
    cameraPos: [-3.15, 1.82, 0.95],
    cameraTarget: [-4.2, 1.24, -4.15],
    room: 'main-salon',
  },
  {
    id: 'porcelain-vitrine',
    indexLabel: '02',
    shortTitle: 'II. Porcelain Vitrine',
    title: 'Recessed Porcelain & Tea Service Vitrine',
    artist: 'Decorative Arts Niche',
    year: '19th Century',
    medium: 'Hand-Painted Cobalt Porcelain & Embroidered Lace',
    category: 'Recessed Wall Vitrine',
    description:
      'Built directly into the deep emerald wall and lit by warm overhead museum spots, this vertical glass niche showcases cobalt-and-gold decorative wall plates alongside a fine white porcelain teapot, sugar bowl, and teacups resting on embroidered lace.',
    cameraPos: [-1.85, 1.88, -0.85],
    cameraTarget: [-2.05, 1.88, -5.05],
    room: 'main-salon',
  },
  {
    id: 'historical-mural',
    indexLabel: '03',
    shortTitle: 'III. Street Mural',
    title: '19th-Century Tbilisi Chronicle & Rococo Seating',
    artist: 'Historical Archive & Seating Ensemble',
    year: '1880s–1910s',
    medium: 'Teal Typography Panel, Sepia Architectural Print & Louis XV Chairs',
    category: 'Wall Installation',
    description:
      'A monumental two-part graphic wall installation pairing a teal poetic index with a sepia architectural view of historic Tbilisi facades. Below stands a carved walnut round table draped in patterned Caucasian tapestry, crowned with an urn of autumn marigolds and flanked by two Aubusson floral Rococo armchairs.',
    cameraPos: [0.72, 1.82, 0.95],
    cameraTarget: [0.72, 1.66, -4.85],
    room: 'main-salon',
  },
  {
    id: 'artifacts-vitrine',
    indexLabel: '04',
    shortTitle: 'IV. Miniatures Vitrine',
    title: 'Right Recessed Vitrine of Portraits & Manuscripts',
    artist: 'Personal Memorabilia Niche',
    year: 'Late 19th Century',
    medium: 'Gilt Miniature Frames, Porcelain & Open Ledger',
    category: 'Recessed Wall Vitrine',
    description:
      'Flanking the right edge of the emerald wall, this illuminated vertical vitrine preserves intimate gilt-framed miniature portraits, a painted porcelain charger, an open handwritten manuscript ledger, and heirloom vessels.',
    cameraPos: [3.25, 1.88, -0.75],
    cameraTarget: [3.55, 1.88, -5.05],
    room: 'main-salon',
  },
  {
    id: 'gallery-wall',
    indexLabel: '05',
    shortTitle: 'V. Gallery Wall & Corner',
    title: 'Two-Tone Salon Gallery Wall & Corner Lamp Seating',
    artist: 'Literary & Artistic Circle',
    year: '19th Century',
    medium: '14 Framed Portraits, Manuscripts, Corner Chairs & Kerosene Lamp',
    category: 'Gallery Wall & Corner',
    description:
      'Divided horizontally into an upper charcoal-black gallery field and an olive-moss wainscot, the west wall displays fourteen salon-hung portraits and framed manuscripts. Tucked into the south-west corner, two Louis XV floral armchairs flank a golden-ochre draped table holding a tall brass kerosene lamp.',
    cameraPos: [-0.95, 1.82, 0.55],
    cameraTarget: [-6.25, 1.88, 0.45],
    room: 'main-salon',
  },
  {
    id: 'sofa-writings',
    indexLabel: '06',
    shortTitle: 'VI. Sofa & Writings',
    title: 'Rococo Floral Settee & Archival Chronicle Panel',
    artist: 'South Wall Reading Alcove',
    year: 'c. 1890',
    medium: 'Carved Walnut, Aubusson Tapestry & Gilt-Ruled Chronicle Panel',
    category: 'Seating & Wall Text',
    description:
      'Positioned parallel to the south-west wall beside the corner chairs, the carved double-arch Rococo floral settee faces into the salon beneath a tall dark-emerald panel of historic literary inscriptions and archival dates.',
    cameraPos: [-3.55, 1.78, 0.15],
    cameraTarget: [-4.25, 1.62, 4.95],
    room: 'main-salon',
  },
  {
    id: 'brass-samovar',
    indexLabel: '07',
    shortTitle: 'VII. Samovar & Windows',
    title: 'Ebony Console Table, Brass Samovar & Twin Shuttered Windows',
    artist: 'Hospitality & Daylight Alcove',
    year: 'c. 1890',
    medium: 'Hammered Brass Samovar, Carved Ebony Table & White Shutters',
    category: 'Window Wall Ensemble',
    description:
      'Framed between two tall recessed windows whose white painted wooden shutters cast natural daylight across the geometric parquet floor, an intricately carved ebony-walnut console table presents a gleaming brass samovar, tray, and drip bowl before an archival chronicle panel.',
    cameraPos: [0.85, 1.78, 0.25],
    cameraTarget: [1.15, 1.48, 4.75],
    room: 'main-salon',
  },
  {
    id: 'east-doorway',
    indexLabel: '08',
    shortTitle: 'VIII. Adjoining Door',
    title: 'Double-Leaf Museum Portal to Hall II',
    artist: 'Architectural Threshold',
    year: '19th Century',
    medium: 'Carved Emerald-Lacquered Wood & Cast Brass Hardware',
    category: 'Room Transition',
    description:
      'Set into the eastern salon wall, these tall double-leaf paneled doors connect the Literary & Music Salon to the Nikoloz Baratashvili Memorial & Hologram Hall.',
    cameraPos: [2.1, 1.78, 0.0],
    cameraTarget: [6.65, 1.75, 0.0],
    room: 'main-salon',
  },

  // =========================================================================
  // HALL II — NIKOLOZ BARATASHVILI HOLOGRAM & MEMORIAL WING
  // =========================================================================
  {
    id: 'merani-pyramid',
    indexLabel: '01',
    shortTitle: 'I. Merani Hologram',
    title: 'Inverted Glass Pyramid — Galloping Merani Hologram',
    artist: 'Nikoloz Baratashvili Memorial Installation',
    year: 'Contemporary Exhibition',
    medium: 'Four-Sided Beveled Optical Glass & Cyan Projection',
    category: 'Holographic Sculpture',
    description:
      'Standing on the left side of the dark charcoal gallery in front of an amber-lit wall niche, an inverted four-sided glass pyramid projects a luminous cyan horse in continuous gallop—evoking "Merani", Nikoloz Baratashvili’s iconic Romantic poem of boundless flight.',
    cameraPos: [8.45, 1.76, -0.35],
    cameraTarget: [9.55, 1.56, -2.55],
    room: 'adjoining-room',
  },
  {
    id: 'video-monitors',
    indexLabel: '02',
    shortTitle: 'II. Chronicle Screens',
    title: 'Twin Audio-Visual Chronicles of Nikoloz Baratashvili',
    artist: '19th-Century Tbilisi Multimedia Archive',
    year: 'Contemporary Exhibition',
    medium: 'Dual Recessed Wall Monitors & Museum Headphones',
    category: 'Multimedia Archive',
    description:
      'Mounted along the right wall with hanging visitor headphones below each screen, these twin museum monitors play atmospheric animated scenes of nineteenth-century Tbilisi streets alongside visual chronicles of the poet’s life and verse.',
    cameraPos: [9.25, 1.72, 1.15],
    cameraTarget: [10.45, 1.62, 4.25],
    room: 'adjoining-room',
  },
  {
    id: 'mirror-hologram',
    indexLabel: '03',
    shortTitle: 'III. Baratashvili Mirror',
    title: 'Arched Pepper’s-Ghost Mirror Projection',
    artist: 'Recitation Hall Centerpiece',
    year: 'Contemporary Exhibition',
    medium: 'Trapezoidal Semi-Reflective Glass, Ceiling Projector & Slate Parapet',
    category: 'Optical Mirror Stage',
    description:
      'Framed within the wide arched opening above a slate parapet wall and parchment placard, a tall trapezoidal mirror reflects an overhead projection—summoning a luminous holographic apparition of Nikoloz Baratashvili reading from his notebook against the historic furniture beyond.',
    cameraPos: [9.25, 1.74, 0.0],
    cameraTarget: [12.75, 1.78, 0.0],
    room: 'adjoining-room',
  },
  {
    id: 'memorial-alcove',
    indexLabel: '04',
    shortTitle: 'IV. Memorial Alcove',
    title: 'Back Memorial Room: Wardrobe, Chairs, Lamp & Book Table',
    artist: '19th-Century Domestic Reconstruction',
    year: '1830s–1840s',
    medium: 'Carved Walnut Armoire, Floral Chairs, Brass Candle Lamp & Open Book',
    category: 'Historic Interior',
    description:
      'Visible directly through the arched mirror stage, the back wall preserves a quiet nineteenth-century study: a three-bay carved walnut wardrobe, two floral Rococo chairs flanking a slender pedestal table with a tall brass candle lamp, a gilt wall sconce, and a small carved table holding an open antique book.',
    cameraPos: [10.35, 1.72, 0.0],
    cameraTarget: [15.4, 1.48, 0.1],
    room: 'adjoining-room',
  },
];
