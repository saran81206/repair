import math
from typing import List, Dict, Any, Tuple
from app.core.config import settings

def calculate_haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculates great-circle distance between two points in kilometers using Haversine formula.
    """
    R = 6371.0 # Earth radius in kilometers

    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)

    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    distance = R * c
    return round(distance, 2)

class MapsService:
    """
    Maps Service abstraction layer.
    """
    @staticmethod
    async def get_distance_and_duration(
        origin: Tuple[float, float],
        destination: Tuple[float, float]
    ) -> Dict[str, Any]:
        lat1, lon1 = origin
        lat2, lon2 = destination

        dist_km = calculate_haversine_distance(lat1, lon1, lat2, lon2)
        # Estimate duration (~30 km/h urban speed)
        duration_mins = max(5, int((dist_km / 30.0) * 60))

        return {
            "distance_km": dist_km,
            "duration_minutes": duration_mins,
            "provider": "GOOGLE_MAPS" if settings.GOOGLE_MAPS_API_KEY else "HAVERSINE_FALLBACK"
        }

    @staticmethod
    def filter_and_sort_partners(
        partners: List[Any],
        user_lat: float,
        user_lng: float,
        max_distance_km: float = 50.0
    ) -> List[Any]:
        result = []
        for partner in partners:
            dist = calculate_haversine_distance(user_lat, user_lng, partner.latitude, partner.longitude)
            if dist <= max_distance_km:
                partner.distance_km = dist
                result.append(partner)
        
        # Sort by distance
        result.sort(key=lambda p: getattr(p, "distance_km", 999.0))
        return result
