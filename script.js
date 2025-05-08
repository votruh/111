document.addEventListener('DOMContentLoaded', function () {
    // --- DOM Elements ---
    const carPriceKRW_input = document.getElementById('carPriceKRW');
    const engineVolume_input = document.getElementById('engineVolume');
    const carAge_select = document.getElementById('carAge');
    const fobKoreaKRW_input = document.getElementById('fobKoreaKRW');
    const freightKRW_input = document.getElementById('freightKRW');
    const sanctionedCarText_span = document.getElementById('sanctionedCarText');

    const eurRubRate_input = document.getElementById('eurRubRate');
    const usdKrwRate_input = document.getElementById('usdKrwRate');
    const usdRubRate_input = document.getElementById('usdRubRate');
    const krwRubRateDisplay_span = document.getElementById('krwRubRateDisplay');

    const additionalKoreaCostsKRW_span = document.getElementById('additionalKoreaCostsKRW');
    const totalCarPriceKRWForCustoms_span = document.getElementById('totalCarPriceKRWForCustoms');
    const totalCarPriceUSDForCustoms_span = document.getElementById('totalCarPriceUSDForCustoms');
    const totalCarPriceRUBForCustoms_span = document.getElementById('totalCarPriceRUBForCustoms');

    const customsDuty_span = document.getElementById('customsDuty');
    const utilizationFee_span = document.getElementById('utilizationFee');
    const customsProcessingFee_span = document.getElementById('customsProcessingFee');
    const totalCustomsPayments_span = document.getElementById('totalCustomsPayments');
    
    const carPriceInVladivostokArrival_span = document.getElementById('carPriceInVladivostokArrival');

    const brokerServices_input = document.getElementById('brokerServices');
    const notaryServices_input = document.getElementById('notaryServices');
    const courierServices_input = document.getElementById('courierServices');
    const agentServices_input = document.getElementById('agentServices');
    const unexpectedCosts_input = document.getElementById('unexpectedCosts');
    const totalAssociatedCostsVladivostok_span = document.getElementById('totalAssociatedCostsVladivostok');

    const carPriceInVladivostokTotal_span = document.getElementById('carPriceInVladivostokTotal');
    const deliveryToCity_input = document.getElementById('deliveryToCity');
    const finalCarPriceInYourCity_span = document.getElementById('finalCarPriceInYourCity');

    const SANCTION_ENGINE_VOLUME_THRESHOLD = 2000;
    const SANCTION_ADDITIONAL_COST_KRW = 500000;

    // --- Helper: Parse Locale Number (from context.txt) ---
    function parseLocaleNumber_(value) {
        if (typeof value === 'number') {
            return value;
        }
        if (value === null || typeof value === 'undefined') return NaN;
        var s = String(value);
        s = s.replace(/[\s₩₽$€]/g, '');
        s = s.replace(',', '.');
        var num = parseFloat(s);
        return isNaN(num) ? 0 : num; // Return 0 if NaN for calculation safety in UI
    }

    // --- Helper: Format Currency ---
    function formatCurrency(value, currencySymbol = '₽', locale = 'ru-RU') {
        const num = Number(value);
        if (isNaN(num)) return `${currencySymbol}0`;
        
        let options = { style: 'decimal', minimumFractionDigits: 0, maximumFractionDigits: 0 };
        if (currencySymbol === '₩' || currencySymbol === '$' || currencySymbol === '€') {
             options = { style: 'decimal', minimumFractionDigits: 0, maximumFractionDigits: 0 };
        } else { // RUB
             options = { style: 'decimal', minimumFractionDigits: 0, maximumFractionDigits: 0 };
        }

        let formatted = new Intl.NumberFormat(locale, options).format(num);
        return `${currencySymbol}${formatted}`;
    }
    
    function formatNumber(value, locale = 'ru-RU', fractionDigits = 2) {
        const num = Number(value);
        if (isNaN(num)) return '0';
        return new Intl.NumberFormat(locale, { 
            minimumFractionDigits: fractionDigits, 
            maximumFractionDigits: fractionDigits 
        }).format(num);
    }


    // --- Core Calculation Logic (adapted from context.txt) ---
    function CALCULATE_KOREAN_CAR_FEES_VIA_USD(carPriceKRW_for_customs_input, engineVolume_input, ageCategory, usdKrwRate_input, usdRubRate_input, eurRubRate_input) {
        var duty = 0;
        var customsFee = 0;
        var utilizationFee = 0;

        var carPriceKRW_for_customs = parseLocaleNumber_(carPriceKRW_for_customs_input);
        var engineVolume = parseLocaleNumber_(engineVolume_input);
        var usdKrwRate = parseLocaleNumber_(usdKrwRate_input);
        var usdRubRate = parseLocaleNumber_(usdRubRate_input);
        var eurRubRate = parseLocaleNumber_(eurRubRate_input);

        var essentialInputs = [carPriceKRW_for_customs, engineVolume, usdKrwRate, usdRubRate, eurRubRate];
        for (var i = 0; i < essentialInputs.length; i++) {
            if (isNaN(essentialInputs[i])) { // Already handled by parseLocaleNumber_ returning 0
                // console.error("Ошибка: некорректные числовые данные");
                // return { duty: 0, utilizationFee: 0, customsFee: 0, error: "Некорректные числовые данные" };
            }
        }
        if (carPriceKRW_for_customs < 0) carPriceKRW_for_customs = 0;
        if (engineVolume < 0) engineVolume = 0;
        if (usdKrwRate <= 0 || usdRubRate <= 0 || eurRubRate <= 0) {
             // console.error("Ошибка: курсы валют должны быть > 0");
             // return { duty: 0, utilizationFee: 0, customsFee: 0, error: "Курсы валют должны быть > 0" };
        }


        var customsValueRUB_Base = (carPriceKRW_for_customs / usdKrwRate) * usdRubRate;
        if (!isFinite(customsValueRUB_Base)) customsValueRUB_Base = 0;

        var customsValueEUR_Base = customsValueRUB_Base / eurRubRate;
         if (!isFinite(customsValueEUR_Base)) customsValueEUR_Base = 0;


        var ageCode;
        if (ageCategory === "от 1 до 3 лет") ageCode = '1';
        else if (ageCategory === "от 3 до 5 лет") ageCode = '2';
        else if (ageCategory === "более 5 лет") ageCode = '3';
        else {
            // console.error("Ошибка: категория возраста");
            // return { duty: 0, utilizationFee: 0, customsFee: 0, error: "Некорректная категория возраста" };
            ageCode = '2'; // Default to prevent crash
        }
        
        // --- 1. Расчет Таможенной пошлины ---
        switch (ageCode) {
            case '1': // Менее 3 лет
                if (customsValueEUR_Base <= 8500) {
                    duty = Math.max(2.5 * eurRubRate * engineVolume, customsValueEUR_Base * eurRubRate * 0.54);
                } else if (customsValueEUR_Base <= 16700) {
                    duty = Math.max(3.5 * eurRubRate * engineVolume, customsValueEUR_Base * eurRubRate * 0.48);
                } else if (customsValueEUR_Base <= 42300) {
                    duty = Math.max(5.5 * eurRubRate * engineVolume, customsValueEUR_Base * eurRubRate * 0.48);
                } else if (customsValueEUR_Base <= 84500) {
                    duty = Math.max(7.5 * eurRubRate * engineVolume, customsValueEUR_Base * eurRubRate * 0.48);
                } else if (customsValueEUR_Base <= 169000) {
                    duty = Math.max(15 * eurRubRate * engineVolume, customsValueEUR_Base * eurRubRate * 0.48);
                } else { // свыше 169000 EUR
                    duty = Math.max(20 * eurRubRate * engineVolume, customsValueEUR_Base * eurRubRate * 0.48);
                }
                break;
            case '2': // От 3 до 5 лет
                if (engineVolume <= 1000) duty = 1.5 * eurRubRate * engineVolume;
                else if (engineVolume <= 1500) duty = 1.7 * eurRubRate * engineVolume;
                else if (engineVolume <= 1800) duty = 2.5 * eurRubRate * engineVolume;
                else if (engineVolume <= 2300) duty = 2.7 * eurRubRate * engineVolume;
                else if (engineVolume <= 3000) duty = 3.0 * eurRubRate * engineVolume;
                else duty = 3.6 * eurRubRate * engineVolume; // свыше 3000 см3
                break;
            case '3': // Более 5 лет
                if (engineVolume <= 1000) duty = 3.0 * eurRubRate * engineVolume;
                else if (engineVolume <= 1500) duty = 3.2 * eurRubRate * engineVolume;
                else if (engineVolume <= 1800) duty = 3.5 * eurRubRate * engineVolume;
                else if (engineVolume <= 2300) duty = 4.8 * eurRubRate * engineVolume;
                else if (engineVolume <= 3000) duty = 5.0 * eurRubRate * engineVolume;
                else duty = 5.7 * eurRubRate * engineVolume; // свыше 3000 см3
                break;
        }

        // --- 2. Расчет Сбора за таможенное оформление ---
        if (customsValueRUB_Base <= 200000) customsFee = 1067;
        else if (customsValueRUB_Base <= 450000) customsFee = 2134;
        else if (customsValueRUB_Base <= 1200000) customsFee = 4269;
        else if (customsValueRUB_Base <= 2700000) customsFee = 11746;
        else if (customsValueRUB_Base <= 4200000) customsFee = 16524;
        else if (customsValueRUB_Base <= 5500000) customsFee = 21344;
        else if (customsValueRUB_Base <= 7000000) customsFee = 27540;
        // По Постановлению Правительства от 28.11.2024 N 1637 (с 01.01.2025) - в скрипте было 2023, но это не так важно для логики
        // В оригинальном скрипте было 30000 для >7M, но в таблице было 27540 для 7M, 30000 для 8M.
        // Оставляю как в скрипте, но с поправкой на 7-8М
        else if (customsValueRUB_Base <= 8000000) customsFee = 30000; // В скрипте было 27540 до 7М, потом 30000. Уточняем.
        else if (customsValueRUB_Base <= 9000000) customsFee = 30000; // По скрипту
        else if (customsValueRUB_Base <= 10000000) customsFee = 30000; // По скрипту
        else customsFee = 30000; // свыше 10000000 руб.

        // --- 3. Расчет Утилизационного сбора ---
        var baseUtilizationRate = 20000;
        var utilizationCoefficient = 0;
        if (ageCode === '1') { // Менее 3 лет
            if (engineVolume <= 3000) utilizationCoefficient = 0.17;
            else if (engineVolume > 3000 && engineVolume <= 3500) utilizationCoefficient = 107.67;
            else utilizationCoefficient = 137.11; // свыше 3500 см3
        } else { // От 3 лет и старше
            if (engineVolume <= 3000) utilizationCoefficient = 0.26;
            else if (engineVolume > 3000 && engineVolume <= 3500) utilizationCoefficient = 164.84;
            else utilizationCoefficient = 180.24; // свыше 3500 см3
        }
        utilizationFee = baseUtilizationRate * utilizationCoefficient;

        duty = Math.round(duty * 100) / 100;
        customsFee = Math.round(customsFee * 100) / 100;
        utilizationFee = Math.round(utilizationFee * 100) / 100;

        return {
            duty: duty > 0 ? duty : 0,
            utilizationFee: utilizationFee > 0 ? utilizationFee : 0,
            customsFee: customsFee > 0 ? customsFee : 0,
            error: null
        };
    }

    // --- Main Calculation and UI Update Function ---
    function calculateAndUpdate() {
        // 1. Get all input values
        const carPriceKRW = parseLocaleNumber_(carPriceKRW_input.value);
        const engineVolume = parseLocaleNumber_(engineVolume_input.value);
        const carAge_val = carAge_select.value;
        const fobKoreaKRW_val = parseLocaleNumber_(fobKoreaKRW_input.value);
        const freightKRW_val = parseLocaleNumber_(freightKRW_input.value);

        const eurRubRate_val = parseLocaleNumber_(eurRubRate_input.value);
        const usdKrwRate_val = parseLocaleNumber_(usdKrwRate_input.value);
        const usdRubRate_val = parseLocaleNumber_(usdRubRate_input.value);

        // 2. Sanctioned car logic
        let additionalKoreaCosts = 0;
        if (engineVolume > SANCTION_ENGINE_VOLUME_THRESHOLD) {
            additionalKoreaCosts = SANCTION_ADDITIONAL_COST_KRW;
            sanctionedCarText_span.textContent = 'Санкционный авто (двигатель > 2000 см³)';
            sanctionedCarText_span.style.display = 'block';
        } else {
            sanctionedCarText_span.textContent = '';
            sanctionedCarText_span.style.display = 'none';
        }
        additionalKoreaCostsKRW_span.textContent = formatCurrency(additionalKoreaCosts, '₩');

        // 3. Calculate total car price in KRW for customs
        const totalCarPriceKRW_for_customs_val = carPriceKRW + fobKoreaKRW_val + freightKRW_val + additionalKoreaCosts;
        totalCarPriceKRWForCustoms_span.textContent = formatCurrency(totalCarPriceKRW_for_customs_val, '₩');

        // 4. Convert to USD and RUB for customs base
        let totalCarPriceUSD_for_customs_val = 0;
        if (usdKrwRate_val > 0) {
            totalCarPriceUSD_for_customs_val = totalCarPriceKRW_for_customs_val / usdKrwRate_val;
        }
        totalCarPriceUSDForCustoms_span.textContent = formatCurrency(totalCarPriceUSD_for_customs_val, '$');
        
        let totalCarPriceRUB_for_customs_val = 0;
        if (usdRubRate_val > 0) {
            totalCarPriceRUB_for_customs_val = totalCarPriceUSD_for_customs_val * usdRubRate_val;
        }
        totalCarPriceRUBForCustoms_span.textContent = formatCurrency(totalCarPriceRUB_for_customs_val);

        // 5. Calculate customs fees using the core function
        const fees = CALCULATE_KOREAN_CAR_FEES_VIA_USD(
            totalCarPriceKRW_for_customs_val, // Используем общую стоимость в KRW
            engineVolume,
            carAge_val,
            usdKrwRate_val,
            usdRubRate_val,
            eurRubRate_val
        );

        customsDuty_span.textContent = formatCurrency(fees.duty);
        utilizationFee_span.textContent = formatCurrency(fees.utilizationFee);
        customsProcessingFee_span.textContent = formatCurrency(fees.customsFee);

        const totalCustoms_val = fees.duty + fees.utilizationFee + fees.customsFee;
        totalCustomsPayments_span.textContent = formatCurrency(totalCustoms_val);

        // 6. Calculate car price on arrival in Vladivostok
        // Это стоимость авто в RUB (которая была базой для таможни) + все таможенные платежи
        const carPriceInVladivostokArrival_val = totalCarPriceRUB_for_customs_val + totalCustoms_val;
        carPriceInVladivostokArrival_span.textContent = formatCurrency(carPriceInVladivostokArrival_val);

        // 7. Associated costs in Vladivostok
        const brokerServices_val = parseLocaleNumber_(brokerServices_input.value);
        const notaryServices_val = parseLocaleNumber_(notaryServices_input.value);
        const courierServices_val = parseLocaleNumber_(courierServices_input.value);
        const agentServices_val = parseLocaleNumber_(agentServices_input.value);
        const unexpectedCosts_val = parseLocaleNumber_(unexpectedCosts_input.value);

        const totalAssociated_val = brokerServices_val + notaryServices_val + courierServices_val + agentServices_val + unexpectedCosts_val;
        totalAssociatedCostsVladivostok_span.textContent = formatCurrency(totalAssociated_val);

        // 8. Total car price in Vladivostok
        const carPriceInVladivostokTotal_val = carPriceInVladivostokArrival_val + totalAssociated_val;
        carPriceInVladivostokTotal_span.textContent = formatCurrency(carPriceInVladivostokTotal_val);

        // 9. Delivery to your city
        const deliveryToCity_val = parseLocaleNumber_(deliveryToCity_input.value);

        // 10. Final car price
        const finalCarPrice_val = carPriceInVladivostokTotal_val + deliveryToCity_val;
        finalCarPriceInYourCity_span.textContent = formatCurrency(finalCarPrice_val);
        
        // Update KRW/RUB display (calculated)
        let krwRubRate_calculated = 0;
        if (usdKrwRate_val > 0 && usdRubRate_val > 0) {
            krwRubRate_calculated = usdRubRate_val / usdKrwRate_val;
        }
        krwRubRateDisplay_span.textContent = formatNumber(krwRubRate_calculated, 'ru-RU', 6); // Display with more precision
    }

    // --- Event Listeners ---
    const inputsToListen = [
        carPriceKRW_input, engineVolume_input, carAge_select,
        fobKoreaKRW_input, freightKRW_input,
        eurRubRate_input, usdKrwRate_input, usdRubRate_input,
        brokerServices_input, notaryServices_input, courierServices_input,
        agentServices_input, unexpectedCosts_input, deliveryToCity_input
    ];

    inputsToListen.forEach(input => {
        input.addEventListener('input', calculateAndUpdate); // 'input' for immediate update
        input.addEventListener('change', calculateAndUpdate); // 'change' as a fallback for some select/etc.
    });

    // --- Initial Calculation on Load ---
    calculateAndUpdate();
});