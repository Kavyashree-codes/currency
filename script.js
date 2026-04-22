// API CONFIGURATION
// Using the public free API (No key required)
const BASE_URL = 'https://open.er-api.com/v6/latest';

// Select Elements
const fromCurrency = document.getElementById('from-currency');
const toCurrency = document.getElementById('to-currency');
const amountInput = document.getElementById('amount');
const conversionText = document.getElementById('conversion-text');
const convertedAmount = document.getElementById('converted-amount');
const updateTime = document.getElementById('update-time');
const swapBtn = document.getElementById('swap-btn');
const fromFlag = document.getElementById('from-flag');
const toFlag = document.getElementById('to-flag');
const loadingSpinner = document.getElementById('loading-spinner');
const resultContainer = document.getElementById('result-container');
const errorMessage = document.getElementById('error-message');

// Currency to Country Code Mapping for Flags
const countryCodeMap = {
    "USD": "us", "EUR": "eu", "GBP": "gb", "INR": "in", "AUD": "au", "CAD": "ca", "SGD": "sg", "CHF": "ch", "JPY": "jp", "CNY": "cn",
    "NZD": "nz", "ZAR": "za", "BRL": "br", "RUB": "ru", "KRW": "kr", "SAR": "sa", "AED": "ae", "TRY": "tr", "MXN": "mx", "IDR": "id",
    "MYR": "my", "PHP": "ph", "THB": "th", "VND": "vn", "PKR": "pk", "EGP": "eg", "NGN": "ng", "KES": "ke", "GHS": "gh"
};

// Initial state
let state = {
    from: localStorage.getItem('from-currency') || 'USD',
    to: localStorage.getItem('to-currency') || 'INR'
};

// Initialize Application
async function init() {
    try {
        showLoading(true);
        // Initial fetch to get all currencies and default rates
        const data = await fetchData(state.from);
        
        if (data) {
            populateDropdowns(Object.keys(data.rates));
            
            // Restore previous selection
            fromCurrency.value = state.from;
            toCurrency.value = state.to;
            
            updateUI(data);
        }
        showLoading(false);
    } catch (error) {
        handleError(error);
    }
}

// Fetch data from API
async function fetchData(base) {
    const response = await fetch(`${BASE_URL}/${base}`);
    const data = await response.json();
    if (data.result === 'success') {
        return data;
    } else {
        throw new Error(data['error-type'] || 'Failed to fetch data');
    }
}

// Populate Select Dropdowns
function populateDropdowns(codes) {
    codes.forEach(code => {
        const option1 = new Option(code, code);
        const option2 = new Option(code, code);
        fromCurrency.add(option1);
        toCurrency.add(option2);
    });
}

// Perform Conversion and Update UI
async function updateUI(data = null) {
    const from = fromCurrency.value;
    const to = toCurrency.value;
    const amount = amountInput.value || 1;

    if (amount <= 0) return;

    try {
        if (!data) {
            showLoading(true);
            data = await fetchData(from);
        }

        const rate = data.rates[to];
        const total = (amount * rate).toFixed(2);
        
        // Update Result Text
        conversionText.innerText = `1 ${from} = ${rate.toFixed(4)} ${to}`;
        convertedAmount.innerText = `${new Intl.NumberFormat().format(total)} ${to}`;
        updateTime.innerText = new Date(data.time_last_update_utc).toLocaleString();
        
        // Update Flags
        updateFlags();
        
        // Save to LocalStorage
        localStorage.setItem('from-currency', from);
        localStorage.setItem('to-currency', to);
        
        // Animation
        resultContainer.classList.add('update-anim');
        setTimeout(() => resultContainer.classList.remove('update-anim'), 400);
        
        errorMessage.classList.add('hidden');
    } catch (error) {
        handleError(error);
    } finally {
        showLoading(false);
    }
}

// Helper: Update Flags
function updateFlags() {
    const fromISO = countryCodeMap[fromCurrency.value] || fromCurrency.value.substring(0, 2).toLowerCase();
    const toISO = countryCodeMap[toCurrency.value] || toCurrency.value.substring(0, 2).toLowerCase();
    
    fromFlag.src = `https://flagcdn.com/w40/${fromISO}.png`;
    toFlag.src = `https://flagcdn.com/w40/${toISO}.png`;
}

// Helper: Loading State
function showLoading(isLoading) {
    loadingSpinner.classList.toggle('hidden', !isLoading);
    resultContainer.style.opacity = isLoading ? '0.5' : '1';
}

// Helper: Error Handling
function handleError(error) {
    console.error("API Error:", error);
    errorMessage.classList.remove('hidden');
    resultContainer.style.opacity = '0.3';
}

// Event Listeners
amountInput.addEventListener('input', () => updateUI());
fromCurrency.addEventListener('change', () => updateUI());
toCurrency.addEventListener('change', () => updateUI());

swapBtn.addEventListener('click', () => {
    const temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;
    updateUI();
});

// Start the app
init();
