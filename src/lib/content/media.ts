export interface MediaVideo {
  id: string;
  title: string;
  kind: "Campaign" | "Product demo" | "Lifestyle" | "Promo";
  src: string;
  poster: string;
  /** seconds */
  duration: number;
  /** Optional product or collection link */
  href?: string;
  /** Wider cards read as "feature" films in the ribbon */
  wide?: boolean;
  sample?: boolean;
}

/**
 * Media library. These are sample films made from the product photos;
 * phase 7 adds uploading real promotional videos in the admin (Video model).
 */
export const videos: MediaVideo[] = [
  { id: "evening-edit", title: "The Evening Edit", kind: "Campaign", src: "/media/evening-edit.mp4", poster: "/media/evening-edit.jpg", duration: 8, href: "/collections/evening-out", wide: true, sample: true },
  { id: "dome", title: "Dome Satchel, up close", kind: "Product demo", src: "/media/dome-satchel-up-close.mp4", poster: "/media/dome-satchel-up-close.jpg", duration: 8, href: "/product/mk-dome-satchel", sample: true },
  { id: "desk", title: "At the writing desk", kind: "Lifestyle", src: "/media/the-writing-desk.mp4", poster: "/media/the-writing-desk.jpg", duration: 8, href: "/collections/the-writing-desk", sample: true },
  { id: "shelf", title: "The gentleman's shelf", kind: "Campaign", src: "/media/gentlemans-shelf.mp4", poster: "/media/gentlemans-shelf.jpg", duration: 8, href: "/collections/the-gentlemans-shelf", wide: true, sample: true },
  { id: "weekender", title: "Packing for the weekend", kind: "Lifestyle", src: "/media/the-weekender.mp4", poster: "/media/the-weekender.jpg", duration: 8, href: "/collections/the-weekender", sample: true },
  { id: "suede", title: "New in: suede", kind: "Promo", src: "/media/new-in-suede.mp4", poster: "/media/new-in-suede.jpg", duration: 8, href: "/product/suede-east-west-bag", sample: true },
];
