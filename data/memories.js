// The memory folder: 9 photos, each with a song. Drag a photo to the middle (or click it) and its song plays.
//
// HOW TO USE YOUR OWN
//   Photos: save 9 pictures as  public/memories/1.webp ... 9.webp  (jpg/png also fine: just change the extension below).
//           Square-ish works best, under ~300 KB each.
//   Song:   save your song as   public/memories/song.mp3   (under ~3 MB). By default EVERY photo plays this song.
//   Different song for one photo? Save it as public/memories/3.mp3 (say) and add  { src: '/memories/3.mp3', title: 'Name' }  as the last
//           argument of that photo's line below.
//   Captions: change the words in quotes. Only use music you own or that is free to use, and credit it in `artist`.
//
// Each photo has its own original, CC0 track (public/memories/N.mp3). To use your own song, save it over that file (only music you own or that is free to use).

const SONG = { src: '/memories/song.mp3', title: 'My song', artist: 'Generated for this site' };

const TITLES = {1: 'Open Sky', 2: 'Horizon Dusk', 3: 'Golden Hour', 4: 'Graphite Lo-fi', 5: 'Above the Clouds', 6: 'Music Box Waltz', 7: 'Night Walk', 8: 'Sand and Shades', 9: 'Salt Air'};
const mk = (n, title) => ({ src: `/memories/${n}.mp3`, title, artist: 'Original, CC0 (generated for this site)' });
const photo = (n, caption, alt, song = mk(n, TITLES[n])) => ({ src: `/memories/${n}.webp`, alt, caption, song });

export const MEMORY = {
  title: 'Memories',
  photos: [
    photo(1, 'blue sky, two birds', 'Blue sky with clouds and two birds over green trees'),
    photo(2, 'me and the horizon', 'Silhouette of me standing on a wet beach at dusk'),
    photo(3, 'golden hour', 'Me sitting on a rock by the sea in golden light'),
    photo(4, 'graphite and ink', 'A pencil and ink drawing of an anime character, signed'),
    photo(5, 'above the clouds', 'An aeroplane wing beside a huge white cloud'),
    photo(6, 'the wizard and the lights', 'A small Harry Potter figure among glowing fairy lights'),
    photo(7, 'night walk', 'The moon glowing through clouds above tall trees'),
    photo(8, 'sand and shades', 'Sunglasses on a beach, softly out of focus'),
    photo(9, 'salt air', 'Me standing on dark rocks with waves behind'),
  ],
};
