export interface EventCardView {
  slug: string;
  href: string;
  title: string;
  year: number;
  dateLabel: string;
  date: string;
  location: string;
  category: string;
  categoryLabel: string;
  description: string;
  cover: string;
  coverAlt: string;
  count: number;
  draft: boolean;
}

export interface PhotoView {
  src: string;
  alt: string;
  caption: string;
  width?: number;
  height?: number;
}
