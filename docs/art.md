# Where the paintings and Bible photos come from

This page helps you answer "are we allowed to use this picture?" for every image that came from outside the app. All of them are free to use in a paid app, and none need a credit line.

- **Public domain** means the copyright has run out, because the painter died long ago. Anyone can use the picture.
- **CC0** means the owner gave up their rights, so it works the same way.

## Paintings of Jesus

| File in `assets/photos` | Painting | Painter | Source | License |
| --- | --- | --- | --- | --- |
| `sermon.webp` | Sermon on the Mount | Carl Bloch (1834–1890) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bloch-SermonOnTheMount.jpg) | Public domain |
| `gethsemane.webp` | Christ in Gethsemane | Heinrich Hofmann (1824–1911) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Christ_in_Gethsemane.jpg) | Public domain |
| `wilderness.webp` | Christ in the Wilderness | Ivan Kramskoi (1837–1887) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Kramskoi_Christ_dans_le_d%C3%A9sert.jpg) | Public domain |
| `samaria.webp` | Christ and the Woman of Samaria | Benedetto Luti (1666–1724) | [The Met](https://www.metmuseum.org/art/collection/search/702752) | CC0 |
| `emmaus.webp` | The Supper at Emmaus | Diego Velázquez (1599–1660) | [The Met](https://www.metmuseum.org/art/collection/search/437871) | CC0 |
| `head-of-christ.webp` | Head of Christ | Rembrandt (1606–1669) | [The Met](https://www.metmuseum.org/art/collection/search/437404) | CC0 |
| `healing.webp` | Christ Healing the Blind | El Greco (1541–1614) | [The Met](https://www.metmuseum.org/art/collection/search/436572) | CC0 |
| `storm.webp` | Christ Asleep during the Tempest | Eugène Delacroix (1798–1863) | [The Met](https://www.metmuseum.org/art/collection/search/436176) | CC0 |
| `good-shepherd.webp` | The Good Shepherd | Bernhard Plockhorst (1825–1907) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bernhard_Plockhorst_-_Good_Shephard.jpg) | Public domain |
| `walking-on-water.webp` | The Disciples See Christ Walking on the Water | Henry Ossawa Tanner (1859–1937) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:The_Disciples_See_Christ_Walking_on_the_Water,_by_Henry_Ossawa_Tanner.jpg) | Public domain |

## Bible photos

| File in `assets/photos` | Source | License |
| --- | --- | --- |
| `bible-window.webp` | [rawpixel 3289158](https://www.rawpixel.com/image/3289158/free-photo-image-prayer-law-books-bible) | CC0 |
| `bible-picnic.webp` | [rawpixel 3301640](https://www.rawpixel.com/image/3301640/free-photo-image-picnic-book-bible-images-study) | CC0 |
| `bible-desk.webp` | [rawpixel 3289510](https://www.rawpixel.com/image/3289510/free-photo-image-bible-images-book-photos) | CC0 |

## Adding another one

1. Check the license on the page the picture comes from, because search results often get it wrong. Look for "public domain" or "CC0", and skip pictures from movies, TV shows and living artists.
2. Crop it to 3:2 at about 1200 × 800 with the face in view, so it fits the verse cards, and save it as WebP in `assets/photos`.
3. Add it to `src/data/photos.ts`. If it shows a Bible story, add the verses to `src/data/scenes.ts` too, so it appears whenever that story comes up.
4. Add a row here, so the next person can see where it came from.
