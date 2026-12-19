# @piar/dynamic-page-api

Register `WebDynamicPageModule` in the web BFF and `DynamicPageModule` in the backoffice BFF.
Both receive the module that exports `DynamicPagePort`.

- Public `GET /dynamic-pages/slug/:slug` returns the slug, hero, sections and SEO of published,
  active, explicitly visible pages. All other states return 404. Internal metadata stays private.
- Administrators can list, preview by slug, ID or code, create, patch and delete pages.
  A patch replaces each supplied top-level field. Omitted fields survive concurrent edits.
  A successful delete returns an empty 204.

Use arrays such as `[{"language":"en","value":"Welcome"}]` for translated fields.
Published pages require a non-blank hero title. Database reads accept historical locale
dictionaries without rewriting the stored content.
