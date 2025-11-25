# Visualization Data Schema

## Overview
The visualization data schema defines the structure for graph-based visualization data returned by agents. This data is used to render interactive graphs showing relationships between entities.

## Schema Structure

```typescript
{
  nodes: Array<Node>,
  edges: Array<Edge>
}
```

## Node Object

```typescript
{
  id: string;              // Unique identifier for the node
  label: string;           // Human-readable label
  type: string;            // Node type (e.g., "Person", "Organization")
  metadata?: object;       // Optional metadata
}
```

### Node Types (Encouraged)
- `Person` - Individual person
- `Organisation` - Organization or company
- `Location` - Geographic location
- `Event` - Event or occurrence
- `Asset` - Asset or resource

**Note**: Node types are open-ended. Agents can define custom types as needed.

## Edge Object

```typescript
{
  source_id: string;              // ID of source node
  target_id: string;              // ID of target node
  relationship_type: string;      // Type of relationship
  metadata?: object;               // Optional metadata
}
```

### Relationship Types (Examples)
- `MemberOf` - Person is member of organization
- `LocatedIn` - Entity is located in location
- `LinksTo` - Domain links to another domain
- `Owns` - Entity owns asset
- `RelatedTo` - Generic relationship

**Note**: Relationship types are open-ended. Agents can define custom types as needed.

## Example

```json
{
  "nodes": [
    {
      "id": "n1",
      "label": "John Doe",
      "type": "Person",
      "metadata": {
        "email": "john@example.com",
        "role": "Developer"
      }
    },
    {
      "id": "n2",
      "label": "Acme Corp",
      "type": "Organisation",
      "metadata": {
        "domain": "acme.com"
      }
    },
    {
      "id": "n3",
      "label": "San Francisco",
      "type": "Location",
      "metadata": {
        "country": "USA"
      }
    }
  ],
  "edges": [
    {
      "source_id": "n1",
      "target_id": "n2",
      "relationship_type": "MemberOf",
      "metadata": {
        "since": "2020-01-01"
      }
    },
    {
      "source_id": "n2",
      "target_id": "n3",
      "relationship_type": "LocatedIn"
    }
  ]
}
```

## Validation

- Validated using Zod schema: `VisualizationDataSchema`
- Nodes must have unique `id` values
- Edges must reference existing node IDs (validated in application layer)
- All required fields must be present

## Merging Visualization Data

For orchestrator workflows that combine multiple agent outputs, use `visualizationService.mergeVisualizationData()`:

- Nodes are de-duplicated by `id`
- Edges are de-duplicated by `source_id` + `target_id` + `relationship_type`
- Metadata is merged when duplicates are found

## Use Cases

1. **Web Crawler**: Domain relationships, link graphs
2. **Alert Triage**: Entity relationships, threat connections
3. **Report Generator**: Consolidated entity graphs
4. **Swarm Orchestrator**: Merged graphs from multiple agents

