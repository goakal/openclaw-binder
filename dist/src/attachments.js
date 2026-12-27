/**
 * Media the agent runtime can look at directly (images, audio, video) versus
 * everything else (documents), which is only mentioned as a link in the text.
 */
export function isViewableMedia(attachment) {
    return /^(image|audio|video)\//i.test(attachment.type ?? "");
}
/** `photo.png (image/png)` — used in history lines and body placeholders. */
export function describeAttachment(attachment) {
    return `${attachment.name || attachment.id} (${attachment.type || "unknown"})`;
}
/** The transcript Binder sent for this attachment, or "" when there is none. */
function transcriptOf(attachment) {
    return typeof attachment.transcript === "string" ? attachment.transcript.trim() : "";
}
/**
 * The text the agent reads for one message: what the sender typed, what they
 * said in voice messages, then a note for the files the text does not cover.
 */
export function buildAgentText(typedText, attachments) {
    const voiceNotes = attachments
        .filter((a) => transcriptOf(a))
        .map((a) => `[voice message] ${transcriptOf(a)}`);
    // Media without a transcript only needs a note when nothing was typed: a
    // caption is already a turn, and the runtime shows the media itself.
    const untranscribed = attachments.filter((a) => isViewableMedia(a) && !transcriptOf(a));
    const mediaNote = !typedText && untranscribed.length > 0
        ? `[${untranscribed.length === 1 ? "attachment" : `${untranscribed.length} attachments`}: ${untranscribed.map(describeAttachment).join(", ")}]`
        : "";
    // Documents are always listed as links since the runtime cannot render them.
    const documentNotes = attachments
        .filter((a) => !isViewableMedia(a))
        .map((a) => `[attachment: ${describeAttachment(a)} ${a.url}]`);
    return [typedText, ...voiceNotes, mediaNote, ...documentNotes].filter(Boolean).join(" ");
}
/**
 * Positions in `media` that already have a transcript, so the runtime does not
 * run its own speech-to-text on them again.
 */
export function transcribedIndexes(media) {
    return media.flatMap((a, index) => (transcriptOf(a) ? [index] : []));
}
