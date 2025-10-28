// Mock user data
const users = [
    {
        phoneNumber: '9033222015',
        name: 'Vishal Panchal',
        accountNumber: '2001',
        balance: 75000,
        isRegistered: true,
        accounts: [
            { accountNumber: '2001', type: 'Savings', balance: 75000 },
            { accountNumber: '2001-2', type: 'Current', balance: 120000 },
            { accountNumber: '2001-3', type: 'Fixed Deposit', balance: 200000 }
        ],
        registeredPayees: [
            { name: 'Priya Patel', accountNumber: '3002', bankName: 'XYZ Bank' },
            { name: 'Amit Shah', accountNumber: '3003', bankName: 'XYZ Bank' },
            { name: 'Meera Desai', accountNumber: '3004', bankName: 'ABC Bank' }
        ],
        transactions: [
            { date: '2023-10-25', description: 'Shopping Mall', amount: -2500 },
            { date: '2023-10-24', description: 'Business Credit', amount: 15000 },
            { date: '2023-10-23', description: 'Online Transfer', amount: -3000 },
            { date: '2023-10-22', description: 'Restaurant Payment', amount: -1200 },
            { date: '2023-10-21', description: 'FD Interest Credit', amount: 850 }
        ],
        cards: [
            { 
                cardNumber: '5555xxxx6789', 
                type: 'Credit', 
                status: 'Active',
                expiryDate: '06/26',
                replacementStatus: null
            },
            { 
                cardNumber: '4444xxxx5678', 
                type: 'Debit', 
                status: 'Active',
                expiryDate: '09/25',
                replacementStatus: null
            },
            { 
                cardNumber: '4444xxxx5668', 
                type: 'Debit', 
                status: 'Blocked',
                expiryDate: '09/25',
                replacementStatus: null
            }
        ],
        pendingRequests: {
            chequeBook: null,
            statement: null
        }
    },
    {
        phoneNumber: '9898495514',
        name: 'Ramesh Patel',
        accountNumber: '5001',
        balance: 750000,
        isRegistered: true,
        accounts: [
            { accountNumber: '5001', type: 'Savings', balance: 750000 },
            { accountNumber: '5001-2', type: 'Current', balance: 120000 },
            { accountNumber: '5001-3', type: 'Fixed Deposit', balance: 200000 }
        ],
        registeredPayees: [
            { name: 'Priya Patel', accountNumber: '3002', bankName: 'XYZ Bank' },
            { name: 'Amit Shah', accountNumber: '3003', bankName: 'XYZ Bank' },
            { name: 'Meera Desai', accountNumber: '3004', bankName: 'ABC Bank' }
        ],
        transactions: [
            { date: '2023-10-25', description: 'Shopping Mall', amount: -2500 },
            { date: '2023-10-24', description: 'Business Credit', amount: 15000 },
            { date: '2023-10-23', description: 'Online Transfer', amount: -3000 },
            { date: '2023-10-22', description: 'Restaurant Payment', amount: -1200 },
            { date: '2023-10-21', description: 'FD Interest Credit', amount: 850 }
        ],
        cards: [
            { 
                cardNumber: '5555xxxx6789', 
                type: 'Credit', 
                status: 'Active',
                expiryDate: '06/26',
                replacementStatus: null
            },
            { 
                cardNumber: '4444xxxx5678', 
                type: 'Debit', 
                status: 'Active',
                expiryDate: '09/25',
                replacementStatus: null
            },
            { 
                cardNumber: '4444xxxx5668', 
                type: 'Debit', 
                status: 'Blocked',
                expiryDate: '09/25',
                replacementStatus: null
            }
        ],
        pendingRequests: {
            chequeBook: null,
            statement: null
        }
    },
    {
        phoneNumber: '8980045499',
        name: 'Sujal Bandhara',
        accountNumber: '2002',
        balance: 95000,
        isRegistered: true,
        accounts: [
            { accountNumber: '2002', type: 'Savings', balance: 95000 },
            { accountNumber: '2002-2', type: 'Salary', balance: 85000 }
        ],
        registeredPayees: [
            { name: 'Raj Kumar', accountNumber: '4001', bankName: 'XYZ Bank' },
            { name: 'Neha Singh', accountNumber: '4002', bankName: 'PQR Bank' },
            { name: 'Kiran Shah', accountNumber: '4003', bankName: 'XYZ Bank' }
        ],
        transactions: [
            { date: '2023-10-25', description: 'Utility Bill', amount: -1500 },
            { date: '2023-10-24', description: 'Salary Credit', amount: 45000 },
            { date: '2023-10-23', description: 'Investment Transfer', amount: -10000 },
            { date: '2023-10-22', description: 'Online Shopping', amount: -3500 },
            { date: '2023-10-21', description: 'Cashback Credit', amount: 250 }
        ],
        cards: [
            { 
                cardNumber: '6666xxxx7890', 
                type: 'Debit', 
                status: 'Active',
                expiryDate: '03/26',
                replacementStatus: null
            },
            { 
                cardNumber: '7777xxxx8901', 
                type: 'Credit', 
                status: 'Active',
                expiryDate: '11/25',
                replacementStatus: null
            },
            { 
                cardNumber: '4444xxxx5668', 
                type: 'Debit', 
                status: 'Blocked',
                expiryDate: '09/25',
                replacementStatus: null
            }
        ],
        pendingRequests: {
            chequeBook: null,
            statement: null
        }
    },
    {
        phoneNumber: '9724882220',
        name: 'Vishal Panchal',
        accountNumber: '1001',
        balance: 25000,
        isRegistered: true,
        accounts: [
            { accountNumber: '1001', type: 'Savings', balance: 25000 },
            { accountNumber: '1001-2', type: 'Current', balance: 50000 }
        ],
        registeredPayees: [
            { name: 'Alice Smith', accountNumber: '2001', bankName: 'XYZ Bank' },
            { name: 'Bob Wilson', accountNumber: '3001', bankName: 'XYZ Bank' }
        ],
        transactions: [
            { date: '2023-10-25', description: 'ATM Withdrawal', amount: -500 },
            { date: '2023-10-24', description: 'Salary Credit', amount: 5000 },
            { date: '2023-10-23', description: 'Online Transfer', amount: -1000 },
            { date: '2023-10-22', description: 'Bill Payment', amount: -200 },
            { date: '2023-10-21', description: 'Interest Credit', amount: 50 }
        ],
        cards: [
            { 
                cardNumber: '4321xxxx1234', 
                type: 'Debit', 
                status: 'Active',
                expiryDate: '12/25',
                replacementStatus: null
            },
            { 
                cardNumber: '4444xxxx5668', 
                type: 'Debit', 
                status: 'Blocked',
                expiryDate: '09/25',
                replacementStatus: null
            }
        ],
        pendingRequests: {
            chequeBook: null,
            statement: null
        }
    },
    {
        phoneNumber: '9033222015',
        name: 'Vishal Panchal',
        accountNumber: '1002',
        balance: 35000,
        isRegistered: true,
        accounts: [
            { accountNumber: '1002', type: 'Savings', balance: 35000 },
            { accountNumber: '3002', type: 'Savings', balance: 25000 }
        ],
        registeredPayees: [
            { name: 'Mike Johnson', accountNumber: '1003', bankName: 'XYZ Bank' }
        ],
        transactions: [
            { date: '2023-10-25', description: 'Shopping', amount: -1500 },
            { date: '2023-10-24', description: 'Deposit', amount: 10000 },
            { date: '2023-10-23', description: 'Restaurant', amount: -300 },
            { date: '2023-10-22', description: 'Transfer In', amount: 2000 },
            { date: '2023-10-21', description: 'Utility Bill', amount: -150 }
        ],
        cards: [
            { 
                cardNumber: '5678xxxx5678', 
                type: 'Debit', 
                status: 'Blocked',
                expiryDate: '03/26',
                replacementStatus: 'Processing'
            },
            { 
                cardNumber: '4444xxxx5668', 
                type: 'Debit', 
                status: 'Blocked',
                expiryDate: '09/25',
                replacementStatus: null
            }
        ],
        pendingRequests: {
            chequeBook: 'Processing',
            statement: null
        }
    },
    {
        phoneNumber: '8128552223',
        name: 'Pinal Patel',
        accountNumber: '1003',
        balance: 15000,
        isRegistered: true,
        accounts: [
            { accountNumber: '2001', type: 'Savings', balance: 75000 },
            { accountNumber: '2001-2', type: 'Current', balance: 120000 },
            { accountNumber: '2001-3', type: 'Fixed Deposit', balance: 200000 }
        ],
        registeredPayees: [
            { name: 'Priya Patel', accountNumber: '3002', bankName: 'XYZ Bank' },
            { name: 'Amit Shah', accountNumber: '3003', bankName: 'XYZ Bank' },
            { name: 'Meera Desai', accountNumber: '3004', bankName: 'ABC Bank' }
        ],
        transactions: [
            { date: '2023-10-25', description: 'Shopping Mall', amount: -2500 },
            { date: '2023-10-24', description: 'Business Credit', amount: 15000 },
            { date: '2023-10-23', description: 'Online Transfer', amount: -3000 },
            { date: '2023-10-22', description: 'Restaurant Payment', amount: -1200 },
            { date: '2023-10-21', description: 'FD Interest Credit', amount: 850 }
        ],
        cards: [
            { 
                cardNumber: '5555xxxx6789', 
                type: 'Credit', 
                status: 'Active',
                expiryDate: '06/26',
                replacementStatus: null
            },
            { 
                cardNumber: '4444xxxx5678', 
                type: 'Debit', 
                status: 'Active',
                expiryDate: '09/25',
                replacementStatus: null
            },
            { 
                cardNumber: '4444xxxx5668', 
                type: 'Debit', 
                status: 'Blocked',
                expiryDate: '09/25',
                replacementStatus: null
            }
        ],
        pendingRequests: {
            chequeBook: null,
            statement: null
        }
    },
    {
        phoneNumber: '8980045499',
        name: 'Sujal Bandhara',
        accountNumber: '1004',
        isRegistered: true,
        balance: 45000,
        transactions: [
            { date: '2023-10-25', description: 'Investment', amount: -5000 },
            { date: '2023-10-24', description: 'Bonus Credit', amount: 15000 },
            { date: '2023-10-23', description: 'Shopping Mall', amount: -2000 },
            { date: '2023-10-22', description: 'Insurance Premium', amount: -1000 },
            { date: '2023-10-21', description: 'Interest Credit', amount: 75 }
        ],
        registeredPayees: [
            { name: 'Alice Smith', accountNumber: '2001', bankName: 'XYZ Bank' },
            { name: 'Bob Wilson', accountNumber: '3001', bankName: 'XYZ Bank' }
        ],
        cards: [
            { cardNumber: '1111xxxx2222', type: 'Debit', status: 'Active' },
            { 
                cardNumber: '4444xxxx5668', 
                type: 'Debit', 
                status: 'Blocked',
                expiryDate: '09/25',
                replacementStatus: null
            }
        ],
        pendingRequests: {
            chequeBook: null,
            statement: null
        }
    },
    {
        phoneNumber: '9726966069',
        name: 'Jaydeep Patel',
        isRegistered: true,
        accountNumber: '1005',
        balance: 45000,
        isRegistered: true,
        accounts: [
            { accountNumber: '2001', type: 'Savings', balance: 75000 },
            { accountNumber: '2001-2', type: 'Current', balance: 120000 },
            { accountNumber: '2001-3', type: 'Fixed Deposit', balance: 200000 }
        ],
        registeredPayees: [
            { name: 'Priya Patel', accountNumber: '3002', bankName: 'XYZ Bank' },
            { name: 'Amit Shah', accountNumber: '3003', bankName: 'XYZ Bank' },
            { name: 'Meera Desai', accountNumber: '3004', bankName: 'ABC Bank' }
        ],
        transactions: [
            { date: '2023-10-25', description: 'Shopping Mall', amount: -2500 },
            { date: '2023-10-24', description: 'Business Credit', amount: 15000 },
            { date: '2023-10-23', description: 'Online Transfer', amount: -3000 },
            { date: '2023-10-22', description: 'Restaurant Payment', amount: -1200 },
            { date: '2023-10-21', description: 'FD Interest Credit', amount: 850 }
        ],
        cards: [
            { 
                cardNumber: '5555xxxx6789', 
                type: 'Credit', 
                status: 'Active',
                expiryDate: '06/26',
                replacementStatus: null
            },
            { 
                cardNumber: '4444xxxx5678', 
                type: 'Debit', 
                status: 'Active',
                expiryDate: '09/25',
                replacementStatus: null
            },
            { 
                cardNumber: '4444xxxx5668', 
                type: 'Debit', 
                status: 'Blocked',
                expiryDate: '09/25',
                replacementStatus: null
            }
        ],
        pendingRequests: {
            chequeBook: null,
            statement: null
        }
    },
    {
        phoneNumber: '8980045499',
        name: 'Sujal Bandhara',
        isRegistered: true,
        accountNumber: '1006',
        balance: 45000,
        transactions: [
            { date: '2023-10-25', description: 'Investment', amount: -2000 },
            { date: '2023-10-24', description: 'Bonus Credit', amount: 11000 },
            { date: '2023-10-23', description: 'Shopping Mall', amount: -1000 },
            { date: '2023-10-22', description: 'Insurance Premium', amount: -800 },
            { date: '2023-10-21', description: 'Interest Credit', amount: 750 }
        ],
        cards: [
            { cardNumber: '1111xxxx2222', type: 'Debit', status: 'Active' },
            { 
                cardNumber: '4444xxxx5668', 
                type: 'Debit', 
                status: 'Blocked',
                expiryDate: '09/25',
                replacementStatus: null
            }
        ],
        registeredPayees: [
            { name: 'Alice Smith', accountNumber: '2001', bankName: 'XYZ Bank' },
            { name: 'Bob Wilson', accountNumber: '3001', bankName: 'XYZ Bank' }
        ],
        pendingRequests: {
            chequeBook: null,
            statement: null
        }
    }
];

export default users;