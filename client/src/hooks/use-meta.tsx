import { useEffect } from "react";

interface UseMetaOptions {
  title?: string;
  description?: string;
  keywords?: string;
}

export function useMeta({ title, description, keywords }: UseMetaOptions) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }

    const ensureMeta = (name: string, content?: string) => {
      if (!content) return;
      let tag = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.name = name;
        document.head.appendChild(tag);
      }
      tag.content = content;
    };

    ensureMeta("description", description);
    ensureMeta("keywords", keywords);
  }, [title, description, keywords]);
}

