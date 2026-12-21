// The memory folder. ONE folder, many photos. Drag a photo to the middle (or click it) and its song plays.
//
// To use your own:
//   1. Put photos and songs in  public/memories/   (any sub-folder is fine).
//   2. Edit the list below. Every photo has its own song. `src` paths start with /memories/...
//   Keep photos under ~300 KB and songs under ~3 MB. Only use music you own or that is free to use (credit it in `artist`).
//
// The sample photos are placeholder illustrations and the songs were generated for this site (CC0). Replace them with yours.

const gen = 'Generated for this site';

export const MEMORY = {
  title: 'Memories',
  photos: [
    { src: '/memories/hills/1.webp',  alt: 'Misty blue mountains at dawn', caption: 'first light',        song: { src: '/memories/hills/song.mp3',  title: 'Morning Hills', artist: gen, license: 'CC0' } },
    { src: '/memories/golden/1.webp', alt: 'Warm golden evening sky',      caption: 'golden hour',        song: { src: '/memories/golden/song.mp3', title: 'Golden Hour',   artist: gen, license: 'CC0' } },
    { src: '/memories/night/1.webp',  alt: 'City lights at night',         caption: 'night lights',       song: { src: '/memories/night/song.mp3',  title: 'Night Lights',  artist: gen, license: 'CC0' } },
    { src: '/memories/ocean/1.webp',  alt: 'Calm ocean waves',             caption: 'ocean drift',        song: { src: '/memories/ocean/song.mp3',  title: 'Ocean Drift',   artist: gen, license: 'CC0' } },
    { src: '/memories/hills/3.webp',  alt: 'Sunset over purple ridges',    caption: 'last light',         song: { src: '/memories/hills/song.mp3',  title: 'Morning Hills', artist: gen, license: 'CC0' } },
    { src: '/memories/night/2.webp',  alt: 'Lit window in a dark street',  caption: 'the quiet part',     song: { src: '/memories/night/song.mp3',  title: 'Night Lights',  artist: gen, license: 'CC0' } },
  ],
};
