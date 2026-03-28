// Main script for DLTS Dashboard processing dynamic data
document.addEventListener('DOMContentLoaded', function () {
    console.log('DLTS Dashboard Loaded');

    const dataManager = window.dataManager;
    const currentPath = window.location.pathname.split('/').pop();

    // --- AUTH GUARD ---
    if (!dataManager.isAuthenticated() && currentPath !== 'login.html') {
        window.location.href = 'login.html';
        return;
    }

    // --- UPDATE PROFILE ---
    updateProfileUI();


    // --- DASHBOARD (index.html) ---
    if (currentPath === 'index.html' || currentPath === '') {
        renderDashboardStats();
        renderRecentShipments();
        renderTrackingTable();
        setupColumnFiltering(renderRecentShipments);
    }

    // --- SHIPMENT (shipment.html) ---
    if (currentPath === 'shipment.html') {
        renderShipmentList();
        setupShipmentForm();
        setupColumnFiltering(renderShipmentList);
    }

    // --- USERS (users.html) ---
    if (currentPath === 'users.html') {
        renderUserList();
        setupUserForm();
        setupUserSearch();
    }

    // --- BRANCHES (branches.html) ---
    if (currentPath === 'branches.html') {
        renderBranchList();
        setupBranchForm();
        setupBranchSearch();
    }

    // --- TRACKING (tracking.html) ---
    if (currentPath === 'tracking.html') {
        renderTrackingTable();
    }

    // --- REPORT (report.html) ---
    if (currentPath === 'report.html' || currentPath.startsWith('report')) {
        setupReportFilters();
    }

    // --- EXPENSE (expense.html) ---
    if (currentPath === 'expense.html') {
        renderExpenseList();
        setupExpenseForm();
    }

    // --- TRUCK (truck.html) ---
    if (currentPath === 'truck.html') {
        renderTruckList();
        setupTruckForm();
    }

    // --- STAFF INFO REPORT (staff-info.html) ---
    if (currentPath === 'staff-info.html') {
        setupStaffReportFilters();
    }

    // --- OUTCOME REPORT (income-outcome.html) ---
    if (currentPath === 'income-outcome.html') {
        setupOutcomeFilters();
    }

    // --- COMMON HELPERS ---

    function renderDashboardStats() {
        const stats = dataManager.getStats();
        const statCards = document.querySelectorAll('.stat-card');

        if (statCards.length >= 5) {
            statCards[0].querySelector('.value').textContent = stats.total;
            statCards[1].querySelector('.value').textContent = stats.onRoute;
            statCards[2].querySelector('.value').textContent = stats.inTransit;
            statCards[3].querySelector('.value').textContent = stats.delivered;
            statCards[4].querySelector('.value').textContent = stats.cancelled;
        }
    }

    function renderRecentShipments(activeFilters = {}) {
        let shipments = dataManager.getShipments();

        // Apply filters
        if (Object.keys(activeFilters).length > 0) {
            shipments = shipments.filter(s => {
                return Object.entries(activeFilters).every(([col, val]) => {
                    if (!val) return true;
                    const cellVal = String(s[col] || '').toLowerCase();
                    return cellVal.includes(val.toLowerCase());
                });
            });
        }

        shipments = shipments.slice(0, 5);
        const tbody = document.getElementById('dashboardShipmentTable');
        if (!tbody) return;

        tbody.innerHTML = '';
        if (shipments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" class="text-center py-4">No shipments found matching filters</td></tr>';
            return;
        }

        shipments.forEach(s => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><a href="update-status.html" class="text-decoration-none">${s.id}</a></td>
                <td>${s.sender}</td>
                <td>${s.receiver}</td>
                <td><span class="status-badge ${getStatusClass(s.status)}">• ${s.status}</span></td>
                <td>${s.itemName}</td>
                <td>${s.serviceType}</td>
                <td>$ ${s.fee}</td>
                <td>${s.date} <span class="text-danger small">${s.time}</span></td>
                <td>${s.destination}</td>
                <td>
                    <div class="d-flex gap-2 justify-content-end">
                        <button class="btn-action-edit" onclick="openEditShipment('${s.id}')" title="Edit"><i class="bi bi-pencil-square"></i></button>
                        <button class="btn-action-delete" onclick="deleteAndRefresh('${s.id}')" title="Delete"><i class="bi bi-trash3"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    function renderTrackingTable() {
        const shipments = dataManager.getShipments().slice(0, 10);
        const tbody = document.querySelector('#trackingTable tbody');
        if (!tbody) return;

        tbody.innerHTML = '';
        if (shipments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-muted">No delivery data available</td></tr>';
            return;
        }

        shipments.forEach(s => {
            const tr = document.createElement('tr');
            const destParts = s.destination.split(' - ');
            const from = destParts[0] || s.destination;
            const to = destParts[1] || '';

            tr.innerHTML = `
                <td><a href="#" class="text-decoration-none" style="color: #2563eb;">${s.id}</a></td>
                <td style="color: #4b5563;">${s.driverId || 'DLTS-001'}</td>
                <td><a href="#" class="text-decoration-none" style="color: #2563eb;">${s.id.split('-').slice(0, 2).join('-')}</a></td>
                <td style="color: #4b5563;">${from}</td>
                <td style="color: #4b5563;">${to}</td>
                <td><span style="color: #3b82f6; font-weight: 500;">${s.status}</span></td>
                <td class="text-end pe-4">
                    <button class="btn btn-sm px-3" style="background-color: #10b981; color: white; border-radius: 6px; font-weight: 500;">View map</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    function renderShipmentList(activeFilters = {}) {
        let shipments = dataManager.getShipments();
        const tbody = document.querySelector('table tbody');
        if (!tbody) return;

        // Apply filters
        if (Object.keys(activeFilters).length > 0) {
            shipments = shipments.filter(s => {
                return Object.entries(activeFilters).every(([col, val]) => {
                    if (!val) return true;
                    const cellVal = String(s[col] || '').toLowerCase();
                    return cellVal.includes(val.toLowerCase());
                });
            });
        }

        tbody.innerHTML = '';
        if (shipments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="12" class="text-center py-4">No shipments found matching filters</td></tr>';
            return;
        }

        shipments.forEach(s => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><a href="update-status.html" class="text-decoration-none">${s.id}</a></td>
                <td>${s.itemId || '-'}</td>
                <td>${s.sender}</td>
                <td>${s.receiver}</td>
                <td>${s.itemName}</td>
                <td>${s.itemType}</td>
                <td>$ ${s.fee}</td>
                <td>${s.serviceType}</td>
                <td>${s.date}</td>
                <td>${s.destination}</td>
                <td>${s.status}</td>
                <td>
                    <div class="d-flex gap-2 justify-content-end">
                        <button class="btn-action-edit" onclick="openEditShipment('${s.id}')" title="Edit"><i class="bi bi-pencil-square"></i></button>
                        <button class="btn-action-delete" onclick="deleteAndRefresh('${s.id}')" title="Delete"><i class="bi bi-trash3"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    function setupColumnFiltering(renderCallback = renderShipmentList) {
        const popup = document.getElementById('columnFilterPopup');
        const filterInput = document.getElementById('columnFilterInput');
        const applyBtn = document.getElementById('applyBtnFilter');
        const clearBtn = document.getElementById('clearBtnFilter');
        const filterNameSpan = document.getElementById('filterColumnName');

        let currentColumn = '';
        let activeFilters = {};

        document.querySelectorAll('.filter-icon').forEach(icon => {
            icon.addEventListener('click', function (e) {
                e.stopPropagation();
                const rect = icon.getBoundingClientRect();
                const col = icon.dataset.column;
                const colLabel = icon.parentElement.textContent.trim();

                currentColumn = col;
                filterNameSpan.textContent = colLabel;
                filterInput.value = activeFilters[col] || '';

                // Position popup
                popup.style.top = (rect.bottom + window.scrollY + 5) + 'px';
                popup.style.left = (rect.left + window.scrollX - 200) + 'px';
                popup.classList.remove('d-none');
                filterInput.focus();
            });
        });

        applyBtn.addEventListener('click', () => {
            if (currentColumn) {
                const val = filterInput.value.trim();
                if (val) {
                    activeFilters[currentColumn] = val;
                } else {
                    delete activeFilters[currentColumn];
                }
                renderCallback(activeFilters);
                popup.classList.add('d-none');
            }
        });

        clearBtn.addEventListener('click', () => {
            if (currentColumn) {
                delete activeFilters[currentColumn];
                filterInput.value = '';
                renderCallback(activeFilters);
                popup.classList.add('d-none');
            }
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!popup.contains(e.target) && !e.target.classList.contains('filter-icon')) {
                popup.classList.add('d-none');
            }
        });

        // Handle Enter key
        filterInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') applyBtn.click();
        });
    }

    function setupShipmentForm() {
        const form = document.querySelector('#createShipmentModal form');
        const saveAndPrintBtn = document.getElementById('save_and_print');
        const saveOnlyBtn = document.getElementById('save_only');
        const modalEl = document.getElementById('createShipmentModal');
        const modalTitle = document.getElementById('createShipmentModalLabel');
        const editIdInput = document.getElementById('editShipmentId');

        // Reset form when modal is closed
        if (modalEl) {
            modalEl.addEventListener('hidden.bs.modal', function () {
                form.reset();
                if (editIdInput) editIdInput.value = '';
                if (modalTitle) modalTitle.textContent = 'Create Shipment';
                if (saveOnlyBtn) saveOnlyBtn.classList.add('d-none');
                if (saveAndPrintBtn) {
                    saveAndPrintBtn.innerHTML = '<i class="bi bi-printer me-2"></i>Save & Print';
                }
            });
        }

        function processShipment(shouldPrint = true) {
            const selects = form.querySelectorAll('select');
            const inputs = form.querySelectorAll('input');
            const editId = editIdInput ? editIdInput.value : '';

            const newShipment = {
                id: editId || ('KH-' + Math.floor(Math.random() * 9000000 + 1000000) + '-AB' + Math.floor(Math.random() * 9)),
                itemId: editId ? (dataManager.getShipmentById(editId).itemId) : Math.floor(Math.random() * 10000).toString().padStart(4, '0'),
                serviceType: selects[0].value || 'Normal',
                itemType: selects[1].value || 'Parcel',
                sender: inputs[1].value, // inputs[0] is the hidden ID field
                receiver: inputs[2].value,
                itemName: inputs[3].value,
                itemValue: inputs[4].value,
                fee: selects[2].value || '1.5',
                status: inputs[6].value || 'Created',
                weight: inputs[7].value,
                date: editId ? (dataManager.getShipmentById(editId).date) : new Date().toISOString().split('T')[0],
                time: editId ? (dataManager.getShipmentById(editId).time) : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                destination: (selects[3] ? selects[3].value : 'Phnom Penh') + ' - ' + (selects[4] ? selects[4].value : 'Siem Reap')
            };

            if (editId) {
                dataManager.updateShipment(editId, newShipment);
            } else {
                dataManager.addShipment(newShipment);
            }
            renderShipmentList();
            if (currentPath === 'index.html' || currentPath === '') {
                renderDashboardStats();
                renderRecentShipments();
            }

            if (shouldPrint) {
                // Update Print Preview Modal Content
                const printContainer = document.querySelector('.print-preview-container');
                if (printContainer) {
                    printContainer.querySelector('.info-value').textContent = ': ' + newShipment.id;
                    const infoValues = printContainer.querySelectorAll('.info-value');
                    if (infoValues.length >= 3) {
                        infoValues[1].textContent = ': ' + newShipment.itemValue + ' $';
                        infoValues[2].textContent = ': ' + newShipment.date;
                    }

                    const cells = printContainer.querySelectorAll('td');
                    if (cells.length >= 10) {
                        cells[1].textContent = newShipment.itemType;
                        cells[3].textContent = newShipment.receiver;
                        cells[5].textContent = 'Phnom Penh'; // Origin
                        cells[7].textContent = newShipment.destination.split(' - ')[1] || newShipment.destination;
                        cells[9].textContent = newShipment.fee + '$';
                    }

                    const totalCell = printContainer.querySelector('.total-row td:last-child');
                    if (totalCell) totalCell.textContent = newShipment.fee + '$';

                    // Update QR Code
                    const qrImg = printContainer.querySelector('.qr-placeholder');
                    if (qrImg) {
                        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${newShipment.id}`;
                    }
                }

                // Hide current modal
                const createModal = bootstrap.Modal.getInstance(document.getElementById('createShipmentModal'));
                if (createModal) createModal.hide();

                // Show print preview modal
                const printModal = new bootstrap.Modal(document.getElementById('printPreviewModal'));
                printModal.show();
            } else {
                // Just close the modal
                const createModal = bootstrap.Modal.getInstance(document.getElementById('createShipmentModal'));
                if (createModal) createModal.hide();
            }
        }

        if (saveAndPrintBtn && form) {
            saveAndPrintBtn.addEventListener('click', () => processShipment(true));
        }

        if (saveOnlyBtn && form) {
            saveOnlyBtn.addEventListener('click', () => processShipment(false));
        }
    }

    window.openEditShipment = function (id) {
        const s = dataManager.getShipmentById(id);
        if (!s) return;

        const modalEl = document.getElementById('createShipmentModal');
        const modalTitle = document.getElementById('createShipmentModalLabel');
        const saveAndPrintBtn = document.getElementById('save_and_print');
        const saveOnlyBtn = document.getElementById('save_only');
        const form = document.querySelector('#createShipmentModal form');
        const editIdInput = document.getElementById('editShipmentId');

        if (modalTitle) modalTitle.textContent = 'Edit Shipment';
        if (saveAndPrintBtn) saveAndPrintBtn.innerHTML = '<i class="bi bi-printer me-2"></i>Update & Print';
        if (saveOnlyBtn) saveOnlyBtn.classList.remove('d-none');
        if (editIdInput) editIdInput.value = id;

        const selects = form.querySelectorAll('select');
        const inputs = form.querySelectorAll('input');

        // Mapping values back to form
        if (selects.length >= 1) selects[0].value = s.serviceType;
        if (selects.length >= 2) selects[1].value = s.itemType;
        if (inputs.length >= 2) inputs[1].value = s.sender;
        if (inputs.length >= 3) inputs[2].value = s.receiver;
        if (inputs.length >= 4) inputs[3].value = s.itemName;
        if (inputs.length >= 5) inputs[4].value = s.itemValue;

        // Fee select is 3rd select
        if (selects.length >= 3) selects[2].value = s.fee;

        // Status input is 7th input
        if (inputs.length >= 7) inputs[6].value = s.status;

        // Weight input is 8th input
        if (inputs.length >= 8) inputs[7].value = s.weight || '';

        // Destination parsing (e.g., "Phnom Penh - Siem Reap")
        if (s.destination && s.destination.includes(' - ')) {
            const parts = s.destination.split(' - ');
            if (selects.length >= 4) selects[3].value = parts[0];
            if (selects.length >= 5) selects[4].value = parts[1];
        }

        const modal = new bootstrap.Modal(modalEl);
        modal.show();
    };

    function renderUserList() {
        const users = dataManager.getUsers();
        const tbody = document.querySelector('table tbody');
        const countBadge = document.getElementById('staffTotalBadge');
        if (!tbody) return;

        if (countBadge) {
            countBadge.textContent = `Total: ${users.length}`;
        }

        tbody.innerHTML = '';
        users.forEach(u => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${u.id}</td>
                <td>
                    <div class="d-flex align-items-center">
                        <img src="https://ui-avatars.com/api/?name=${u.name.replace(' ', '+')}&background=random" class="staff-avatar" alt="Avatar">
                        <div class="fw-bold">${u.name}</div>
                    </div>
                </td>
                <td><span class="badge ${u.role === 'Driver' ? 'bg-info' : u.role === 'Manager' ? 'bg-warning' : 'bg-secondary'} text-dark">${u.role}</span></td>
                <td>${u.branch}</td>
                <td>${u.phone}</td>
                <td>${u.email}</td>
                <td>$ ${u.salary || '0.00'}</td>
                <td class="text-center"><span class="${u.status === 'Active' ? 'status-active' : 'status-inactive'}">${u.status}</span></td>
                <td class="text-center">
                    <div class="d-flex justify-content-center gap-2">
                        <button class="btn-edit" onclick="openEditUser('${u.id}')"><i class="bi bi-pencil-fill"></i> Edit</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    window.deleteUserAndRefresh = function (id) {
        if (confirm('Are you sure you want to delete this staff member?')) {
            dataManager.deleteUser(id);
            renderUserList();

            // Close modal if it's open
            const modalEl = document.getElementById('addStaffModal');
            if (modalEl) {
                const modal = bootstrap.Modal.getInstance(modalEl);
                if (modal) modal.hide();
            }
        }
    };

    function setupUserSearch() {
        const searchInput = document.getElementById('staffSearchInput');
        const suggestionBox = document.getElementById('staffSuggestions');
        if (!searchInput || !suggestionBox) return;

        searchInput.addEventListener('input', function () {
            const query = this.value.toLowerCase().trim();
            const users = dataManager.getUsers();
            suggestionBox.innerHTML = '';

            if (!query) {
                suggestionBox.style.display = 'none';
                // Show all rows
                document.querySelectorAll('table tbody tr').forEach(r => r.style.display = '');
                return;
            }

            // Filter matching names
            const matches = users.filter(u => u.name.toLowerCase().includes(query));

            if (matches.length === 0) {
                suggestionBox.style.display = 'none';
                // Hide all rows
                document.querySelectorAll('table tbody tr').forEach(r => r.style.display = 'none');
                return;
            }

            // Build suggestion items
            matches.forEach(u => {
                const li = document.createElement('li');
                li.textContent = u.name;
                li.style.cssText = 'padding:8px 14px; cursor:pointer; font-size:0.9rem; color:#1f2937;';
                li.addEventListener('mouseenter', () => li.style.background = '#f3f4f6');
                li.addEventListener('mouseleave', () => li.style.background = 'white');
                li.addEventListener('click', () => {
                    searchInput.value = u.name;
                    suggestionBox.style.display = 'none';
                    // Filter table rows to only this name
                    document.querySelectorAll('table tbody tr').forEach(row => {
                        const nameCell = row.querySelector('td:nth-child(2)');
                        if (!nameCell) return;
                        row.style.display = nameCell.textContent.toLowerCase().includes(u.name.toLowerCase()) ? '' : 'none';
                    });
                });
                suggestionBox.appendChild(li);
            });

            suggestionBox.style.display = 'block';

            // Also filter the table rows live
            document.querySelectorAll('table tbody tr').forEach(row => {
                const nameCell = row.querySelector('td:nth-child(2)');
                if (!nameCell) return;
                row.style.display = nameCell.textContent.toLowerCase().includes(query) ? '' : 'none';
            });
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', function (e) {
            if (!searchInput.contains(e.target) && !suggestionBox.contains(e.target)) {
                suggestionBox.style.display = 'none';
            }
        });
    }

    function setupUserForm() {
        const saveBtn = document.querySelector('#addStaffModal .btn-success');
        const form = document.getElementById('addStaffForm');
        const modalEl = document.getElementById('addStaffModal');
        const modalTitle = document.getElementById('addStaffModalLabel');
        const originalIdInput = document.getElementById('editUserOriginalId');

        // Reset to Add mode when modal is closed
        if (modalEl) {
            modalEl.addEventListener('hidden.bs.modal', function () {
                form.reset();
                modalTitle.textContent = 'Create new staff';
                saveBtn.innerHTML = '<i class="bi bi-check-lg me-2"></i>Save';
                originalIdInput.value = '';


            });
        }

        if (saveBtn && form) {
            saveBtn.addEventListener('click', function () {
                const formData = new FormData(form);

                const name = formData.get('staffName') || '';
                const phone = formData.get('staffPhone') || '';
                const email = formData.get('staffEmail') || '';
                const branch = formData.get('staffBranch') || '';
                const username = formData.get('staffUsername') || '';
                const role = formData.get('staffRole') || '';
                const password = formData.get('staffPassword') || '';
                const confirmPassword = formData.get('staffConfirmPassword') || '';
                const salary = formData.get('staffSalary') || '0.00';
                const originalId = originalIdInput.value;

                if (!name || !phone || !branch || !role) {
                    alert('Please fill in all required fields (Name, Phone, Branch, Role).');
                    return;
                }

                if (password && password !== confirmPassword) {
                    alert('Passwords do not match!');
                    return;
                }

                const checkedStatus = form.querySelector('input[name="staffStatus"]:checked');
                const status = checkedStatus
                    ? checkedStatus.parentElement.querySelector('.label-text').textContent.trim()
                    : 'Active';

                const userData = { name, phone, email, branch, username, role, status, salary };
                if (password) userData.password = password;

                if (originalId) {
                    dataManager.updateUser(originalId, userData);
                } else {
                    userData.id = 'STF-' + Math.floor(Math.random() * 900 + 100);
                    dataManager.addUser(userData);
                }

                renderUserList();
                bootstrap.Modal.getInstance(modalEl).hide();
                form.reset();
            });
        }
    }

    window.openEditUser = function (id) {
        const user = dataManager.getUserById(id);
        if (!user) return;

        const form = document.getElementById('addStaffForm');
        const modalEl = document.getElementById('addStaffModal');
        const modalTitle = document.getElementById('addStaffModalLabel');
        const saveBtn = document.querySelector('#addStaffModal .btn-success');
        const originalIdInput = document.getElementById('editUserOriginalId');

        modalTitle.textContent = 'Edit Staff';
        saveBtn.innerHTML = '<i class="bi bi-check-lg me-2"></i>Update';
        originalIdInput.value = id;

        form.elements['staffName'].value = user.name || '';
        form.elements['staffPhone'].value = user.phone || '';
        form.elements['staffEmail'].value = user.email || '';
        form.elements['staffBranch'].value = user.branch || '';
        form.elements['staffUsername'].value = user.username || '';
        form.elements['staffRole'].value = user.role || '';
        form.elements['staffSalary'].value = user.salary || '';
        // Set status radio button
        const radios = form.querySelectorAll('input[name="staffStatus"]');
        radios.forEach(r => {
            const label = r.parentElement.querySelector('.label-text').textContent.trim();
            r.checked = (label === user.status);
        });



        new bootstrap.Modal(modalEl).show();
    };



    function renderBranchList() {
        const branches = dataManager.getBranches();

        const mainContent = document.querySelector('.main-content');
        if (!mainContent) return;

        // Group branches by province
        const grouped = {};
        branches.forEach(b => {
            const province = b.province || 'Phnom Penh';
            if (!grouped[province]) grouped[province] = [];
            grouped[province].push(b);
        });

        // Clear existing table containers
        const existingTables = mainContent.querySelectorAll('.table-container');
        existingTables.forEach(t => t.remove());

        for (const province in grouped) {
            const tableDiv = document.createElement('div');
            tableDiv.className = 'table-container overflow-hidden mb-4 bg-white';
            tableDiv.innerHTML = `
                <div class="province-header">${province}</div>
                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0 table-custom">
                        <thead>
                            <tr>
                                <th>Branch code</th>
                                <th>Branch Type</th>
                                <th>Branch Name</th>
                                <th>Phone number</th>
                                <th>ID No</th>
                                <th class="text-center">Status</th>
                                <th style="min-width: 200px;">Address</th>
                                <th class="text-end">Action</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            `;

            const tbody = tableDiv.querySelector('tbody');
            grouped[province].forEach(b => {
                const tr = document.createElement('tr');
                const statusClass = b.status === 'Active' ? 'status-active' : 'status-inactive';
                tr.innerHTML = `
                    <td class="fw-medium">${b.code}</td>
                    <td>${b.type}</td>
                    <td>${b.name}</td>
                    <td>${b.phone}</td>
                    <td>${b.idNo}</td>
                    <td class="text-center">
                        <span class="status-badge-custom ${statusClass}">${b.status}</span>
                    </td>
                    <td>
                        <div class="address-col" title="${b.address}">${b.address}</div>
                    </td>
                    <td class="text-end pe-4">
                        <button class="btn-edit" onclick="openEditBranch('${b.code}')">
                            <i class="bi bi-pencil-fill"></i> Edit
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
            mainContent.appendChild(tableDiv);
        }
    }

    window.openEditBranch = function (code) {
        const branch = dataManager.getBranchByCode(code);
        if (!branch) return;

        const form = document.getElementById('addBranchForm');
        const modalEl = document.getElementById('addBranchModal');
        const modalTitle = document.getElementById('addBranchModalLabel');
        const saveBtn = document.getElementById('saveBranchBtn');
        const originalCodeInput = document.getElementById('editBranchOriginalCode');

        modalTitle.textContent = 'Edit Branch';
        saveBtn.innerHTML = '<i class="bi bi-check-lg"></i> Update';
        originalCodeInput.value = code;

        form.elements['branchName'].value = branch.name;
        form.elements['branchCode'].value = branch.code;
        form.elements['phoneNumber'].value = branch.phone;
        form.elements['status'].value = branch.status;
        form.elements['branchType'].value = branch.type || '';
        form.elements['province'].value = branch.province || 'Phnom Penh';
        form.elements['district'].value = branch.district || '';
        form.elements['commune'].value = branch.commune || '';
        form.elements['village'].value = branch.village || '';
        form.elements['coordinates'].value = branch.coordinates || '';

        const modal = new bootstrap.Modal(modalEl);
        modal.show();
    };

    function setupBranchForm() {
        const saveBtn = document.getElementById('saveBranchBtn');
        const form = document.getElementById('addBranchForm');
        const modalEl = document.getElementById('addBranchModal');
        const modalTitle = document.getElementById('addBranchModalLabel');
        const originalCodeInput = document.getElementById('editBranchOriginalCode');

        modalEl.addEventListener('hidden.bs.modal', function () {
            form.reset();
            modalTitle.textContent = 'Add New Branch';
            saveBtn.innerHTML = '<i class="bi bi-check-lg"></i> Save';
            originalCodeInput.value = '';
        });

        if (saveBtn && form) {
            saveBtn.addEventListener('click', function () {
                if (!form.checkValidity()) {
                    form.reportValidity();
                    return;
                }

                const formData = new FormData(form);
                const originalCode = originalCodeInput.value;

                const branchData = {
                    name: formData.get('branchName'),
                    code: formData.get('branchCode'),
                    phone: formData.get('phoneNumber'),
                    status: formData.get('status'),
                    type: formData.get('branchType') || 'Transit',
                    province: formData.get('province'),
                    district: formData.get('district'),
                    commune: formData.get('commune'),
                    village: formData.get('village'),
                    address: `${formData.get('village')}, ${formData.get('commune')}, ${formData.get('district')}, ${formData.get('province')}`,
                    idNo: Math.floor(Math.random() * 100000000).toString().padStart(8, '0'),
                    coordinates: formData.get('coordinates')
                };

                if (originalCode) {
                    dataManager.updateBranch(originalCode, branchData);
                } else {
                    dataManager.addBranch(branchData);
                }

                renderBranchList();
                bootstrap.Modal.getInstance(modalEl).hide();
                form.reset();
            });
        }
    }

    function setupBranchSearch() {
        // Existing branch search implementation...
    }

    // --- TRUCK HELPERS ---

    function renderTruckList() {
        const trucks = dataManager.getTrucks();
        const tbody = document.getElementById('truckTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';
        if (trucks.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-muted">No trucks found</td></tr>';
            return;
        }

        trucks.forEach(t => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="border-start-0">${t.id}</td>
                <td>${t.type}</td>
                <td>${t.model}</td>
                <td class="border-end-0">${t.dateTime}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    function getNextTruckId() {
        const trucks = dataManager.getTrucks();
        let maxNum = 0;
        trucks.forEach(t => {
            const match = t.id.match(/^TRK-(\d+)$/);
            if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNum) maxNum = num;
            }
        });
        return 'TRK-' + String(maxNum + 1).padStart(3, '0');
    }

    function setupTruckForm() {
        const saveBtn = document.getElementById('saveTruckBtn');
        const closeBtn = document.getElementById('closeTruckBtn');
        const idInput = document.getElementById('truckIdInput');
        const typeInput = document.getElementById('truckTypeInput');
        const modelInput = document.getElementById('truckModelInput');
        const dateInput = document.getElementById('truckDateDisplay');

        // Show the next auto ID on page load
        if (idInput) {
            idInput.value = getNextTruckId();
            idInput.style.color = '#374151';
        }

        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                const model = modelInput.value.trim();
                const type = typeInput.value;
                const dateTime = dateInput.value;

                if (!model) {
                    alert('Please enter a truck model');
                    return;
                }

                const newTruck = {
                    id: getNextTruckId(),
                    type: type,
                    model: model,
                    dateTime: dateTime
                };

                dataManager.addTruck(newTruck);
                renderTruckList();

                // Clear form and refresh next ID
                modelInput.value = '';
                if (idInput) idInput.value = getNextTruckId();
            });
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modelInput.value = '';
            });
        }
    }

    function setupBranchSearch() {
        const searchInput = document.getElementById('branchSearchInput');
        const suggestionBox = document.getElementById('branchSuggestions');
        if (!searchInput || !suggestionBox) return;

        searchInput.addEventListener('input', function () {
            const query = this.value.toLowerCase().trim();
            const branches = dataManager.getBranches();
            suggestionBox.innerHTML = '';

            if (!query) {
                suggestionBox.style.display = 'none';
                // Show all table rows
                document.querySelectorAll('.table-container tbody tr').forEach(r => r.style.display = '');
                return;
            }

            const matches = branches.filter(b => b.name.toLowerCase().includes(query));

            if (matches.length === 0) {
                suggestionBox.style.display = 'none';
                document.querySelectorAll('.table-container tbody tr').forEach(r => r.style.display = 'none');
                return;
            }

            // Build suggestion items
            matches.forEach(b => {
                const li = document.createElement('li');
                li.textContent = b.name;
                li.style.cssText = 'padding:8px 14px; cursor:pointer; font-size:0.9rem; color:#1f2937;';
                li.addEventListener('mouseenter', () => li.style.background = '#f3f4f6');
                li.addEventListener('mouseleave', () => li.style.background = 'white');
                li.addEventListener('click', () => {
                    searchInput.value = b.name;
                    suggestionBox.style.display = 'none';
                    // Filter rows to matched branch name
                    document.querySelectorAll('.table-container tbody tr').forEach(row => {
                        const nameCell = row.querySelector('td:nth-child(3)');
                        if (!nameCell) return;
                        row.style.display = nameCell.textContent.toLowerCase().includes(b.name.toLowerCase()) ? '' : 'none';
                    });
                });
                suggestionBox.appendChild(li);
            });

            suggestionBox.style.display = 'block';

            // Live-filter rows
            document.querySelectorAll('.table-container tbody tr').forEach(row => {
                const nameCell = row.querySelector('td:nth-child(3)');
                if (!nameCell) return;
                row.style.display = nameCell.textContent.toLowerCase().includes(query) ? '' : 'none';
            });
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', function (e) {
            if (!searchInput.contains(e.target) && !suggestionBox.contains(e.target)) {
                suggestionBox.style.display = 'none';
            }
        });
    }

    function renderReportData(filters = {}) {
        const shipments = dataManager.getShipments();
        const tbody = document.getElementById('reportTableBody');
        const headerEl = document.querySelector('h4.fw-bold.mb-4');
        if (!tbody) return;

        const { status = 'On route', branch = 'All Branch', mode = 'days', date = '', month = '', year = '' } = filters;

        // Update Header
        if (headerEl) {
            let periodText = '';
            if (mode === 'days') periodText = date || 'Today';
            else if (mode === 'month') {
                const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                periodText = `${months[month - 1]}-${year}`;
            } else if (mode === 'year') periodText = year;
            headerEl.textContent = `Insight by Bank ( ${periodText} )`;
        }

        // Apply Filters
        const filteredShipments = shipments.filter(s => {
            // Status Filter
            if (status && s.status !== status) return false;

            // Branch Filter
            const sBranch = s.destination.split('-')[0].trim();
            if (branch !== 'All Branch' && sBranch !== branch) return false;

            // Date/Time Filter
            if (!s.date) return true;
            const sDate = new Date(s.date);

            if (mode === 'days' && date) {
                return s.date === date;
            }
            if (mode === 'month' && month && year) {
                return (sDate.getMonth() + 1) === parseInt(month) && sDate.getFullYear() === parseInt(year);
            }
            if (mode === 'year' && year) {
                return sDate.getFullYear() === parseInt(year);
            }
            return true;
        });

        // Group by branch for display
        const grouped = {};
        filteredShipments.forEach(s => {
            const b = s.destination.split('-')[0].trim();
            if (!grouped[b]) grouped[b] = [];
            grouped[b].push(s);
        });

        tbody.innerHTML = '';

        if (Object.keys(grouped).length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center py-4">No shipments found for these filters.</td></tr>';
            return;
        }

        for (const b in grouped) {
            if (b.toLowerCase() === 'say koemsor') continue;
            // Header
            const headerTr = document.createElement('tr');
            headerTr.innerHTML = `<td colspan="8" class="branch-header fw-bold">${b}</td>`;
            tbody.appendChild(headerTr);

            let totalBranchPrice = 0;
            grouped[b].forEach(s => {
                const fee = parseFloat(s.fee) || 0;
                totalBranchPrice += fee;
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><a href="#" class="text-primary text-decoration-none">${s.id}</a></td>
                    <td>${s.sender}</td>
                    <td>${s.receiver}</td>
                    <td>${s.itemName}</td>
                    <td class="text-info" style="color: #0ea5e9 !important;">${s.status}</td>
                    <td>${s.date}</td>
                    <td>$ ${fee}</td>
                    <td>${s.destination}</td>
                `;
                tbody.appendChild(tr);
            });

            // Summary
            const summaryTr = document.createElement('tr');
            summaryTr.className = 'group-summary-row';
            summaryTr.innerHTML = `
                <td colspan="4" class="ps-4 summary-label">Total : ${grouped[b].length} shipment</td>
                <td colspan="4" class="text-end pe-4 summary-value">Amount price : $ ${totalBranchPrice.toFixed(2)}</td>
            `;
            tbody.appendChild(summaryTr);

            // Spacer
            const spacerTr = document.createElement('tr');
            spacerTr.style.height = '10px';
            tbody.appendChild(spacerTr);
        }
    }

    function setupReportFilters() {
        const branchBtn = document.getElementById('branchFilterBtn');
        const modeBtn = document.getElementById('viewModeFilterBtn');
        const branchMenu = document.getElementById('branchFilterMenu');
        const modeMenu = document.getElementById('viewModeFilterMenu');
        const inputContainer = document.getElementById('filterInputContainer');
        const statusPills = document.querySelectorAll('.btn-pill');

        if (!branchBtn || !modeBtn) return;

        let currentFilters = {
            status: 'On route',
            branch: 'All Branch',
            mode: 'days',
            date: new Date().toISOString().split('T')[0],
            month: (new Date().getMonth() + 1).toString(),
            year: new Date().getFullYear().toString()
        };

        // Initialize date input
        const dateInput = document.getElementById('dateFilterInput');
        if (dateInput) {
            dateInput.value = currentFilters.date;
            dateInput.onchange = (e) => {
                currentFilters.date = e.target.value;
                renderReportData(currentFilters);
            };
        }

        // Status Pills
        statusPills.forEach(pill => {
            pill.onclick = function () {
                statusPills.forEach(p => p.classList.remove('active'));
                this.classList.add('active');
                currentFilters.status = this.getAttribute('data-status');
                renderReportData(currentFilters);
            };
        });

        // Branch Selection
        branchMenu.querySelectorAll('.dropdown-item').forEach(item => {
            item.onclick = (e) => {
                e.preventDefault();
                const branch = item.getAttribute('data-branch');
                currentFilters.branch = branch;
                branchBtn.innerHTML = `${branch} <i class="bi bi-chevron-down ms-1 small"></i>`;
                renderReportData(currentFilters);
            };
        });

        // Mode Selection
        modeMenu.querySelectorAll('.dropdown-item').forEach(item => {
            item.onclick = (e) => {
                e.preventDefault();
                const mode = item.getAttribute('data-mode');
                currentFilters.mode = mode;
                modeBtn.innerHTML = `As ${mode} <i class="bi bi-chevron-down ms-1 small"></i>`;
                updateReportFilterInputs(mode, currentFilters);
                renderReportData(currentFilters);
            };
        });

        function updateReportFilterInputs(mode, filters) {
            inputContainer.innerHTML = '';
            if (mode === 'days') {
                const input = document.createElement('input');
                input.type = 'date';
                input.className = 'form-control form-control-sm border-0 fw-bold';
                input.style.width = '150px';
                input.value = filters.date;
                input.onchange = (e) => {
                    filters.date = e.target.value;
                    renderReportData(filters);
                };
                inputContainer.appendChild(input);
            } else if (mode === 'month') {
                const monthSelect = document.createElement('select');
                monthSelect.className = 'form-select form-select-sm border-0 fw-bold w-auto';
                const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                months.forEach((m, i) => {
                    const opt = document.createElement('option');
                    opt.value = i + 1;
                    opt.textContent = m;
                    if ((i + 1).toString() === filters.month) opt.selected = true;
                    monthSelect.appendChild(opt);
                });
                monthSelect.onchange = (e) => {
                    filters.month = e.target.value;
                    renderReportData(filters);
                };
                inputContainer.appendChild(monthSelect);

                const yearInput = document.createElement('input');
                yearInput.type = 'number';
                yearInput.className = 'form-control form-control-sm border-0 fw-bold';
                yearInput.style.width = '80px';
                yearInput.value = filters.year;
                yearInput.onchange = (e) => {
                    filters.year = e.target.value;
                    renderReportData(filters);
                };
                inputContainer.appendChild(yearInput);
            } else if (mode === 'year') {
                const yearInput = document.createElement('input');
                yearInput.type = 'number';
                yearInput.className = 'form-control form-control-sm border-0 fw-bold';
                yearInput.style.width = '100px';
                yearInput.value = filters.year;
                yearInput.onchange = (e) => {
                    filters.year = e.target.value;
                    renderReportData(filters);
                };
                inputContainer.appendChild(yearInput);
            }
        }

        // Initial Render
        renderReportData(currentFilters);
    }

    function renderOutcomeData(filters = {}) {
        const expenses = dataManager.getExpenses();
        const tbody = document.getElementById('outcomeTableBody');
        if (!tbody) return;

        const { branch = 'All Branch', mode = 'days', date = '', month = '', year = '' } = filters;

        // Apply Filters
        const filteredExpenses = expenses.filter(e => {
            // Branch Filter
            if (branch !== 'All Branch' && e.branch !== branch) return false;

            // Date/Time Filter
            if (!e.date) return true; // Keep legacy or invalid data for now
            const eDate = new Date(e.date);

            if (mode === 'days' && date) {
                return e.date === date;
            }
            if (mode === 'month' && month && year) {
                return (eDate.getMonth() + 1) === parseInt(month) && eDate.getFullYear() === parseInt(year);
            }
            if (mode === 'year' && year) {
                return eDate.getFullYear() === parseInt(year);
            }
            return true;
        });

        tbody.innerHTML = '';
        let grandTotal = 0;

        // Group by branch
        const grouped = {};
        filteredExpenses.forEach(e => {
            const b = e.branch || 'Other';
            if (!grouped[b]) grouped[b] = [];
            grouped[b].push(e);
        });

        if (Object.keys(grouped).length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center py-4">No outcome data found for these filters.</td></tr>';
            return;
        }

        for (const b in grouped) {
            if (b.toLowerCase() === 'say koemsor') continue;
            // Branch Header Row
            const headerTr = document.createElement('tr');
            headerTr.innerHTML = `<td colspan="8" class="branch-header fw-bold">${b}</td>`;
            tbody.appendChild(headerTr);

            let branchTotal = 0;
            grouped[b].forEach(e => {
                const total = parseFloat(e.total) || 0;
                branchTotal += total;
                grandTotal += total;

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${e.type}</td>
                    <td>${e.date} <span class="text-muted small">${e.time || ''}</span></td>
                    <td>${e.truckId || '-'}</td>
                    <td>${e.qty}</td>
                    <td>${e.amount} $</td>
                    <td>${e.description}</td>
                    <td>${total} $</td>
                `;
                tbody.appendChild(tr);
            });

            // Branch Summary Row
            const summaryTr = document.createElement('tr');
            summaryTr.className = 'outcome-total-row';
            summaryTr.innerHTML = `
                <td colspan="7" class="ps-3 py-3">Outcome Total</td>
                <td class="py-3">${branchTotal} $</td>
            `;
            tbody.appendChild(summaryTr);

            // Spacer Row
            const spacerTr = document.createElement('tr');
            spacerTr.style.height = '10px';
            tbody.appendChild(spacerTr);
        }

        // Grand Total Rows (Outcome, Income, Balance)
        const income = dataManager.getShipments().reduce((sum, s) => {
            // Simple filter for income too? For now just total based on date/mode
            const sDate = new Date(s.date);
            if (branch !== 'All Branch' && !s.destination.includes(branch)) return sum; // Rough branch filter for income

            if (mode === 'days' && date && s.date === date) return sum + (parseFloat(s.fee) || 0);
            if (mode === 'month' && month && year && (sDate.getMonth() + 1) === parseInt(month) && sDate.getFullYear() === parseInt(year)) return sum + (parseFloat(s.fee) || 0);
            if (mode === 'year' && year && sDate.getFullYear() === parseInt(year)) return sum + (parseFloat(s.fee) || 0);

            return sum;
        }, 0);

        const balance = income - grandTotal;

        const footerHtml = `
            <tr class="grand-total-row">
                <td colspan="7" class="ps-3 py-3 fw-bold">Total</td>
                <td class="py-3 fw-bold">${grandTotal.toFixed(0)} $</td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', footerHtml);
    }

    function setupOutcomeFilters() {
        const branchBtn = document.getElementById('branchFilterBtn');
        const modeBtn = document.getElementById('viewModeFilterBtn');
        const branchMenu = document.getElementById('branchFilterMenu');
        const modeMenu = document.getElementById('viewModeFilterMenu');
        const inputContainer = document.getElementById('filterInputContainer');

        if (!branchBtn || !modeBtn) return;

        let currentFilters = {
            branch: 'All Branch',
            mode: 'days',
            date: new Date().toISOString().split('T')[0],
            month: (new Date().getMonth() + 1).toString(),
            year: new Date().getFullYear().toString()
        };

        // Initialize date input value
        const dateInput = document.getElementById('dateFilterInput');
        if (dateInput) {
            dateInput.value = currentFilters.date;
            dateInput.onchange = (e) => {
                currentFilters.date = e.target.value;
                renderOutcomeData(currentFilters);
            };
        }

        // Branch selection
        branchMenu.querySelectorAll('.dropdown-item').forEach(item => {
            item.onclick = (e) => {
                e.preventDefault();
                const branch = item.getAttribute('data-branch');
                currentFilters.branch = branch;
                branchBtn.innerHTML = `${branch} <i class="bi bi-chevron-down ms-1 small"></i>`;
                renderOutcomeData(currentFilters);
            };
        });

        // Mode selection
        modeMenu.querySelectorAll('.dropdown-item').forEach(item => {
            item.onclick = (e) => {
                e.preventDefault();
                const mode = item.getAttribute('data-mode');
                currentFilters.mode = mode;
                modeBtn.innerHTML = `As ${mode} <i class="bi bi-chevron-down ms-1 small"></i>`;
                updateFilterInputs(mode, currentFilters);
                renderOutcomeData(currentFilters);
            };
        });

        function updateFilterInputs(mode, filters) {
            inputContainer.innerHTML = '';
            if (mode === 'days') {
                const input = document.createElement('input');
                input.type = 'date';
                input.className = 'form-control form-control-sm border-0 fw-bold';
                input.style.width = '150px';
                input.value = filters.date;
                input.onchange = (e) => {
                    filters.date = e.target.value;
                    renderOutcomeData(filters);
                };
                inputContainer.appendChild(input);
            } else if (mode === 'month') {
                // Month Dropdown
                const monthSelect = document.createElement('select');
                monthSelect.className = 'form-select form-select-sm border-0 fw-bold w-auto';
                const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                months.forEach((m, i) => {
                    const opt = document.createElement('option');
                    opt.value = i + 1;
                    opt.textContent = m;
                    if ((i + 1).toString() === filters.month) opt.selected = true;
                    monthSelect.appendChild(opt);
                });
                monthSelect.onchange = (e) => {
                    filters.month = e.target.value;
                    renderOutcomeData(filters);
                };
                inputContainer.appendChild(monthSelect);

                // Year Input
                const yearInput = document.createElement('input');
                yearInput.type = 'number';
                yearInput.className = 'form-control form-control-sm border-0 fw-bold';
                yearInput.style.width = '80px';
                yearInput.value = filters.year;
                yearInput.onchange = (e) => {
                    filters.year = e.target.value;
                    renderOutcomeData(filters);
                };
                inputContainer.appendChild(yearInput);
            } else if (mode === 'year') {
                const yearInput = document.createElement('input');
                yearInput.type = 'number';
                yearInput.className = 'form-control form-control-sm border-0 fw-bold';
                yearInput.style.width = '100px';
                yearInput.value = filters.year;
                yearInput.onchange = (e) => {
                    filters.year = e.target.value;
                    renderOutcomeData(filters);
                };
                inputContainer.appendChild(yearInput);
            }
        }

        // Final initial render
        renderOutcomeData(currentFilters);
    }
    function setupPillNavigation() {
        const pills = document.querySelectorAll('.btn-pill');
        pills.forEach(pill => {
            pill.onclick = function () {
                pills.forEach(p => p.classList.remove('active'));
                this.classList.add('active');
                renderReportData(this.getAttribute('data-status'));
            };
        });
    }

    // --- EXPENSE HELPERS ---

    function renderExpenseList(branchFilter = 'All Branches') {
        const expenses = dataManager.getExpenses();
        const tbody = document.getElementById('expenseTableBody');
        const outcomeTotalEl = document.getElementById('outcomeTotal');
        if (!tbody) return;

        // Apply filtering
        const filteredExpenses = expenses.filter(e => {
            if (branchFilter === 'All Branches') return true;
            return e.branch === branchFilter;
        });

        tbody.innerHTML = '';
        let total = 0;

        filteredExpenses.forEach(e => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="border-start-0 border-end-0">${e.type}</td>
                <td class="border-start-0 border-end-0">${e.branch || '-'}</td>
                <td class="border-start-0 border-end-0">${e.date} <span class="text-muted small">${e.time || ''}</span></td>
                <td class="border-start-0 border-end-0">${e.truckId || '-'}</td>
                <td class="border-start-0 border-end-0">${e.qty}</td>
                <td class="border-start-0 border-end-0">${e.amount} $</td>
                <td class="border-start-0 border-end-0">${e.description}</td>
                <td class="border-start-0 border-end-0">${e.total} $</td>
            `;
            tbody.appendChild(tr);
            total += parseFloat(e.total || 0);
        });

        if (outcomeTotalEl) {
            outcomeTotalEl.textContent = `${total} $`;
        }
    }

    function setupExpenseForm() {
        const qtyInput = document.getElementById('expenseQty');
        const amountInput = document.getElementById('expenseAmount');
        const totalInput = document.getElementById('expenseTotal');
        const saveBtn = document.getElementById('saveExpenseBtn');
        const clearBtn = document.getElementById('closeExpenseBtn');
        const truckIdInput = document.getElementById('expenseTruckId');
        const descInput = document.getElementById('expenseDescription');
        const typeSelect = document.getElementById('expenseType');
        const branchSelect = document.getElementById('expenseBranch');

        const branchFilterSelect = document.getElementById('branchFilter');

        // Populate Branches
        if (branchSelect) {
            const branches = dataManager.getBranches();
            branches.forEach(b => {
                if (b.name.toLowerCase() !== 'say koemsor') {
                    // Only add if it doesn't already exist in the HTML
                    const exists = Array.from(branchSelect.options).some(opt => opt.value === b.name);
                    if (!exists) {
                        const opt = document.createElement('option');
                        opt.value = b.name;
                        opt.textContent = b.name;
                        branchSelect.appendChild(opt);
                    }
                }
            });
        }

        // Populate Branch Filter Dropdown
        if (branchFilterSelect) {
            const branches = dataManager.getBranches();
            branches.forEach(b => {
                if (b.name.toLowerCase() !== 'say koemsor') {
                    // Only add if it doesn't already exist in the HTML
                    const exists = Array.from(branchFilterSelect.options).some(opt => opt.value === b.name);
                    if (!exists) {
                        const opt = document.createElement('option');
                        opt.value = b.name;
                        opt.textContent = b.name;
                        branchFilterSelect.appendChild(opt);
                    }
                }
            });

            branchFilterSelect.addEventListener('change', (e) => {
                renderExpenseList(e.target.value);
            });
        }

        function updateTotal() {
            const qty = parseFloat(qtyInput.value) || 0;
            const amount = parseFloat(amountInput.value) || 0;
            totalInput.value = (qty * amount) + " $";
        }

        if (qtyInput) qtyInput.addEventListener('input', updateTotal);
        if (amountInput) amountInput.addEventListener('input', updateTotal);

        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                const type = typeSelect ? typeSelect.value : 'Other';
                const qty = parseFloat(qtyInput.value) || 0;
                const amount = parseFloat(amountInput.value) || 0;
                const total = qty * amount;

                if (total <= 0) {
                    alert('Please enter valid QTY and Amount');
                    return;
                }

                const expense = {
                    id: Date.now(),
                    type: type,
                    truckId: truckIdInput ? truckIdInput.value.trim() : '',
                    qty: qty,
                    amount: amount,
                    description: descInput.value || '',
                    total: total,
                    date: new Date().toISOString().split('T')[0],
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    branch: branchSelect ? branchSelect.value : 'Other'
                };

                dataManager.addExpense(expense);
                // After adding, we refresh the list using the current filter if any
                const currentFilter = branchFilterSelect ? branchFilterSelect.value : 'All Branches';
                renderExpenseList(currentFilter);

                // Reset form
                descInput.value = '';
                if (truckIdInput) truckIdInput.value = '';
                qtyInput.value = 1;
                amountInput.value = 1;
                totalInput.value = "1 $";
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (confirm('Clear form?')) {
                    descInput.value = '';
                    if (truckIdInput) truckIdInput.value = '';
                    qtyInput.value = 1;
                    amountInput.value = 1;
                    totalInput.value = "1 $";
                }
            });
        }
    }

    function getStatusClass(status) {
        if (status === 'On route') return 'status-on-route';
        if (status === 'In Transit') return 'status-in-transit';
        return 'bg-secondary text-white';
    }

    // Global delete helper
    window.deleteAndRefresh = function (id) {
        if (confirm('Are you sure you want to delete this shipment?')) {
            dataManager.deleteShipment(id);
            if (currentPath === 'index.html' || currentPath === '') {
                renderDashboardStats();
                renderRecentShipments();
            } else if (currentPath === 'shipment.html') {
                renderShipmentList();
            }
        }
    };

    window.deleteExpenseAndRefresh = function (id) {
        if (confirm('Are you sure you want to delete this expense?')) {
            dataManager.deleteExpense(id);
            renderExpenseList();
        }
    };

    window.deleteUserAndRefresh = function (id) {
        // Implementation for user deletion could be added here
        alert('Delete user: ' + id);
    };

    window.deleteOutcomeAndRefresh = function (id) {
        if (confirm('Are you sure you want to delete this expense?')) {
            dataManager.deleteExpense(id);
            location.reload();
        }
    };

    function updateProfileUI() {
        const user = dataManager.getCurrentUser();
        if (!user) return;

        const userNameEl = document.querySelector('.user-profile .fw-bold');
        const userSubEl = document.querySelector('.user-profile div:last-child div');
        const avatarEl = document.querySelector('.user-avatar');

        if (userNameEl) {
            // Update "Hello," or Name
            const helloText = document.querySelector('.user-profile .text-end .fw-bold');
            if (helloText) helloText.textContent = 'Hello, ' + user.name.split(' ')[0];
            if (userSubEl) userSubEl.textContent = user.name;
        }

        if (avatarEl) {
            avatarEl.src = `https://ui-avatars.com/api/?name=${user.name.replace(' ', '+')}&background=0D8ABC&color=fff`;

            // Add logout functionality on avatar click or add a logout button
            avatarEl.style.cursor = 'pointer';
            avatarEl.title = 'Click to logout';
            avatarEl.addEventListener('click', () => {
                if (confirm('Do you want to logout?')) {
                    dataManager.logout();
                }
            });
        }
    }

    // --- STAFF INFO REPORT ---
    function renderStaffReportData(filters = {}) {
        const users = dataManager.getUsers();
        const tbody = document.getElementById('staffReportTableBody');
        if (!tbody) return;

        const { branch = 'All Branch', mode = 'days', date = '', month = '', year = '' } = filters;

        const filteredUsers = users.filter(u => {
            if (branch !== 'All Branch' && u.branch !== branch) return false;
            if (!u.joinDate) return true;
            const jDate = new Date(u.joinDate);
            if (mode === 'days' && date) return u.joinDate === date;
            if (mode === 'month' && month && year) return (jDate.getMonth() + 1) === parseInt(month) && jDate.getFullYear() === parseInt(year);
            if (mode === 'year' && year) return jDate.getFullYear() === parseInt(year);
            return true;
        });

        const grouped = {};
        filteredUsers.forEach(u => {
            const b = u.branch || 'Other';
            if (!grouped[b]) grouped[b] = [];
            grouped[b].push(u);
        });

        tbody.innerHTML = '';
        if (Object.keys(grouped).length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-muted">No staff records found.</td></tr>';
            return;
        }

        for (const b in grouped) {
            if (b.toLowerCase() === 'say koemsor') continue;
            const headerTr = document.createElement('tr');
            headerTr.innerHTML = `<td colspan="7" class="branch-header fw-bold">${b}</td>`;
            tbody.appendChild(headerTr);
            grouped[b].forEach(u => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${u.id}</td>
                    <td>${u.name}</td>
                    <td>${u.role}</td>
                    <td>${u.phone}</td>
                    <td>${u.email}</td>
                    <td>$ ${u.salary || '0.00'}</td>
                    <td><span class="badge ${u.status === 'Active' ? 'bg-success' : 'bg-secondary'}">${u.status}</span></td>
                `;
                tbody.appendChild(tr);
            });
        }
    }

    function setupStaffReportFilters() {
        const branchBtn = document.getElementById('branchFilterBtn');
        const modeBtn = document.getElementById('viewModeFilterBtn');
        const branchMenu = document.getElementById('branchFilterMenu');
        const modeMenu = document.getElementById('viewModeFilterMenu');
        const inputContainer = document.getElementById('filterInputContainer');

        if (!branchBtn || !modeBtn) return;

        let currentFilters = {
            branch: 'All Branch',
            mode: 'days',
            date: new Date().toISOString().split('T')[0],
            month: (new Date().getMonth() + 1).toString(),
            year: new Date().getFullYear().toString()
        };

        const dateInput = document.getElementById('dateFilterInput');
        if (dateInput) {
            dateInput.value = currentFilters.date;
            dateInput.onchange = (e) => {
                currentFilters.date = e.target.value;
                renderStaffReportData(currentFilters);
            };
        }

        branchMenu.querySelectorAll('.dropdown-item').forEach(item => {
            item.onclick = (e) => {
                e.preventDefault();
                const b = item.getAttribute('data-branch');
                currentFilters.branch = b;
                branchBtn.innerHTML = `${b} <i class="bi bi-chevron-down ms-1 small"></i>`;
                renderStaffReportData(currentFilters);
            };
        });

        modeMenu.querySelectorAll('.dropdown-item').forEach(item => {
            item.onclick = (e) => {
                e.preventDefault();
                const mode = item.getAttribute('data-mode');
                currentFilters.mode = mode;
                modeBtn.innerHTML = `As ${mode} <i class="bi bi-chevron-down ms-1 small"></i>`;
                updateStaffFilterInputs(mode, currentFilters);
                renderStaffReportData(currentFilters);
            };
        });

        function updateStaffFilterInputs(mode, filters) {
            inputContainer.innerHTML = '';
            const input = document.createElement(mode === 'days' ? 'input' : (mode === 'month' ? 'select' : 'input'));
            if (mode === 'days') {
                input.type = 'date';
                input.className = 'form-control form-control-sm border-0 fw-bold';
                input.style.width = '150px';
                input.value = filters.date;
                input.onchange = (e) => {
                    filters.date = e.target.value;
                    renderStaffReportData(filters);
                };
            } else if (mode === 'month') {
                input.className = 'form-select form-select-sm border-0 fw-bold w-auto';
                const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                months.forEach((m, i) => {
                    const opt = document.createElement('option');
                    opt.value = i + 1;
                    opt.textContent = m;
                    if ((i + 1).toString() === filters.month) opt.selected = true;
                    input.appendChild(opt);
                });
                input.onchange = (e) => {
                    filters.month = e.target.value;
                    renderStaffReportData(filters);
                };
                const yearInput = document.createElement('input');
                yearInput.type = 'number';
                yearInput.className = 'form-control form-control-sm border-0 fw-bold ms-2';
                yearInput.style.width = '80px';
                yearInput.value = filters.year;
                yearInput.onchange = (e) => {
                    filters.year = e.target.value;
                    renderStaffReportData(filters);
                };
                inputContainer.appendChild(input);
                inputContainer.appendChild(yearInput);
                return;
            } else if (mode === 'year') {
                input.type = 'number';
                input.className = 'form-control form-control-sm border-0 fw-bold';
                input.style.width = '100px';
                input.value = filters.year;
                input.onchange = (e) => {
                    filters.year = e.target.value;
                    renderStaffReportData(filters);
                };
            }
            inputContainer.appendChild(input);
        }

        renderStaffReportData(currentFilters);
    }

    // --- BRANCH REPORT ---
    function renderBranchReportData(filters = {}) {
        const branches = dataManager.getBranches();
        const shipments = dataManager.getShipments();
        const expenses = dataManager.getExpenses();
        const users = dataManager.getUsers();
        const tbody = document.getElementById('branchReportTableBody');
        if (!tbody) return;

        const { mode = 'days', date = '', month = '', year = '' } = filters;

        tbody.innerHTML = '';
        branches.forEach(branch => {
            if (branch.name.toLowerCase() === 'say koemsor') return;

            const bShipments = shipments.filter(s => s.destination.includes(branch.name));
            const bExpenses = expenses.filter(e => e.branch === branch.name);
            const bStaff = users.filter(u => u.branch === branch.name).length;

            const filteredShipments = bShipments.filter(s => {
                if (!s.date) return true;
                const d = new Date(s.date);
                if (mode === 'days' && date) return s.date === date;
                if (mode === 'month' && month && year) return (d.getMonth() + 1) === parseInt(month) && d.getFullYear() === parseInt(year);
                if (mode === 'year' && year) return d.getFullYear() === parseInt(year);
                return true;
            });

            const revenue = filteredShipments.reduce((sum, s) => sum + (parseFloat(s.fee) || 0), 0);
            const expenseSum = bExpenses.filter(e => {
                if (!e.date) return true;
                const d = new Date(e.date);
                if (mode === 'days' && date) return e.date === date;
                if (mode === 'month' && month && year) return (d.getMonth() + 1) === parseInt(month) && d.getFullYear() === parseInt(year);
                if (mode === 'year' && year) return d.getFullYear() === parseInt(year);
                return true;
            }).reduce((sum, e) => sum + (parseFloat(e.total) || 0), 0);

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${branch.name}</td>
                <td>${filteredShipments.length}</td>
                <td>$ ${revenue.toFixed(2)}</td>
                <td>$ ${expenseSum.toFixed(2)}</td>
                <td class="fw-bold text-${revenue - expenseSum >= 0 ? 'success' : 'danger'}">$ ${(revenue - expenseSum).toFixed(2)}</td>
                <td>${bStaff}</td>
                <td><span class="badge bg-success">${branch.status}</span></td>
            `;
            tbody.appendChild(tr);
        });
    }

    function setupBranchReportFilters() {
        const modeBtn = document.getElementById('viewModeFilterBtn');
        const modeMenu = document.getElementById('viewModeFilterMenu');
        const inputContainer = document.getElementById('filterInputContainer');
        if (!modeBtn) return;

        let filters = { mode: 'days', date: new Date().toISOString().split('T')[0], month: (new Date().getMonth() + 1).toString(), year: new Date().getFullYear().toString() };

        const dateInput = document.getElementById('dateFilterInput');
        if (dateInput) {
            dateInput.value = filters.date;
            dateInput.onchange = (e) => { filters.date = e.target.value; renderBranchReportData(filters); };
        }

        modeMenu.querySelectorAll('.dropdown-item').forEach(item => {
            item.onclick = (e) => {
                e.preventDefault();
                const m = item.getAttribute('data-mode');
                filters.mode = m;
                modeBtn.innerHTML = `As ${m} <i class="bi bi-chevron-down ms-1 small"></i>`;
                updateBranchFilterInputs(m, filters);
                renderBranchReportData(filters);
            };
        });

        function updateBranchFilterInputs(mode, f) {
            inputContainer.innerHTML = '';
            if (mode === 'days') {
                const input = document.createElement('input');
                input.type = 'date';
                input.className = 'form-control form-control-sm border-0 fw-bold';
                input.style.width = '150px';
                input.value = f.date;
                input.onchange = (e) => { f.date = e.target.value; renderBranchReportData(f); };
                inputContainer.appendChild(input);
            } else if (mode === 'month') {
                const monthSelect = document.createElement('select');
                monthSelect.className = 'form-select form-select-sm border-0 fw-bold w-auto';
                ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].forEach((m, i) => {
                    const opt = document.createElement('option');
                    opt.value = i + 1;
                    opt.textContent = m;
                    if ((i + 1).toString() === f.month) opt.selected = true;
                    monthSelect.appendChild(opt);
                });
                monthSelect.onchange = (e) => { f.month = e.target.value; renderBranchReportData(f); };
                const yearInput = document.createElement('input');
                yearInput.type = 'number';
                yearInput.className = 'form-control form-control-sm border-0 fw-bold ms-2';
                yearInput.style.width = '80px';
                yearInput.value = f.year;
                yearInput.onchange = (e) => { f.year = e.target.value; renderBranchReportData(f); };
                inputContainer.appendChild(monthSelect);
                inputContainer.appendChild(yearInput);
            } else if (mode === 'year') {
                const yearInput = document.createElement('input');
                yearInput.type = 'number';
                yearInput.className = 'form-control form-control-sm border-0 fw-bold';
                yearInput.style.width = '100px';
                yearInput.value = f.year;
                yearInput.onchange = (e) => { f.year = e.target.value; renderBranchReportData(f); };
                inputContainer.appendChild(yearInput);
            }
        }
        renderBranchReportData(filters);
    }

    // --- VEHICLE REPORT ---
    function renderVehicleReportData(filters = {}) {
        const tbody = document.getElementById('vehicleReportTableBody');
        if (!tbody) return;
        const { branch = 'All Branch', mode = 'days', date = '', month = '', year = '' } = filters;

        // Sample Vehicle Data
        const vehicles = [
            { id: 'TRK-001', driver: 'Sok Kakda', branch: 'Phnom Penh', route: 'PP - Siem Reap', shipments: 12, fuel: 45.00, maintenance: 0, status: 'On Route', lastUpdate: new Date().toISOString().split('T')[0] },
            { id: 'TRK-002', driver: 'Noun Piseth', branch: 'Battambang', route: 'BTB - PP', shipments: 8, fuel: 30.00, maintenance: 15.00, status: 'Completed', lastUpdate: new Date().toISOString().split('T')[0] }
        ];

        const filtered = vehicles.filter(v => {
            if (branch !== 'All Branch' && v.branch !== branch) return false;
            const d = new Date(v.lastUpdate);
            if (mode === 'days' && date) return v.lastUpdate === date;
            if (mode === 'month' && month && year) return (d.getMonth() + 1) === parseInt(month) && d.getFullYear() === parseInt(year);
            if (mode === 'year' && year) return d.getFullYear() === parseInt(year);
            return true;
        });

        tbody.innerHTML = '';
        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-muted">No vehicle records found.</td></tr>';
            return;
        }

        filtered.forEach(v => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${v.id}</td>
                <td>${v.driver}</td>
                <td>${v.route}</td>
                <td>$ ${v.fuel.toFixed(2)}</td>
                <td>$ ${v.maintenance.toFixed(2)}</td>
                <td>${v.lastUpdate}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    function setupVehicleReportFilters() {
        const branchBtn = document.getElementById('branchFilterBtn');
        const modeBtn = document.getElementById('viewModeFilterBtn');
        const branchMenu = document.getElementById('branchFilterMenu');
        const modeMenu = document.getElementById('viewModeFilterMenu');
        const inputContainer = document.getElementById('filterInputContainer');
        if (!branchBtn || !modeBtn) return;

        let filters = { branch: 'All Branch', mode: 'days', date: new Date().toISOString().split('T')[0], month: (new Date().getMonth() + 1).toString(), year: new Date().getFullYear().toString() };

        const dateInput = document.getElementById('dateFilterInput');
        if (dateInput) {
            dateInput.value = filters.date;
            dateInput.onchange = (e) => { filters.date = e.target.value; renderVehicleReportData(filters); };
        }

        branchMenu.querySelectorAll('.dropdown-item').forEach(item => {
            item.onclick = (e) => { e.preventDefault(); const b = item.getAttribute('data-branch'); filters.branch = b; branchBtn.innerHTML = `${b} <i class="bi bi-chevron-down ms-1 small"></i>`; renderVehicleReportData(filters); };
        });

        modeMenu.querySelectorAll('.dropdown-item').forEach(item => {
            item.onclick = (e) => { e.preventDefault(); const m = item.getAttribute('data-mode'); filters.mode = m; modeBtn.innerHTML = `As ${m} <i class="bi bi-chevron-down ms-1 small"></i>`; updateVehicleFilterInputs(m, filters); renderVehicleReportData(filters); };
        });

        function updateVehicleFilterInputs(mode, f) {
            inputContainer.innerHTML = '';
            if (mode === 'days') {
                const input = document.createElement('input');
                input.type = 'date';
                input.className = 'form-control form-control-sm border-0 fw-bold';
                input.style.width = '150px';
                input.value = f.date;
                input.onchange = (e) => { f.date = e.target.value; renderVehicleReportData(f); };
                inputContainer.appendChild(input);
            } else if (mode === 'month') {
                const monthSelect = document.createElement('select');
                monthSelect.className = 'form-select form-select-sm border-0 fw-bold w-auto';
                ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].forEach((m, i) => {
                    const opt = document.createElement('option');
                    opt.value = i + 1;
                    opt.textContent = m;
                    if ((i + 1).toString() === f.month) opt.selected = true;
                    monthSelect.appendChild(opt);
                });
                monthSelect.onchange = (e) => { f.month = e.target.value; renderVehicleReportData(f); };
                const yearInput = document.createElement('input');
                yearInput.type = 'number';
                yearInput.className = 'form-control form-control-sm border-0 fw-bold ms-2';
                yearInput.style.width = '80px';
                yearInput.value = f.year;
                yearInput.onchange = (e) => { f.year = e.target.value; renderVehicleReportData(f); };
                inputContainer.appendChild(monthSelect);
                inputContainer.appendChild(yearInput);
            } else if (mode === 'year') {
                const yearInput = document.createElement('input');
                yearInput.type = 'number';
                yearInput.className = 'form-control form-control-sm border-0 fw-bold';
                yearInput.style.width = '100px';
                yearInput.value = f.year;
                yearInput.onchange = (e) => { f.year = e.target.value; renderVehicleReportData(f); };
                inputContainer.appendChild(yearInput);
            }
        }
        renderVehicleReportData(filters);
    }

    // Initialize New Reports
    if (currentPath === 'report-branches.html') setupBranchReportFilters();
    if (currentPath === 'vehicle-truck.html') setupVehicleReportFilters();
});
