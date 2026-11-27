# Versioned scenario schema

The union describes known event shapes. The engine also enforces the operation allowlist for the pinned rules. The Must manual form accepts `set_unavailable` only. The two Must recovery candidates use typed actions in the [recovery contract](RECOVERY_OPTIMIZATION.md). Other scenario event types below are designed for later scope and explicitly rejected on the core simulation route.

~~~json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "ImpactNexus Scenario 1.0",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "schema_version",
    "name",
    "events"
  ],
  "properties": {
    "schema_version": {
      "const": "1.0"
    },
    "name": {
      "type": "string",
      "minLength": 1,
      "maxLength": 120
    },
    "events": {
      "type": "array",
      "minItems": 1,
      "maxItems": 20,
      "items": {
        "oneOf": [
          {
            "$ref": "#/$defs/set_unavailable"
          },
          {
            "$ref": "#/$defs/restore"
          },
          {
            "$ref": "#/$defs/reduce_capacity"
          },
          {
            "$ref": "#/$defs/increase_capacity"
          },
          {
            "$ref": "#/$defs/increase_demand"
          },
          {
            "$ref": "#/$defs/reduce_demand"
          },
          {
            "$ref": "#/$defs/remove_relationship"
          },
          {
            "$ref": "#/$defs/add_relationship"
          },
          {
            "$ref": "#/$defs/reassign_resource"
          }
        ]
      }
    }
  },
  "$defs": {
    "id": {"type":"string","pattern":"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$"},
    "quantity": {"type":"integer","minimum":0,"maximum":10000},
    "target_list": {"type":"array","items":{"$ref":"#/$defs/id"},"minItems":1,"maxItems":25,"uniqueItems":true},
    "set_unavailable": {"type":"object","additionalProperties":false,"required":["action","entity_ids"],"properties":{"action":{"const":"set_unavailable"},"entity_ids":{"$ref":"#/$defs/target_list"}}},
    "restore": {"type":"object","additionalProperties":false,"required":["action","entity_ids"],"properties":{"action":{"const":"restore"},"entity_ids":{"$ref":"#/$defs/target_list"}}},
    "reduce_capacity": {"type":"object","additionalProperties":false,"required":["action","entity_id","amount"],"properties":{"action":{"const":"reduce_capacity"},"entity_id":{"$ref":"#/$defs/id"},"amount":{"type":"integer","minimum":1,"maximum":10000}}},
    "increase_capacity": {"type":"object","additionalProperties":false,"required":["action","entity_id","amount"],"properties":{"action":{"const":"increase_capacity"},"entity_id":{"$ref":"#/$defs/id"},"amount":{"type":"integer","minimum":1,"maximum":10000}}},
    "increase_demand": {"type":"object","additionalProperties":false,"required":["action","entity_id","amount"],"properties":{"action":{"const":"increase_demand"},"entity_id":{"$ref":"#/$defs/id"},"amount":{"type":"integer","minimum":1,"maximum":10000}}},
    "reduce_demand": {"type":"object","additionalProperties":false,"required":["action","entity_id","amount"],"properties":{"action":{"const":"reduce_demand"},"entity_id":{"$ref":"#/$defs/id"},"amount":{"type":"integer","minimum":1,"maximum":10000}}},
    "remove_relationship": {"type":"object","additionalProperties":false,"required":["action","relationship_id"],"properties":{"action":{"const":"remove_relationship"},"relationship_id":{"$ref":"#/$defs/id"}}},
    "add_relationship": {"type":"object","additionalProperties":false,"required":["action","relationship_id","type_id","provider_id","dependent_id","group_id","pair_limit"],"properties":{"action":{"const":"add_relationship"},"relationship_id":{"$ref":"#/$defs/id"},"type_id":{"$ref":"#/$defs/id"},"provider_id":{"$ref":"#/$defs/id"},"dependent_id":{"$ref":"#/$defs/id"},"group_id":{"anyOf":[{"$ref":"#/$defs/id"},{"type":"null"}]},"pair_limit":{"anyOf":[{"$ref":"#/$defs/quantity"},{"type":"null"}]}}},
    "reassign_resource": {"type":"object","additionalProperties":false,"required":["action","provider_id","dependent_id","periods"],"properties":{"action":{"const":"reassign_resource"},"provider_id":{"$ref":"#/$defs/id"},"dependent_id":{"$ref":"#/$defs/id"},"periods":{"type":"integer","minimum":1,"maximum":10000}}}
  }
}
~~~

| Event | Semantic validation |
| --- | --- |
| set_unavailable | Resolve every ID from the scoped snapshot. Target must be intrinsically running and supported by its type. Set intrinsic unavailable. Preserve configured demand. |
| restore | Target must be intrinsically unavailable. Restore intrinsic running; normal dependency rules still apply. |
| reduce_capacity, increase_capacity | Target must be a supply node with a configured unit. Apply positive delta within [0, configured policy maximum]. Reject resulting negative or out-of-range quantities. |
| increase_demand, reduce_demand | Target must have a demand group. Apply positive delta with same unit and non-negative bounded result. |
| remove_relationship | Existing in-snapshot relationship ID only; validate the resulting graph, groups and topology. |
| add_relationship | New unique ID, known type, valid endpoints, existing matching group or null when permitted, and bounded pair limit only for allocation. Reject duplicates and invalid cycles or feedback. |
| reassign_resource | One valid eligible existing provider–consumer pair. Reserve the specified periods jointly with other reservations, counting capacity once. Reassignment changes the modelled allocation. |

Laravel resolves references using organisation membership and the intended graph, then revalidates them against the captured snapshot. The engine checks references without knowing browser identity. Strip no unknown fields silently. Trim valid labels, expand multi-target events to individual IDs, sort sets by action and identifiers and reject contradictory writes to the same field and duplicate event target pairs. Reject removal and replacement of the same edge in one draft, and reject reservation and topology/availability combinations that cannot coexist in the final state. Validate a complete scenario atomically before calculation. No event supports arbitrary code, generic expression strings, remote URLs or automatic execution against the live graph.

Example core scenario uses the fixture ID for teacher A.

~~~json
{"schema_version":"1.0","name":"Teacher shortage","events":[{"action":"set_unavailable","entity_ids":["00000000-0000-4000-8000-000000000001"]}]}
~~~
