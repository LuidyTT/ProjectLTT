document.addEventListener('DOMContentLoaded', () => {
    const dataInput = document.getElementById('data');
    if (!dataInput) return;

    const today = new Date().toISOString().split('T')[0];
    dataInput.min = today;

    const timeSelect = document.getElementById('horario');
    const times = [
        '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
        '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
        '17:00', '17:30', '18:00', '18:30', '19:00'
    ];

    times.forEach((time) => {
        const option = document.createElement('option');
        option.value = time;
        option.textContent = time;
        timeSelect.appendChild(option);
    });

    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get('servico');
    const priceParam = params.get('preco');

    if (serviceParam) {
        const radio = document.getElementById(serviceParam);
        if (radio) {
            radio.checked = true;
            if (priceParam) {
                radio.setAttribute('data-price', priceParam);
            }
        }
    }

    const nextButtons = document.querySelectorAll('.next-step');
    const prevButtons = document.querySelectorAll('.prev-step');

    nextButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const currentStep = button.closest('.form-step');
            if (!currentStep) return;

            if (!validateStep(currentStep.id)) return;

            const nextId = button.getAttribute('data-next');
            const nextStep = document.getElementById(`step${nextId}`);
            if (!nextStep) return;

            currentStep.classList.remove('active');
            nextStep.classList.add('active');

            if (nextId === '4') {
                fillSummary();
            }
        });
    });

    prevButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const currentStep = button.closest('.form-step');
            if (!currentStep) return;

            const prevId = button.getAttribute('data-prev');
            const prevStep = document.getElementById(`step${prevId}`);
            if (!prevStep) return;

            currentStep.classList.remove('active');
            prevStep.classList.add('active');
        });
    });

    function validateStep(stepId) {
        if (stepId === 'step1') {
            const selected = document.querySelector('input[name="servico"]:checked');
            if (!selected) {
                alert('Select a program to continue.');
                return false;
            }
            return true;
        }

        if (stepId === 'step2') {
            if (!dataInput.value || !timeSelect.value) {
                alert('Select date and time.');
                return false;
            }
            return true;
        }

        if (stepId === 'step3') {
            const name = document.getElementById('clienteNome');
            const phone = document.getElementById('clienteTelefone');
            const email = document.getElementById('clienteEmail');

            if (!name?.value || !phone?.value || !email?.value) {
                alert('Fill in all client details.');
                return false;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.value)) {
                alert('Enter a valid e-mail.');
                return false;
            }
        }

        return true;
    }

    function fillSummary() {
        const selected = document.querySelector('input[name="servico"]:checked');
        const selectedDate = new Date(dataInput.value);

        document.getElementById('resumo-servico').textContent = selected?.value || '-';
        document.getElementById('resumo-data').textContent = Number.isNaN(selectedDate.getTime()) ? '-' : selectedDate.toLocaleDateString('pt-BR');
        document.getElementById('resumo-horario').textContent = timeSelect.value || '-';
        document.getElementById('resumo-valor').textContent = `R$ ${selected?.dataset.price || '-'}`;
        document.getElementById('resumo-nome').textContent = document.getElementById('clienteNome')?.value || '-';
        document.getElementById('resumo-telefone').textContent = document.getElementById('clienteTelefone')?.value || '-';
    }

    const form = document.getElementById('formAgendamento');
    form?.addEventListener('submit', (event) => {
        event.preventDefault();
        alert('Session requested successfully. Our concierge team will contact you.');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 900);
    });
});
