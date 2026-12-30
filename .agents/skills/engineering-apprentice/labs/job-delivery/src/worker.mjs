export function processJob(job, store, acknowledge) {
  store.deliver(job);
  acknowledge(job.id);
}
