// Your memory folders. Each one = a folder tile on the page. Click it and the photos open with its song.
//
// To add your own:
//   1. Make a folder:  public/memories/<id>/   and put your photos (1.webp, 2.jpg ...) and a song (song.mp3) inside.
//   2. Add an entry below. `src` paths start with /memories/...
//   Photos can be .webp .jpg .png. Keep photos under ~300 KB each and songs under ~3 MB so the page stays fast.
//   Only use music you own or that is free to use (CC0, or CC BY with credit). Put the credit in `artist`/`license`.
//
// The sample photos are original placeholder illustrations and the sample songs were generated for this site (CC0).

export const MEMORIES = [
  {
    id: 'hills',
    title: 'Hill station',
    date: 'Winter trip',
    note: 'Mist in the valley and a very slow morning.',
    song: { src: '/memories/hills/song.mp3', title: 'Morning Hills', artist: 'Generated for this site', license: 'CC0' },
    images: [
      { src: '/memories/hills/1.webp', alt: 'Misty blue mountains at dawn', caption: 'first light' },
      { src: '/memories/hills/2.webp', alt: 'A path through pine trees', caption: 'the long way down' },
      { src: '/memories/hills/3.webp', alt: 'Sunset over purple ridges', caption: 'last light' },
    ],
  },
  {
    id: 'golden',
    title: 'Golden hour',
    date: 'Summer',
    note: 'Everything looks better in the last hour of sun.',
    song: { src: '/memories/golden/song.mp3', title: 'Golden Hour', artist: 'Generated for this site', license: 'CC0' },
    images: [
      { src: '/memories/golden/1.webp', alt: 'Orange sand dunes', caption: 'dunes' },
      { src: '/memories/golden/2.webp', alt: 'Sun setting over calm water', caption: 'the long reflection' },
      { src: '/memories/golden/3.webp', alt: 'Birds flying over a dark cliff at sunset', caption: 'heading home' },
    ],
  },
  {
    id: 'night',
    title: 'Night lights',
    date: 'After midnight',
    note: 'Cities are quieter and kinder when most windows are dark.',
    song: { src: '/memories/night/song.mp3', title: 'Night Lights', artist: 'Generated for this site', license: 'CC0' },
    images: [
      { src: '/memories/night/1.webp', alt: 'City skyline at night with lit windows', caption: 'someone is still awake' },
      { src: '/memories/night/2.webp', alt: 'A glowing bridge over dark water', caption: 'the bridge' },
      { src: '/memories/night/3.webp', alt: 'A rooftop under a big moon', caption: 'rooftop' },
    ],
  },
  {
    id: 'ocean',
    title: 'Ocean drift',
    date: 'Coast',
    note: 'No plan, no signal, just waves.',
    song: { src: '/memories/ocean/song.mp3', title: 'Ocean Drift', artist: 'Generated for this site', license: 'CC0' },
    images: [
      { src: '/memories/ocean/1.webp', alt: 'Layered blue waves', caption: 'waves' },
      { src: '/memories/ocean/2.webp', alt: 'A lighthouse at dusk', caption: 'the lighthouse' },
      { src: '/memories/ocean/3.webp', alt: 'A small sailboat on calm sea', caption: 'slow boat' },
    ],
  },
];
