# @piar/search-api

Register `SearchModule` with the module exporting `AccountPort`. Administrators can call
`GET /search?q=...&locale=...&limitPerCollection=...` to search accounts. Each collection
defaults to six results with a maximum of 50. Blank queries and zero matches return empty
collections. A repository failure reaches the BFF error filter.

Client and server share the input and result types in `@piar/search-configuration`.
