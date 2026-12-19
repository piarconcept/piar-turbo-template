# @piar/contact-api

`WebContactSubmissionModule` accepts `POST /contact-submissions` with explicit consent.
It returns 201 and `{"success":true}`. `ContactSubmissionModule` exposes the administrative
list, detail, status update and delete routes. Only `new` and `archived` are accepted in a
status patch. Successful deletion returns an empty 204.

Register each module with the provider module that exports `ContactSubmissionPort`.
