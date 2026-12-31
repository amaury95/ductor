/** The address of an exercise's content; BASE_URL keeps it working under GitHub Pages' /<repo>/. */
export const contentUrl = (route: string) =>
  `${import.meta.env.BASE_URL}content/${route}.json`;

/** The address of a media file under public/content. */
export const mediaUrl = (path: string) =>
  `${import.meta.env.BASE_URL}content/${path}`;

/** The page of a picture on Wikimedia Commons, with its author and licence. */
export const picturePage = (image: string) =>
  image.replace(
    /^.*\/commons\/(?:thumb\/)?\w\/\w\w\/([^/?]+).*$/,
    "https://commons.wikimedia.org/wiki/File:$1",
  );
