# n8n-nodes-slskd

[![npm version](https://img.shields.io/npm/v/n8n-nodes-slskd.svg)](https://www.npmjs.com/package/n8n-nodes-slskd)

n8n community node for slskd (Soulseek) via its REST API

Install via **Settings → Community Nodes → Install** → `n8n-nodes-slskd`.

## Usage example

Search the Soulseek network:

1. Add the node after a trigger (e.g. *When clicking 'Test workflow'*).
2. Select your credential.
3. **Search** with a query.
4. Execute the node — example output:

```json
{ "id": "s1", "fileCount": 42, "responses": [ { "username": "peer", "files": 3 } ] }
```

## Disclaimer
Not affiliated with or endorsed by the respective project.
