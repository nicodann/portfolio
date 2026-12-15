export type Project = {
  name: string;
  url?: string;
  image_url: { url: string; orientation: "landscape" | "portrait" } | string;
  github_url?: string | { title: string; url: string }[];
  description: string;
  tech: string;
};
