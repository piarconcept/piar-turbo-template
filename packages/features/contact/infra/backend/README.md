# @piar/contact-infra-backend

`ContactSubmissionRepositoryAdapter` creates a validated submission with a generated ID.
It maps administrative status edits to `ContactSubmissionPort.changeStatus` and reports a
missing record if an update or delete affects no rows.
