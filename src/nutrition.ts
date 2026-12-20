export async function getNutrition(itemId: string): Promise<{ calories: number; proteinG: number; carbsG: number; fatG: number; fiberG: number; sugarG: number; sodiumMg: number }> {
    console.log(`Fetching nutrition information for item ${itemId}...`);
    const response = await fetch("http://127.0.0.1:4003/nutrition.json");
    const nutritionData = await response.json();
    return nutritionData[itemId] || { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0, sugarG: 0, sodiumMg: 0 }
    };