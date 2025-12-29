
const API_URL = 'http://localhost:8080/api/products';
const CATEGORY_API_URL = 'http://localhost:8080/api/categories';

document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
    fetchCategories();

    document.getElementById('product-form').addEventListener('submit', handleFormSubmit);
});

async function fetchCategories() {
    try {
        const response = await fetch(CATEGORY_API_URL);
        const categories = await response.json();
        const dataList = document.getElementById('category-list');
        if (dataList && categories.length) {
            dataList.innerHTML = categories.map(c => `<option value="${c}">`).join('');
        }
    } catch (error) {
        console.error('Error fetching categories:', error);
    }
}

async function fetchProducts() {
    try {
        const response = await fetch(API_URL);
        const products = await response.json();
        renderTable(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        alert('Failed to connect to backend API');
    }
}

function renderTable(products) {
    const tbody = document.getElementById('products-table-body');
    tbody.innerHTML = products.map(p => {
        let imageUrl = p.imageUrl;
        if (imageUrl && !imageUrl.startsWith('http')) {
            imageUrl = `http://localhost:8080/${imageUrl}`;
        }

        return `
        <tr class="hover:bg-gray-50 transition-colors group">
            <td class="p-4 flex items-center">
                <img src="${imageUrl}" alt="" class="w-10 h-10 rounded-md object-cover mr-3 bg-gray-200">
                <span class="font-medium text-gray-900">${p.name}</span>
            </td>
            <td class="p-4 text-gray-500">${p.category}</td>
            <td class="p-4 font-medium text-gray-900">$${p.price.toFixed(2)}</td>
            <td class="p-4">
                <span class="px-2 py-1 rounded-full text-xs font-medium ${p.stockQuantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">
                    ${p.stockQuantity} in stock
                </span>
            </td>
            <td class="p-4 text-right">
                <button onclick="editProduct(${p.id})" class="text-blue-500 hover:text-blue-700 mr-3"><i class="ph ph-pencil-simple"></i></button>
                <button onclick="deleteProduct(${p.id})" class="text-red-400 hover:text-red-600"><i class="ph ph-trash"></i></button>
            </td>
        </tr>
    `}).join('');
}

// Modal Functions
const modal = document.getElementById('product-modal');
const form = document.getElementById('product-form');
const modalTitle = document.getElementById('modal-title');

window.openModal = function () {
    form.reset();
    document.getElementById('product-id').value = '';
    modalTitle.textContent = 'Add New Product';
    modal.classList.remove('hidden');
}

window.closeModal = function () {
    modal.classList.add('hidden');
}

window.editProduct = async function (id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const p = await response.json();

        document.getElementById('product-id').value = p.id;
        document.getElementById('p-name').value = p.name;
        document.getElementById('p-price').value = p.price;
        document.getElementById('p-stock').value = p.stockQuantity;
        document.getElementById('p-category').value = p.category;
        // document.getElementById('p-image').value = p.imageUrl; // Image file input can't be set programmatically

        modalTitle.textContent = 'Edit Product';
        modal.classList.remove('hidden');
    } catch (error) {
        console.error('Error loading product:', error);
    }
}

window.deleteProduct = async function (id) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        fetchProducts(); // Refresh
    } catch (error) {
        console.error('Error deleting:', error);
    }
}

async function handleFormSubmit(e) {
    e.preventDefault();

    // Debug: Check if function is called
    // console.log('Form submitted'); 
    const submitBtn = document.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.textContent;
    submitBtn.textContent = 'Saving...';
    submitBtn.disabled = true;

    try {
        const id = document.getElementById('product-id').value;
        const name = document.getElementById('p-name').value;
        const price = document.getElementById('p-price').value;
        const stockQuantity = document.getElementById('p-stock').value;
        const category = document.getElementById('p-category').value;
        const imageFile = document.getElementById('p-image-file').files[0];

        const formData = new FormData();
        // ID is currently ignored for creation, as backend creates new ID.
        // TODO: Implement PUT endpoint for updates.

        formData.append('name', name);
        formData.append('price', price);
        formData.append('stockQuantity', stockQuantity);
        formData.append('category', category);
        formData.append('description', "Standard description"); // Hardcoded for now

        if (imageFile) {
            formData.append('image', imageFile);
        }

        const response = await fetch(API_URL, {
            method: 'POST',
            body: formData
        });

        if (response.ok) {
            closeModal();
            fetchProducts();
            alert('Product saved successfully!');
        } else {
            const errorText = await response.text();
            console.error('Failed to save:', response.status, errorText);
            alert(`Failed to save product. Server returned: ${response.status}`);
        }
    } catch (error) {
        console.error('Error saving:', error);
        alert('Error saving product: ' + error.message);
    } finally {
        submitBtn.textContent = originalBtnText;
        submitBtn.disabled = false;
    }
}
