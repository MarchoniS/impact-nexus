from collections import deque
from collections.abc import Iterable

from app.engine.graph import Budget
from app.schemas.simulation import Allocation, Relationship


class ReservationConflict(ValueError):
    def __init__(self, code: str, provider: str, dependent: str):
        super().__init__(code)
        self.code = code
        self.provider = provider
        self.dependent = dependent


def allocate(
    unit: str,
    supplies: dict[str, int],
    demands: dict[str, int],
    edges: Iterable[Relationship],
    budget: Budget,
    reservations: dict[tuple[str, str], int] | None = None,
) -> list[Allocation]:
    """Canonical Edmonds–Karp on integer residual capacities."""
    source, sink = "", "~"
    residual: dict[str, dict[str, int]] = {}
    arcs: list[tuple[Relationship, int, int]] = []
    edges = list(edges)
    pair_limits = {(edge.provider_id, edge.dependent_id): edge.pair_limit for edge in edges}
    reserved = reservations or {}
    remaining_supply, remaining_demand = supplies.copy(), demands.copy()
    for (provider, dependent), quantity in sorted(reserved.items()):
        pair = (provider, dependent)
        if pair not in pair_limits:
            raise ReservationConflict("ineligible_pair", provider, dependent)
        limit = pair_limits[pair]
        if limit is not None and quantity > limit:
            raise ReservationConflict("pair_limit", provider, dependent)
        if quantity > remaining_supply[provider]:
            raise ReservationConflict("provider_capacity", provider, dependent)
        if quantity > remaining_demand[dependent]:
            raise ReservationConflict("consumer_demand", provider, dependent)
        remaining_supply[provider] -= quantity
        remaining_demand[dependent] -= quantity

    def add(left: str, right: str, limit: int) -> None:
        residual.setdefault(left, {})[right] = limit
        residual.setdefault(right, {})[left] = 0

    for provider, available in remaining_supply.items():
        add(source, provider, available)
    for dependent, required in remaining_demand.items():
        add(dependent, sink, required)
    for edge in edges:
        budget.check()
        provider, dependent = edge.provider_id, edge.dependent_id
        fixed = reserved.get((provider, dependent), 0)
        limit = min(remaining_supply[provider], remaining_demand[dependent])
        if edge.pair_limit is not None:
            limit = min(limit, edge.pair_limit - fixed)
        if limit > 0 or fixed > 0:
            add(provider, dependent, limit)
            arcs.append((edge, limit, fixed))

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
    for edge, limit, fixed in arcs:
        quantity = fixed + limit - residual[edge.provider_id][edge.dependent_id]
        if quantity > 0 and edge.group_id is not None:
            result.append(Allocation(provider_id=edge.provider_id, dependent_id=edge.dependent_id,
                                     group_id=edge.group_id, unit=unit, quantity=quantity, reserved=fixed))
    return sorted(result, key=lambda row: (row.provider_id, row.dependent_id, row.group_id))
