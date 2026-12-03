import { useEffect, useState } from "react";
import { BottomNav } from "../components/BottomNav";
import type { PhotoFile } from "../photos";

type GalleryScreenProps = {
  photos: PhotoFile[];
  note: string | null;
  onBack: () => void;
  onHome: () => void;
  onLibrary: () => void;
  onLeaderboard: () => void;
  onPick: (photo: PhotoFile) => void;
};

const PAGE = 48;

export function GalleryScreen({ photos, note, onBack, onHome, onLibrary, onLeaderboard, onPick }: GalleryScreenProps) {
  const [shown, setShown] = useState(PAGE);
  const visible = photos.slice(0, shown);

  return (
    <div className="shell with-nav">
      <div className="play-header">
        <button type="button" className="header-button" onClick={onBack}>
          Back
        </button>
        <h1 tabIndex={-1}>Camera photos</h1>
      </div>
      <p className="hint">
        {photos.length === 0 ? "No JPEG, PNG, or WebP photos were in that folder." : `${photos.length} photos. Newest first.`}
      </p>
      {note ? <p className="status-line">{note}</p> : null}
      {photos.length === 0 ? (
        <p className="lede">Camera cards usually keep pictures in a folder named DCIM.</p>
      ) : (
        <div className="photo-grid">
          {visible.map((photo) => (
            <PhotoCard key={photo.id} photo={photo} onPick={onPick} />
          ))}
        </div>
      )}
      {shown < photos.length ? (
        <button type="button" className="action" onClick={() => setShown((count) => count + PAGE)}>
          Show more photos
        </button>
      ) : null}
      <BottomNav current="other" onHome={onHome} onPuzzles={onLibrary} onScores={onLeaderboard} />
    </div>
  );
}

function PhotoCard({ photo, onPick }: { photo: PhotoFile; onPick: (photo: PhotoFile) => void }) {
  const [url, setUrl] = useState<string | null>(null);
  const [card, setCard] = useState<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!card) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setUrl((current) => current ?? URL.createObjectURL(photo.file));
      observer.disconnect();
    });
    observer.observe(card);
    return () => observer.disconnect();
  }, [card, photo.file]);

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  return (
    <button type="button" className="photo-card" ref={setCard} aria-label={photo.name} onClick={() => onPick(photo)}>
      {url ? <img src={url} alt="" /> : <span className="photo-placeholder" />}
    </button>
  );
}
