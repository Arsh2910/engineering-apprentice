export class DeliveryStore {
  #records = [];

  deliver(job) {
    this.#records.push({ jobId: job.id, report: job.report });
  }

  deliverOnce(job) {
    if (this.#records.some(record => record.jobId === job.id)) return false;
    this.deliver(job);
    return true;
  }

  records() {
    return this.#records.map(record => ({ ...record }));
  }
}
