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
// The sample photos are placeholder pictures and the sample song was generated for this site (CC0). Replace them with yours.

const SONG = { src: '/memories/song.mp3', title: 'My song', artist: 'Generated for this site' };

const photo = (n, caption, alt, song = SONG) => ({ src: `/memories/${n}.webp`, alt, caption, song });

export const MEMORY = {
  title: 'Memories',
  photos: [
    photo(1, 'first light', 'Misty blue mountains at dawn'),
    photo(2, 'the long way home', 'Hills fading into the haze'),
    photo(3, 'last light', 'Sunset over purple ridges'),
    photo(4, 'golden hour', 'Warm golden evening sky'),
    photo(5, 'slow evening', 'Soft light settling over the day'),
    photo(6, 'sun going down', 'Sun low on the horizon'),
    photo(7, 'ocean drift', 'Calm ocean waves'),
    photo(8, 'salt air', 'Waves rolling toward the shore'),
    photo(9, 'quiet water', 'Still water at dusk'),
  ],
};
