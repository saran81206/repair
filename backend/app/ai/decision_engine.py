from typing import Dict, Any, List

class DecisionEngine:
    """
    Deterministic explainable recommendation & eco-points prediction engine.
    Focuses 100% on Recycling and predicts eco-points for sustainable item handovers.
    """
    
    @staticmethod
    def evaluate(
        category: str,
        condition: str,
        confidence: float,
        possible_issue: str,
        symptoms: str = "",
        ai_recommendation_hint: str = "RECYCLE"
    ) -> Dict[str, Any]:
        
        category_clean = (category or "").lower()
        condition_clean = (condition or "").lower()
        issue_clean = (possible_issue or "").lower() + " " + (symptoms or "").lower()
        
        # Base Points Heuristic
        base_points = 50
        material_type = "General Recyclable"
        reasons: List[str] = []

        if any(w in category_clean or w in issue_clean for w in ["jar", "glass", "bottle", "glassware", "container", "vase"]):
            base_points = 50
            material_type = "Glass / Silicate Material"
            reasons.append("High-quality recyclable glass container suitable for closed-loop melting & remanufacturing.")
        elif any(w in category_clean or w in issue_clean for w in ["phone", "smartphone", "laptop", "tv", "television", "appliance", "washing", "fridge", "refrigerator", "circuit", "electronic", "computer", "battery"]):
            base_points = 120
            material_type = "E-Waste / Rare Earth Components"
            reasons.append("Contains extractable precious metals (copper, gold, silver) and circuit components.")
        elif any(w in category_clean or w in issue_clean for w in ["metal", "aluminum", "steel", "copper", "can", "iron"]):
            base_points = 75
            material_type = "Metallic Alloy / Scrap Metal"
            reasons.append("High commercial metallic recovery value suitable for industrial smelting.")
        elif any(w in category_clean or w in issue_clean for w in ["plastic", "polymer", "pet", "hdpe", "pvc"]):
            base_points = 40
            material_type = "High-Density Polymer Plastic"
            reasons.append("Clean polymer structure optimal for mechanical pelletization & reuse.")
        else:
            base_points = 50
            material_type = "General Eco-Recyclable"
            reasons.append(f"Standard recyclable item classified under {category or 'General Scrap'}.")

        # Condition Adjustments
        points_bonus = 0
        if any(w in condition_clean for w in ["clean", "intact", "reusable", "good"]):
            points_bonus = 15
            reasons.append("Item is clean and intact, minimizing pre-processing costs (+15 bonus points).")
        elif any(w in condition_clean for w in ["damaged", "broken", "cracked", "worn"]):
            points_bonus = 10
            reasons.append("Item is broken/damaged but retains 100% recyclable material value (+10 points).")
        else:
            points_bonus = 5

        predicted_points = base_points + points_bonus

        final_reason = f"Product approved for eco-friendly recycling ({material_type}). " + " ".join(reasons)

        return {
            "action": "RECYCLE",
            "priority": 1,
            "reason": final_reason,
            "estimated_complexity": "LOW" if predicted_points < 70 else "MEDIUM",
            "predicted_points": predicted_points,
            "material_type": material_type
        }
