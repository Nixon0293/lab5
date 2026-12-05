const inBrowser = typeof document !== 'undefined';

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function showTask(message) {
    console.log(message);
    if (inBrowser) {
        const item = document.createElement('li');
        item.textContent = message;
        document.querySelector('#tasks').append(item);
    }
}

async function loadData() {
    await delay(500);
    showTask('Данные загружены');
}

async function processData() {
    await delay(500);
    showTask('Данные обработаны');
}

async function saveData() {
    await delay(500);
    showTask('Результат сохранён');
}

async function runTasks() {
    await loadData();
    await processData();
    await saveData();
}

async function getJSON(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response.json();
}

async function loadPosts() {
    try {
        const posts = await getJSON('https://jsonplaceholder.typicode.com/posts');
        posts.forEach(post => console.log(post.title));
        if (inBrowser) {
            document.querySelector('#posts').textContent =
                'Загружено постов: ' + posts.length + '. Заголовки выведены в консоль.';
        }
    } catch (error) {
        console.error('Ошибка загрузки постов:', error.message);
        if (inBrowser) document.querySelector('#posts').textContent = 'Не удалось загрузить посты.';
    }
}

async function loadRates() {
    const url = 'https://belarusbank.by/api/kursExchange?city=' + encodeURIComponent('Минск');
    let rate;
    let source = 'Ответ API';
    try {
        [rate] = await getJSON(url);
        if (!rate) throw new Error('Пустой ответ');
    } catch (error) {
        console.error('Ошибка запроса к Беларусбанку:', error.message);
        if (!inBrowser) return;
        try {
            rate = await getJSON('rates.json');
            source = 'Сохранённая копия';
        } catch {
            document.querySelector('#rates').textContent = 'Не удалось загрузить курсы.';
            return;
        }
    }
    const result = source + ' · ' + rate.kurs_date_time + ' · ' + rate.filials_text +
        ' · USD: покупка ' + rate.USD_in + ', продажа ' + rate.USD_out +
        ' · EUR: покупка ' + rate.EUR_in + ', продажа ' + rate.EUR_out;
    console.log(result);
    if (inBrowser) document.querySelector('#rates').textContent = result;
}

async function loadOfficialRate() {
    const output = document.querySelector('#official-rate');
    try {
        const rate = await getJSON('https://api.nbrb.by/exrates/rates/USD?parammode=2');
        output.textContent = rate.Date.slice(0, 10) + ' · ' +
            rate.Cur_Scale + ' USD = ' + rate.Cur_OfficialRate + ' BYN';
    } catch (error) {
        console.error('Ошибка запроса к НБРБ:', error.message);
        output.textContent = 'Не удалось получить официальный курс НБРБ.';
    }
}

runTasks();
loadPosts();
loadRates();
if (inBrowser) loadOfficialRate();
