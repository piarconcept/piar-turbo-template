# @piar/dynamic-page-infra-backend

`DynamicPageRepositoryAdapter` implements the editorial contract with an injected
`DynamicPagePort`. It creates validated pages with a server-generated ID and forwards
partial updates to the transactional repository. Missing update and delete targets produce
a domain error. The public reader uses the dedicated `getPublicBySlug` port operation.
