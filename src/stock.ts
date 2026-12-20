export async function getStock(itemId: string): Promise<number> {
    console.log(`Fetching stock for item ${itemId}...`);
        const response = await fetch("http://127.0.0.1:4003/stock.json");
    const stock = await response.json();
    return stock[itemId] || 0;
}