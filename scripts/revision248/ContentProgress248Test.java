package tj.easyenglish.app;

public final class ContentProgress248Test {
    static void check(boolean value, String description) {
        if (!value) throw new AssertionError(description);
    }
    static void rejects(Runnable action) {
        try { action.run(); }
        catch (IllegalArgumentException expected) { return; }
        throw new AssertionError("Invalid bytes accepted");
    }
    public static void main(String[] args) {
        ContentProgress248 p = new ContentProgress248(2_000_000, 33_000_000);
        check(p.percent() == 5, "HTML already downloaded");
        check(p.sizeLabel().equals("2.0 / 35.0 MB"), "Initial amount");
        check(p.shouldReport(0), "First snapshot");
        check(!p.shouldReport(100_000_000), "Throttle repeated same percent");
        p.advance(10_000_000);
        check(p.percent() == 34, "Actual downloaded bytes");
        check(p.shouldReport(110_000_000), "Percent change");
        check(p.shouldReport(400_000_000), "Slow network amount refresh");
        check(p.sizeLabel().equals("12.0 / 35.0 MB"), "Downloaded amount");
        p.advance(20_000_000);
        check(p.percent() == 91 && !p.complete(), "First two packs transferred");
        p.advance(2_999_999);
        check(p.percent() == 99 && !p.complete(), "No premature 100%");
        p.advance(1);
        check(p.percent() == 100 && p.complete(), "All transferred");
        check(p.sizeLabel().equals("35.0 / 35.0 MB"), "Exact completed amount");
        rejects(() -> p.advance(1));
        rejects(() -> p.advance(-1));
        ContentProgress248 cached = new ContentProgress248(2_353_505, 0);
        check(cached.complete() && cached.percent() == 100, "All audio packs cached");
        ContentProgress248 tiny = new ContentProgress248(1, 500);
        check(tiny.percent() == 0, "Small download");
        tiny.advance(250);
        check(tiny.percent() == 50, "Small download midpoint");
        tiny.advance(250);
        check(tiny.percent() == 100, "Small download completed");
        ContentProgress248 large = new ContentProgress248(4_000_000, 400_000_000);
        large.advance(399_999_999);
        check(large.percent() == 99, "Maximum supported update");
        large.advance(1);
        check(large.percent() == 100, "No arithmetic overflow");
        rejects(() -> new ContentProgress248(0, 1));
        rejects(() -> new ContentProgress248(4_000_001, 1));
        rejects(() -> new ContentProgress248(1, -1));
        rejects(() -> new ContentProgress248(1, 400_000_001));
        System.out.println("Download progress tests passed: cached HTML, multiple packs, actual bytes, throttling, no early 100%, invalid sizes, max update, fully cached update.");
    }
}
