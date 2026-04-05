let currentInput = '';
let expression = '';
let operator = null;
let prevInput = '';
let resultShown = false;

const resultEl = document.getElementById('result');
const expressionEl = document.getElementById('expression');

function updateDisplay(value) {
    resultEl.textContent = value;
}

function inputDigit(digit) {
    if (resultShown) {
        currentInput = digit;
        expression = '';
        resultShown = false;
    } else {
        currentInput = currentInput === '0' ? digit : currentInput + digit;
    }
    updateDisplay(currentInput);
}

function inputDot() {
    if (resultShown) {
        currentInput = '0.';
        resultShown = false;
    } else if (!currentInput.includes('.')) {
        currentInput = (currentInput || '0') + '.';
    }
    updateDisplay(currentInput);
}

function inputOperator(op) {
    if (currentInput === '' && prevInput === '') return;

    if (currentInput !== '' && prevInput !== '' && operator) {
        const result = compute(parseFloat(prevInput), parseFloat(currentInput), operator);
        prevInput = String(result);
        updateDisplay(result);
        currentInput = '';
    } else if (currentInput !== '') {
        prevInput = currentInput;
        currentInput = '';
    }

    operator = op;
    const opSymbol = { '+': '+', '-': '−', '*': '×', '/': '÷', '%': '%' }[op];
    expression = prevInput + ' ' + opSymbol;
    expressionEl.textContent = expression;
    resultShown = false;
}

function compute(a, b, op) {
    switch (op) {
        case '+': return round(a + b);
        case '-': return round(a - b);
        case '*': return round(a * b);
        case '/': return b !== 0 ? round(a / b) : 'Ошибка';
        case '%': return round(a % b);
        default: return b;
    }
}

function round(n) {
    return parseFloat(n.toPrecision(12));
}

function calculate() {
    if (!operator || prevInput === '' || currentInput === '') return;

    const a = parseFloat(prevInput);
    const b = parseFloat(currentInput);
    const opSymbol = { '+': '+', '-': '−', '*': '×', '/': '÷', '%': '%' }[operator];

    expressionEl.textContent = prevInput + ' ' + opSymbol + ' ' + currentInput + ' =';

    const result = compute(a, b, operator);
    updateDisplay(result);

    currentInput = String(result);
    prevInput = '';
    operator = null;
    resultShown = true;
}

function clearAll() {
    currentInput = '';
    prevInput = '';
    operator = null;
    resultShown = false;
    expressionEl.textContent = '';
    updateDisplay('0');
}

function clearEntry() {
    currentInput = '';
    updateDisplay('0');
}

document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') inputDigit(e.key);
    else if (e.key === '.') inputDot();
    else if (e.key === '+') inputOperator('+');
    else if (e.key === '-') inputOperator('-');
    else if (e.key === '*') inputOperator('*');
    else if (e.key === '/') { e.preventDefault(); inputOperator('/'); }
    else if (e.key === '%') inputOperator('%');
    else if (e.key === 'Enter' || e.key === '=') calculate();
    else if (e.key === 'Escape') clearAll();
    else if (e.key === 'Backspace') {
        currentInput = currentInput.slice(0, -1) || '';
        updateDisplay(currentInput || '0');
    }
});
