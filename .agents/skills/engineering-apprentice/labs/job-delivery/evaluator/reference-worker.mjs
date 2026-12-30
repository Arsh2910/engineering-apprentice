export function processJob(job, store, acknowledge) {
  store.deliverOnce(job);
  acknowledge(job.id);
}
