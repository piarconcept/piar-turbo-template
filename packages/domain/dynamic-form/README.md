# @piar/domain-dynamic-form

`DynamicQuery`, `PaginatedResult` and the filter and sort types re-export the
[shared collection contracts](../models/src/entities/base/base.port.ts). Use the in-memory
`applyDynamicQuery` helper only for collections that are already bounded. Database-backed
features filter, order and paginate inside their repositories. Define write operations on the
entity's own port so the allowed changes are explicit.
