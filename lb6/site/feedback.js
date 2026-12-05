const feedbackForm = document.querySelector('#feedback-form');

feedbackForm.addEventListener('submit', function (event) {
    if (feedbackForm.hasAttribute('action')) return;

    event.preventDefault();
    const data = new FormData(feedbackForm);
    const message = data.get('message').trim();
    if (!message) {
        feedbackForm.elements.message.focus();
        return;
    }

    const name = data.get('name').trim();
    const body = name ? name + '\n\n' + message : message;
    window.location.href = 'mailto:nixon0293@gmail.com?subject=' +
        encodeURIComponent('Отзыв о сайте') + '&body=' + encodeURIComponent(body);
});
