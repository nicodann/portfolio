export type Project = {
  name: string;
  url?: string;
  image_url: string;
  github_url?: string | { title: string; url: string }[];
  description: string;
  tech: string;
};
