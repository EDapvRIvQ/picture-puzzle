import { useEffect, useState } from "react";
import { libraryImage } from "../library";

export function PuzzleThumb({ id }: { id: string }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    void libraryImage(id)
      .then((blob) => {
        if (!blob || cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  if (!url) return <span className="photo-placeholder puzzle-thumb" />;
  return <img className="puzzle-thumb" src={url} alt="" />;
}
