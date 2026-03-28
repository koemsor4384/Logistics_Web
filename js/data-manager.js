/**
 * DataManager.js
 * Handles persistence using localStorage for DLTS Cambodia
 */

class DataManager {
    constructor() {
        this.SHIPMENTS_KEY = 'dlts_shipments';
        this.USERS_KEY = 'dlts_users';
        this.BRANCHES_KEY = 'dlts_branches';
        this.EXPENSES_KEY = 'dlts_expenses';
        this.TRUCKS_KEY = 'dlts_trucks';
        this.init();
    }

    init() {
        if (!localStorage.getItem(this.SHIPMENTS_KEY) || JSON.parse(localStorage.getItem(this.SHIPMENTS_KEY)).length < 15) {
            const initialShipments = [
                { id: 'KH-2093864-AB2', itemId: '0098', sender: '0963814319', receiver: '08987654', itemName: 'Clothes', itemType: 'Parcel', fee: '1.5', serviceType: 'Normal', date: '2025-12-10', time: '08:00 AM', destination: 'Siem Reap - PP', status: 'On route' },
                { id: 'KH-2093865-CD3', itemId: '0099', sender: '01234567', receiver: '09876543', itemName: 'Electronics', itemType: 'Parcel', fee: '3.0', serviceType: 'Express', date: '2025-12-11', time: '10:30 AM', destination: 'Battambang - PP', status: 'In Transit' },
                { id: 'KH-1122334-EF5', itemId: '0100', sender: '011223344', receiver: '099887766', itemName: 'Documents', itemType: 'Document', fee: '1.0', serviceType: 'Normal', date: '2025-12-13', time: '09:15 AM', destination: 'Kandal - PP', status: 'Delivered' },
                { id: 'KH-5566778-GH6', itemId: '0101', sender: '077889900', receiver: '066554433', itemName: 'Phone Case', itemType: 'Parcel', fee: '1.5', serviceType: 'Normal', date: '2025-12-13', time: '11:45 AM', destination: 'Kampong Cham - PP', status: 'On route' },
                { id: 'KH-9900112-IJ7', itemId: '0102', sender: '088776655', receiver: '011223344', itemName: 'Keyboard', itemType: 'Electronics', fee: '2.5', serviceType: 'Express', date: '2025-12-14', time: '02:30 PM', destination: 'Pursat - PP', status: 'In Transit' },
                { id: 'KH-3344556-KL8', itemId: '0103', sender: '099334455', receiver: '088221144', itemName: 'Shampoo', itemType: 'Parcel', fee: '1.5', serviceType: 'Normal', date: '2025-12-14', time: '08:10 AM', destination: 'Kampot - PP', status: 'On route' },
                { id: 'KH-7788990-MN9', itemId: '0104', sender: '011556677', receiver: '022334455', itemName: 'Shoes', itemType: 'Parcel', fee: '2.0', serviceType: 'Normal', date: '2025-12-15', time: '10:00 AM', destination: 'Kep - PP', status: 'On route' },
                { id: 'KH-2211334-OP0', itemId: '0105', sender: '066112233', receiver: '077445566', itemName: 'Books', itemType: 'Document', fee: '1.2', serviceType: 'Normal', date: '2025-12-15', time: '01:20 PM', destination: 'Prey Veng - PP', status: 'Delivered' },
                { id: 'KH-4455667-QR1', itemId: '0106', sender: '012233445', receiver: '098877665', itemName: 'Monitor', itemType: 'Electronics', fee: '5.0', serviceType: 'Express', date: '2025-12-16', time: '09:45 AM', destination: 'Banteay Meanchey - PP', status: 'In Transit' },
                { id: 'KH-6677889-ST2', itemId: '0107', sender: '033445566', receiver: '044556677', itemName: 'Coffee', itemType: 'Parcel', fee: '1.8', serviceType: 'Normal', date: '2025-12-16', time: '11:15 AM', destination: 'Mondulkiri - PP', status: 'On route' },
                { id: 'KH-8899001-UV3', itemId: '0108', sender: '055667788', receiver: '066778899', itemName: 'T-shirt', itemType: 'Parcel', fee: '1.5', serviceType: 'Normal', date: '2025-12-17', time: '03:40 PM', destination: 'Ratanakiri - PP', status: 'On route' },
                { id: 'KH-1010101-W1', itemId: '0109', sender: '01200000', receiver: '09800000', itemName: 'Laptop', itemType: 'Electronics', fee: '8.0', serviceType: 'Express', date: '2025-12-12', time: '09:00 AM', destination: 'Phnom Penh - SR', status: 'Delivered' },
                { id: 'KH-2020202-X2', itemId: '0110', sender: '01199999', receiver: '07799999', itemName: 'Bag', itemType: 'Parcel', fee: '2.5', serviceType: 'Normal', date: '2025-12-12', time: '11:00 AM', destination: 'Phnom Penh - BTB', status: 'On route' },
                { id: 'KH-3030303-Y3', itemId: '0111', sender: '08888888', receiver: '09999999', itemName: 'Camera', itemType: 'Electronics', fee: '4.5', serviceType: 'Express', date: '2025-12-13', time: '02:00 PM', destination: 'Phnom Penh - SR', status: 'On route' },
                { id: 'KH-4040404-Z4', itemId: '0112', sender: '07777777', receiver: '06666666', itemName: 'Vase', itemType: 'Fragile', fee: '5.0', serviceType: 'Normal', date: '2025-12-13', time: '04:00 PM', destination: 'Phnom Penh - KCM', status: 'On route' },
                { id: 'KH-5050505-A5', itemId: '0113', sender: '01111111', receiver: '02222222', itemName: 'Medicine', itemType: 'Parcel', fee: '2.0', serviceType: 'Express', date: '2025-12-14', time: '09:30 AM', destination: 'Siem Reap - PP', status: 'Delivered' },
                { id: 'KH-6060606-B6', itemId: '0114', sender: '03333333', receiver: '04444444', itemName: 'Tires', itemType: 'Heavy', fee: '15.0', serviceType: 'Normal', date: '2025-12-14', time: '11:30 AM', destination: 'Siem Reap - BTB', status: 'On route' },
                { id: 'KH-7070707-C7', itemId: '0115', sender: '05555555', receiver: '06666666', itemName: 'Food', itemType: 'Parcel', fee: '1.5', serviceType: 'Normal', date: '2025-12-15', time: '08:45 AM', destination: 'Tbung Khmum - PP', status: 'Delivered' },
                { id: 'KH-8080808-D8', itemId: '0116', sender: '07777777', receiver: '08888888', itemName: 'Printer', itemType: 'Electronics', fee: '4.0', serviceType: 'Express', date: '2025-12-15', time: '10:45 AM', destination: 'Tbung Khmum - SR', status: 'On route' },
                { id: 'KH-9090909-E9', itemId: '0117', sender: '09999999', receiver: '01111111', itemName: 'Water', itemType: 'Parcel', fee: '1.0', serviceType: 'Normal', date: '2025-12-16', time: '01:00 PM', destination: 'Battambang - PP', status: 'Delivered' },
                { id: 'KH-0101010-F0', itemId: '0118', sender: '02222222', receiver: '03333333', itemName: 'Books', itemType: 'Document', fee: '1.2', serviceType: 'Normal', date: '2025-12-16', time: '03:00 PM', destination: 'Battambang - SR', status: 'On route' },
                { id: 'KH-1111111-G1', itemId: '0119', sender: '04444444', receiver: '05555555', itemName: 'Tools', itemType: 'Parcel', fee: '3.5', serviceType: 'Express', date: '2025-12-17', time: '10:00 AM', destination: 'Siem Reap - PP', status: 'On route' },
                { id: 'KH-2222222-H2', itemId: '0120', sender: '06666666', receiver: '07777777', itemName: 'Helmet', itemType: 'Parcel', fee: '2.0', serviceType: 'Normal', date: '2025-12-17', time: '02:00 PM', destination: 'Phnom Penh - SR', status: 'On route' },
                { id: 'KH-3333333-I3', itemId: '0121', sender: '08888888', receiver: '09999999', itemName: 'Toys', itemType: 'Parcel', fee: '2.5', serviceType: 'Normal', date: '2025-12-18', time: '04:00 PM', destination: 'Phnom Penh - PV', status: 'On route' }
            ];
            const existing = JSON.parse(localStorage.getItem(this.SHIPMENTS_KEY)) || [];
            // Merge unique by ID
            initialShipments.forEach(s => {
                if (!existing.some(ex => ex.id === s.id)) {
                    existing.push(s);
                }
            });
            localStorage.setItem(this.SHIPMENTS_KEY, JSON.stringify(existing));
        }

        let users = [];
        const usersJson = localStorage.getItem(this.USERS_KEY);
        if (usersJson) {
            users = JSON.parse(usersJson);
        }

        const adminEmail = 'koemsor@dlts';
        const adminIndex = users.findIndex(u => u.email === adminEmail);

        if (adminIndex === -1) {
            users.push({ id: 'ADM-001', name: 'SAY Koemsor', role: 'Admin', branch: 'Main Office', phone: '012345678', email: adminEmail, password: '123', status: 'Active', salary: '500.00' });
        } else if (!users[adminIndex].password) {
            users[adminIndex].password = '123';
        }

        // Ensure at least one other user exists for testing
        if (!users.some(u => u.email === 'kakda@dlts.com')) {
            users.push({
                id: 'STF-001',
                name: 'Sok Kakda',
                role: 'Driver',
                branch: 'Phnom Penh',
                phone: '012345678',
                email: 'kakda@dlts.com',
                password: 'password123',
                status: 'Active',
                salary: '300.00',
                joinDate: new Date().toISOString().split('T')[0]
            });
            users.push({
                id: 'STF-002',
                name: 'Chan Dara',
                role: 'Manager',
                branch: 'Siem Reap',
                phone: '011223344',
                email: 'dara@dlts.com',
                password: 'password123',
                status: 'Active',
                salary: '500.00',
                joinDate: new Date().toISOString().split('T')[0]
            });
            users.push({
                id: 'STF-003',
                name: 'Keo Sokha',
                role: 'Staff',
                branch: 'Siem Reap',
                phone: '088776655',
                email: 'sokha@dlts.com',
                password: 'password123',
                status: 'Inactive',
                salary: '250.00',
                joinDate: '2025-10-15'
            });
            users.push({
                id: 'STF-004',
                name: 'Noun Piseth',
                role: 'Driver',
                branch: 'Battambang',
                phone: '097766554',
                email: 'piseth@dlts.com',
                password: 'password123',
                status: 'Active',
                salary: '320.00',
                joinDate: new Date().toISOString().split('T')[0]
            });
        }

        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));

        const initialBranches = [
            { code: 'PP001', type: 'Origin', name: 'Touk kork', phone: '096 381 4319', idNo: '09876543', status: 'Active', address: 'Phnom Penh', province: 'Phnom Penh' },
            { code: 'PP002', type: 'Transit', name: 'Toek Tla', phone: '096 381 4319', idNo: '09876543', status: 'Active', address: 'Phnom Penh', province: 'Phnom Penh' },
            { code: 'PP003', type: 'Destination', name: 'Sen sok', phone: '096 381 4319', idNo: '09876543', status: 'Active', address: 'Phnom Penh', province: 'Phnom Penh' },
            { code: 'BTB001', type: 'Transit', name: 'Battambang', phone: '012 345 678', idNo: '11223344', status: 'Active', address: 'Battambang City', province: 'Battambang' },
            { code: 'KCM001', type: 'Transit', name: 'Kampong Cham', phone: '011 223 344', idNo: '55667788', status: 'Active', address: 'Kampong Cham City', province: 'Kampong Cham' },
            { code: 'SR001', type: 'Transit', name: 'Siem Reap', phone: '096 381 4319', idNo: '09876543', status: 'Active', address: 'Siem Reap', province: 'Siem Reap' },
            { code: 'TK001', type: 'Transit', name: 'Tbung Khmum', phone: '096 381 4319', idNo: '09876543', status: 'Active', address: 'Tbung Khmum', province: 'Tboung Khmun' }
        ];
        const existingBranches = JSON.parse(localStorage.getItem(this.BRANCHES_KEY)) || [];
        initialBranches.forEach(b => {
            if (!existingBranches.some(ex => ex.code === b.code || ex.name === b.name)) {
                existingBranches.push(b);
            }
        });
        localStorage.setItem(this.BRANCHES_KEY, JSON.stringify(existingBranches));

        if (!localStorage.getItem(this.EXPENSES_KEY) || JSON.parse(localStorage.getItem(this.EXPENSES_KEY)).length < 1) {
            const today = new Date().toISOString().split('T')[0];
            const initialExpenses = [
                // Phnom Penh
                { id: Date.now() + 1, type: 'Maintain', qty: 2, amount: 2, description: 'shopping', total: 4, date: today, branch: 'Phnom Penh' },
                { id: Date.now() + 2, type: 'Maintain', qty: 2, amount: 2, description: 'shopping', total: 4, date: today, branch: 'Phnom Penh' },
                { id: Date.now() + 3, type: 'Maintain', qty: 2, amount: 2, description: 'shopping', total: 4, date: today, branch: 'Phnom Penh' },
                // Tbung Khmum
                { id: Date.now() + 4, type: 'Maintain', qty: 2, amount: 2, description: 'shopping', total: 4, date: today, branch: 'Tbung Khmum' },
                { id: Date.now() + 5, type: 'Maintain', qty: 2, amount: 2, description: 'shopping', total: 4, date: today, branch: 'Tbung Khmum' },
                { id: Date.now() + 6, type: 'Maintain', qty: 2, amount: 2, description: 'shopping', total: 4, date: today, branch: 'Tbung Khmum' }
            ];
            localStorage.setItem(this.EXPENSES_KEY, JSON.stringify(initialExpenses));
        }

        // Truck migration: convert old car* IDs to TRK-XXX format, or seed defaults
        let existingTrucks = JSON.parse(localStorage.getItem(this.TRUCKS_KEY)) || [];
        if (existingTrucks.length === 0) {
            // No trucks at all — seed defaults
            existingTrucks = [
                { id: 'TRK-001', type: 'small car', model: 'lanthom', dateTime: '12, December 2025' },
                { id: 'TRK-002', type: 'small car', model: 'lanthom', dateTime: '12, December 2025' },
                { id: 'TRK-003', type: 'Big car', model: 'lanthom', dateTime: '12, December 2025' }
            ];
            localStorage.setItem(this.TRUCKS_KEY, JSON.stringify(existingTrucks));
        } else {
            // Migrate: rename any non-TRK-XXX ids to TRK-XXX format
            const needsMigration = existingTrucks.some(t => !(/^TRK-\d+$/.test(t.id)));
            if (needsMigration) {
                let counter = 1;
                const migrated = existingTrucks.map(t => {
                    if (!(/^TRK-\d+$/.test(t.id))) {
                        const newId = 'TRK-' + String(counter++).padStart(3, '0');
                        return { ...t, id: newId };
                    }
                    // Already TRK-XXX — keep its number for counter
                    const match = t.id.match(/^TRK-(\d+)$/);
                    if (match) counter = Math.max(counter, parseInt(match[1], 10) + 1);
                    return t;
                });
                localStorage.setItem(this.TRUCKS_KEY, JSON.stringify(migrated));
            }
        }

        // Top up if less than 11
        const currentShipments = this.getShipments();
        if (currentShipments.length < 11) {
            const extra = [
                { id: 'KH-1122334-EF5', itemId: '0100', sender: '011223344', receiver: '099887766', itemName: 'Documents', itemType: 'Document', fee: '1.0', serviceType: 'Normal', date: '2025-12-13', time: '09:15 AM', destination: 'Kandal - PP', status: 'Delivered' },
                { id: 'KH-5566778-GH6', itemId: '0101', sender: '077889900', receiver: '066554433', itemName: 'Phone Case', itemType: 'Parcel', fee: '1.5', serviceType: 'Normal', date: '2025-12-13', time: '11:45 AM', destination: 'Kampong Cham - PP', status: 'On route' },
                { id: 'KH-9900112-IJ7', itemId: '0102', sender: '088776655', receiver: '011223344', itemName: 'Keyboard', itemType: 'Electronics', fee: '2.5', serviceType: 'Express', date: '2025-12-13', time: '02:30 PM', destination: 'Pursat - PP', status: 'In Transit' },
                { id: 'KH-3344556-KL8', itemId: '0103', sender: '099334455', receiver: '088221144', itemName: 'Shampoo', itemType: 'Parcel', fee: '1.5', serviceType: 'Normal', date: '2025-12-14', time: '08:10 AM', destination: 'Kampot - PP', status: 'Loading' },
                { id: 'KH-7788990-MN9', itemId: '0104', sender: '011556677', receiver: '022334455', itemName: 'Shoes', itemType: 'Parcel', fee: '2.0', serviceType: 'Normal', date: '2025-12-14', time: '10:00 AM', destination: 'Kep - PP', status: 'On route' },
                { id: 'KH-2211334-OP0', itemId: '0105', sender: '066112233', receiver: '077445566', itemName: 'Books', itemType: 'Document', fee: '1.2', serviceType: 'Normal', date: '2025-12-14', time: '01:20 PM', destination: 'Prey Veng - PP', status: 'Delivered' },
                { id: 'KH-4455667-QR1', itemId: '0106', sender: '012233445', receiver: '098877665', itemName: 'Monitor', itemType: 'Electronics', fee: '5.0', serviceType: 'Express', date: '2025-12-15', time: '09:45 AM', destination: 'Banteay Meanchey - PP', status: 'In Transit' },
                { id: 'KH-6677889-ST2', itemId: '0107', sender: '033445566', receiver: '044556677', itemName: 'Coffee Beans', itemType: 'Parcel', fee: '1.8', serviceType: 'Normal', date: '2025-12-15', time: '11:15 AM', destination: 'Mondulkiri - PP', status: 'On route' },
                { id: 'KH-8899001-UV3', itemId: '0108', sender: '055667788', receiver: '066778899', itemName: 'T-shirt', itemType: 'Parcel', fee: '1.5', serviceType: 'Normal', date: '2025-12-15', time: '03:40 PM', destination: 'Ratanakiri - PP', status: 'Loading' }
            ];
            extra.forEach(s => {
                if (!currentShipments.some(ex => ex.id === s.id)) {
                    currentShipments.push(s);
                }
            });
            localStorage.setItem(this.SHIPMENTS_KEY, JSON.stringify(currentShipments));
        }
    }

    // Auth
    login(email, password) {
        console.log('Login attempt:', email);
        const users = this.getUsers();
        console.log('Users found:', users.length);

        const user = users.find(u => {
            const match = u.email.trim() === email.trim() && String(u.password).trim() === String(password).trim();
            if (match) console.log('Match found for:', u.name);
            return match;
        });

        if (user) {
            sessionStorage.setItem('dlts_current_user', JSON.stringify(user));
            return { success: true, user };
        }

        console.warn('Login failed for:', email);
        return { success: false, message: 'Invalid email or password' };
    }

    logout() {
        sessionStorage.removeItem('dlts_current_user');
        window.location.href = 'login.html';
    }

    getCurrentUser() {
        const userJson = sessionStorage.getItem('dlts_current_user');
        return userJson ? JSON.parse(userJson) : null;
    }

    isAuthenticated() {
        return this.getCurrentUser() !== null;
    }

    // Shipments
    getShipments() {
        return JSON.parse(localStorage.getItem(this.SHIPMENTS_KEY)) || [];
    }

    addShipment(shipment) {
        const shipments = this.getShipments();
        shipments.unshift(shipment);
        localStorage.setItem(this.SHIPMENTS_KEY, JSON.stringify(shipments));
        return shipment;
    }

    deleteShipment(id) {
        let shipments = this.getShipments();
        shipments = shipments.filter(s => s.id !== id);
        localStorage.setItem(this.SHIPMENTS_KEY, JSON.stringify(shipments));
    }

    getShipmentById(id) {
        return this.getShipments().find(s => s.id === id);
    }

    updateShipment(id, updatedData) {
        let shipments = this.getShipments();
        const index = shipments.findIndex(s => s.id === id);
        if (index !== -1) {
            shipments[index] = { ...shipments[index], ...updatedData };
            localStorage.setItem(this.SHIPMENTS_KEY, JSON.stringify(shipments));
        }
    }

    // Dashboard Stats
    getStats() {
        const shipments = this.getShipments();
        return {
            total: shipments.length,
            onRoute: shipments.filter(s => s.status === 'On route').length,
            inTransit: shipments.filter(s => s.status === 'In Transit').length,
            delivered: shipments.filter(s => s.status === 'Delivered').length,
            cancelled: shipments.filter(s => s.status === 'Cancel').length
        };
    }

    // Users
    getUsers() {
        return JSON.parse(localStorage.getItem(this.USERS_KEY)) || [];
    }

    addUser(user) {
        const users = this.getUsers();
        users.unshift(user);
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
        return user;
    }

    updateUser(id, updatedData) {
        let users = this.getUsers();
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...updatedData };
            localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
        }
    }

    deleteUser(id) {
        let users = this.getUsers();
        users = users.filter(u => u.id !== id);
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    }

    getUserById(id) {
        return this.getUsers().find(u => u.id === id);
    }

    // Branches
    getBranches() {
        return JSON.parse(localStorage.getItem(this.BRANCHES_KEY)) || [];
    }

    addBranch(branch) {
        const branches = this.getBranches();
        branches.unshift(branch);
        localStorage.setItem(this.BRANCHES_KEY, JSON.stringify(branches));
        return branch;
    }

    updateBranch(code, updatedData) {
        let branches = this.getBranches();
        const index = branches.findIndex(b => b.code === code);
        if (index !== -1) {
            branches[index] = { ...branches[index], ...updatedData };
            localStorage.setItem(this.BRANCHES_KEY, JSON.stringify(branches));
        }
    }

    getBranchByCode(code) {
        return this.getBranches().find(b => b.code === code);
    }

    // Expenses
    getExpenses() {
        return JSON.parse(localStorage.getItem(this.EXPENSES_KEY)) || [];
    }

    addExpense(expense) {
        const expenses = this.getExpenses();
        expenses.unshift(expense);
        localStorage.setItem(this.EXPENSES_KEY, JSON.stringify(expenses));
        return expense;
    }

    deleteExpense(id) {
        let expenses = this.getExpenses();
        expenses = expenses.filter(e => e.id !== id);
        localStorage.setItem(this.EXPENSES_KEY, JSON.stringify(expenses));
    }

    updateExpense(id, updatedData) {
        let expenses = this.getExpenses();
        const index = expenses.findIndex(e => e.id === id);
        if (index !== -1) {
            expenses[index] = { ...expenses[index], ...updatedData };
            localStorage.setItem(this.EXPENSES_KEY, JSON.stringify(expenses));
        }
    }

    // Trucks
    getTrucks() {
        return JSON.parse(localStorage.getItem(this.TRUCKS_KEY)) || [];
    }

    addTruck(truck) {
        const trucks = this.getTrucks();
        trucks.unshift(truck);
        localStorage.setItem(this.TRUCKS_KEY, JSON.stringify(trucks));
        return truck;
    }

    deleteTruck(id) {
        let trucks = this.getTrucks();
        trucks = trucks.filter(t => t.id !== id);
        localStorage.setItem(this.TRUCKS_KEY, JSON.stringify(trucks));
    }

    getTruckById(id) {
        return this.getTrucks().find(t => t.id === id);
    }
}

const dataManager = new DataManager();
window.dataManager = dataManager;
