// === API КЛЮЧ ЯНДЕКС.КАРТ ===
const YMapsKey = '6d08c0a9-4b2e-470a-b9dd-a5e0ed9e1896';

// 1. ПАДАЮЩИЙ СНЕГ НА CANVAS
const canvas = document.getElementById('snow-canvas');
const ctx = canvas.getContext('2d');
let snowflakes = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function createSnowflakes() {
    const count = Math.min(140, Math.floor(window.innerWidth / 10));
    snowflakes = [];
    for (let i = 0; i < count; i++) {
        snowflakes.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 2.8 + 0.8,
            speedY: Math.random() * 1.3 + 0.5,
            speedX: Math.random() * 0.8 - 0.4,
            opacity: Math.random() * 0.6 + 0.3
        });
    }
}
createSnowflakes();

function drawSnow() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    snowflakes.forEach(flake => {
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
        ctx.fill();

        flake.y += flake.speedY;
        flake.x += flake.speedX;

        if (flake.y > canvas.height) {
            flake.y = -10;
            flake.x = Math.random() * canvas.width;
        }
        if (flake.x > canvas.width) flake.x = 0;
        if (flake.x < 0) flake.x = canvas.width;
    });
    requestAnimationFrame(drawSnow);
}
drawSnow();

// 2. ПЕРЕКЛЮЧАТЕЛЬ АТМОСФЕРЫ
const themeBtn = document.getElementById('theme-toggle');
const icon = themeBtn.querySelector('i');

themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('theme-day');
    if (document.body.classList.contains('theme-day')) {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-star');
    } else {
        icon.classList.remove('fa-star');
        icon.classList.add('fa-moon');
    }
});

// 3. ТАЙМЕР ДО НОВОГО ГОДА
function updateCountdown() {
    const now = new Date();
    let nextYear = now.getFullYear();
    let newYearDate = new Date(nextYear, 11, 31, 23, 59, 59);

    if (now > newYearDate) {
        newYearDate = new Date(nextYear + 1, 11, 31, 23, 59, 59);
    }

    const diff = newYearDate - now;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    document.getElementById('days').textContent = String(days).padStart(2, '0');
    document.getElementById('hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
    document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

// 4. ПОЯВЛЕНИЕ БЛОКОВ ПРИ СКРОЛЛЕ
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.15 });

reveals.forEach(el => observer.observe(el));

// 5. 3D-НАКЛОН КАРТОЧЕК
const cards = document.querySelectorAll('.tilt');
cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -8;
        const rotateY = ((x - centerX) / centerX) * 8;

        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    });
});

// 6. КАРТА ЯНДЕКСА С РЕАЛЬНЫМИ ТОЧКАМИ ОМСКА
const mapTitle = document.getElementById('map-title');
const mapDesc = document.getElementById('map-desc');

const placesData = [
    {
        coords: [54.985423, 73.363637],
        title: "Омская крепость",
        desc: "Историческое сердце города. Здесь находятся Тарские ворота, каток и главная новогодняя ярмарка ремёсел.",
        icon: "fa-solid fa-fort-awesome"
    },
    {
        coords: [54.982234, 73.378836],
        title: "Площадь Ленина",
        desc: "Главная ёлка города высотой более 20 метров, ледовый городок и резиденция сибирского Деда Мороза.",
        icon: "fa-solid fa-tree"
    },
    {
        coords: [54.985644, 73.372761],
        title: "Любинский проспект",
        desc: "Пешеходная улица с праздничными огнями, лучшими кофейнями и исторической архитектурой.",
        icon: "fa-solid fa-champagne-glasses"
    },
    {
        coords: [54.962922, 73.378769],
        title: "Набережная Иртыша",
        desc: "Заснеженный променад с панорамным видом на метромост и ледовые скульптуры.",
        icon: "fa-solid fa-water"
    }
];

function initYandexMap() {
    if (typeof ymaps === 'undefined') {
        console.error('Yandex Maps API не загружен. Проверь ключ и подключение скрипта в index.html');
        return;
    }

    ymaps.ready(() => {
        const map = new ymaps.Map('yandex-map', {
            center: [54.9885, 73.3682],
            zoom: 13,
            controls: ['zoomControl', 'fullscreenControl', 'geolocationControl']
        }, {
            suppressMapOpenBlock: true
        });

        placesData.forEach(place => {
            const placemark = new ymaps.Placemark(place.coords, {
                hintContent: place.title,
                balloonContentHeader: `<strong>${place.title}</strong>`,
                balloonContentBody: `<p>${place.desc}</p>`
            }, {
                preset: 'islands#redParkIcon',
                iconColor: '#f10a0a'
            });

            placemark.events.add('click', () => {
                mapTitle.textContent = place.title;
                mapDesc.textContent = place.desc;
            });

            map.geoObjects.add(placemark);
        });

        // Если контейнер скрыт/меняет размеры при скролле — обновляем карту
        const mapObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setTimeout(() => map.container.fitToViewport(), 200);
                }
            });
        }, { threshold: 0.2 });
        mapObserver.observe(document.getElementById('yandex-map'));
    });
}

// Запускаем после загрузки скрипта Яндекса
if (document.readyState === 'complete') {
    initYandexMap();
} else {
    window.addEventListener('load', initYandexMap);
}

// 7. ЧЕК-ЛИСТ
const checkboxes = document.querySelectorAll('#checklist-items input[type="checkbox"]');
const progressCount = document.getElementById('progress-count');
const progressFill = document.getElementById('progress-fill');

checkboxes.forEach(cb => {
    cb.addEventListener('change', () => {
        const checked = document.querySelectorAll('#checklist-items input:checked').length;
        progressCount.textContent = checked;
        const percent = (checked / checkboxes.length) * 100;
        progressFill.style.width = `${percent}%`;
    });
});

// 8. МОДАЛЬНОЕ ОКНО
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalText = document.getElementById('modal-text');
const modalClose = document.getElementById('modal-close');
const modalOk = document.getElementById('modal-ok');

function showModal(title, text) {
    modalTitle.textContent = title;
    modalText.textContent = text;
    modal.classList.add('active');
}
function hideModal() {
    modal.classList.remove('active');
}

modalClose.addEventListener('click', hideModal);
modalOk.addEventListener('click', hideModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) hideModal();
});

// 9. ФОРМА БРОНИРОВАНИЯ
const bookingForm = document.getElementById('booking-form');
bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const date = document.getElementById('date').value;

    if (!name || !phone || !date) {
        showModal('Заполните все поля', 'Пожалуйста, укажите имя, контакт и выберите даты заезда в зимний Омск.');
        return;
    }

    showModal(
        `Спасибо, ${name}! 🎄`,
        `Ваша заявка на даты «${date}» принята. Мы напишем вам на ${phone} в течение 15 минут.`
    );
    bookingForm.reset();
});

// 10. ФОРМА ПОДПИСКИ
const subForm = document.getElementById('subscribe-form');
subForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('sub-email').value.trim();
    if (!email.includes('@')) {
        showModal('Проверьте email', 'Введите корректный адрес электронной почты, чтобы получать новогодние маршруты.');
        return;
    }
    showModal('Подписка оформлена! ❄️', `Мы добавили ${email} в список получателей новогодних заметок про Омск.`);
    subForm.reset();
});