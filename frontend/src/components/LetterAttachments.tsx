import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Expand, FileText, Play, X } from "lucide-react";
import { LetterAttachment } from "@/lib/letters";

interface LetterAttachmentsProps {
  attachments?: LetterAttachment[];
}

const LetterAttachments = ({ attachments }: LetterAttachmentsProps) => {
  const [largeVideoUrl, setLargeVideoUrl] = useState<string | null>(null);

  const handleSave = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to download file");
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Download failed", error);
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  if (!attachments || attachments.length === 0) {
    return null;
  }

  return (
    <>
      <div className="mt-4">
        <h4 className="text-[13px] font-medium text-muted-foreground mb-3">Attachments</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {attachments.map((att, i) => (
            <div key={`${att.url}-${i}`} className="rounded-lg border border-border bg-secondary/20 p-3">
              {att.type === "image" && (
                <>
                  <img src={att.url} alt={att.name || "Image attachment"} className="w-full h-48 object-cover rounded-md" />
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground truncate">{att.name || "Image"}</span>
                    <button
                      type="button"
                      onClick={() => handleSave(att.url, att.name || "image")}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-primary"
                    >
                      <Download size={14} />
                      Save
                    </button>
                  </div>
                </>
              )}

              {att.type === "video" && (
                <>
                  <video src={att.url} controls preload="metadata" className="w-full h-48 object-cover rounded-md bg-black" />
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground truncate">{att.name || "Video"}</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setLargeVideoUrl(att.url)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary"
                      >
                        <Expand size={14} />
                        View Large
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSave(att.url, att.name || "video")}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary"
                      >
                        <Download size={14} />
                        Save
                      </button>
                    </div>
                  </div>
                </>
              )}

              {att.type === "audio" && (
                <>
                  <div className="w-full rounded-md border border-border bg-background/40 p-3">
                    <div className="flex items-center gap-2 mb-2 text-sm text-foreground">
                      <Play size={14} className="text-primary" />
                      Voice note
                    </div>
                    <audio src={att.url} controls preload="metadata" className="w-full" />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground truncate">{att.name || "Voice note"}</span>
                    <button
                      type="button"
                      onClick={() => handleSave(att.url, att.name || "voice-note")}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-primary"
                    >
                      <Download size={14} />
                      Save
                    </button>
                  </div>
                </>
              )}

              {att.type === "document" && (
                <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-background/40 p-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm text-foreground">
                      <FileText size={16} className="text-primary" />
                      <span className="truncate">{att.name || "Document"}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <a
                      href={att.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-medium text-primary"
                    >
                      View
                    </a>
                    <button
                      type="button"
                      onClick={() => handleSave(att.url, att.name || "document")}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary"
                    >
                      <Download size={14} />
                      Save
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {largeVideoUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setLargeVideoUrl(null)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="relative w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLargeVideoUrl(null)}
                className="absolute -top-10 right-0 inline-flex items-center gap-1 text-sm text-white/90"
              >
                <X size={16} />
                Close
              </button>
              <video
                src={largeVideoUrl}
                controls
                autoPlay
                preload="metadata"
                className="w-full max-h-[85vh] rounded-lg bg-black"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default LetterAttachments;