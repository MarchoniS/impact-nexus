from collections import deque
from collections.abc import Iterable

from app.engine.graph import Budget
from app.schemas.simulation import Allocation, Relationship


def allocate(
    unit: str,
    supplies: dict[str, int],
    demands: dict[str, int],
    edges: Iterable[Relationship],
    budget: Budget,
) -> list[Allocation]:
    """Canonical Edmonds–Karp on integer residual capacities."""
    source, sink = "", "~"
    residual: dict[str, dict[str, int]] = {}
    arcs: list[tuple[Relationship, int]] = []

    def add(left: str, right: str, limit: int) -> None:
        residual.setdefault(left, {})[right] = limit
        residual.setdefault(right, {})[left] = 0

    for provider, available in supplies.items():
        add(source, provider, available)
    for dependent, required in demands.items():
        add(dependent, sink, required)
    for edge in edges:
        budget.check()
        provider, dependent = edge.provider_id, edge.dependent_id
        limit = min(supplies[provider], demands[dependent])
        if edge.pair_limit is not None:
            limit = min(limit, edge.pair_limit)
        if limit > 0:
            add(provider, dependent, limit)
            arcs.append((edge, limit))

    neighbors = {node: sorted(adjacent) for node, adjacent in residual.items()}
    while source in residual and sink in residual:
        budget.check()
        parents = {source: source}
        queue = deque([source])
        while queue and sink not in parents:
            budget.check()
            node = queue.popleft()
            for target in neighbors[node]:
                if target not in parents and residual[node][target] > 0:
                    parents[target] = node
                    queue.append(target)
        if sink not in parents:
            break
        path = []
        node = sink
        while node != source:
            parent = parents[node]
            path.append((parent, node))
            node = parent
        quantity = min(residual[left][right] for left, right in path)
        for left, right in path:
            residual[left][right] -= quantity
            residual[right][left] += quantity

    result = []
    for edge, limit in arcs:
        quantity = limit - residual[edge.provider_id][edge.dependent_id]
        if quantity > 0 and edge.group_id is not None:
            result.append(Allocation(provider_id=edge.provider_id, dependent_id=edge.dependent_id,
                                     group_id=edge.group_id, unit=unit, quantity=quantity, reserved=0))
    return sorted(result, key=lambda row: (row.provider_id, row.dependent_id, row.group_id))
