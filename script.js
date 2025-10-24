// Global variables
let products = JSON.parse(localStorage.getItem('products') || '[]');
let nextId = parseInt(localStorage.getItem('nextId') || '1');
let lowStockThreshold = 10;

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    updateStats();
    displayProducts();
    checkLowStock();
    showLowStockAlert();
});

// Navigation
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Remove active class from all nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected page
    document.getElementById(pageId).classList.add('active');
    
    // Add active class to clicked nav button
    event.target.classList.add('active');
    
    // Update page content
    if (pageId === 'products') {
        displayProducts();
    } else if (pageId === 'low-stock') {
        displayLowStockProducts();
    } else if (pageId === 'dashboard') {
        updateStats();
        showLowStockAlert();
    }
}

// Add product
document.getElementById('addProductForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('productName').value;
    const category = document.getElementById('productCategory').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const quantity = parseInt(document.getElementById('productQuantity').value);
    const description = document.getElementById('productDescription').value;
    
    const product = {
        id: nextId++,
        name,
        category,
        price,
        quantity,
        description,
        createdDate: new Date().toLocaleString('ar-SA'),
        updatedDate: new Date().toLocaleString('ar-SA')
    };
    
    products.push(product);
    saveData();
    updateStats();
    
    showAlert('تم إضافة المنتج بنجاح!', 'success');
    this.reset();
    
    // Auto-redirect to products page
    setTimeout(() => {
        showPage('products');
    }, 1500);
});

// Edit product
function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (product) {
        document.getElementById('editProductId').value = product.id;
        document.getElementById('editProductName').value = product.name;
        document.getElementById('editProductCategory').value = product.category;
        document.getElementById('editProductPrice').value = product.price;
        document.getElementById('editProductQuantity').value = product.quantity;
        document.getElementById('editProductDescription').value = product.description || '';
        
        document.getElementById('editModal').classList.add('active');
    }
}

// Update product
document.getElementById('editProductForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const id = parseInt(document.getElementById('editProductId').value);
    const productIndex = products.findIndex(p => p.id === id);
    
    if (productIndex !== -1) {
        products[productIndex] = {
            ...products[productIndex],
            name: document.getElementById('editProductName').value,
            category: document.getElementById('editProductCategory').value,
            price: parseFloat(document.getElementById('editProductPrice').value),
            quantity: parseInt(document.getElementById('editProductQuantity').value),
            description: document.getElementById('editProductDescription').value,
            updatedDate: new Date().toLocaleString('ar-SA')
        };
        
        saveData();
        updateStats();
        displayProducts();
        closeModal();
        
        showAlert('تم تحديث المنتج بنجاح!', 'success');
    }
});

// Delete product
function deleteProduct(id) {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
        products = products.filter(p => p.id !== id);
        saveData();
        updateStats();
        displayProducts();
        showAlert('تم حذف المنتج بنجاح!', 'success');
    }
}

// Display products
function displayProducts(productsToShow = products) {
    const tbody = document.getElementById('productsTable');
    tbody.innerHTML = '';
    
    productsToShow.forEach(product => {
        const row = document.createElement('tr');
        if (product.quantity <= lowStockThreshold) {
            row.classList.add('low-stock');
        }
        
        row.innerHTML = `
            <td>
                <div class="actions">
                    <button class="btn btn-primary btn-sm" onclick="editProduct(${product.id})">تعديل</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteProduct(${product.id})">حذف</button>
                </div>
            </td>
            <td>${product.createdDate}</td>
            <td>${product.description || '-'}</td>
            <td>${product.quantity}</td>
            <td>${product.price.toFixed(2)}</td>
            <td>${product.category}</td>
            <td>${product.name}</td>
            <td>${product.id}</td>
        `;
        
        tbody.appendChild(row);
    });
}

// Search products
function searchProducts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const searchType = document.getElementById('searchType').value;
    
    if (!searchTerm) {
        showAlert('يرجى إدخال كلمة البحث', 'danger');
        return;
    }
    
    let results = [];
    
    switch (searchType) {
        case 'name':
            results = products.filter(p => p.name.toLowerCase().includes(searchTerm));
            break;
        case 'category':
            results = products.filter(p => p.category.toLowerCase().includes(searchTerm));
            break;
        case 'id':
            results = products.filter(p => p.id.toString() === searchTerm);
            break;
    }
    
    displaySearchResults(results);
}

// Display search results
function displaySearchResults(results) {
    const container = document.getElementById('searchResults');
    
    if (results.length === 0) {
        container.innerHTML = '<div class="alert alert-danger">لم يتم العثور على أي منتجات مطابقة للبحث</div>';
        return;
    }
    
    container.innerHTML = `
        <div class="alert alert-success">تم العثور على ${results.length} منتج</div>
        <div class="table-container">
            <table class="table">
                <thead>
                    <tr>
                        <th>الإجراءات</th>
                        <th>تاريخ الإضافة</th>
                        <th>الوصف</th>
                        <th>الكمية</th>
                        <th>السعر</th>
                        <th>الفئة</th>
                        <th>اسم المنتج</th>
                        <th>المعرف</th>
                    </tr>
                </thead>
                <tbody>
                    ${results.map(product => `
                        <tr ${product.quantity <= lowStockThreshold ? 'class="low-stock"' : ''}>
                            <td>
                                <div class="actions">
                                    <button class="btn btn-primary btn-sm" onclick="editProduct(${product.id})">تعديل</button>
                                    <button class="btn btn-danger btn-sm" onclick="deleteProduct(${product.id})">حذف</button>
                                </div>
                            </td>
                            <td>${product.createdDate}</td>
                            <td>${product.description || '-'}</td>
                            <td>${product.quantity}</td>
                            <td>${product.price.toFixed(2)}</td>
                            <td>${product.category}</td>
                            <td>${product.name}</td>
                            <td>${product.id}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// Display low stock products
function displayLowStockProducts() {
    const lowStockProducts = products.filter(p => p.quantity <= lowStockThreshold);
    const container = document.getElementById('lowStockResults');
    
    if (lowStockProducts.length === 0) {
        container.innerHTML = '<div class="alert alert-success">✅ جميع المنتجات متوفرة بكميات كافية!</div>';
        return;
    }
    
    container.innerHTML = `
        <div class="alert alert-danger">⚠️ يوجد ${lowStockProducts.length} منتج منخفض المخزون</div>
        <div class="table-container">
            <table class="table">
                <thead>
                    <tr>
                        <th>الإجراءات</th>
                        <th>الكمية المتبقية</th>
                        <th>السعر</th>
                        <th>الفئة</th>
                        <th>اسم المنتج</th>
                        <th>المعرف</th>
                    </tr>
                </thead>
                <tbody>
                    ${lowStockProducts.map(product => `
                        <tr class="low-stock">
                            <td>
                                <div class="actions">
                                    <button class="btn btn-primary btn-sm" onclick="editProduct(${product.id})">تعديل</button>
                                    <button class="btn btn-success btn-sm" onclick="quickRestockProduct(${product.id})">إعادة تخزين</button>
                                </div>
                            </td>
                            <td style="font-weight: bold; color: #dc3545;">${product.quantity}</td>
                            <td>${product.price.toFixed(2)}</td>
                            <td>${product.category}</td>
                            <td>${product.name}</td>
                            <td>${product.id}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// Quick restock product
function quickRestockProduct(id) {
    const quantity = prompt('كم قطعة تريد إضافتها للمخزون؟');
    if (quantity && !isNaN(quantity) && parseInt(quantity) > 0) {
        const productIndex = products.findIndex(p => p.id === id);
        if (productIndex !== -1) {
            products[productIndex].quantity += parseInt(quantity);
            products[productIndex].updatedDate = new Date().toLocaleString('ar-SA');
            saveData();
            updateStats();
            displayLowStockProducts();
            showAlert(`تم إضافة ${quantity} قطعة للمخزون بنجاح!`, 'success');
        }
    }
}

// Update low stock threshold
function updateLowStockThreshold() {
    lowStockThreshold = parseInt(document.getElementById('lowStockThreshold').value) || 10;
    localStorage.setItem('lowStockThreshold', lowStockThreshold.toString());
    displayLowStockProducts();
    updateStats();
}

// Check low stock and show alert
function checkLowStock() {
    const lowStockProducts = products.filter(p => p.quantity <= lowStockThreshold);
    return lowStockProducts;
}

function showLowStockAlert() {
    const lowStockProducts = checkLowStock();
    const alertsContainer = document.getElementById('alerts');
    
    if (lowStockProducts.length > 0) {
        alertsContainer.innerHTML = `
            <div class="alert alert-danger">
                ⚠️ تنبيه: يوجد ${lowStockProducts.length} منتج منخفض المخزون!
                <button class="btn btn-warning btn-sm" onclick="showPage('low-stock')" style="margin-right: 10px;">عرض التفاصيل</button>
            </div>
        `;
    } else {
        alertsContainer.innerHTML = '';
    }
}

// Update statistics
function updateStats() {
    const totalProducts = products.length;
    const totalValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);
    const lowStockCount = products.filter(p => p.quantity <= lowStockThreshold).length;
    const categoriesCount = new Set(products.map(p => p.category)).size;
    
    document.getElementById('totalProducts').textContent = totalProducts;
    document.getElementById('totalValue').textContent = totalValue.toFixed(2);
    document.getElementById('lowStockCount').textContent = lowStockCount;
    document.getElementById('categoriesCount').textContent = categoriesCount;
    
    // Update progress bar
    const stockProgress = totalProducts > 0 ? ((totalProducts - lowStockCount) / totalProducts) * 100 : 100;
    document.getElementById('stockProgress').style.width = stockProgress + '%';
}

// Export to CSV
function exportToCSV() {
    const headers = ['المعرف', 'اسم المنتج', 'الفئة', 'السعر', 'الكمية', 'الوصف', 'تاريخ الإضافة'];
    const csvContent = [
        headers.join(','),
        ...products.map(p => [
            p.id,
            `"${p.name}"`,
            `"${p.category}"`,
            p.price,
            p.quantity,
            `"${p.description || ''}"`,
            `"${p.createdDate}"`
        ].join(','))
    ].join('\n');
    
    downloadFile(csvContent, 'products-report.csv', 'text/csv');
    showAlert('تم تصدير البيانات إلى ملف CSV بنجاح!', 'success');
}

// Export to PDF (simplified HTML version)
function exportToPDF() {
    const printWindow = window.open('', '_blank');
    const htmlContent = `
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <title>تقرير المنتجات</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                h1 { text-align: center; color: #2a5298; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
                th { background-color: #2a5298; color: white; }
                .stats { background: #f5f5f5; padding: 15px; margin-bottom: 20px; border-radius: 5px; }
            </style>
        </head>
        <body>
            <h1>تقرير المنتجات</h1>
            <div class="stats">
                <p><strong>إجمالي المنتجات:</strong> ${products.length}</p>
                <p><strong>إجمالي قيمة المخزون:</strong> ${products.reduce((sum, p) => sum + (p.price * p.quantity), 0).toFixed(2)}</p>
                <p><strong>تاريخ التقرير:</strong> ${new Date().toLocaleString('ar-SA')}</p>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>المعرف</th>
                        <th>اسم المنتج</th>
                        <th>الفئة</th>
                        <th>السعر</th>
                        <th>الكمية</th>
                        <th>الوصف</th>
                    </tr>
                </thead>
                <tbody>
                    ${products.map(p => `
                        <tr>
                            <td>${p.id}</td>
                            <td>${p.name}</td>
                            <td>${p.category}</td>
                            <td>${p.price.toFixed(2)}</td>
                            <td>${p.quantity}</td>
                            <td>${p.description || '-'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </body>
        </html>
    `;
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.print();
    
    showAlert('تم فتح نافذة الطباعة. يمكنك حفظ التقرير كـ PDF من خيارات الطباعة.', 'success');
}

// Generate reports
function generateFullReport() {
    const totalProducts = products.length;
    const totalValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);
    const avgPrice = totalProducts > 0 ? totalValue / products.reduce((sum, p) => sum + p.quantity, 0) : 0;
    const lowStockProducts = products.filter(p => p.quantity <= lowStockThreshold);
    
    document.getElementById('reportResults').innerHTML = `
        <div class="table-container">
            <h3>📊 التقرير الشامل</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0;">
                <div class="stat-card">
                    <div class="stat-number">${totalProducts}</div>
                    <div class="stat-label">إجمالي المنتجات</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${totalValue.toFixed(2)}</div>
                    <div class="stat-label">قيمة المخزون الإجمالية</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${avgPrice.toFixed(2)}</div>
                    <div class="stat-label">متوسط سعر الوحدة</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${lowStockProducts.length}</div>
                    <div class="stat-label">منتجات منخفضة المخزون</div>
                </div>
            </div>
            
            <h4>المنتجات الأعلى قيمة:</h4>
            <table class="table">
                <thead>
                    <tr>
                        <th>القيمة الإجمالية</th>
                        <th>الكمية</th>
                        <th>السعر</th>
                        <th>اسم المنتج</th>
                    </tr>
                </thead>
                <tbody>
                    ${products
                        .map(p => ({...p, totalValue: p.price * p.quantity}))
                        .sort((a, b) => b.totalValue - a.totalValue)
                        .slice(0, 5)
                        .map(p => `
                            <tr>
                                <td style="font-weight: bold; color: #28a745;">${p.totalValue.toFixed(2)}</td>
                                <td>${p.quantity}</td>
                                <td>${p.price.toFixed(2)}</td>
                                <td>${p.name}</td>
                            </tr>
                        `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function generateCategoryReport() {
    const categories = {};
    products.forEach(p => {
        if (!categories[p.category]) {
            categories[p.category] = {
                count: 0,
                totalValue: 0,
                totalQuantity: 0
            };
        }
        categories[p.category].count++;
        categories[p.category].totalValue += p.price * p.quantity;
        categories[p.category].totalQuantity += p.quantity;
    });
    
    document.getElementById('reportResults').innerHTML = `
        <div class="table-container">
            <h3>📈 تقرير الفئات</h3>
            <table class="table">
                <thead>
                    <tr>
                        <th>القيمة الإجمالية</th>
                        <th>إجمالي الكمية</th>
                        <th>عدد المنتجات</th>
                        <th>اسم الفئة</th>
                    </tr>
                </thead>
                <tbody>
                    ${Object.entries(categories)
                        .sort(([,a], [,b]) => b.totalValue - a.totalValue)
                        .map(([category, data]) => `
                            <tr>
                                <td style="font-weight: bold; color: #2a5298;">${data.totalValue.toFixed(2)}</td>
                                <td>${data.totalQuantity}</td>
                                <td>${data.count}</td>
                                <td>${category}</td>
                            </tr>
                        `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function generateStockReport() {
    const stockLevels = {
        high: products.filter(p => p.quantity > lowStockThreshold * 3),
        medium: products.filter(p => p.quantity > lowStockThreshold && p.quantity <= lowStockThreshold * 3),
        low: products.filter(p => p.quantity <= lowStockThreshold)
    };
    
    document.getElementById('reportResults').innerHTML = `
        <div class="table-container">
            <h3>📦 تقرير المخزون</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0;">
                <div class="stat-card" style="border-right: 4px solid #28a745;">
                    <div class="stat-number" style="color: #28a745;">${stockLevels.high.length}</div>
                    <div class="stat-label">مخزون عالي</div>
                </div>
                <div class="stat-card" style="border-right: 4px solid #ffc107;">
                    <div class="stat-number" style="color: #ffc107;">${stockLevels.medium.length}</div>
                    <div class="stat-label">مخزون متوسط</div>
                </div>
                <div class="stat-card" style="border-right: 4px solid #dc3545;">
                    <div class="stat-number" style="color: #dc3545;">${stockLevels.low.length}</div>
                    <div class="stat-label">مخزون منخفض</div>
                </div>
            </div>
            
            ${stockLevels.low.length > 0 ? `
                <h4 style="color: #dc3545;">⚠️ منتجات تحتاج إعادة تخزين:</h4>
                <table class="table">
                    <thead>
                        <tr>
                            <th>الكمية المتبقية</th>
                            <th>الفئة</th>
                            <th>اسم المنتج</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${stockLevels.low.map(p => `
                            <tr class="low-stock">
                                <td style="font-weight: bold; color: #dc3545;">${p.quantity}</td>
                                <td>${p.category}</td>
                                <td>${p.name}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : '<div class="alert alert-success">✅ جميع المنتجات متوفرة بكميات كافية!</div>'}
        </div>
    `;
}

// Utility functions
function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function saveData() {
    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('nextId', nextId.toString());
}

function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    // Insert at the top of current page
    const currentPage = document.querySelector('.page.active');
    currentPage.insertBefore(alertDiv, currentPage.firstChild);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.parentNode.removeChild(alertDiv);
        }
    }, 5000);
}

function closeModal() {
    document.getElementById('editModal').classList.remove('active');
}

// Close modal when clicking outside
document.getElementById('editModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeModal();
    }
});

// Initialize data if empty
if (products.length === 0) {
    // Add some sample data
   
    
    products = sampleProducts;
    nextId = 4;
    saveData();
}

// Load saved threshold
const savedThreshold = localStorage.getItem('lowStockThreshold');
if (savedThreshold) {
    lowStockThreshold = parseInt(savedThreshold);
    document.getElementById('lowStockThreshold').value = lowStockThreshold;
}

// Search on Enter key
document.getElementById('searchInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        searchProducts();
    }
});

// Auto-save threshold on change
document.getElementById('lowStockThreshold').addEventListener('change', updateLowStockThreshold);