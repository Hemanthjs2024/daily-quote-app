/**
 * Generates a consistent random index for the day based on the current date.
 * This ensures that all users (or the same user) see the same quote for the entire day
 * given the same total number of quotes.
 */
export const getDailyQuoteIndex = (totalQuotes: number): number => {
    if (totalQuotes === 0) return 0;

    const now = new Date();
    // Use UTC to ensure consistency across timezones if needed, 
    // or local if we want it to update at user's midnight.
    // Using local time for "personal" daily quote feel.
    const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();

    // Simple pseudo-random generator seeded with the date
    const x = Math.sin(seed) * 10000;
    const random = x - Math.floor(x);

    return Math.floor(random * totalQuotes);
};
