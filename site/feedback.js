const feedbackForm = document.querySelector('#feedback-form');
const feedbackStatus = document.querySelector('#feedback-status');
const sendFeedback = feedbackForm.querySelector('button[type="submit"]');

feedbackForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    const data = new FormData(feedbackForm);
    const message = data.get('fi-text-message').trim();
    if (!message) {
        feedbackStatus.textContent = 'Напишите отзыв перед отправкой.';
        feedbackForm.elements.namedItem('fi-text-message').focus();
        return;
    }

    const name = data.get('fi-sender-fullName').trim();
    const rating = Number(data.get('rating'));
    const draft = JSON.stringify([name, message, rating]);
    if (draft !== lastDraft) {
        submissionId = crypto.randomUUID();
        lastDraft = draft;
    }
    const review = { id: submissionId, name, message, rating };
    sendFeedback.disabled = true;
    feedbackStatus.textContent = 'Публикуем отзыв…';
    try {
        const response = await fetch(reviewUrl, { method: 'POST', body: JSON.stringify(review) });
        if (!response.ok || !(await response.json()).ok) throw new Error();
    } catch {
        feedbackStatus.textContent = 'Не удалось подтвердить публикацию. Попробуйте ещё раз.';
        return;
    } finally {
        sendFeedback.disabled = false;
    }
    lastDraft = '';
    reviews = [{ ...review, date: Date.now() }, ...reviews.filter(item => item.id !== review.id)];
    renderReviews();
    feedbackForm.reset();
    feedbackStatus.textContent = 'Спасибо! Отзыв опубликован.';
    reviewSection.scrollIntoView({ block: 'nearest' });
    data.delete('rating');
    data.set('fi-text-message', rating + '/5 · ' + message);
    if (typeof Forminit === 'function') {
        try {
            await new Forminit().submit('rxzofcz64la', data);
        } catch (error) {
            console.error('Forminit:', error);
        }
    }
});

const reviewSection = document.querySelector('.review-section');
const rail = reviewSection.querySelector('.review-rail');
const [previousReview, nextReview] = reviewSection.querySelectorAll('button');
const reviewUrl = 'https://script.google.com/macros/s/AKfycbxNh5DCrgO5nhlraAFLYMLLXknTZpDmjGROzLIOWQdkWCHuiAFRd8CMzgxG48BIEtILEA/exec';
let reviews = [];
let lastDraft = '';
let submissionId;

async function loadReviews() {
    try {
        const response = await fetch(reviewUrl, { cache: 'no-store' });
        const items = await response.json();
        if (!Array.isArray(items)) throw new Error();
        const ids = new Set(items.map(item => item.id));
        reviews = reviews.filter(item => !ids.has(item.id)).concat(items);
        renderReviews();
    } catch {
        if (!reviews.length && !sendFeedback.disabled) feedbackStatus.textContent = 'Не удалось загрузить ленту отзывов.';
    }
}

function updateArrows() {
    previousReview.disabled = rail.scrollLeft <= 1;
    nextReview.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
    previousReview.parentElement.style.display = rail.scrollWidth > rail.clientWidth ? 'flex' : 'none';
}

const ratingSummary = document.createElement('span');
ratingSummary.className = 'review-average';
reviewSection.querySelector('#review-heading').after(ratingSummary);

function renderReviews() {
    reviewSection.hidden = !reviews.length;
    rail.replaceChildren();
    if (!reviews.length) return;
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    const average = (total / reviews.length).toFixed(1).replace('.', ',');
    const forms = { one: 'отзыв', few: 'отзыва', many: 'отзывов' };
    const word = forms[new Intl.PluralRules('ru').select(reviews.length)];
    ratingSummary.textContent = '★ ' + average + ' из 5 · ' + reviews.length + ' ' + word;
    for (const review of reviews) {
        const card = document.createElement('article');
        card.className = 'review-card';
        const header = document.createElement('header');
        const author = document.createElement('strong');
        author.textContent = review.name || 'Гость';
        const quote = document.createElement('blockquote');
        quote.textContent = review.message;
        header.append(author);
        const stars = document.createElement('span');
        stars.className = 'review-stars';
        stars.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
        stars.setAttribute('aria-label', review.rating + ' из 5');
        card.append(header, stars, quote);
        rail.append(card);
    }
    rail.scrollLeft = 0;
    updateArrows();
}

function moveReview(direction) {
    if (!rail.firstChild) return;
    const step = rail.firstChild.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).gap);
    rail.scrollBy({ left: direction * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}

previousReview.onclick = () => moveReview(-1);
nextReview.onclick = () => moveReview(1);
rail.addEventListener('scroll', updateArrows, { passive: true });
window.addEventListener('resize', updateArrows);
loadReviews();
