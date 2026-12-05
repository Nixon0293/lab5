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

    data.set('fi-text-message', message);
    sendFeedback.disabled = true;
    feedbackStatus.textContent = 'Отправляем отзыв…';

    try {
        const { error } = await new Forminit().submit('rxzofcz64la', data);
        if (error) throw new Error(error.message);
        feedbackForm.reset();
        feedbackStatus.textContent = 'Спасибо! Отзыв отправлен.';
    } catch (error) {
        console.error('Ошибка Forminit:', error);
        feedbackStatus.textContent = 'Не удалось отправить отзыв. Попробуйте ещё раз.';
    } finally {
        sendFeedback.disabled = false;
    }
});
