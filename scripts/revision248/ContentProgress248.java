package tj.easyenglish.app;

import java.util.Locale;

/**
 * Byte progress for one signed content update. The lesson HTML is already downloaded and
 * verified by checkContent; only missing, signed audio-pack lengths are added to total.
 * One worker owns this object. UI callbacks receive immutable progress snapshots.
 */
final class ContentProgress248 {
    private final long total;
    private long downloaded;
    private int lastPercent = -1;
    private long lastReportNanos;

    ContentProgress248(long verifiedLessonBytes, long missingPackBytes) {
        if (verifiedLessonBytes <= 0 || verifiedLessonBytes > 4_000_000L ||
                missingPackBytes < 0 || missingPackBytes > 400_000_000L) {
            throw new IllegalArgumentException("Invalid update byte count");
        }
        downloaded = verifiedLessonBytes;
        total = verifiedLessonBytes + missingPackBytes;
    }

    void advance(long bytes) {
        if (bytes < 0 || bytes > total - downloaded) {
            throw new IllegalArgumentException("Download exceeded expected byte count");
        }
        downloaded += bytes;
    }

    int percent() {
        return (int) (downloaded * 100L / total);
    }

    boolean complete() {
        return downloaded == total;
    }

    String sizeLabel() {
        return String.format(Locale.ROOT, "%.1f / %.1f MB", downloaded / 1_000_000.0, total / 1_000_000.0);
    }

    // Publish each integer percent and refresh byte amounts at most four times per
    // second between percentage changes. This works for fast and very slow networks.
    boolean shouldReport(long nowNanos) {
        int percent = percent();
        if (percent != lastPercent || nowNanos - lastReportNanos >= 250_000_000L) {
            lastPercent = percent;
            lastReportNanos = nowNanos;
            return true;
        }
        return false;
    }
}
