# Local record format

Initialize with learner details containing `experience`, `technologies`, `domains`, `mode` and positive integer `minutes`. The example files are in `examples/`. Each appended event has a unique `id`, parseable `date`, `type` and `assignmentId`.

An `assignment` also has `ticketId`, `origin` (`lab`, `project` or `diagnostic`), `difficulty` (`foundation`, `standard` or `advanced`) and `focus` (a competency dimension). Project assignments require a `source` reference to verified project evidence.

Every later event needs `evidence`, `source` and `assistance` from 0 to 4. An `activity` has a `name`. Use `investigation`, `design`, `attempt`, `verification`, `review` and `defence` for the cycle. A verification activity also needs `commands`, an array of objects with `command`, integer `exitCode` and `result`. Include only commands actually run.

An `assessment` or `transfer` has `dimension`, `level` (`developing` or `demonstrated`), `confidence` (`low`, `medium` or `high`) and `rationale`. Dimensions are `investigation`, `comprehension`, `decisions`, `implementation`, `testing`, `ai-verification` and `communication`. A transfer also has boolean `unseen`. A `completion` has `outcome` of `completed` or `partial`. Full completion requires the cycle evidence and an unseen transfer. A diagnostic only requires an observation.

Use the CLI to append one JSON event at a time. Records are validated before replacement. The CLI does not execute the commands recorded in evidence or verify that a source is authentic. Assessment independence is discounted when an activity in the assignment received guidance. Transfer independence is assessed separately from its own assistance and unseen fields.
