// The real buildClient (Bun bundling + Tailwind) only exists inside the
// Muse Space runtime. From this repo, run the standalone index.html
// instead: npm start.
export async function buildClient() {
  throw new Error(
    "@hatch/space-sdk/build is Muse-internal and unavailable outside Muse. " +
      "Run the standalone version with: npm start",
  );
}
