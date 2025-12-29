
const API_URL = 'http://localhost:8080/api/wishlist';

function getAuthHeader() {
    const userStr = localStorage.getItem('user');
    if (!userStr) return {};
    const user = JSON.parse(userStr);
    return { 'Authorization': `Bearer ${user.token}` };
}

export const wishlist = {
    async addItem(userId, productId) {
        try {
            const response = await fetch(`${API_URL}/add`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeader()
                },
                body: JSON.stringify({ userId, productId })
            });
            return response.ok;
        } catch (error) {
            console.error('Error adding to wishlist:', error);
            return false;
        }
    },

    async removeItem(userId, productId) {
        try {
            const response = await fetch(`${API_URL}/remove?userId=${userId}&productId=${productId}`, {
                method: 'DELETE',
                headers: getAuthHeader()
            });
            return response.ok;
        } catch (error) {
            console.error('Error removing from wishlist:', error);
            return false;
        }
    },

    async getItems(userId) {
        try {
            const response = await fetch(`${API_URL}/${userId}`, {
                headers: getAuthHeader()
            });
            if (response.ok) {
                return await response.json();
            }
            return [];
        } catch (error) {
            console.error('Error loading wishlist:', error);
            return [];
        }
    },

    async checkStatus(userId, productId) {
        try {
            const response = await fetch(`${API_URL}/check?userId=${userId}&productId=${productId}`, {
                headers: getAuthHeader()
            });
            if (response.ok) {
                const data = await response.json();
                return data.inWishlist;
            }
            return false;
        } catch (error) {
            console.error('Error checking wishlist status:', error);
            return false;
        }
    },

    async clearItems(userId) {
        try {
            const response = await fetch(`${API_URL}/clear/${userId}`, {
                method: 'DELETE',
                headers: getAuthHeader()
            });
            return response.ok;
        } catch (error) {
            console.error('Error clearing wishlist:', error);
            return false;
        }
    }
};
