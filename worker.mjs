// This Worker served the pre-account beta and is permanently retired.
// New account-linked builds use the separate moodlesolver-core-api Worker.
// Keep the legacy URL non-operational: old extensions can still be installed
// from previously downloaded copies even after release ZIPs are removed.
export default {
  async fetch() {
    return Response.json(
      {error:"The legacy AI endpoint has been retired. Download the current account-linked extension from https://moodleai.store."},
      {
        status:410,
        headers:{
          "Cache-Control":"no-store",
          "Content-Type":"application/json; charset=utf-8",
          "X-Content-Type-Options":"nosniff"
        }
      }
    );
  }
};
