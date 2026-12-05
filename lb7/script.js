function percentage(total, percent) {
    return total * percent / 100;
}

function contains(str, subStr) {
    return str.includes(subStr);
}

function toggle(value) {
    return !value;
}

function getKeys(obj) {
    return Object.keys(obj).join(', ');
}

function getLength(array) {
    return array.length;
}

function logElements(array) {
    array.forEach(function (element) {
        console.log(element);
    });
}

function addPrefix(array, prefix) {
    return array.map(function (str) {
        return prefix + str;
    });
}

function show(label, value) {
    console.log(label, value);
    if (typeof document !== 'undefined') {
        document.querySelector('#results').textContent +=
            label + ' → ' + (Array.isArray(value) ? JSON.stringify(value) : value) + '\n';
    }
}

show('1. percentage', percentage(200, 15));
show('2. contains', contains('автомобиль', 'мобиль'));
show('3. toggle', toggle(true));
show('4. getKeys', getKeys({ name: 'Дима', city: 'Минск' }));
show('5. getLength', getLength([10, 20, 30]));
const cars = ['BMW', 'Audi'];
logElements(cars);
show('6. logElements', cars.join('\n'));
show('7. addPrefix', addPrefix(['X3', 'X5'], 'BMW '));
