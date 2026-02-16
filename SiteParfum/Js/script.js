document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.main-nav');

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            const isOpen = nav.classList.toggle('open');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
        });

        nav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                nav.classList.remove('open');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    const filterState = {
        linha: 'all',
        familia: 'all'
    };

    const chips = document.querySelectorAll('.chip');
    const cards = document.querySelectorAll('.product-card');

    const applyFilters = () => {
        cards.forEach((card) => {
            const lineMatch = filterState.linha === 'all' || card.dataset.linha === filterState.linha;
            const familyMatch = filterState.familia === 'all' || card.dataset.familia === filterState.familia;
            card.classList.toggle('hidden', !(lineMatch && familyMatch));
        });
    };

    chips.forEach((chip) => {
        chip.addEventListener('click', () => {
            const group = chip.dataset.filterGroup;
            const value = chip.dataset.filterValue;

            if (!group || !value) return;

            filterState[group] = value;

            chips.forEach((target) => {
                if (target.dataset.filterGroup === group) {
                    target.classList.remove('active');
                }
            });

            chip.classList.add('active');
            applyFilters();
        });
    });

    const modal = document.querySelector('.modal-overlay');
    const closeModalBtn = document.querySelector('.modal-close');

    const title = document.querySelector('.modal-title');
    const description = document.querySelector('.modal-desc');
    const notes = {
        saida: document.querySelector('[data-note="saida"]'),
        coracao: document.querySelector('[data-note="coracao"]'),
        fundo: document.querySelector('[data-note="fundo"]')
    };

    const openButtons = document.querySelectorAll('[data-open-product]');

    const openModal = (productId) => {
        const product = document.querySelector(`.product-card[data-id="${productId}"]`);
        if (!product || !modal) return;

        if (title) title.textContent = product.querySelector('h3')?.textContent || '';
        if (description) description.textContent = product.dataset.descricao || '';
        if (notes.saida) notes.saida.textContent = product.dataset.notaSaida || '-';
        if (notes.coracao) notes.coracao.textContent = product.dataset.notaCoracao || '-';
        if (notes.fundo) notes.fundo.textContent = product.dataset.notaFundo || '-';

        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
        if (!modal) return;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };

    openButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const productId = button.getAttribute('data-open-product');
            if (productId) openModal(productId);
        });
    });

    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);

    if (modal) {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) closeModal();
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeModal();
    });

    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();

            if (!contactForm.checkValidity()) {
                contactForm.reportValidity();
                return;
            }

            alert('Mensagem enviada com sucesso. Retornaremos em breve.');
            contactForm.reset();
        });
    }
});
