# Documentation

Start with the [repository README](../README.md) for setup and commands. For new features,
follow the [feature architecture](features/creating-features-guide.md) and its working Account
implementation. [AI context](AI-context.md) and [repository instructions](../AGENTS.md) use the
same guides.

| Topic                                                            | Owning guide                                                                                                            |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Product discovery, identity, surfaces, and infrastructure choice | [Product concept](concept/Readme.md), [initial questions](concept/initial-questions/README.md)                          |
| Workspace structure, domain, ports, use cases, and presentation  | [Feature architecture and Account](features/creating-features-guide.md)                                                 |
| PostgreSQL configuration, schema changes, and consistent writes  | [TypeORM](features/typeorm-migrations.md), [Account write consistency](architecture/fixes/account-write-consistency.md) |
| App ownership, routes, and errors                                | [BFFs](features/bff-architecture.md)                                                                                    |
| Login, refresh, registration, guards, and NextAuth               | [Authentication](features/auth-feature.md)                                                                              |
| Shared components, forms, tables, styling, and translations      | [UI](features/ui-components-atomic-design.md)                                                                           |
| Web metadata, sitemap, and robots                                | [Client SEO](features/infra-client-seo.md)                                                                              |
| Node.js, dependencies, hooks, CI, and tests                      | [Development and verification](features/quality-gates.md), [test participation](records/test-participation-policy.md)   |
| Known tooling and integration failures                           | [Troubleshooting](guides/troubleshooting.md)                                                                            |
| Privacy, controls, releases, and incidents                       | [Security](security/README.md), [operations runbook](security/operations-runbook.md)                                    |

Maintain the guide that owns each behavior. Git, CI, and the changelog carry execution history.
